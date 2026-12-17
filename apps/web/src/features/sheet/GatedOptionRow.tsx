import React from 'react';
import { type Entry, type Model } from './sheetModel';

export function CatalogOptions({
  model,
  kind,
  showLocked,
  onToggle,
  readOnly,
}: {
  model: Model;
  kind: 'skill' | 'spell';
  showLocked: boolean;
  onToggle: (code: string) => void;
  readOnly: boolean;
}) {
  const { detail, availability, explain, gifts, catalog, cost, label } = model;
  const selected =
    kind === 'skill' ? detail.selections.skillCodes : detail.selections.spellCodes || [];
  const groups = new Map<string, Entry[]>();
  const sources = catalog.filter((e) => e.entryType === 'archetype');
  const category = (key: string) =>
    key === 'generic'
      ? 'Génériques'
      : sources
          .filter((a) => a.opensCategories?.includes(key))
          .map((a) => a.label)
          .join(' / ') || key;
  let hidden = 0;
  for (const entry of catalog) {
    if (entry.entryType !== kind) continue;
    const key = entry.category || 'generic';
    if (
      !showLocked &&
      !selected.includes(entry.code) &&
      !availability.get(entry.code)?.selectable
    ) {
      hidden++;
      continue;
    }
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }
  return (
    <>
      {Array.from(groups)
        .sort(([a], [b]) =>
          a === 'generic' ? -1 : b === 'generic' ? 1 : category(a).localeCompare(category(b), 'fr'),
        )
        .map(([key, entries]) => (
          <div className="cat" key={key}>
            <h3>
              {category(key)}{' '}
              <small>
                {entries.filter((e) => selected.includes(e.code)).length} / {entries.length}
              </small>
            </h3>
            {entries.map((e) => {
              const checked = selected.includes(e.code);
              const grant = gifts.has(e.code);
              const blocked = !grant && !availability.get(e.code)?.selectable;
              const use = e.useRequirements?.map((r) => label(r.value || r.type)).join(' · ');
              const price = cost(e);
              return (
                <button
                  key={e.code}
                  className={'row' + (checked ? ' on' : '') + (grant ? ' gift' : '')}
                  aria-pressed={checked}
                  disabled={readOnly || grant || (!checked && blocked)}
                  onClick={() => onToggle(e.code)}
                >
                  <span className="tick" aria-hidden="true" />
                  <span>
                    <span className="nm">{e.label}</span>
                    {e.description && <span className="ds">{e.description}</span>}
                    {use && <span className="ds">Utilisation · {use}</span>}
                    {grant && (
                      <span className="ac">
                        Accordé par{' '}
                        {model.effects.gifts.has(e.code)
                          ? 'l’académie'
                          : sources
                              .filter(
                                (a) =>
                                  detail.selections.archetypeCodes.includes(a.code) &&
                                  a.grants?.includes(e.code),
                              )
                              .map((a) => a.label)
                              .join(', ')}
                      </span>
                    )}
                    {!grant && !!model.effects.discounts[e.code] && (
                      <span className="ac">Réduction académique incluse</span>
                    )}
                    {blocked && (
                      <span className="rq">
                        {checked ? 'Sélection invalide · ' : ''}
                        {explain(e.code) || 'Indisponible'}
                      </span>
                    )}
                  </span>
                  <span className="cost">
                    {price !== e.baseCostPe && <s>{e.baseCostPe}</s>}
                    {grant ? 'Offert' : price + ' PE'}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      {selected
        .filter((code) => !catalog.some((e) => e.entryType === kind && e.code === code))
        .map((code) => (
          <button key={code} disabled={readOnly} className="btn s" onClick={() => onToggle(code)}>
            Retirer {code}
          </button>
        ))}
      {hidden > 0 && (
        <p className="lead">
          {hidden} choix masqué{hidden > 1 ? 's' : ''} selon vos prérequis.
        </p>
      )}
    </>
  );
}
