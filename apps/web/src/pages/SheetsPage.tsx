import React, { useEffect, useState } from 'react';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';

type Summary = { id: string; name: string; status: string; rowVersion: number };

const SheetsPage: React.FC = () => {
  const { profile, logout } = useAuth();
  const history = useHistory();
  const [items, setItems] = useState<Summary[]>([]);

  const load = async () => {
    const data = await api<Summary[]>('/characters');
    setItems(data);
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const create = async () => {
    const created = await api<{ id: string }>('/characters', {
      method: 'POST',
      body: JSON.stringify({ name: 'Nouveau personnage', raceCode: 'RACE_HUMAN' }),
    });
    history.push(`/sheets/${created.id}`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mes fiches</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={logout}>Quitter</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <p>
          {profile?.displayName} — PE: {profile?.peBalance}
        </p>
        <IonButton expand="block" onClick={create}>
          Créer une fiche
        </IonButton>
        <IonButton expand="block" fill="outline" onClick={() => history.push('/pe')}>
          Journal PE
        </IonButton>
        <IonButton expand="block" fill="outline" onClick={() => history.push('/settings')}>
          Paramètres
        </IonButton>
        {(profile?.roles.includes('RULE_ADMIN') || profile?.roles.includes('SUPER_ADMIN')) && (
          <>
            <IonButton expand="block" fill="outline" onClick={() => history.push('/admin/catalog')}>
              Admin catalogue
            </IonButton>
            <IonButton expand="block" fill="outline" onClick={() => history.push('/admin/locales')}>
              Admin langues
            </IonButton>
          </>
        )}
        {(profile?.roles.includes('ORGANIZER') || profile?.roles.includes('SUPER_ADMIN')) && (
          <>
            <IonButton expand="block" fill="outline" onClick={() => history.push('/orga/queue')}>
              File Orga
            </IonButton>
            <IonButton expand="block" fill="outline" onClick={() => history.push('/orga/audit')}>
              Audit
            </IonButton>
          </>
        )}
        <IonList>
          {items.map((c) => (
            <IonItem key={c.id} button onClick={() => history.push(`/sheets/${c.id}`)}>
              <IonLabel>
                <h2>{c.name}</h2>
                <p>
                  {c.status} · v{c.rowVersion}
                </p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default SheetsPage;
