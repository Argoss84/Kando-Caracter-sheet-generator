import React, { useEffect, useState } from 'react';
import { IonContent, IonPage, useIonViewWillEnter } from '@ionic/react';
import { api } from '../api/client';
import Menu from '../components/Menu';
import { Initial } from '../components/Chronicle';
import { useAuth } from '../features/auth/AuthContext';
import './users.css';

type Member = { id: string; email: string; displayName: string; status: string; roles: string[] };
type Role = { code: string; label: string };
type Directory = { users: Member[]; roles: Role[]; hasNext: boolean };
const names: Record<string, string> = {
  PLAYER: 'Joueur',
  ORGANIZER: 'Organisateur',
  RULE_ADMIN: 'Responsable des règles',
  SUPER_ADMIN: 'Administrateur',
  RECTOR: 'Recteur',
  GRAND_MASTER: 'Grand maître',
  MASTER: 'Maître',
  TEACHER: 'Enseignant',
};
function roleName(code: string, roles: Role[]) {
  return names[code] || roles.find((r) => r.code === code)?.label || code;
}

function RoleEditor({
  member,
  roles,
  done,
}: {
  member: Member;
  roles: Role[];
  done: (updated?: string[]) => void;
}) {
  const [values, setValues] = useState(member.roles);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const changed =
    values.length !== member.roles.length || values.some((code) => !member.roles.includes(code));
  const granting = values.includes('SUPER_ADMIN') && !member.roles.includes('SUPER_ADMIN');
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!changed || !values.length || saving || (granting && !confirmed)) return;
    setSaving(true);
    try {
      const data = await api<{ roles: string[] }>('/admin/users/' + member.id + '/roles', {
        method: 'PUT',
        body: JSON.stringify({ roles: values, expected: member.roles }),
      });
      done(data.roles);
    } catch (e) {
      const status = (e as { status?: number }).status;
      setError(
        status === 409
          ? 'Les rôles ont changé entre-temps. Actualisez la liste avant de recommencer.'
          : status === 403 || status === 401
            ? 'Accès refusé. Vérifiez votre session et vos droits.'
            : 'Enregistrement impossible. Réessayez.',
      );
      setSaving(false);
    }
  }
  return (
    <form className="role-editor" onSubmit={submit}>
      <fieldset disabled={saving}>
        <legend>Rôles globaux de {member.displayName}</legend>
        <div className="role-choices">
          {roles.map(({ code }) => (
            <label key={code}>
              <input
                type="checkbox"
                checked={values.includes(code)}
                onChange={(event) => {
                  setConfirmed(false);
                  setValues(
                    event.target.checked ? [...values, code] : values.filter((v) => v !== code),
                  );
                }}
              />
              {roleName(code, roles)}
            </label>
          ))}
        </div>
        {!values.length && <p className="error">Conservez au moins un rôle.</p>}
        {granting && (
          <label className="note">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            Je confirme que {member.email} pourra modifier les rôles des autres utilisateurs et
            administrer tout le site.
          </label>
        )}
      </fieldset>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="acts">
        <button
          className="btn p"
          disabled={saving || !changed || !values.length || (granting && !confirmed)}
        >
          {saving ? 'Enregistrement…' : 'Enregistrer les rôles'}
        </button>
        <button type="button" className="btn s" disabled={saving} onClick={() => done()}>
          Annuler
        </button>
      </div>
    </form>
  );
}

export default function Users() {
  const { profile } = useAuth();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Directory>();
  const [editing, setEditing] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  useIonViewWillEnter(() => {
    setRevision((v) => v + 1);
  }, []);
  useEffect(() => {
    let active = true;
    setData(undefined);
    setError('');
    setEditing('');
    setNotice('');
    const timer = window.setTimeout(() => {
      api<Directory>('/admin/users?q=' + encodeURIComponent(query.trim()) + '&page=' + page)
        .then((result) => {
          if (active) setData(result);
        })
        .catch(() => {
          if (active) setError('Liste indisponible. Vérifiez vos droits ou reconnectez-vous.');
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, page, revision]);
  return (
    <IonPage>
      <Menu title="Utilisateurs" />
      <IonContent className="parchment">
        <main className="wide directory">
          <section className="sec">
            <h2>
              <Initial text="Gestion des rôles" />
            </h2>
            <p>
              Les droits s’appliquent dès l’enregistrement. Chaque modification est inscrite dans le
              journal d’audit.
            </p>
            <div className="member-search">
              <label className="f">
                Rechercher un utilisateur
                <input
                  type="search"
                  value={query}
                  maxLength={254}
                  placeholder="Nom ou adresse e-mail"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
              <button className="btn s" onClick={() => setRevision((v) => v + 1)}>
                Actualiser
              </button>
            </div>
            {error ? (
              <p role="alert" className="error">
                {error}
              </p>
            ) : (
              <p role="status">
                {!data
                  ? 'Chargement…'
                  : notice || (!data.users.length ? 'Aucun utilisateur trouvé.' : '')}
              </p>
            )}
            {data?.users.map((member) => (
              <article key={member.id}>
                <div className="member-line">
                  <div>
                    <strong>{member.displayName}</strong>
                    <div>{member.email}</div>
                  </div>
                  <div className="member-tags">
                    {member.roles.map((code) => (
                      <span key={code}>{roleName(code, data.roles)}</span>
                    ))}
                  </div>
                  {profile?.id === member.id ? (
                    <small>Votre compte</small>
                  ) : member.status !== 'ACTIVE' ? (
                    <small>Compte inactif</small>
                  ) : (
                    editing !== member.id && (
                      <button
                        className="btn s"
                        onClick={() => {
                          setNotice('');
                          setEditing(member.id);
                        }}
                      >
                        Modifier les rôles
                      </button>
                    )
                  )}
                </div>
                {editing === member.id && (
                  <RoleEditor
                    member={member}
                    roles={data.roles}
                    done={(updated) => {
                      if (updated) {
                        setData({
                          ...data,
                          users: data.users.map((m) =>
                            m.id === member.id ? { ...m, roles: updated } : m,
                          ),
                        });
                        setNotice('Rôles enregistrés pour ' + member.displayName + '.');
                      }
                      setEditing('');
                    }}
                  />
                )}
              </article>
            ))}
            {data && (page > 1 || data.hasNext) && (
              <div className="acts">
                <button className="btn s" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Précédent
                </button>
                <span>Page {page}</span>
                <button
                  className="btn s"
                  disabled={!data.hasNext}
                  onClick={() => setPage(page + 1)}
                >
                  Suivant
                </button>
              </div>
            )}
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
