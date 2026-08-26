import React, { useEffect, useState } from 'react';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
  IonText,
} from '@ionic/react';
import { api } from '../../api/client';

type Locale = { code: string; label: string; enabled: boolean; isDefault: boolean };

const LocaleAdminPage: React.FC = () => {
  const [locales, setLocales] = useState<Locale[]>([]);
  const [code, setCode] = useState('en');
  const [label, setLabel] = useState('English');
  const [msg, setMsg] = useState('');

  const load = async () => setLocales(await api<Locale[]>('/i18n/locales'));

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const create = async () => {
    await api('/i18n/locales', { method: 'POST', body: JSON.stringify({ code, label, enabled: true }) });
    setMsg('Locale créée');
    await load();
  };

  const importDemo = async () => {
    const result = await api<{ uiCount: number; catalogCount: number }>('/i18n/translations/import', {
      method: 'POST',
      body: JSON.stringify({
        locale: code,
        ui: {
          'app.title': 'Kandorya Sheets',
          'sheets.create': 'Create character',
          'sheets.list': 'My sheets',
        },
        catalog: [{ entryCode: 'RACE_HUMAN', label: 'Human', description: 'Base race' }],
      }),
    });
    setMsg(`Import UI ${result.uiCount}, catalog ${result.catalogCount}`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/sheets" />
          </IonButtons>
          <IonTitle>Admin langues</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonList>
          <IonItem>
            <IonLabel position="stacked">Code</IonLabel>
            <IonInput value={code} onIonInput={(e) => setCode(String(e.detail.value ?? ''))} />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">Label</IonLabel>
            <IonInput value={label} onIonInput={(e) => setLabel(String(e.detail.value ?? ''))} />
          </IonItem>
        </IonList>
        <IonButton expand="block" onClick={create}>
          Activer locale
        </IonButton>
        <IonButton expand="block" fill="outline" onClick={importDemo}>
          Importer traductions démo
        </IonButton>
        {msg && (
          <IonText>
            <p>{msg}</p>
          </IonText>
        )}
        <h3>Locales</h3>
        <IonList>
          {locales.map((l) => (
            <IonItem key={l.code}>
              <IonLabel>
                {l.code} — {l.label} {l.isDefault ? '(défaut)' : ''} {l.enabled ? '' : '(off)'}
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default LocaleAdminPage;
