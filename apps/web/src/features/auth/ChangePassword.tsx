import React, { useState } from 'react';
import { api } from '../../api/client';
import { Initial } from '../../components/Chronicle';
import { useAuth } from './AuthContext';

export function ChangePassword() {
  const { profile, logout } = useAuth();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const currentPassword = String(fields.get('currentPassword'));
    const newPassword = String(fields.get('newPassword'));
    if (newPassword !== fields.get('repeatPassword'))
      return setError('Les deux mots de passe sont différents.');
    if (newPassword === currentPassword) return setError('Choisissez un nouveau mot de passe.');
    if (new TextEncoder().encode(newPassword).length > 72)
      return setError('Le mot de passe est trop long. Utilisez au maximum 72 octets.');
    setSaving(true);
    setError('');
    try {
      await api('/auth/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setChanged(true);
      logout();
      window.location.replace('/login?password=changed');
    } catch (e) {
      const code = (e as { status?: number }).status;
      setError(
        code === 401
          ? 'Mot de passe actuel incorrect ou session expirée.'
          : code === 429
            ? 'Trop de tentatives. Réessayez dans une minute.'
            : 'Changement impossible. Réessayez.',
      );
      setSaving(false);
    }
  }
  return (
    <section className="sec private-settings">
      <h2>
        <Initial text="Mon compte" />
      </h2>
      <p>
        {profile?.displayName} · {profile?.email}
      </p>
      {changed ? (
        <p role="status">Mot de passe modifié.</p>
      ) : !open ? (
        <button className="btn s" onClick={() => setOpen(true)}>
          Changer mon mot de passe
        </button>
      ) : (
        <form onSubmit={submit}>
          <input
            type="hidden"
            name="username"
            value={profile?.email || ''}
            autoComplete="username"
          />
          <label className="f">
            Mot de passe actuel
            <input
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <label className="f">
            Nouveau mot de passe (12 caractères minimum)
            <input
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={72}
              required
            />
          </label>
          <label className="f">
            Confirmer le nouveau mot de passe
            <input name="repeatPassword" type="password" autoComplete="new-password" required />
          </label>
          <p>Cette modification vous déconnectera sur tous vos appareils.</p>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="acts">
            <button className="btn p" disabled={saving}>
              Enregistrer le mot de passe
            </button>
            <button
              className="btn s"
              type="button"
              disabled={saving}
              onClick={() => {
                setOpen(false);
                setError('');
              }}
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
