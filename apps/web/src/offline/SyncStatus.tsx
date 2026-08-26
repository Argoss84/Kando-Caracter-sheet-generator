import React, { useEffect, useState } from 'react';
import { IonBadge, IonButton } from '@ionic/react';
import { flushOutbox, type SyncConflict } from './outbox';
import { ConflictModal } from './ConflictModal';

export function SyncStatus() {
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
        if (r.accepted) setInfo(`Sync: ${r.accepted} accepté(s)`);
      })
      .catch(() => setInfo('Sync en échec'));
  }, [online]);

  return (
    <div className="ion-padding-start ion-padding-end">
      <IonBadge color={online ? 'success' : 'medium'}>{online ? 'En ligne' : 'Hors ligne'}</IonBadge>
      {online && (
        <IonButton
          size="small"
          fill="clear"
          onClick={() =>
            flushOutbox().then((r) => {
              if (r.conflicts[0]) setConflict(r.conflicts[0]);
              setInfo(`Sync: ${r.accepted} ok, ${r.conflicts.length} conflit(s)`);
            })
          }
        >
          Synchroniser
        </IonButton>
      )}
      {info && <small> {info}</small>}
      <ConflictModal conflict={conflict} onDone={() => setConflict(null)} />
    </div>
  );
}
