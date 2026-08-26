import React, { useEffect, useState } from 'react';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  IonText,
  IonButtons,
  IonBackButton,
} from '@ionic/react';
import { api } from '../api/client';
import { EntryTranslationFields } from '../features/catalog-admin/EntryTranslationFields';

type Ruleset = { id: string; code: string; versionLabel: string; status: string; name?: string };
type Entry = {
  id: string;
  entryType: string;
  code: string;
  category?: string;
  baseCostPe: number;
  label?: string;
};

const CatalogAdminPage: React.FC = () => {
  const [rulesets, setRulesets] = useState<Ruleset[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    entryType: 'skill',
    code: '',
    label: '',
    category: 'generic',
    baseCostPe: 1,
  });

  const loadRulesets = async () => {
    setRulesets(await api<Ruleset[]>('/rulesets'));
  };

  const loadEntries = async (id: string) => {
    setEntries(await api<Entry[]>(`/rulesets/${id}/entries`));
  };

  useEffect(() => {
    loadRulesets().catch(console.error);
  }, []);

  useEffect(() => {
    if (selected) loadEntries(selected).catch(console.error);
  }, [selected]);

  const createDraft = async () => {
    const created = await api<Ruleset>('/rulesets', {
      method: 'POST',
      body: JSON.stringify({
        code: `DRAFT_${Date.now()}`,
        name: 'Brouillon règles',
        versionLabel: 'draft',
      }),
    });
    await loadRulesets();
    setSelected(created.id);
    setMsg('Brouillon créé');
  };

  const addEntry = async () => {
    if (!selected) return;
    await api(`/rulesets/${selected}/entries`, {
      method: 'POST',
      body: JSON.stringify(form),
    });
    await loadEntries(selected);
    setMsg('Entrée ajoutée');
  };

  const publish = async () => {
    if (!selected) return;
    const result = await api<{ draftsRebound: number; draftsNowInvalid: number }>(
      `/rulesets/${selected}/publish`,
      { method: 'POST' },
    );
    await loadRulesets();
    setMsg(
      `Publié — brouillons rebind: ${result.draftsRebound}, invalides: ${result.draftsNowInvalid}`,
    );
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/sheets" />
          </IonButtons>
          <IonTitle>Admin catalogue</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton onClick={createDraft}>Nouveau brouillon</IonButton>
        <IonItem>
          <IonLabel>Ruleset</IonLabel>
          <IonSelect value={selected} onIonChange={(e) => setSelected(String(e.detail.value))}>
            {rulesets.map((r) => (
              <IonSelectOption key={r.id} value={r.id}>
                {r.code} ({r.status})
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>
        <IonButton color="success" disabled={!selected} onClick={publish}>
          Publier
        </IonButton>
        {msg && <IonText><p>{msg}</p></IonText>}

        <h3>Nouvelle entrée</h3>
        <IonList>
          <IonItem>
            <IonLabel position="stacked">Type</IonLabel>
            <IonSelect
              value={form.entryType}
              onIonChange={(e) => setForm({ ...form, entryType: String(e.detail.value) })}
            >
              <IonSelectOption value="skill">skill</IonSelectOption>
              <IonSelectOption value="archetype">archetype</IonSelectOption>
              <IonSelectOption value="race">race</IonSelectOption>
            </IonSelect>
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">Code</IonLabel>
            <IonInput
              value={form.code}
              onIonInput={(e) => setForm({ ...form, code: String(e.detail.value ?? '') })}
            />
          </IonItem>
          <EntryTranslationFields
            label={form.label}
            description={undefined}
            onChange={({ label }) => setForm({ ...form, label })}
          />
          <IonItem>
            <IonLabel position="stacked">Catégorie</IonLabel>
            <IonInput
              value={form.category}
              onIonInput={(e) => setForm({ ...form, category: String(e.detail.value ?? '') })}
            />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">Coût PE</IonLabel>
            <IonInput
              type="number"
              value={form.baseCostPe}
              onIonInput={(e) => setForm({ ...form, baseCostPe: Number(e.detail.value ?? 0) })}
            />
          </IonItem>
        </IonList>
        <IonButton expand="block" onClick={addEntry}>
          Ajouter
        </IonButton>

        <h3>Entrées</h3>
        <IonList>
          {entries.map((e) => (
            <IonItem key={e.id}>
              <IonLabel>
                <h2>
                  {e.label || e.code} ({e.baseCostPe} PE)
                </h2>
                <p>
                  {e.entryType} · {e.category} · {e.code}
                </p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default CatalogAdminPage;
