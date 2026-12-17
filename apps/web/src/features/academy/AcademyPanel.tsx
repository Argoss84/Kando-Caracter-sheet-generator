import React, { useCallback, useEffect, useState } from 'react';
import {
  ACADEMY_CAPS,
  ARCANE_LABELS,
  arcaneAt,
  canEnroll,
  choicesFor,
  hoursForNext,
  hoursError,
  progressionBlock,
  rankFor,
  resolveAward,
  totalArcanes,
  type AcademyProposal,
  type Award,
  type Discipline,
  type EnrollmentInput,
  type HourEntry,
} from '@kandorya/domain';
import { api } from '../../api/client';
import { Initial } from '../../components/Chronicle';
import { draftOf, preview, type Model } from '../sheet/sheetModel';

type Session = {
  day: string | null;
  slot: string | null;
  activity: string | null;
  mentor: string | null;
  hours: number;
  level: number;
};
export type Enrollment = EnrollmentInput & { id: string; label?: string; lessons?: Session[] };
const names: Record<string, string> = {
  COMBAT: 'Combat',
  SCIENCES: 'Sciences',
  AVENTURE: 'Aventure',
  MAGIE: 'Magie',
  ENROLLED: 'Inscrit',
  NOVICE: 'Novice',
  DISCIPLE: 'Disciple',
  MASTER: 'Maître',
  GRAND_MASTER: 'Grand Maître',
  AM: 'Matin',
  PM: 'Après-midi',
  FULL: 'Journée entière',
  COURSE: 'Cours',
  PRACTICE: 'Pratique',
  RESEARCH: 'Recherche',
  NONE: 'Sans réduction',
};
export function disciplineName(code: string) {
  const name = code.replace(/^DISC_/, '').replace(/_/g, ' ');
  return (
    names[code] || (name === 'CAC' ? 'Corps à corps' : name.charAt(0) + name.slice(1).toLowerCase())
  );
}
const reasons: Record<string, string> = {
  DISCIPLE_REQUIRED: 'Atteignez le rang de Disciple avant de changer de discipline.',
  DISCIPLINE_CAP: 'Vous suivez déjà trois disciplines.',
  ARCANE_CAP: 'Vous avez atteint la limite de onze arcanes.',
  MASTER_CAP: 'Vous avez déjà deux maîtrises.',
  EXCLUSIVE: 'Une grande maîtrise exclut toute autre maîtrise.',
  COMPLETE: 'Cursus terminé.',
  REVIEW: 'Heures acquises. En attente de validation par les organisateurs.',
  INVALID_HOURS: 'Saisissez un nombre entier positif.',
  INVALID_CHOICE: 'Sélectionnez le bénéfice de cet arcane.',
  TOO_MANY_HOURS: 'Ajoutez uniquement les heures nécessaires au prochain arcane.',
  ACTIVE_REQUIRED: 'Seules les fiches actives peuvent enregistrer des cours.',
  LEGACY: 'Historique à vérifier avec les organisateurs. Aucun nouveau titre automatique.',
};

export function useAcademies(id: string, reload: () => void) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);
  const path = '/academy/characters/' + id;
  const load = useCallback(async () => {
    const [list, choices] = await Promise.all([
      api<Enrollment[]>(path + '/enrollments'),
      api<Discipline[]>('/academy/disciplines'),
    ]);
    setEnrollments(list);
    setDisciplines(choices);
  }, [path]);
  useEffect(() => {
    load()
      .catch(() => setMessage('Académies indisponibles.'))
      .finally(() => setBusy(false));
  }, [load]);
  async function record(
    action: 'enrollments' | 'hours',
    input: HourEntry | { disciplineCode: string; path: string },
  ) {
    setBusy(true);
    try {
      const list = await api<Enrollment[]>(path + '/' + action, {
        method: 'POST',
        body: JSON.stringify(input),
      });
      setEnrollments(list);
      setMessage(
        action === 'enrollments'
          ? 'Inscription enregistrée.'
          : totalArcanes(list) > totalArcanes(enrollments)
            ? 'Arcane acquis. La fiche est mise à jour.'
            : list.some((e) => e.awaitingReview)
              ? 'Heures ajoutées. Titre soumis à l’Orga.'
              : 'Heures ajoutées.',
      );
      reload();
    } catch (error) {
      const reason = (error as { body?: { error?: { message?: string } } }).body?.error?.message;
      setMessage(
        (reason && reasons[reason]) ||
          'Enregistrement impossible. Vérifiez la connexion et la progression.',
      );
      await load().catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }
  return { enrollments, disciplines, busy, message, record };
}

function HoursForm({
  e,
  d,
  model,
  required,
  busy,
  simulate,
  declaring,
  onAdd,
}: {
  e: Enrollment;
  d: Discipline;
  model: Model;
  required: number;
  busy: boolean;
  simulate: boolean;
  declaring: boolean;
  onAdd: (entry: HourEntry, award?: Award) => void;
}) {
  const [amount, setAmount] = useState('1');
  const [choice, setChoice] = useState('');
  const pending = e.pendingHours || 0;
  const remaining = required - pending;
  const hours = simulate ? remaining : Number(amount);
  const error = hoursError(hours, pending, required);
  const complete = hours === remaining;
  const arcane = arcaneAt(d, e.arcaneCount, e.path);
  const options = choicesFor(arcane, model.catalog);
  const entry: HourEntry = {
    disciplineCode: d.code,
    hours,
    choice: complete && choice ? choice : undefined,
  };
  const award = complete
    ? resolveAward(d, e, model.detail.selections, model.catalog, entry.choice)
    : undefined;
  const disabled = busy || !!error || (complete && !award);
  return (
    <form
      className="lesson"
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) onAdd(entry, award);
      }}
    >
      {!simulate && (
        <label>
          Heures à ajouter (max. {remaining} h)
          <input
            type="number"
            inputMode="numeric"
            required
            min={1}
            max={remaining}
            step={1}
            value={amount}
            disabled={busy}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
      )}
      {complete && !!options.length && (
        <label>
          {arcane.immunity
            ? 'Immunité déjà achetée'
            : arcane.spellChoice === 'sort'
              ? 'Sort choisi définitivement'
              : 'Bénéfice au choix'}
          <select value={choice} required onChange={(event) => setChoice(event.target.value)}>
            <option value="">Choisir…</option>
            {options.map((o) => (
              <option key={o} value={o}>
                {names[o] || model.label(o)}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && amount && <span className="error">{reasons[error]}</span>}
      <button type="submit" className="btn p" disabled={disabled}>
        {simulate
          ? 'Simuler cet arcane'
          : error
            ? 'Ajouter des heures'
            : `Ajouter ${hours} h` +
              (complete && !declaring && e.arcaneCount >= 3
                ? ' et soumettre le titre à l’Orga'
                : '')}
      </button>
    </form>
  );
}

export function AcademyPanel({
  data,
  model,
  budget,
  savePlan,
  saving,
  feedback,
  back,
}: {
  savePlan: (choices: AcademyProposal[]) => void;
  saving: boolean;
  feedback: string;
  back: () => void;
  data: ReturnType<typeof useAcademies>;
  model: Model;
  budget: number;
}) {
  const { disciplines, message, record } = data;
  const busy = data.busy || saving;
  const draft = model.detail.status === 'DRAFT';
  const submitted = model.detail.status === 'SUBMITTED';
  const proposal = model.detail.academyPlan || [];
  const proposed = (model.detail.proposedEnrollments || []).map((e) => ({
    ...e,
    id: e.disciplineCode,
  }));
  const enrollments: Enrollment[] = proposed.length ? proposed : data.enrollments;
  const active = model.detail.status === 'ACTIVE';
  const [simulate, setSimulate] = useState(!active && !draft && !submitted);
  const declaring = draft && !simulate;
  const [plan, setPlan] = useState<Enrollment[]>();
  const [awards, setAwards] = useState<Award[]>([]);
  const [hours, setHours] = useState(0);
  const [category, setCategory] = useState('');
  const [squire, setSquire] = useState(false);
  const inconsistent = enrollments.some(
    (e) =>
      e.arcaneCount > 5 ||
      (e.arcaneCount > 0 &&
        (model.detail.awards || []).filter((a) => a.disciplineCode === e.disciplineCode).length !==
          e.arcaneCount),
  );
  const legacy = inconsistent && !simulate;
  const list = simulate ? plan || (inconsistent ? [] : enrollments) : enrollments;
  const total = totalArcanes(list);
  const required = hoursForNext(total);
  const categories = Array.from(new Set(disciplines.map((d) => d.academyCode)));
  const current =
    category ||
    disciplines.find((d) => d.code === list[0]?.disciplineCode)?.academyCode ||
    categories[0];
  const allAwards = [...(simulate && inconsistent ? [] : model.detail.awards || []), ...awards];
  const projected = preview(
    { ...model.detail, awards: allAwards },
    model.catalog,
    budget,
    draftOf(model.detail, model.catalog),
  );
  const benefits = allAwards.flatMap((a) => [
    ...(a.gifts || []).map((g) => model.label(g) + ' offert'),
    ...Object.entries(a.discounts || {}).map(([code, amount]) => {
      const entry = model.entries.get(code);
      const owned = [
        ...projected.selections.archetypeCodes,
        ...projected.selections.skillCodes,
        ...(projected.selections.spellCodes || []),
      ].includes(code);
      return (
        model.label(code) +
        (entry && owned
          ? ' · réduction de ' + amount + ' PE au maximum'
          : ' · réduction sans effet, achat absent')
      );
    }),
    ...(a.pugilat ? ['Pugilat +' + a.pugilat] : []),
    ...(a.languages ? ['Langues +' + a.languages] : []),
  ]);
  function reset() {
    setPlan(undefined);
    setAwards([]);
    setHours(0);
    setSquire(false);
  }
  return (
    <main className="wide academy">
      <section className="sec">
        <h2>
          <Initial text="Progression académique" />
        </h2>
        <div className="strip">
          <span>
            <b>{list.length}</b> / {ACADEMY_CAPS.maxDisciplines} disciplines
          </span>
          <span>
            <b>{total}</b> / {ACADEMY_CAPS.maxArcanes} arcanes
          </span>
          {total < 11 && !legacy && (
            <span>
              Prochain arcane · <b>{required} h</b>
            </span>
          )}
          {(active || draft) && (
            <button
              className="btn s"
              disabled={busy}
              onClick={() => {
                reset();
                setSimulate(!simulate);
              }}
            >
              {simulate
                ? draft
                  ? 'Revenir au brouillon'
                  : 'Revenir au suivi'
                : 'Simuler un parcours'}
            </button>
          )}
        </div>
        {(declaring || submitted) && (
          <div className="note">
            <strong>
              {submitted ? 'En attente de validation' : 'Académies proposées à l’Orga'}
            </strong>
            <p>
              {submitted
                ? 'La demande accompagne la fiche soumise.'
                : 'Ajoutez une discipline, puis vos heures pour chaque arcane. L’Orga confirmera votre progression en validant la fiche.'}
            </p>
            {proposed.map((e, i) => (
              <div className="plan-row" key={e.disciplineCode}>
                <span>
                  {disciplineName(e.academyCode)} · <b>{e.label}</b>{' '}
                  {e.path === 'SQUIRE' ? '· Écuyer' : ''} ·{' '}
                  {e.arcaneCount ? ARCANE_LABELS[e.arcaneCount - 1] : 'Inscription'}
                  {!!e.pendingHours && ` · ${e.pendingHours} h en cours`}
                </span>
                {declaring && (
                  <div className="acts">
                    {e.pendingHours ? (
                      <button
                        className="btn s"
                        disabled={busy}
                        onClick={() =>
                          savePlan(
                            proposal.map((p, j) => (j === i ? { ...p, pendingHours: 0 } : p)),
                          )
                        }
                      >
                        Retirer les heures en cours
                      </button>
                    ) : (
                      e.arcaneCount > 0 && (
                        <button
                          className="btn s"
                          disabled={busy || (e.arcaneCount === 3 && i < proposal.length - 1)}
                          onClick={() =>
                            savePlan(
                              proposal.map((p, j) =>
                                j === i ? { ...p, choices: p.choices.slice(0, -1) } : p,
                              ),
                            )
                          }
                        >
                          Retirer le dernier arcane
                        </button>
                      )
                    )}
                    <button
                      className="btn s"
                      disabled={busy}
                      onClick={() => savePlan(proposal.filter((_, j) => j !== i))}
                    >
                      Retirer {e.label}
                    </button>
                  </div>
                )}
              </div>
            ))}
            <div className="acts">
              <button className="btn s" onClick={back}>
                Retour au personnage
              </button>
              <span role="status">{feedback}</span>
            </div>
          </div>
        )}
        {legacy && (
          <p className="error">
            Une ancienne inscription ne correspond pas au cursus de cinq arcanes. Le suivi est
            suspendu en attendant sa vérification par les organisateurs. Vous pouvez simuler un
            nouveau parcours.
          </p>
        )}
        {simulate && inconsistent && (
          <p>La simulation repart de zéro et conserve votre historique intact.</p>
        )}
        {simulate && (
          <div className="note">
            <strong>Simulation sans sauvegarde.</strong> L’apprentissage en jeu s’enregistre sur une
            fiche active. Les choix simulés restent ici jusqu’à la fermeture de l’onglet.
            <p>
              <b>{hours} h</b> à suivre · {projected.validation.costPe} PE utilisés sur {budget} ·{' '}
              {projected.computedStats.pv} PV · Pugilat {projected.computedStats.pugilat} ·{' '}
              {projected.computedStats.languages} langues
            </p>
            {projected.validation.warnings.map((w, i) => (
              <p key={i}>{w}</p>
            ))}
            {plan && (
              <button className="btn s" onClick={reset}>
                Réinitialiser la simulation
              </button>
            )}
          </div>
        )}
        {!!benefits.length && (
          <details open>
            <summary>Effets sur la fiche</summary>
            <ul>
              {benefits.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </details>
        )}
        <details>
          <summary>Règles de progression et titres</summary>
          <p>
            Les arcanes sont gratuits. Les deux premiers demandent 2 h chacun, puis 3 h, 4 h et
            ainsi de suite, toutes disciplines confondues. Validez les deux novices puis Disciple
            avant de changer de discipline.
          </p>
          <p>
            Une heure par demi-journée, ou exceptionnellement deux heures consécutives sur une
            journée complète. Dès la troisième heure d’un arcane, la pratique et la recherche
            encadrées sont possibles.
          </p>
          <p>
            Deux maîtrises au maximum. Un Grand Maître ne peut être que Disciple ailleurs. Les deux
            titres demandent la validation des organisateurs en grande foire ou sur dérogation. Pour
            Maître, réussissez l’examen et enseignez une heure sous supervision. Pour Grand Maître,
            accomplissez la quête et obtenez l’accord du recteur et une place disponible.
          </p>
          <p>
            Les enseignants assurent au moins une heure quotidienne par discipline sous peine de
            rétrogradation. Deux absences estivales consécutives font perdre le titre, sauf
            dérogation. La mort supprime les arcanes.
          </p>
          <p>
            Les réductions ne portent que sur les achats concernés et sont plafonnées à leur coût.
            Les annonces et effets conditionnels se jouent selon le livret académique 2026, pages 3
            à 8 et annexes.
          </p>
        </details>
        <nav className="atabs" aria-label="Académies">
          {categories.map((c) => (
            <button
              key={c}
              className={'atab academy-' + c}
              aria-pressed={current === c}
              onClick={() => setCategory(c)}
            >
              {disciplineName(c)}
            </button>
          ))}
        </nav>
        <p role="status">
          {busy
            ? 'Chargement…'
            : message || (!categories.length ? 'Aucune discipline publiée.' : '')}
        </p>
        <div className="trees">
          {disciplines
            .filter((d) => d.academyCode === current)
            .sort(
              (a, b) =>
                Number(list.some((x) => x.disciplineCode === b.code)) -
                Number(list.some((x) => x.disciplineCode === a.code)),
            )
            .map((d) => {
              const e = list.find((x) => x.disciplineCode === d.code);
              const count = e?.arcaneCount || 0;
              const path = e?.path || (squire && d.curriculum[0]?.squire ? 'SQUIRE' : 'STANDARD');
              const block = legacy
                ? 'LEGACY'
                : e
                  ? progressionBlock(list, e)
                  : canEnroll(list, d.code).error;
              const pending = e?.pendingHours || 0;
              const next = arcaneAt(d, count, path);
              const applicable = allAwards.filter((a) => a.disciplineCode === d.code);
              return (
                <article className={'tree academy-' + current} key={d.code}>
                  <header>
                    <h3>{d.label || disciplineName(d.code)}</h3>
                    {e && (
                      <span className="lv on">
                        {(declaring || submitted) && !count
                          ? 'Proposée'
                          : disciplineName(e.rankCode)}
                      </span>
                    )}
                  </header>
                  {!submitted && !legacy && !e && d.curriculum[0]?.squire && (
                    <label>
                      Parcours
                      <select
                        value={path}
                        onChange={(event) => setSquire(event.target.value === 'SQUIRE')}
                      >
                        <option value="STANDARD">Standard</option>
                        <option value="SQUIRE">Écuyer</option>
                      </select>
                    </label>
                  )}
                  {path === 'SQUIRE' && (
                    <p>
                      Écuyer · échange possible après adoubement, à voir avec les organisateurs.
                    </p>
                  )}
                  {next && (
                    <div className="next-arcane">
                      <b>
                        {ARCANE_LABELS[count]}
                        {e && !legacy ? ' · ' + pending + ' / ' + required + ' h' : ''}
                      </b>
                      {e && (
                        <progress
                          aria-label={'Heures de ' + d.label}
                          value={pending}
                          max={required}
                        />
                      )}
                      <p>
                        {next.description.replace(
                          'au choix non cumulable ',
                          'Au choix, non cumulable · ',
                        )}
                      </p>
                    </div>
                  )}
                  {legacy || submitted ? null : block ? (
                    <p className="constraint">{reasons[block]}</p>
                  ) : !e ? (
                    <button
                      className="btn s"
                      disabled={busy || !next}
                      onClick={() => {
                        if (declaring) {
                          savePlan([
                            ...proposal,
                            {
                              disciplineCode: d.code,
                              path: path === 'SQUIRE' ? 'SQUIRE' : 'STANDARD',
                              choices: [],
                            },
                          ]);
                          return;
                        }
                        if (simulate)
                          setPlan([
                            ...list,
                            {
                              id: d.code,
                              disciplineCode: d.code,
                              label: d.label,
                              path,
                              rankCode: 'ENROLLED',
                              arcaneCount: 0,
                            },
                          ]);
                        else record('enrollments', { disciplineCode: d.code, path });
                      }}
                    >
                      {simulate
                        ? 'Ajouter à la simulation'
                        : declaring
                          ? 'Ajouter à la fiche'
                          : 'S’inscrire'}
                    </button>
                  ) : (
                    next && (
                      <HoursForm
                        key={[simulate, count, pending, required].join('-')}
                        e={e}
                        d={d}
                        model={simulate ? { ...model, detail: projected } : model}
                        required={required}
                        busy={busy}
                        declaring={declaring}
                        simulate={simulate}
                        onAdd={(entry, award) => {
                          if (declaring) {
                            savePlan(
                              proposal.map((p) =>
                                p.disciplineCode !== d.code
                                  ? p
                                  : award
                                    ? {
                                        ...p,
                                        choices: [...p.choices, award.choice ?? null],
                                        pendingHours: 0,
                                      }
                                    : { ...p, pendingHours: pending + entry.hours },
                              ),
                            );
                          } else if (simulate) {
                            if (!award) return;
                            setPlan(
                              list.map((r) =>
                                r.id === e.id
                                  ? {
                                      ...e,
                                      arcaneCount: count + 1,
                                      rankCode: rankFor(count + 1),
                                      pendingHours: 0,
                                    }
                                  : r,
                              ),
                            );
                            setAwards([...awards, award]);
                            setHours(hours + entry.hours);
                          } else {
                            record('hours', entry);
                          }
                        }}
                      />
                    )
                  )}
                  <details>
                    <summary>Les cinq arcanes · p. {d.sourcePage}</summary>
                    <ol className="curriculum">
                      {d.curriculum.map((_, i) => {
                        const a = applicable.find((x) => x.level === i + 1);
                        return (
                          <li key={i} className={a ? 'learned' : ''}>
                            <strong>
                              {a ? '✓ ' : ''}
                              {ARCANE_LABELS[i]}
                            </strong>{' '}
                            · {arcaneAt(d, i, path).description}
                            {a?.choice && <p>Choix · {names[a.choice] || model.label(a.choice)}</p>}
                          </li>
                        );
                      })}
                    </ol>
                  </details>
                  {!!e?.lessons?.length && (
                    <details>
                      <summary>Historique des heures</summary>
                      {e.lessons.map((l, index) => (
                        <p key={index}>
                          {l.day && l.day.split('-').reverse().join('/') + ' · '}
                          {l.slot && names[l.slot] + ' · '}
                          {l.activity && names[l.activity] + ' '}
                          {l.hours} h · {ARCANE_LABELS[l.level - 1]} {l.mentor}
                        </p>
                      ))}
                    </details>
                  )}
                </article>
              );
            })}
        </div>
      </section>
    </main>
  );
}
