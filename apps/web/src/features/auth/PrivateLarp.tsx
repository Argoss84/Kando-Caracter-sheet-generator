import React, { useEffect, useRef, useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { api, setTokens } from '../../api/client';
import Menu from '../../components/Menu';
import { Initial, Masthead } from '../../components/Chronicle';
import { useAuth } from './AuthContext';

const base = '/auth/private-larp';
const flowKey = 'privateLarpFlow';
type Flow = { state: string; verifier: string; accountId: string | null };
type Verification = { label: string; confirmation: string };
const post = <T,>(path: string, data = {}) =>
  api<T>(base + path, { method: 'POST', body: JSON.stringify(data) });

const errors: Record<string, string> = {
  PRIVATE_LARP_NOT_LINKED:
    'Ce compte Private Larp n’est pas relié. Connectez-vous avec vos identifiants Kandorya, puis ouvrez Paramètres pour le relier.',
  PRIVATE_LARP_CONFLICT: 'L’un de ces comptes est déjà relié. La liaison existante est conservée.',
  PRIVATE_LARP_PASSWORD: 'Mot de passe Kandorya incorrect.',
  PRIVATE_LARP_PENDING: 'Private Larp n’a pas encore approuvé ce compte membre.',
  PRIVATE_LARP_EXPIRED: 'Cette demande a expiré ou a déjà été utilisée. Recommencez la connexion.',
  PRIVATE_LARP_DISABLED: 'La connexion Private Larp n’est pas encore activée.',
  PRIVATE_LARP_LIMIT: 'Trop de tentatives. Réessayez dans une minute.',
};

function explain(error: unknown) {
  const err = error as {
    status?: number;
    body?: { error?: { message?: string }; message?: string };
  };
  const key = err.body?.error?.message || err.body?.message || '';
  return (
    errors[key] ||
    (err.status === 401
      ? 'Votre session a expiré. Reconnectez-vous à Kandorya.'
      : 'Connexion à Private Larp impossible. Réessayez plus tard.')
  );
}

export function PrivateLarpButton({
  link = false,
  disabled = false,
}: {
  link?: boolean;
  disabled?: boolean;
}) {
  const { profile } = useAuth();
  const [origin, setOrigin] = useState<string | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    api<{ origin: string | null }>(base + '/config')
      .then((r) => setOrigin(r.origin))
      .catch(() => setError('Service Private Larp indisponible.'));
  }, []);

  async function start() {
    setBusy(true);
    setError('');
    try {
      const { state, verifier, url } = await post<Flow & { url: string }>(
        link ? '/link/start' : '/start',
      );
      const flow: Flow = { state, verifier, accountId: link && profile ? profile.id : null };
      sessionStorage.setItem(flowKey, JSON.stringify(flow));
      window.location.assign(url);
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  }

  return (
    <div className="private-larp">
      <button
        className="btn s"
        type="button"
        onClick={start}
        disabled={disabled || busy || origin !== window.location.origin}
      >
        {busy
          ? 'Redirection…'
          : link
            ? 'Relier mon compte Private Larp'
            : 'Se connecter avec Private Larp'}
      </button>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : (
        <p>
          {origin === null
            ? errors.PRIVATE_LARP_DISABLED
            : origin && origin !== window.location.origin
              ? 'Cette adresse de Kandorya n’est pas autorisée pour Private Larp.'
              : link
                ? 'Vous serez redirigé vers Private Larp, puis vous confirmerez la liaison ici.'
                : 'Première connexion ? Reliez votre compte dans les paramètres de Kandorya.'}
        </p>
      )}
    </div>
  );
}

function ConfirmLink({ verified, cancel }: { verified?: Verification; cancel: () => void }) {
  const { profile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get('password'));
    event.currentTarget.reset();
    setBusy(true);
    setError('');
    try {
      if (verified) await post('/link', { password, confirmation: verified.confirmation });
      else await post('/unlink', { password });
      window.location.replace('/settings');
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      {verified ? (
        <p>
          Relier le membre Private Larp <strong>{verified.label}</strong> au compte Kandorya{' '}
          <strong>{profile?.email}</strong> ?
        </p>
      ) : (
        <p>
          Vous devrez vous connecter à Kandorya avec votre adresse e-mail et votre mot de passe. Vos
          fiches seront conservées.
        </p>
      )}
      <input type="hidden" name="username" value={profile?.email || ''} autoComplete="username" />
      <label className="f">
        Mot de passe Kandorya
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="acts">
        <button className="btn p" disabled={busy}>
          {verified ? 'Confirmer la liaison' : 'Confirmer la dissociation'}
        </button>
        <button type="button" className="btn s" disabled={busy} onClick={cancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}

export function PrivateLarpSettings() {
  const { profile } = useAuth();
  const [unlinking, setUnlinking] = useState(false);
  return (
    <section className="sec private-settings">
      <h2>
        <Initial text="Private Larp" />
      </h2>
      {profile?.privateLarpLinked ? (
        <>
          <p>
            Compte relié. Vous pouvez vous connecter avec Private Larp ou vos identifiants Kandorya.
          </p>
          {unlinking ? (
            <ConfirmLink cancel={() => setUnlinking(false)} />
          ) : (
            <button className="btn s" onClick={() => setUnlinking(true)}>
              Dissocier mon compte Private Larp
            </button>
          )}
        </>
      ) : (
        <PrivateLarpButton link />
      )}
    </section>
  );
}

export function PrivateLarpCallback() {
  const { profile, loading } = useAuth();
  const started = useRef(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState<Verification>();
  const back = () => window.location.replace(profile ? '/settings' : '/login');

  useEffect(() => {
    if (loading || started.current) return;
    started.current = true;
    async function finish() {
      const parts = new URLSearchParams(window.location.hash.slice(1));
      window.history.replaceState(window.history.state, '', window.location.pathname);
      const saved = sessionStorage.getItem(flowKey);
      sessionStorage.removeItem(flowKey);
      const flow: Flow | null = saved && JSON.parse(saved);
      const code = parts.get('code');
      if (!flow || flow.state !== parts.get('state') || flow.accountId !== (profile?.id ?? null)) {
        setError(errors.PRIVATE_LARP_EXPIRED);
        return;
      }
      if (!code || parts.has('error')) {
        setError('Connexion Private Larp annulée ou refusée.');
        return;
      }
      const payload = { code, state: flow.state, verifier: flow.verifier };
      if (flow.accountId) {
        setVerified(await post<Verification>('/link/verify', payload));
      } else {
        const tokens = await post<{ accessToken: string; refreshToken: string }>('/login', payload);
        setTokens(tokens.accessToken, tokens.refreshToken);
        window.location.replace('/sheets');
      }
    }
    finish().catch((e) => setError(explain(e)));
  }, [loading, profile]);

  return (
    <IonPage>
      {profile && <Menu title="Liaison de compte" />}
      <IonContent className="parchment">
        {!profile && <Masthead title="Kandorya" subtitle="Connexion avec Private Larp" />}
        <main className="wide login">
          <section className="sec">
            <h2>
              <Initial text="Private Larp" />
            </h2>
            {error ? (
              <>
                <p className="error" role="alert">
                  {error}
                </p>
                <button type="button" className="btn s" onClick={back}>
                  {profile ? 'Retour aux paramètres' : 'Retour à la connexion'}
                </button>
              </>
            ) : verified ? (
              <ConfirmLink verified={verified} cancel={back} />
            ) : (
              <p role="status">Vérification du compte Private Larp…</p>
            )}
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
