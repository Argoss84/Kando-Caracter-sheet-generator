import React from 'react';
import { icons } from './icons';
import { type Model } from './sheetModel';
import { statusLabel } from '../../components/Chronicle';
import { type Enrollment, disciplineName } from '../academy/AcademyPanel';

export function Summary({
  model,
  budget,
  player,
  go,
  academies,
  children,
}: {
  model: Model;
  budget: number;
  player?: string;
  go?: (step: string) => void;
  academies: Enrollment[];
  children: React.ReactNode;
}) {
  const { detail, arch, race, skills, spells, errors, powers } = model;
  const { costPe, warnings } = detail.validation;
  const { pv, pa, paMagic, pugilat, languages } = detail.computedStats;
  const groups: [string, string, typeof arch][] = [
    ['race', 'Race', race],
    ['archetypes', 'Archétypes', arch],
    ['competences', 'Compétences', skills],
    ['magie', 'Sorts', spells],
  ];
  const stats: [keyof typeof icons, string, number][] = [
    ['pv', 'Points de vie', pv],
    ['pa', 'Armure', pa],
    ['pug', 'Pugilat', pugilat],
  ];
  return (
    <aside className="sheet" aria-label="Fiche de personnage" tabIndex={-1}>
      <div className="sh-h">
        <h2>{detail.name}</h2>
        <div className="who">
          {[...race, ...arch].map((r) => r.label).join(' · ')}
          <br />
          Joué par {player} · {statusLabel(detail.status)}
        </div>
      </div>
      <div className={'gauge' + (costPe > budget ? ' over' : '')} aria-live="polite">
        <div className="g-num">
          <strong>{budget - costPe}</strong>
          <span> / {budget} points d’expérience restants</span>
        </div>
        <div className="bar">
          <i style={{ width: (budget ? Math.min(100, (costPe / budget) * 100) : 0) + '%' }} />
        </div>
      </div>
      <div className="stats">
        {stats.map(([icon, title, value]) => (
          <div key={icon} className="stc">
            <span className="sv">
              {icons[icon]}
              <b>{value}</b>
            </span>
            <small>{title}</small>
            <div className={'pips ' + icon} aria-hidden="true">
              {Array.from({ length: value }, (_, i) => (
                <i key={i} className="f" />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="sh-b">
        <div className="who">
          {languages} langues · {paMagic} PA magiques · {costPe} PE utilisés
        </div>
        {groups.map(
          ([step, title, rows]) =>
            rows.length > 0 && (
              <React.Fragment key={step}>
                <h3>{go ? <button onClick={() => go(step)}>{title}</button> : title}</h3>
                <ul>
                  {rows.map((r) => (
                    <li key={r.code}>
                      <span>{r.label}</span>
                      <span>
                        {r.gift ? <em>Offert</em> : r.cost === undefined ? '—' : r.cost + ' PE'}
                      </span>
                    </li>
                  ))}
                </ul>
              </React.Fragment>
            ),
        )}
        {powers.length > 0 && (
          <>
            <h3>Pouvoirs</h3>
            {powers.map((g) => (
              <div key={g.code}>{g.label}</div>
            ))}
          </>
        )}
        {academies.length > 0 && (
          <>
            <h3>{detail.academyPlan?.length ? 'Académies proposées' : 'Académies'}</h3>
            <ul>
              {academies.map((a) => (
                <li key={a.id}>
                  <span>{a.label || disciplineName(a.disciplineCode)}</span>
                  <span>
                    {detail.academyPlan?.length && !a.arcaneCount
                      ? 'Proposée'
                      : disciplineName(a.rankCode)}{' '}
                    · {a.arcaneCount} arcane
                    {a.arcaneCount === 1 ? '' : 's'}
                    {!!a.pendingHours && ` · ${a.pendingHours} h en cours`}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        {detail.rejectionReason && (
          <p className="error">Retour de l’Orga · {detail.rejectionReason}</p>
        )}
        <ul className="warns" aria-live="polite">
          {errors.concat(warnings).map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </div>
      <div className="sh-f">{children}</div>
    </aside>
  );
}
