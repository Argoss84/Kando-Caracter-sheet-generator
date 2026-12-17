import Menu from '../components/Menu';
import React from 'react';
import { IonContent, IonPage, IonList } from '@ionic/react';
import { LocalePicker } from '../features/i18n/LocalePicker';
import { SyncStatus } from '../offline/SyncStatus';
import { PrivateLarpSettings } from '../features/auth/PrivateLarp';
import { ChangePassword } from '../features/auth/ChangePassword';

const SettingsPage: React.FC = () => (
  <IonPage>
    <Menu title="Paramètres" />
    <IonContent>
      <div className="parchment">
        <ChangePassword />
        <PrivateLarpSettings />
      </div>
      <IonList>
        <LocalePicker />
      </IonList>
      <SyncStatus />
    </IonContent>
  </IonPage>
);

export default SettingsPage;
