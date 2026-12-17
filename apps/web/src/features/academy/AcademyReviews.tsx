import React, { useCallback, useState } from 'react';
import { useIonViewWillEnter } from '@ionic/react';
import {
  ARCANE_LABELS,
  choicesFor,
  type RuleCatalogEntry,
  type Discipline,
} from '@kandorya/domain';
import { api } from '../../api/client';

type Review = {
  id: string;
  name: string;
  disciplineCode: string;
  label: string;
  level: number;
  pending: boolean;
  legacy: boolean;
  hours: number;
  choice?: string;
};

function Reconcile({
  item,
  disabled,
  submit,
}: {
  item: Review;
  disabled: boolean;
  submit: (value: { confirmed: number; choices: string[] }) => void;
}) {
  const [level, setLevel] = useState(-1);
  const [choices, setChoices] = useState<string[]>([]);
  const [data, setData] = useState<{ d: Discipline; entries: RuleCatalogEntry[] }>();
  const [error, setError] = useState(false);
  const load = async () => {
    try {
      const [disciplines, catalog] = await Promise.all([
        api<Discipline[]>('/academy/disciplines'),
        api<{ entries: RuleCatalogEntry[] }>('/rulesets/active'),
      ]);
      const d = disciplines.find((x) => x.code === item.disciplineCode);
      if (!d) throw new Error();
      setData({ d, entries: catalog.entries });
    } catch {
      setError(true);
    }
  };
  if (!data)
    return (
      <button className="btn s" onClick={load}>
        {error ? 'Réessayer' : 'Vérifier l’historique'}
      </button>
    );
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (
          !disabled &&
          level >= 0 &&
          window.confirm(
            'Confirmer ' +
              level +
              ' arcane(s) selon la fiche papier ? Les anciens gains seront désactivés et leur historique conservé.',
          )
        )
          submit({ confirmed: level, choices });
      }}
    >
      <p>
        Ancien compteur de {item.level} arcanes. Vérifiez la fiche papier, les choix et les titres
        auprès des responsables de la discipline.
      </p>
      <label>
        Dernier rang attesté
        <select
          required
          value={level < 0 ? '' : level}
          onChange={(event) => {
            setLevel(event.target.value === '' ? -1 : Number(event.target.value));
            setChoices([]);
          }}
        >
          <option value="">Choisir…</option>
          <option value="0">Inscrit sans arcane</option>
          {ARCANE_LABELS.slice(0, item.level).map((label, i) => (
            <option value={i + 1} key={label}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {data.d.curriculum.slice(0, Math.max(level, 0)).map((a, i) => {
        const available = choicesFor(a, data.entries);
        return (
          <p key={i}>
            {ARCANE_LABELS[i]} · {a.description}
            {!!available.length && (
              <select
                aria-label={'Choix ' + ARCANE_LABELS[i]}
                required
                value={choices[i] || ''}
                onChange={(event) => {
                  const updated = Array.from({ length: level }, (_, j) => choices[j] || '');
                  updated[i] = event.target.value;
                  setChoices(updated);
                }}
              >
                <option value="">Choisir…</option>
                {available.map((c) => (
                  <option key={c} value={c}>
                    {c === 'NONE'
                      ? 'Sans réduction'
                      : data.entries.find((e) => e.code === c)?.label || c}
                  </option>
                ))}
              </select>
            )}
          </p>
        );
      })}
      <button className="btn p" disabled={disabled || level < 0}>
        Confirmer l’historique
      </button>
    </form>
  );
}

export function AcademyReviews() {
  const [items, setItems] = useState<Review[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => setItems(await api<Review[]>('/academy/reviews')), []);
  useIonViewWillEnter(() => {
    load().catch(() => setMessage('Liste des titres indisponible.'));
  }, [load]);
  async function decide(
    item: Review,
    decision: string,
    key: string,
    correction?: { confirmed: number; choices: string[] },
  ) {
    setBusy(true);
    try {
      await api('/academy/characters/' + item.id + '/review', {
        method: 'POST',
        body: JSON.stringify({
          disciplineCode: item.disciplineCode,
          level: item.level,
          decision,
          ...correction,
          note: notes[key],
        }),
      });
      setNotes({ ...notes, [key]: '' });
      setMessage('Décision enregistrée.');
      await load();
    } catch {
      setMessage('Vérifiez les plafonds et le rang actuel avant de réessayer.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="parchment">
      <h2>Titres académiques</h2>
      <p role="status">{message || (!items.length ? 'Aucun titre à examiner.' : '')}</p>
      {items.map((item) => {
        const key = item.id + item.disciplineCode;
        const grand = item.level === 4 && item.pending;
        return (
          <details key={key} className="sec">
            <summary>
              {item.name} · {item.label} ·{' '}
              {item.legacy ? 'Ancien cursus' : item.pending ? 'À valider' : 'En fonction'} ·{' '}
              {item.legacy
                ? item.level + ' arcanes'
                : grand || item.level === 5
                  ? 'Grand Maître'
                  : 'Maître'}
            </summary>
            {item.pending && (
              <p>
                {item.hours} h suivies. Confirmez la grande foire ou la dérogation, la remise de
                plume et{' '}
                {grand
                  ? 'la quête, l’accord du recteur et le quota de trois Maîtres par Grand Maître.'
                  : 'l’examen réussi et une heure d’enseignement sous supervision.'}{' '}
                {item.choice}
              </p>
            )}
            <label>
              Justificatif de validation ou motif de rétrogradation
              <input
                maxLength={500}
                value={notes[key] || ''}
                onChange={(event) => setNotes({ ...notes, [key]: event.target.value })}
              />
            </label>
            {item.legacy ? (
              <Reconcile
                item={item}
                disabled={busy || !notes[key]?.trim()}
                submit={(correction) => decide(item, 'RECONCILE', key, correction)}
              />
            ) : (
              <div className="acts">
                {item.pending && (
                  <button
                    className="btn p"
                    disabled={busy || !notes[key]?.trim()}
                    onClick={() => decide(item, 'APPROVE', key)}
                  >
                    Confirmer le titre
                  </button>
                )}
                {item.level >= 4 && (
                  <button
                    className="btn s"
                    disabled={busy || !notes[key]?.trim()}
                    onClick={() => {
                      if (
                        window.confirm(
                          'Retirer le dernier titre obtenu, son arcane et les heures en cours ?',
                        )
                      )
                        decide(item, 'DEMOTE', key);
                    }}
                  >
                    Rétrograder d’un rang
                  </button>
                )}
              </div>
            )}
          </details>
        );
      })}
    </section>
  );
}
