import React, { useState } from 'react';
import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
  IonHeader,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const history = useHistory();
  const [email, setEmail] = useState('player@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  const onSubmit = async () => {
    try {
      setError('');
      await login(email, password);
      history.replace('/sheets');
    } catch {
      setError('Identifiants invalides');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Kandorya — Connexion</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonList>
          <IonItem>
            <IonLabel position="stacked">Email</IonLabel>
            <IonInput value={email} onIonInput={(e) => setEmail(String(e.detail.value ?? ''))} />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">Mot de passe</IonLabel>
            <IonInput
              type="password"
              value={password}
              onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}
            />
          </IonItem>
        </IonList>
        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}
        <IonButton expand="block" onClick={onSubmit}>
          Se connecter
        </IonButton>
        <IonText color="medium">
          <p>Demo: player@example.com / password123</p>
        </IonText>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;
