import Menu from '../components/Menu';
import React, { useState } from 'react';
import { IonContent, IonPage, useIonViewWillEnter } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import type { FairCounts, FairState } from '@kandorya/domain';
import { api } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';
import { FairForm } from '../features/pe/FairForm';
import { Initial, Masthead, statusLabel } from '../components/Chronicle';
import { useI18n } from '../features/i18n/I18nProvider';

type Summary = { id: string; name: string; status: string; rowVersion: number };

export default function SheetsPage() {
  const { profile, refreshProfile } = useAuth();
  const { t } = useI18n();
  const history = useHistory();
  const [items, setItems] = useState<Summary[]>();
  const [fairs, setFairs] = useState<FairState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useIonViewWillEnter(() => {
    setError('');
    setFairs(undefined);
    api<Summary[]>('/characters')
      .then(setItems)
      .catch(() => setError('Impossible de charger vos personnages.'));
    refreshProfile().catch(() => undefined);
  }, []);
  async function startCreation() {
    setBusy(true);
    setError('');
    try {
      setFairs(await api<FairState>('/pe/fairs'));
    } catch {
      setError('Impossible de charger vos participations. Réessayez.');
    } finally {
      setBusy(false);
    }
  }
  async function create(fairCounts: FairCounts) {
    setBusy(true);
    setError('');
    try {
      const created = await api<{ id: string }>('/characters', {
        method: 'POST',
        body: JSON.stringify({ name: 'Nouveau personnage', fairCounts }),
      });
      history.push('/sheets/' + created.id);
    } catch (e) {
      if ((e as { status?: number }).status === 409) {
        await startCreation();
        setError('Vos participations ont changé. Vérifiez les totaux avant de créer la fiche.');
      } else {
        setError('Création impossible. Vérifiez votre connexion et vos participations.');
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <IonPage>
      <Menu />
      <IonContent className="parchment">
        <Masthead title="Kandorya" subtitle={profile?.displayName} />
        <main className="wide">
          <section className="sec">
            <h2>
              <Initial
                text={fairs ? 'Nouvelle fiche · mes foires' : t('sheets.list', 'Mes fiches')}
              />
              {!fairs && <small>{profile?.peBalance} PE disponibles</small>}
            </h2>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            {fairs ? (
              <FairForm
                key={JSON.stringify(fairs.counts)}
                state={fairs}
                creating
                busy={busy}
                onSave={create}
                onCancel={() => {
                  setFairs(undefined);
                  setError('');
                }}
              />
            ) : (
              <>
                {!items && !error && <p role="status">Chargement…</p>}
                {items?.length === 0 && (
                  <p className="lead">
                    Créez votre premier personnage pour choisir sa race, ses archétypes et ses
                    compétences.
                  </p>
                )}
                <div className="cards roster">
                  {items?.map((c) => (
                    <button
                      key={c.id}
                      className="card"
                      onClick={() => history.push('/sheets/' + c.id)}
                    >
                      <b>{c.name}</b>
                      <span className="t">
                        {statusLabel(c.status)} · v{c.rowVersion}
                      </span>
                      <span className="pill">›</span>
                    </button>
                  ))}
                </div>
                <button className="btn p" disabled={busy} onClick={startCreation}>
                  {busy ? 'Chargement…' : t('sheets.create', 'Créer une fiche')}
                </button>
              </>
            )}
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
