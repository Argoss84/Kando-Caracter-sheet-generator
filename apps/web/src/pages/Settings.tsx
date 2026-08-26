import React from 'react';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonList,
} from '@ionic/react';
import { LocalePicker } from '../features/i18n/LocalePicker';
import { SyncStatus } from '../offline/SyncStatus';

const SettingsPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton defaultHref="/sheets" />
        </IonButtons>
        <IonTitle>Paramètres</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <IonList>
        <LocalePicker />
      </IonList>
      <SyncStatus />
    </IonContent>
  </IonPage>
);

export default SettingsPage;
