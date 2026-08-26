import React from 'react';
import { IonItem, IonLabel, IonInput, IonList } from '@ionic/react';

/** Fields for editing FR/EN labels on a catalog entry (used by catalog admin). */
export function EntryTranslationFields({
  label,
  description,
  onChange,
}: {
  label: string;
  description?: string;
  onChange: (next: { label: string; description?: string }) => void;
}) {
  return (
    <IonList>
      <IonItem>
        <IonLabel position="stacked">Label</IonLabel>
        <IonInput value={label} onIonInput={(e) => onChange({ label: String(e.detail.value ?? ''), description })} />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">Description</IonLabel>
        <IonInput
          value={description || ''}
          onIonInput={(e) => onChange({ label, description: String(e.detail.value ?? '') })}
        />
      </IonItem>
    </IonList>
  );
}
