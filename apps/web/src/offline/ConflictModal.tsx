import React from 'react';
import { IonButton, IonModal, IonContent, IonHeader, IonToolbar, IonTitle, IonText } from '@ionic/react';
import type { SyncConflict } from './outbox';
import { resolveConflict } from './outbox';

export function ConflictModal({
  conflict,
  onDone,
}: {
  conflict: SyncConflict | null;
  onDone: () => void;
}) {
  if (!conflict) return null;
  const choose = async (choice: 'local' | 'server') => {
    await resolveConflict(
      conflict.entityId,
      choice,
      conflict.localState as Record<string, unknown>,
      conflict.clientMutationId,
    );
    onDone();
  };
  return (
    <IonModal isOpen={!!conflict} onDidDismiss={onDone}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Conflit de synchronisation</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonText>
          <p>La fiche a été modifiée ailleurs. Choisissez la version à conserver (aucune perte silencieuse).</p>
        </IonText>
        <IonButton expand="block" onClick={() => choose('local')}>
          Garder ma version locale
        </IonButton>
        <IonButton expand="block" fill="outline" onClick={() => choose('server')}>
          Garder la version serveur
        </IonButton>
      </IonContent>
    </IonModal>
  );
}
