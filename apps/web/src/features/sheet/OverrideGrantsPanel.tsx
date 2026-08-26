import React from 'react';
import { IonItem, IonLabel, IonList, IonText } from '@ionic/react';

export function OverrideGrantsPanel({
  grants,
}: {
  grants: Array<{ code: string; label: string; description?: string }>;
}) {
  if (!grants?.length) return null;
  return (
    <div className="ion-padding">
      <h3>Pouvoirs / overrides</h3>
      <IonText color="medium">
        <p style={{ fontSize: 13 }}>
          Alternatives raciales ou académiques — distinctes des sorts achetables du catalogue.
        </p>
      </IonText>
      <IonList>
        {grants.map((g) => (
          <IonItem key={g.code}>
            <IonLabel>
              <h2>{g.label}</h2>
              <p>{g.description || g.code}</p>
            </IonLabel>
          </IonItem>
        ))}
      </IonList>
    </div>
  );
}
