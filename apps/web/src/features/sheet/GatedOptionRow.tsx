import React, { useState } from 'react';
import { IonCheckbox, IonIcon, IonItem, IonLabel, IonText, IonButton } from '@ionic/react';
import { informationCircleOutline } from 'ionicons/icons';

export type Blocker = { code: string; message: string };

export function GatedOptionRow({
  label,
  detail,
  checked,
  selectable,
  blockers,
  onToggle,
}: {
  label: string;
  detail?: string;
  checked: boolean;
  selectable: boolean;
  blockers: Blocker[];
  onToggle: () => void;
}) {
  const [showWhy, setShowWhy] = useState(false);
  /** Cannot newly select; already-checked invalid options stay operable to uncheck (FR-004i). */
  const cannotSelect = !selectable && !checked;

  return (
    <>
      <IonItem color={!selectable && checked ? 'warning' : undefined}>
        <IonCheckbox
          checked={checked}
          disabled={cannotSelect}
          onIonChange={() => {
            if (!cannotSelect) onToggle();
          }}
        />
        <IonLabel className="ion-margin-start">
          <h2>{label}</h2>
          {detail && <p>{detail}</p>}
          {!selectable && checked && (
            <p style={{ color: 'var(--ion-color-danger)', fontSize: 13, margin: '4px 0 0' }}>
              Sélection invalide — prérequis manquants
            </p>
          )}
        </IonLabel>
        {!selectable && (
          <IonButton
            slot="end"
            fill="clear"
            size="small"
            aria-label="Pourquoi ce choix est indisponible"
            onClick={() => setShowWhy((v) => !v)}
          >
            <IonIcon icon={informationCircleOutline} />
          </IonButton>
        )}
      </IonItem>
      {!selectable && showWhy && (
        <IonItem lines="none">
          <IonText color="medium">
            <p style={{ margin: '0 0 8px 48px', fontSize: 14 }}>
              <strong>{checked ? 'Pourquoi cette sélection est invalide :' : 'Prérequis manquants :'}</strong>
            </p>
            <ul style={{ margin: '0 0 12px 64px', padding: 0 }}>
              {(blockers.length ? blockers : [{ code: 'LOCKED', message: 'Non sélectionnable' }]).map(
                (b) => (
                  <li key={b.code}>{b.message}</li>
                ),
              )}
            </ul>
          </IonText>
        </IonItem>
      )}
    </>
  );
}
