import React, { useEffect, useState } from 'react';
import {
  IonButton,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonText,
} from '@ionic/react';
import { api } from '../../api/client';
import { useAuth } from '../auth/AuthContext';
import { SheetStatusBanner } from './SheetStatusBanner';
import { AcademyPanel } from '../academy/AcademyPanel';
import { SyncStatus } from '../../offline/SyncStatus';
import { preloadOffline, queueCharacterPatch } from '../../offline/sheetOffline';
import { getCachedCharacter, getCachedCatalog } from '../../offline/db';
import { GatedOptionRow } from './GatedOptionRow';
import { SpellPicker } from './SpellPicker';
import { OverrideGrantsPanel } from './OverrideGrantsPanel';
import {
  computeAvailability,
  type CatalogEntryLike,
  type AvailabilityRow,
} from './computeAvailability';

type CatalogEntry = CatalogEntryLike;

type CharacterDetail = {
  id: string;
  name: string;
  status: string;
  rowVersion: number;
  rejectionReason?: string | null;
  selections: {
    raceCode?: string;
    archetypeCodes: string[];
    skillCodes: string[];
    spellCodes?: string[];
  };
  validation: { valid: boolean; errors: string[]; warnings: string[]; costPe: number };
  computedStats: Record<string, number>;
  optionAvailability?: AvailabilityRow[];
  overrideGrants?: Array<{ code: string; label: string; description?: string }>;
};

export const SheetEditor: React.FC<{ id: string }> = ({ id }) => {
  const { refreshProfile } = useAuth();
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [detail, setDetail] = useState<CharacterDetail | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const [cat, ch] = await Promise.all([
        api<{ entries: CatalogEntry[] }>('/rulesets/active'),
        api<CharacterDetail>(`/characters/${id}`),
      ]);
      setCatalog(cat.entries);
      setDetail(ch);
      await preloadOffline(id).catch(() => undefined);
    } catch {
      const cached = await getCachedCharacter(id);
      const cat = await getCachedCatalog();
      if (cached) setDetail(cached as unknown as CharacterDetail);
      if (cat?.entries && Array.isArray(cat.entries)) setCatalog(cat.entries as CatalogEntry[]);
      setMessage('Mode hors ligne (cache)');
    }
  };

  useEffect(() => {
    load().catch(console.error);
  }, [id]);

  if (!detail) return null;

  const races = catalog.filter((e) => e.entryType === 'race');
  const archetypes = catalog.filter((e) => e.entryType === 'archetype');
  const skills = catalog.filter(
    (e) => e.entryType === 'skill' && !['SKILL_LIVRE_DE_SORTS', 'SKILL_VOL', 'SKILL_PRIERES'].includes(e.code),
  );
  const spells = catalog.filter((e) => e.entryType === 'spell');
  const avail = detail.optionAvailability || [];
  const availMap = new Map(avail.map((a) => [a.code, a]));
  const spellCodes = detail.selections.spellCodes || [];

  const applyOptimistic = (
    nextSelections: CharacterDetail['selections'],
    name: string,
  ): CharacterDetail => {
    const optionAvailability = computeAvailability(catalog, {
      raceCode: nextSelections.raceCode,
      archetypeCodes: nextSelections.archetypeCodes,
      skillCodes: nextSelections.skillCodes,
      spellCodes: nextSelections.spellCodes || [],
    });
    return {
      ...detail,
      name,
      selections: nextSelections,
      optionAvailability,
      // Keep prior validation until server reply; mark invalid hint if any gated selected fails
      validation: {
        ...detail.validation,
        valid:
          detail.validation.valid &&
          !optionAvailability.some(
            (a) =>
              !a.selectable &&
              (nextSelections.skillCodes.includes(a.code) ||
                (nextSelections.spellCodes || []).includes(a.code)),
          ),
      },
    };
  };

  const save = async (
    patch: Partial<CharacterDetail['selections']> & { name?: string },
  ) => {
    setSaving(true);
    const payload = {
      name: patch.name ?? detail.name,
      raceCode: patch.raceCode ?? detail.selections.raceCode,
      archetypeCodes: patch.archetypeCodes ?? detail.selections.archetypeCodes,
      skillCodes: patch.skillCodes ?? detail.selections.skillCodes,
      spellCodes: patch.spellCodes ?? detail.selections.spellCodes ?? [],
    };
    const nextSelections = {
      raceCode: payload.raceCode,
      archetypeCodes: payload.archetypeCodes,
      skillCodes: payload.skillCodes,
      spellCodes: payload.spellCodes,
    };
    // FR-004h: immediate client availability refresh (never drop selections — FR-004i)
    setDetail(applyOptimistic(nextSelections, payload.name));

    try {
      if (!navigator.onLine) throw new Error('offline');
      const updated = await api<CharacterDetail>(`/characters/${id}`, {
        method: 'PATCH',
        headers: { 'If-Match': String(detail.rowVersion) },
        body: JSON.stringify(payload),
      });
      // Reconcile server authority without clearing client-kept selections
      setDetail({
        ...updated,
        selections: {
          raceCode: updated.selections.raceCode ?? nextSelections.raceCode,
          archetypeCodes: updated.selections.archetypeCodes ?? nextSelections.archetypeCodes,
          skillCodes: updated.selections.skillCodes ?? nextSelections.skillCodes,
          spellCodes: updated.selections.spellCodes ?? nextSelections.spellCodes,
        },
        optionAvailability: updated.optionAvailability ?? computeAvailability(catalog, nextSelections),
      });
      setMessage(updated.validation.valid ? 'Enregistré' : 'Enregistré avec erreurs de règles');
      await refreshProfile();
    } catch (e) {
      await queueCharacterPatch(id, detail.rowVersion, payload);
      setDetail({
        ...applyOptimistic(nextSelections, payload.name),
        rowVersion: detail.rowVersion,
      });
      setMessage('Hors ligne — modification en file d’attente');
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const toggleIn = (list: string[], code: string) => {
    const set = new Set(list);
    if (set.has(code)) set.delete(code);
    else set.add(code);
    return Array.from(set);
  };

  const submit = async () => {
    try {
      const updated = await api<CharacterDetail>(`/characters/${id}/submit`, { method: 'POST' });
      setDetail(updated);
      setMessage('Fiche soumise à l’Orga');
    } catch {
      setMessage('Soumission impossible (fiche invalide ou déjà soumise)');
    }
  };

  return (
    <>
      <SyncStatus />
      <SheetStatusBanner
        status={detail.status}
        rejectionReason={detail.rejectionReason}
        validationValid={detail.validation.valid}
      />
      <IonList>
        <IonItem>
          <IonLabel position="stacked">Nom</IonLabel>
          <input
            defaultValue={detail.name}
            onBlur={(e) => save({ name: e.target.value })}
            style={{ width: '100%', padding: 8 }}
          />
        </IonItem>
        <IonItem>
          <IonLabel>Race</IonLabel>
          <IonSelect
            value={detail.selections.raceCode}
            onIonChange={(e) => save({ raceCode: String(e.detail.value) })}
          >
            {races.map((r) => (
              <IonSelectOption key={r.code} value={r.code}>
                {r.label} ({r.baseCostPe} PE)
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>
      </IonList>

      <h3 className="ion-padding-start">Archétypes</h3>
      <IonList>
        {archetypes.map((a) => {
          const checked = detail.selections.archetypeCodes.includes(a.code);
          return (
            <GatedOptionRow
              key={a.code}
              label={`${a.label} (${a.baseCostPe} PE)`}
              checked={checked}
              selectable
              blockers={[]}
              onToggle={() =>
                save({ archetypeCodes: toggleIn(detail.selections.archetypeCodes, a.code) })
              }
            />
          );
        })}
      </IonList>

      <h3 className="ion-padding-start">Compétences</h3>
      <IonList>
        {skills.map((s) => {
          const av = availMap.get(s.code) || { selectable: true, blockers: [] };
          const checked = detail.selections.skillCodes.includes(s.code);
          return (
            <GatedOptionRow
              key={s.code}
              label={`${s.label} [${s.category}] (${s.baseCostPe} PE)`}
              checked={checked}
              selectable={av.selectable}
              blockers={av.blockers}
              onToggle={() =>
                save({ skillCodes: toggleIn(detail.selections.skillCodes, s.code) })
              }
            />
          );
        })}
      </IonList>

      <SpellPicker
        spells={spells}
        selected={spellCodes}
        availability={avail}
        onToggle={(code) => save({ spellCodes: toggleIn(spellCodes, code) })}
      />

      <OverrideGrantsPanel grants={detail.overrideGrants || []} />

      <div className="ion-padding">
        <p>
          Coût: {detail.validation.costPe} PE —{' '}
          {detail.validation.valid ? 'Valide' : 'Invalide'}
        </p>
        {!detail.validation.valid && (
          <IonText color="danger">
            <ul>
              {detail.validation.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </IonText>
        )}
        <p>
          Stats: PV {detail.computedStats.pv} · PA {detail.computedStats.pa} · Mag{' '}
          {detail.computedStats.paMagic}
        </p>
        <IonButton disabled={saving} onClick={() => save({})}>
          Rafraîchir / sauver
        </IonButton>
        {detail.status === 'DRAFT' && (
          <IonButton
            color="secondary"
            disabled={!detail.validation.valid}
            onClick={submit}
            className="ion-margin-start"
          >
            Soumettre à l’Orga
          </IonButton>
        )}
        {message && <p>{message}</p>}
      </div>

      <AcademyPanel characterId={id} />
    </>
  );
};
