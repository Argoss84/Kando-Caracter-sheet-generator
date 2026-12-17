import React, { useId, useState } from 'react';
import { fairKeys, previewFairGain, type FairCounts, type FairState } from '@kandorya/domain';
import './FairForm.css';

type Props = {
  state: FairState;
  creating: boolean;
  busy: boolean;
  onSave: (counts: FairCounts) => void;
  onCancel?: () => void;
};

export function FairForm({ state, creating, busy, onSave, onCancel }: Props) {
  const prefix = useId();
  const [counts, setCounts] = useState(state.counts);
  const valid = (key: keyof FairCounts) =>
    Number.isInteger(counts[key]) &&
    counts[key] >= state.counts[key] &&
    counts[key] <= state.limits[key];
  const preview = fairKeys.every(valid) ? previewFairGain(state, counts) : null;
  const canSave = !busy && preview !== null && (creating || preview.earnedPe > 0);

  function field(key: keyof FairCounts, label: string, hint?: string) {
    const min = state.counts[key];
    const max = state.limits[key];
    const id = prefix + key;
    return (
      <div className="fair-count">
        <div>
          <label htmlFor={id}>{label}</label>
          <small id={id + '-hint'}>
            {hint ?? `${max} PE maximum`}
            {min > 0 && <span> · Total enregistré de {min}</span>}
            {!valid(key) && (
              <span className="error">
                Saisissez un nombre entier entre {min} et {max}.
              </span>
            )}
          </small>
        </div>
        <input
          id={id}
          name={key}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          required
          disabled={busy}
          readOnly={min === max}
          aria-describedby={id + '-hint'}
          aria-invalid={!valid(key)}
          value={Number.isNaN(counts[key]) ? '' : counts[key]}
          onChange={(event) => setCounts({ ...counts, [key]: event.target.valueAsNumber })}
        />
      </div>
    );
  }

  return (
    <form
      className="fair-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) onSave(counts);
      }}
    >
      <p className="lead">
        Indiquez vos totaux, tous personnages confondus. Seules les nouvelles participations
        rapportent des PE, crédités dès {creating ? 'la création' : 'l’enregistrement'}. Les totaux
        enregistrés peuvent uniquement augmenter.
        {state.peBalance > 10 && fairKeys.every((key) => state.counts[key] === 0) && (
          <strong> Ne recomptez pas les foires déjà créditées par l’organisation.</strong>
        )}
      </p>
      <div className="fair-fields">
        {field('summer', 'Grandes foires d’été depuis 2011', '+2 PE par édition')}
        {field(
          'interYears',
          'Années avec InterKando depuis 2014',
          '+1 PE par an, même pour les deux InterKandos officiels GN-Aventure',
        )}
      </div>
      <details>
        <summary>InterKandos et week-ends de construction de 2011 à 2014</summary>
        <p className="lead">
          Chaque InterKando ou week-end de construction entre deux grandes foires rapporte 1 PE.
          Inscrivez les InterKandos de 2014 uniquement dans les années ci-dessus.
        </p>
        <div className="fair-fields">
          {field('early2011', '2011–2012')}
          {field('early2012', '2012–2013')}
          {field('early2013', '2013–2014')}
        </div>
      </details>
      <div className="fair-preview" role="status" aria-atomic="true">
        {preview ? (
          <>
            <span>
              Solde actuel <b>{state.peBalance} PE</b>
            </span>
            <span>
              Gain <b>+{preview.deltaPe} PE</b>
            </span>
            <span>
              Nouveau total{' '}
              <b>
                {preview.peBalance} / {state.maxPe} PE
              </b>
            </span>
            {preview.deltaPe < preview.earnedPe && (
              <small>
                Le plafond de {state.maxPe} PE ramène votre gain de {preview.earnedPe} à{' '}
                {preview.deltaPe} PE.
              </small>
            )}
          </>
        ) : (
          <span className="error">Vérifiez les nombres de participations.</span>
        )}
      </div>
      <div className="acts">
        <button type="submit" className="btn p" disabled={!canSave}>
          {busy
            ? 'Enregistrement…'
            : creating
              ? 'Créer ma fiche'
              : 'Enregistrer mes participations'}
        </button>
        {onCancel && (
          <button type="button" className="btn s" onClick={onCancel} disabled={busy}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
