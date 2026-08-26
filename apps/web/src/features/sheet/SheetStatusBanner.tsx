import React from 'react';
import { IonText } from '@ionic/react';

export function SheetStatusBanner({
  status,
  rejectionReason,
  validationValid,
}: {
  status: string;
  rejectionReason?: string | null;
  validationValid: boolean;
}) {
  return (
    <div className="ion-padding">
      <IonText>
        <p>
          Statut : <strong>{status}</strong>
        </p>
      </IonText>
      {rejectionReason && (
        <IonText color="danger">
          <p>Rejet Orga : {rejectionReason}</p>
        </IonText>
      )}
      {!validationValid && status === 'DRAFT' && (
        <IonText color="warning">
          <p>
            Attention : la fiche est invalide par rapport au catalogue actif (nouvelle publication de
            règles possible). Corrigez avant soumission.
          </p>
        </IonText>
      )}
    </div>
  );
}
