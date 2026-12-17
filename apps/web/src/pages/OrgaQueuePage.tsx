import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IonContent, IonPage, useIonViewWillEnter } from '@ionic/react';
import { ARCANE_LABELS } from '@kandorya/domain';
import Menu from '../components/Menu';
import { Initial, statusLabel } from '../components/Chronicle';
import { AcademyReviews } from '../features/academy/AcademyReviews';
import { disciplineName, type Enrollment } from '../features/academy/AcademyPanel';
import { Summary } from '../features/sheet/Summary';
import { PaperSheet } from '../features/sheet/PaperSheet';
import { sheetModel, type Entry, type Detail } from '../features/sheet/sheetModel';
import { api } from '../api/client';

type QueueItem = {
  id: string;
  name: string;
  ownerEmail: string;
  ownerName: string;
  status: string;
};
type Inspection = { detail: Detail; entries: Entry[]; ownerName: string; ownerEmail: string };
type Decision = 'APPROVE' | 'REJECT' | 'DEAD' | 'WITHDRAWN';

function Inspect({
  id,
  close,
  done,
}: {
  id: string;
  close: () => void;
  done: (message: string) => void;
}) {
  const [data, setData] = useState<Inspection & { enrollments: Enrollment[] }>();
  const [reason, setReason] = useState('');
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [paper, setPaper] = useState(false);
  useEffect(() => {
    let current = true;
    Promise.all([
      api<Inspection>('/characters/' + id + '/inspection'),
      api<Enrollment[]>('/academy/characters/' + id + '/enrollments'),
    ])
      .then(([sheet, enrollments]) => {
        if (current) setData({ ...sheet, enrollments });
      })
      .catch(() => {
        if (current) setMessage('Fiche indisponible. Actualisez la file.');
      });
    return () => {
      current = false;
    };
  }, [id]);
  const back = (
    <button className="btn s" disabled={busy} onClick={close}>
      ← Retour à la file
    </button>
  );
  if (!data)
    return (
      <div className="wide">
        {back}
        <p role="status">{message || 'Chargement de la fiche…'}</p>
      </div>
    );
  const { detail, entries, ownerName, ownerEmail } = data;
  const model = sheetModel(detail, entries);
  const budget = detail.peBalance ?? 0;
  const submitted = detail.status === 'SUBMITTED';
  const proposed = !!detail.academyPlan?.length;
  const enrollments: Enrollment[] = proposed
    ? (detail.proposedEnrollments || []).map((e) => ({ ...e, id: e.disciplineCode }))
    : data.enrollments;
  async function decide(decision: Decision) {
    if (busy) return;
    if (
      (decision === 'DEAD' || decision === 'WITHDRAWN') &&
      !window.confirm(
        decision === 'DEAD'
          ? 'Déclarer la mort de ce personnage et révoquer ses arcanes ?'
          : 'Retirer ce personnage du jeu ?',
      )
    )
      return;
    setBusy(true);
    setMessage('');
    try {
      await api('/characters/' + id + (submitted ? '/review' : '/lifecycle'), {
        method: 'POST',
        body: JSON.stringify(
          submitted
            ? {
                decision,
                reason: decision === 'REJECT' ? reason.trim() : undefined,
                rowVersion: detail.rowVersion,
                confirmAcademies: checked,
              }
            : { status: decision },
        ),
      });
      done(
        detail.name +
          ' · ' +
          {
            APPROVE: 'Fiche validée',
            REJECT: 'Fiche renvoyée au joueur',
            DEAD: 'Mort enregistrée',
            WITHDRAWN: 'Personnage retiré',
          }[decision],
      );
    } catch {
      setMessage(
        'Décision non enregistrée. Revenez à la file pour vérifier la version et le statut.',
      );
      setBusy(false);
    }
  }
  return (
    <>
      <div className="wide review-head">
        {back}
        <button className="btn s" onClick={() => setPaper(!paper)}>
          {paper ? 'Revenir à l’examen' : 'Voir la fiche papier'}
        </button>
      </div>
      {paper ? (
        <PaperSheet model={model} player={ownerName} budget={budget} enrollments={enrollments} />
      ) : (
        <div className="wrap">
          <main>
            <section className="sec">
              <h2>
                <Initial text={detail.name} />
                <small>
                  {statusLabel(detail.status)} · v{detail.rowVersion}
                </small>
              </h2>
              <p>
                {ownerName} · {ownerEmail}
              </p>
              <p className="note">
                {detail.validation.valid
                  ? 'Fiche conforme aux règles du catalogue.'
                  : 'Des choix sont à corriger.'}{' '}
                {detail.validation.costPe} PE utilisés sur {budget}.
              </p>
              {(
                [
                  ['Race', model.race],
                  ['Archétypes', model.arch],
                  ['Compétences', model.skills],
                  ['Sorts', model.spells],
                ] as [string, typeof model.race][]
              ).map(
                ([label, rows]) =>
                  rows.length > 0 && (
                    <div key={label} className="cat">
                      <h3>{label}</h3>
                      {rows.map((r) => (
                        <div className="review-line" key={r.code}>
                          <div>
                            <strong>{r.label}</strong>
                            {r.academic && ' · Académie'}
                            <small>{model.entries.get(r.code)?.description}</small>
                          </div>
                          <b>{r.gift ? 'Offert' : (r.cost ?? '—') + ' PE'}</b>
                        </div>
                      ))}
                    </div>
                  ),
              )}
              {model.powers.map((p) => (
                <p key={p.code}>
                  <b>{p.label}</b> {p.description}
                </p>
              ))}
            </section>
            <section className="sec">
              <h2>
                <Initial text={proposed ? 'Académies proposées' : 'Académies'} />
              </h2>
              {!enrollments.length && <p>Aucune discipline.</p>}
              {enrollments.map((e) => (
                <article className="cat" key={e.id}>
                  <h3>
                    {e.label || disciplineName(e.disciplineCode)}{' '}
                    <small>
                      {e.path === 'SQUIRE' ? 'Écuyer · ' : ''}
                      {e.arcaneCount ? ARCANE_LABELS[e.arcaneCount - 1] : 'Inscription'}
                    </small>
                  </h3>
                  {(detail.awards || [])
                    .filter((a) => a.disciplineCode === e.disciplineCode)
                    .map((a) => (
                      <p key={a.level}>
                        <strong>{ARCANE_LABELS[a.level - 1]}</strong> · {a.description}{' '}
                        {a.choice && (
                          <b>
                            Choix · {a.choice === 'NONE' ? 'Sans réduction' : model.label(a.choice)}
                          </b>
                        )}
                      </p>
                    ))}
                  {!!e.pendingHours && <p>{e.pendingHours} h en cours</p>}
                </article>
              ))}
            </section>
            <section className="sec decision">
              <h2>
                <Initial text={submitted ? 'Décision de l’Orga' : 'Suivi du personnage'} />
              </h2>
              {submitted ? (
                <>
                  {proposed && (
                    <label className="confirm-plan">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => setChecked(event.target.checked)}
                      />
                      J’ai vérifié les disciplines, les arcanes et les justificatifs du joueur. Je
                      confirme ce parcours avec la fiche.
                    </label>
                  )}
                  <button
                    className="btn p"
                    disabled={busy || !detail.validation.valid || (proposed && !checked)}
                    onClick={() => decide('APPROVE')}
                  >
                    {proposed ? 'Valider la fiche et les académies' : 'Valider la fiche'}
                  </button>
                  <label className="f">
                    Motif du retour au joueur
                    <textarea
                      value={reason}
                      maxLength={500}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Indiquez les corrections attendues."
                    />
                  </label>
                  <button
                    className="btn s"
                    disabled={busy || !reason.trim()}
                    onClick={() => decide('REJECT')}
                  >
                    Renvoyer pour correction
                  </button>
                </>
              ) : (
                <div className="acts">
                  <button className="btn s" disabled={busy} onClick={() => decide('WITHDRAWN')}>
                    Retirer du jeu
                  </button>
                  <button className="btn s" disabled={busy} onClick={() => decide('DEAD')}>
                    Déclarer la mort
                  </button>
                </div>
              )}
              {message && (
                <p className="error" role="alert">
                  {message}
                </p>
              )}
            </section>
          </main>
          <Summary model={model} budget={budget} player={ownerName} academies={enrollments}>
            {back}
          </Summary>
        </div>
      )}
    </>
  );
}

export default function OrgaQueuePage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const content = useRef<HTMLIonContentElement>(null);
  const request = useRef(0);
  const load = useCallback(async (index: number) => {
    const token = ++request.current;
    if (index === 2) return;
    setBusy(true);
    setItems([]);
    try {
      const rows = await api<QueueItem[]>(
        '/characters/queue/' + (index === 0 ? 'submitted' : 'active'),
      );
      if (token === request.current) setItems(rows);
    } catch {
      if (token === request.current) setNotice('Chargement impossible. Réessayez.');
    } finally {
      if (token === request.current) setBusy(false);
    }
  }, []);
  useIonViewWillEnter(() => {
    setSelected('');
    setNotice('');
    load(tab);
  }, [load, tab]);
  function back(msg = '') {
    setSelected('');
    setNotice(msg);
    load(tab);
    content.current?.scrollToTop(0);
  }
  return (
    <IonPage>
      <Menu title="File Orga" />
      <IonContent ref={content} className="parchment">
        <div hidden={!!selected} className="wide">
          <nav className="steps review-tabs" aria-label="File Orga">
            {['À valider', 'Fiches actives', 'Titres académiques'].map((name, i) => (
              <button
                key={i}
                aria-pressed={tab === i}
                onClick={() => {
                  setNotice('');
                  setTab(i);
                  load(i);
                }}
              >
                {name}
              </button>
            ))}
          </nav>
          {notice && <p role="status">{notice}</p>}
          {tab !== 2 && (
            <section className="sec">
              <h2>
                <Initial text={tab === 0 ? 'Fiches soumises' : 'Fiches actives'} />
                <small>
                  {items.length} fiche{items.length === 1 ? '' : 's'}
                </small>
              </h2>
              {busy ? (
                <p>Chargement…</p>
              ) : (
                !items.length && (
                  <p>{tab === 0 ? 'Aucune fiche soumise.' : 'Aucune fiche active.'}</p>
                )
              )}
              {items.map((i) => (
                <article className="review-line" key={i.id}>
                  <div>
                    <strong>{i.name}</strong>
                    <small>
                      {i.ownerName} · {i.ownerEmail}
                    </small>
                  </div>
                  <button
                    className="btn s"
                    onClick={() => {
                      setSelected(i.id);
                      content.current?.scrollToTop(0);
                    }}
                  >
                    Examiner la fiche
                  </button>
                </article>
              ))}
            </section>
          )}
          <div hidden={tab !== 2}>
            <AcademyReviews />
          </div>
        </div>
        {selected && <Inspect key={selected} id={selected} close={() => back()} done={back} />}
      </IonContent>
    </IonPage>
  );
}
