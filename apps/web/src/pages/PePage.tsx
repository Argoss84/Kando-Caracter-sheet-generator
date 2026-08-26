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
import { api } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';

type Entry = { id: string; deltaPe: number; reasonCode: string; createdAt: string };

const PePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [journal, setJournal] = useState<Entry[]>([]);
  const [accountId, setAccountId] = useState('11111111-1111-1111-1111-111111111111');
  const [delta, setDelta] = useState(5);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setJournal(await api<Entry[]>('/pe/journal'));
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const grant = async () => {
    try {
      await api('/pe/journal', {
        method: 'POST',
        body: JSON.stringify({
          accountId,
          deltaPe: delta,
          reasonCode: 'GRANT',
        }),
      });
      setMsg('PE accordés');
      await refreshProfile();
      await load();
    } catch {
      setMsg('Échec (rôle Orga requis)');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/sheets" />
          </IonButtons>
          <IonTitle>Points d'expérience</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <p>
          Solde actuel : <strong>{profile?.peBalance ?? '—'}</strong> PE
        </p>
        {(profile?.roles.includes('ORGANIZER') ||
          profile?.roles.includes('SUPER_ADMIN') ||
          profile?.roles.includes('RULE_ADMIN')) && (
          <>
            <h3>Accorder des PE (Orga)</h3>
            <IonList>
              <IonItem>
                <IonLabel position="stacked">Account ID</IonLabel>
                <IonInput value={accountId} onIonInput={(e) => setAccountId(String(e.detail.value ?? ''))} />
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">Delta PE</IonLabel>
                <IonInput
                  type="number"
                  value={delta}
                  onIonInput={(e) => setDelta(Number(e.detail.value ?? 0))}
                />
              </IonItem>
            </IonList>
            <IonButton expand="block" onClick={grant}>
              Accorder
            </IonButton>
          </>
        )}
        {msg && (
          <IonText>
            <p>{msg}</p>
          </IonText>
        )}
        <h3>Journal</h3>
        <IonList>
          {journal.map((j) => (
            <IonItem key={j.id}>
              <IonLabel>
                <h2>
                  {j.deltaPe > 0 ? '+' : ''}
                  {j.deltaPe} PE — {j.reasonCode}
                </h2>
                <p>{new Date(j.createdAt).toLocaleString()}</p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default PePage;
