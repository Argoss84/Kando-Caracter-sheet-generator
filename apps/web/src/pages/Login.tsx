import React, { useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { PrivateLarpButton } from '../features/auth/PrivateLarp';
import { Initial, Masthead } from '../components/Chronicle';

export default function LoginPage() {
  const { login } = useAuth();
  const history = useHistory();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      await login(String(data.get('email')).trim(), String(data.get('password')));
      history.replace('/sheets');
    } catch (e) {
      setError(
        (e as { status?: number }).status === 401
          ? 'Adresse ou mot de passe incorrect.'
          : 'Connexion impossible. Vérifiez que le serveur est disponible.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <IonPage>
      <IonContent className="parchment">
        <Masthead title="Kandorya" subtitle="Création et suivi de personnages" />
        <main className="wide login">
          <form className="sec" onSubmit={submit}>
            <h2>
              <Initial text="Connexion" />
            </h2>
            {new URLSearchParams(window.location.search).get('password') === 'changed' && (
              <p role="status">
                Mot de passe modifié. Reconnectez-vous avec le nouveau mot de passe.
              </p>
            )}
            <label className="f">
              Adresse e-mail
              <input name="email" type="email" autoComplete="username" required />
            </label>
            <label className="f">
              Mot de passe
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn p" disabled={busy}>
              {busy ? 'Connexion…' : 'Se connecter'}
            </button>
            <a className="account-link" href="/inscription">
              Créer un compte
            </a>
            <PrivateLarpButton disabled={busy} />
          </form>
        </main>
      </IonContent>
    </IonPage>
  );
}
