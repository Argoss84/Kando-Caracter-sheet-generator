import { useCallback, useEffect, useRef, useState } from 'react';
import {
  evaluateStartingPlan,
  validateSheet,
  type AcademyProposal,
  type Discipline,
} from '@kandorya/domain';
import { api } from '../../api/client';
import {
  cacheCatalog,
  cacheCharacter,
  getCachedCatalog,
  getCachedCharacter,
} from '../../offline/db';
import { queueCharacterPatch } from '../../offline/outbox';
import { draftOf, preview, type Detail, type Draft, type Entry } from './sheetModel';

type Catalog = { entries: Entry[]; ruleset?: { versionLabel: string } };
type State = { catalog: Catalog; detail: Detail };
export function useSheet(id: string, budget: number) {
  const [state, setState] = useState<State>();
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((v) => v + 1), []);
  const current = useRef<State>();
  const writing = useRef(false);
  const path = '/characters/' + id;
  const update = (s: State) => {
    current.current = s;
    setState(s);
  };
  // Ionic keeps the editor mounted while the player updates their fair totals in the journal.
  // Recheck the budget in place, preserving the draft and any offline selections.
  useEffect(() => {
    const snapshot = current.current;
    if (!snapshot || snapshot.detail.peBalance === budget || writing.current) return;
    const { catalog, detail } = snapshot;
    const refreshed = {
      ...detail,
      peBalance: budget,
      validation: validateSheet(detail.selections, catalog.entries, budget, detail.awards),
    };
    update({ catalog, detail: refreshed });
    cacheCharacter(refreshed).catch(() => undefined);
  }, [budget]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [catalog, detail] = await Promise.all([
          api<Catalog>('/rulesets/active'),
          api<Detail>(path),
        ]);
        if (!active || writing.current) return;
        update({ catalog, detail });
        setPending(false);
        setMessage('');
        setFailed(false);
        await Promise.all([cacheCatalog(catalog.entries), cacheCharacter(detail)]).catch(
          () => undefined,
        );
      } catch (error) {
        if (!active) return;
        if (error instanceof TypeError) {
          const [ch, cat] = await Promise.all([getCachedCharacter(id), getCachedCatalog()]).catch(
            () => [],
          );
          if (active && ch && cat && Array.isArray(cat.entries)) {
            update({
              detail: ch as unknown as Detail,
              catalog: { entries: cat.entries as Entry[] },
            });
            setMessage('Mode hors ligne');
            setPending(true);
            return;
          }
        }
        setMessage('Impossible de charger la fiche.');
        setFailed(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, path, revision]);

  // Serialize full snapshots so a name blur followed by a card click cannot race If-Match.
  const save = async (
    patch: Partial<Draft>,
    plan?: { choices: AcademyProposal[]; disciplines: Discipline[] },
  ) => {
    const base = current.current;
    if (!base || base.detail.status !== 'DRAFT') return;
    const { catalog } = base;
    const draft = { ...draftOf(base.detail, catalog.entries), ...patch };
    let detail = base.detail;
    if (plan) {
      const initial = preview({ ...detail, awards: [] }, catalog.entries, budget, draft);
      const evaluation = evaluateStartingPlan(
        plan.choices,
        plan.disciplines,
        initial.selections,
        catalog.entries,
      );
      if (!evaluation) {
        setMessage(
          'Ce parcours ne respecte pas les prérequis. Retirez d’abord les disciplines suivantes.',
        );
        return;
      }
      detail = {
        ...detail,
        academyPlan: plan.choices,
        proposedEnrollments: evaluation.enrollments,
        awards: evaluation.awards,
      };
    }
    update({
      catalog,
      detail: preview(detail, catalog.entries, detail.peBalance ?? budget, draft),
    });
    if (writing.current) return;
    writing.current = true;
    setSaving(true);
    setFailed(false);
    let version = base.detail.rowVersion;
    try {
      for (;;) {
        const snapshot = current.current!;
        const next = draftOf(snapshot.detail, catalog.entries);
        const payload = {
          ...next,
          raceCode: next.raceCode ?? null,
          academyPlan: snapshot.detail.academyPlan,
        };
        let result: Detail;
        try {
          if (!navigator.onLine) throw new TypeError('offline');
          result = await api<Detail>(path, {
            method: 'PATCH',
            headers: { 'If-Match': String(version) },
            body: JSON.stringify(payload),
          });
          version = result.rowVersion;
          setMessage('Enregistré');
          setPending(false);
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
          await queueCharacterPatch(id, version, payload);
          result = { ...snapshot.detail, rowVersion: version };
          setPending(true);
          setMessage('En attente de synchronisation');
        }
        await cacheCharacter(result).catch(() => undefined);
        if (snapshot === current.current) {
          update({ catalog, detail: result });
          break;
        }
      }
    } catch (error) {
      setMessage(
        (error as { status?: number }).status === 409
          ? 'Fiche modifiée ailleurs. Rechargez la version du serveur.'
          : 'Modifications non enregistrées.',
      );
      setFailed(true);
    } finally {
      writing.current = false;
      setSaving(false);
    }
  };
  const submit = async () => {
    if (!state || writing.current || pending || failed || submitting) return;
    setSubmitting(true);
    try {
      const detail = await api<Detail>(path + '/submit', { method: 'POST' });
      update({ ...state, detail });
      setMessage('Fiche soumise à l’Orga');
      await cacheCharacter(detail).catch(() => undefined);
    } catch {
      setMessage('Soumission impossible. Vérifiez la fiche et votre connexion.');
    } finally {
      setSubmitting(false);
    }
  };
  return { state, save, submit, saving, submitting, pending, failed, message, reload };
}
