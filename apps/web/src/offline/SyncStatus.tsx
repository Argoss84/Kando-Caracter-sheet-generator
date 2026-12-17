import React, { useEffect, useState } from 'react';
import { IonBadge, IonButton } from '@ionic/react';
import { flushOutbox, type SyncConflict } from './outbox';
import { ConflictModal } from './ConflictModal';

export function SyncStatus({ onSynced }: { onSynced?: () => void }) {
  const [online, setOnline] = useState(navigator.onLine);
  const [conflict, setConflict] = useState<SyncConflict | null>(null);
  const [info, setInfo] = useState('');

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    if (!online) return;
    flushOutbox()
      .then((r) => {
        if (r.conflicts[0]) setConflict(r.conflicts[0]);
        if (r.accepted) {
          setInfo('Modifications synchronisées');
          onSynced?.();
        }
      })
      .catch(() => setInfo('Sync en échec'));
  }, [online, onSynced]);

  return (
    <div className="ion-padding-start ion-padding-end">
      <IonBadge color={online ? undefined : 'medium'}>
        {online ? 'En ligne' : 'Hors ligne'}
      </IonBadge>
      {online && (
        <IonButton
          size="small"
          fill="clear"
          onClick={() =>
            flushOutbox()
              .then((r) => {
                if (r.conflicts[0]) setConflict(r.conflicts[0]);
                if (r.accepted) onSynced?.();
                setInfo(r.conflicts.length ? 'Conflit à résoudre' : 'À jour');
              })
              .catch(() => setInfo('Synchronisation impossible'))
          }
        >
          Synchroniser
        </IonButton>
      )}
      {info && <small> {info}</small>}
      <ConflictModal
        conflict={conflict}
        onDone={() => {
          setConflict(null);
          onSynced?.();
        }}
      />
    </div>
  );
}
