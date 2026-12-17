import React, { useState } from 'react';
import { IonContent, IonPage, useIonViewWillEnter } from '@ionic/react';
import { fairKeys, type FairCounts, type FairState } from '@kandorya/domain';
import { api } from '../api/client';
import Menu from '../components/Menu';
import { Initial } from '../components/Chronicle';
import { useAuth } from '../features/auth/AuthContext';
import { FairForm } from '../features/pe/FairForm';

type Entry = {
  id: string;
  deltaPe: number;
  reasonCode: string;
  createdAt: string;
  fairCounts?: FairCounts | null;
};

function reason(entry: Entry) {
  const counts = entry.fairCounts;
  if (!counts)
    return entry.reasonCode === 'GRANT' ? 'Ajustement de l’organisation' : entry.reasonCode;
  const labels = {
    summer: counts.summer === 1 ? 'grande foire' : 'grandes foires',
    interYears: counts.interYears === 1 ? 'année avec InterKando' : 'années avec InterKando',
    early2011: 'en 2011–2012',
    early2012: 'en 2012–2013',
    early2013: 'en 2013–2014',
  };
  return fairKeys
    .filter((k) => counts[k])
    .map((k) => counts[k] + ' ' + labels[k])
    .join(' · ');
}

export default function PePage() {
  const { profile, refreshProfile } = useAuth();
  const [fairs, setFairs] = useState<FairState>();
  const [journal, setJournal] = useState<Entry[]>([]);
  const [accountId, setAccountId] = useState('');
  const [delta, setDelta] = useState(5);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const canGrant = profile?.roles.some((role) =>
    ['ORGANIZER', 'SUPER_ADMIN', 'RULE_ADMIN'].includes(role),
  );

  async function load() {
    try {
      const [state, entries] = await Promise.all([
        api<FairState>('/pe/fairs'),
        api<Entry[]>('/pe/journal'),
      ]);
      setFairs(state);
      setJournal(entries);
      refreshProfile().catch(() => undefined);
    } catch {
      setError('Impossible d’actualiser le journal. Vérifiez votre connexion.');
    }
  }

  useIonViewWillEnter(() => {
    setMsg('');
    setError('');
    setFairs(undefined);
    load();
  }, []);

  async function save(counts?: FairCounts) {
    setBusy(true);
    setMsg('');
    setError('');
    try {
      if (counts) {
        const saved = await api<FairState & { deltaPe: number }>('/pe/fairs', {
          method: 'PUT',
          body: JSON.stringify(counts),
        });
        setFairs(saved);
        setMsg(`Participations enregistrées. Gain de ${saved.deltaPe} PE.`);
      } else {
        await api('/pe/journal', {
          method: 'POST',
          body: JSON.stringify({
            accountId: accountId.trim(),
            deltaPe: delta,
            reasonCode: 'GRANT',
          }),
        });
        setMsg('Ajustement enregistré.');
      }
      await load();
    } catch (e) {
      if (counts && (e as { status?: number }).status === 409) {
        setError('Vos participations ont changé. Vérifiez les totaux et réessayez.');
        await load();
      } else {
        setError(
          counts
            ? 'Vérifiez vos participations et votre connexion avant de réessayer.'
            : 'Ajustement impossible. Vérifiez le compte et le montant.',
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <IonPage>
      <Menu title="Points d’expérience" />
      <IonContent className="parchment">
        <main className="wide">
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {!fairs && !error && <p role="status">Chargement…</p>}
          {fairs && (
            <>
              <section className="sec">
                <h2>
                  <Initial text="Mes participations" />
                </h2>
                <FairForm
                  key={JSON.stringify(fairs.counts)}
                  state={fairs}
                  creating={false}
                  busy={busy}
                  onSave={save}
                />
                {msg && <p role="status">{msg}</p>}
              </section>
              <section className="sec">
                <h2>
                  <Initial text="Journal des PE" />
                </h2>
                {!journal.length && <p className="lead">Aucun mouvement enregistré.</p>}
                {journal.map((entry) => (
                  <article className="review-line" key={entry.id}>
                    <div>
                      <strong>{reason(entry)}</strong>
                      <small>{new Date(entry.createdAt).toLocaleString('fr-FR')}</small>
                    </div>
                    <b>
                      {entry.deltaPe > 0 ? '+' : ''}
                      {entry.deltaPe} PE
                    </b>
                  </article>
                ))}
              </section>
            </>
          )}
          {canGrant && (
            <section className="sec">
              <h2>
                <Initial text="Ajustement par l’organisation" />
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
              >
                <div className="grid2">
                  <label className="f">
                    Identifiant du compte
                    <input
                      required
                      value={accountId}
                      onChange={(e) => setAccountId(e.target.value)}
                    />
                  </label>
                  <label className="f">
                    Variation en PE
                    <input
                      required
                      type="number"
                      step="any"
                      value={delta}
                      onChange={(e) => setDelta(Number(e.target.value))}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="btn s"
                  disabled={busy || !delta || !accountId.trim()}
                >
                  Appliquer l’ajustement
                </button>
              </form>
            </section>
          )}
        </main>
      </IonContent>
    </IonPage>
  );
}
