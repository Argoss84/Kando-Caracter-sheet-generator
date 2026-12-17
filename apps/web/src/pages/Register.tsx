import React, { useEffect, useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { api } from '../api/client';
import { Initial, Masthead } from '../components/Chronicle';

export default function Register({ confirm = false }: { confirm?: boolean }) {
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('code'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [email, setEmail] = useState('');
  useEffect(() => {
    if (confirm) window.history.replaceState(window.history.state, '', '/confirmation');
  }, [confirm]);
  useEffect(() => {
    if (!cooldown) return;
    const id = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || cooldown) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    const displayName = String(form.get('displayName')).trim();
    setError('');
    if (confirm) {
      if (!displayName) return setError('Saisissez un nom de joueur.');
      if (new TextEncoder().encode(password).length > 72)
        return setError('Mot de passe trop long. Utilisez au maximum 72 octets.');
      if (password !== form.get('repeat'))
        return setError('Les deux mots de passe sont différents.');
    }
    setBusy(true);
    try {
      await api(confirm ? '/auth/confirm-email' : '/auth/register', {
        method: 'POST',
        body: JSON.stringify(confirm ? { token, displayName, password } : { email: email.trim() }),
      });
      setSent(true);
      if (!confirm) setCooldown(60);
    } catch (e) {
      const status = (e as { status?: number }).status;
      setError(
        status === 429
          ? 'Trop de tentatives. Réessayez dans une minute.'
          : status === 403
            ? 'Rouvrez votre invitation dans ce navigateur puis le lien reçu par e-mail.'
            : status === 400
              ? confirm
                ? 'Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien.'
                : 'Vérifiez votre adresse e-mail.'
              : 'Service indisponible. Réessayez dans quelques instants.',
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
              <Initial
                text={
                  sent
                    ? confirm
                      ? 'Compte activé'
                      : 'Consultez vos e-mails'
                    : confirm
                      ? 'Confirmer mon adresse'
                      : 'Créer un compte'
                }
              />
            </h2>
            {confirm ? (
              sent ? (
                <p role="status">
                  Votre adresse est confirmée. Vous pouvez vous connecter avec votre mot de passe.
                </p>
              ) : !token ? (
                <p role="alert">
                  Lien incomplet. Rouvrez l’e-mail de confirmation ou demandez un nouveau lien.
                </p>
              ) : (
                <>
                  <label className="f">
                    Nom du joueur
                    <input name="displayName" autoComplete="nickname" required maxLength={80} />
                  </label>
                  <label className="f">
                    Mot de passe (12 caractères minimum)
                    <input
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={72}
                      required
                    />
                  </label>
                  <label className="f">
                    Confirmer le mot de passe
                    <input name="repeat" type="password" autoComplete="new-password" required />
                  </label>
                  <button className="btn p" disabled={busy}>
                    {busy ? 'Activation…' : 'Activer mon compte'}
                  </button>
                </>
              )
            ) : sent ? (
              <>
                <p role="status">
                  Si <strong>{email}</strong> est disponible, un lien vous sera envoyé. Ouvrez-le
                  dans ce navigateur sous 30 minutes pour choisir votre mot de passe.
                </p>
                <p>
                  Vérifiez vos courriers indésirables. Si vous avez déjà un compte, connectez-vous.
                </p>
                <button className="btn s" disabled={busy || cooldown > 0}>
                  Renvoyer le lien{cooldown > 0 ? ' (' + cooldown + ' s)' : ''}
                </button>
                <button
                  className="btn s"
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setCooldown(0);
                    setError('');
                  }}
                >
                  Modifier l’adresse
                </button>
              </>
            ) : (
              <>
                <p>
                  Vous recevrez un lien de confirmation pour choisir votre nom de joueur et votre
                  mot de passe.
                </p>
                <label className="f">
                  Adresse e-mail
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <button className="btn p" disabled={busy}>
                  {busy ? 'Envoi…' : 'Recevoir mon lien de confirmation'}
                </button>
              </>
            )}
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            {confirm && !sent && (!token || error) && (
              <a className="account-link" href="/inscription">
                Demander un nouveau lien
              </a>
            )}
            <a className="account-link" href="/login">
              {sent && confirm ? 'Se connecter' : 'Retour à la connexion'}
            </a>
          </form>
        </main>
      </IonContent>
    </IonPage>
  );
}
