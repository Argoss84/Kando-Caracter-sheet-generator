import React, { useEffect, useState } from 'react';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
  IonInput,
  IonButton,
} from '@ionic/react';
import { api } from '../api/client';

type AuditRow = {
  id: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  at: string;
};

const AuditPage: React.FC = () => {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [entityType, setEntityType] = useState('');

  const load = async () => {
    const q = entityType ? `?entityType=${encodeURIComponent(entityType)}` : '';
    setRows(await api<AuditRow[]>(`/audit${q}`));
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/sheets" />
          </IonButtons>
          <IonTitle>Audit</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonItem>
          <IonLabel position="stacked">Filtrer entityType</IonLabel>
          <IonInput value={entityType} onIonInput={(e) => setEntityType(String(e.detail.value ?? ''))} />
        </IonItem>
        <IonButton onClick={() => load().catch(console.error)}>Filtrer</IonButton>
        <IonList>
          {rows.map((r) => (
            <IonItem key={r.id}>
              <IonLabel>
                <h2>
                  {r.action} · {r.entityType}
                </h2>
                <p>
                  {r.entityId} — {new Date(r.at).toLocaleString()}
                </p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default AuditPage;
