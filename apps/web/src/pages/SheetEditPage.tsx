import Menu from '../components/Menu';
import React from 'react';
import { IonContent, IonPage, useIonViewWillEnter } from '@ionic/react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { SheetEditor } from '../features/sheet/SheetEditor';

export default function SheetEditPage() {
  const { id } = useParams<{ id: string }>();
  const { refreshProfile } = useAuth();
  useIonViewWillEnter(() => {
    // PE can change while the player is choosing a character. Keep the cached balance offline.
    refreshProfile().catch(() => undefined);
  });
  return (
    <IonPage>
      <Menu />
      <IonContent className="parchment">
        <SheetEditor key={id} id={id} />
      </IonContent>
    </IonPage>
  );
}
