import React from 'react';
import { IonButton, IonItem, IonLabel, IonList, IonText } from '@ionic/react';
import { api } from '../../api/client';

/** Minimal teacher hours validation helper (uses same hours endpoint). */
export function HoursValidation({
  characterId,
  disciplineCode,
}: {
  characterId: string;
  disciplineCode: string;
}) {
  const [msg, setMsg] = React.useState('');
  const validate = async () => {
    try {
      await api(`/academy/characters/${characterId}/hours`, {
        method: 'POST',
        body: JSON.stringify({ disciplineCode, hours: 1, note: 'validated' }),
      });
      setMsg('Heure validée');
    } catch {
      setMsg('Échec validation');
    }
  };
  return (
    <IonList>
      <IonItem>
        <IonLabel>
          Valider une heure ({disciplineCode})
          <IonButton size="small" className="ion-margin-start" onClick={validate}>
            Valider
          </IonButton>
          {msg && (
            <IonText>
              <p>{msg}</p>
            </IonText>
          )}
        </IonLabel>
      </IonItem>
    </IonList>
  );
}
