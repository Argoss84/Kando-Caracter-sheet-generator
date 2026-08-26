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

type QueueItem = {
  id: string;
  name: string;
  status: string;
  ownerEmail: string;
  ownerName: string;
};

const OrgaQueuePage: React.FC = () => {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [reason, setReason] = useState('Corriger les prérequis');
  const [msg, setMsg] = useState('');

  const load = async () => {
    setItems(await api<QueueItem[]>('/characters/queue/submitted'));
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const review = async (id: string, decision: 'APPROVE' | 'REJECT') => {
    await api(`/characters/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision, reason: decision === 'REJECT' ? reason : undefined }),
    });
    setMsg(`${decision} OK`);
    await load();
  };

  const lifecycle = async (id: string, status: 'WITHDRAWN' | 'DEAD') => {
    await api(`/characters/${id}/lifecycle`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    setMsg(`${status} OK`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/sheets" />
          </IonButtons>
          <IonTitle>File Orga</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonItem>
          <IonLabel position="stacked">Motif de rejet</IonLabel>
          <IonInput value={reason} onIonInput={(e) => setReason(String(e.detail.value ?? ''))} />
        </IonItem>
        {msg && (
          <IonText>
            <p>{msg}</p>
          </IonText>
        )}
        <IonList>
          {items.map((i) => (
            <IonItem key={i.id}>
              <IonLabel>
                <h2>{i.name}</h2>
                <p>
                  {i.ownerName} ({i.ownerEmail})
                </p>
                <IonButton size="small" onClick={() => review(i.id, 'APPROVE')}>
                  Valider
                </IonButton>
                <IonButton size="small" color="danger" onClick={() => review(i.id, 'REJECT')}>
                  Rejeter
                </IonButton>
                <IonButton size="small" color="medium" onClick={() => lifecycle(i.id, 'WITHDRAWN')}>
                  Retirer
                </IonButton>
                <IonButton size="small" color="dark" onClick={() => lifecycle(i.id, 'DEAD')}>
                  Mort
                </IonButton>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
        {!items.length && <p>Aucune fiche soumise.</p>}
      </IonContent>
    </IonPage>
  );
};

export default OrgaQueuePage;
