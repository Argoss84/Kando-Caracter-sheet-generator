import React, { useRef, useState } from 'react';
import { Initial, Masthead, ThemePicker } from '../../components/Chronicle';
import { SyncStatus } from '../../offline/SyncStatus';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/I18nProvider';
import { AcademyPanel, useAcademies } from '../academy/AcademyPanel';
import { CatalogOptions } from './GatedOptionRow';
import { Summary } from './Summary';
import { PaperSheet } from './PaperSheet';
import { BackupDialog } from './BackupDialog';
import { useSheet } from './useSheet';
import { draftOf, sheetModel, toggle } from './sheetModel';

const tabs = ['Personnage', 'Académies', 'Fiche remplie'];
export function SheetEditor({ id }: { id: string }) {
  const { profile } = useAuth();
  const { t } = useI18n();
  const accountBalance = profile?.peBalance ?? 0;
  const { state, save, submit, saving, submitting, pending, failed, message, reload } = useSheet(
    id,
    accountBalance,
  );
  const academies = useAcademies(id, reload);
  const [tab, setTab] = useState(0);
  const [showLocked, setShowLocked] = useState(false);
  const [folded, setFolded] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [nameError, setNameError] = useState(false);
  const switchTab = (i: number) => {
    setTab(i);
    root.current?.closest('ion-content')?.scrollToTop(0);
  };
  const go = (key: string) => {
    setFolded((current) => current.filter((k) => k !== key));
    requestAnimationFrame(() => {
      const section = root.current?.querySelector<HTMLElement>(
        key === 'sheet' ? 'aside' : '[data-step="' + key + '"]',
      );
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ block: 'start' });
    });
  };
  if (!state)
    return (
      <>
        <Masthead title="Kandorya" />
        <main className="wide">
          <p role="status">{message || 'Chargement de la fiche…'}</p>
          {failed && (
            <button className="btn s" onClick={reload}>
              Réessayer
            </button>
          )}
        </main>
      </>
    );
  const { detail, catalog } = state;
  const budget = detail.peBalance ?? accountBalance;
  const proposed = (detail.proposedEnrollments || []).map((e) => ({ ...e, id: e.disciplineCode }));
  const enrollments = proposed.length ? proposed : academies.enrollments;
  const m = sheetModel(detail, catalog.entries);
  const draft = draftOf(detail, catalog.entries);
  const editable = detail.status === 'DRAFT' && !submitting;
  const { selections: s, computedStats: stats } = detail;
  const remain = budget - detail.validation.costPe;
  const byKind = (kind: string) => catalog.entries.filter((e) => e.entryType === kind);
  const spells = byKind('spell');
  const hasSpells =
    !!s.spellCodes?.length ||
    spells.some((e) => showLocked || m.availability.get(e.code)?.selectable);
  const steps = [
    ['identite', 'Identité & PE'],
    ['race', 'Race'],
    ['archetypes', 'Archétypes'],
    ['competences', 'Compétences'],
  ];
  if (hasSpells) steps.push(['magie', 'Sorts']);
  const section = (key: string, title: string, hint: string, children: React.ReactNode) => {
    const closed = folded.includes(key);
    return (
      <section className={'sec' + (closed ? ' folded' : '')} tabIndex={-1} data-step={key}>
        <h2>
          <button
            className="fold"
            aria-expanded={!closed}
            onClick={() => setFolded(toggle(folded, key))}
          >
            <span className="fold-b" aria-hidden="true">
              ▾
            </span>
            <Initial text={title} />
            <small>{hint}</small>
          </button>
        </h2>
        <div hidden={closed}>{children}</div>
      </section>
    );
  };
  const cards = (kind: 'race' | 'archetype') => (
    <div className="cards">
      {byKind(kind).map((e) => {
        const selected =
          kind === 'race' ? s.raceCode === e.code : s.archetypeCodes.includes(e.code);
        return (
          <button
            key={e.code}
            className={'card' + (selected ? ' on' : '')}
            aria-pressed={selected}
            disabled={!editable}
            onClick={() => {
              if (kind === 'race') {
                if (!selected) save({ raceCode: e.code });
              } else save({ archetypeCodes: toggle(s.archetypeCodes, e.code) });
            }}
          >
            <b>{e.label}</b>
            <span className="pill">{m.cost(e)} PE</span>
            {e.description && <span className="t">{e.description}</span>}
            {!!e.grants?.length && (
              <span className="gift-note">Accorde {e.grants.map(m.label).join(', ')}</span>
            )}
          </button>
        );
      })}
    </div>
  );
  return (
    <div ref={root}>
      <Masthead
        title={editable ? 'Kandorya – Création de personnage' : 'Kandorya – Fiche de personnage'}
        subtitle={catalog.ruleset ? 'Règles de jeu · ' + catalog.ruleset.versionLabel : undefined}
        actions={
          <>
            <BackupDialog
              draft={draft}
              catalog={catalog.entries}
              restore={
                editable
                  ? (next) => {
                      switchTab(0);
                      setConfirming(false);
                      save(next);
                    }
                  : undefined
              }
            />
          </>
        }
      >
        <nav className="tabs" aria-label="Sections">
          {tabs.map((name, i) => (
            <button
              key={name}
              className="tab"
              aria-pressed={tab === i}
              onClick={() => switchTab(i)}
            >
              {name}
            </button>
          ))}
          <div className="prefs">
            {tab === 0 && (
              <label className="showna">
                <input
                  type="checkbox"
                  checked={showLocked}
                  onChange={(e) => setShowLocked(e.target.checked)}
                />{' '}
                Montrer ce qui est indisponible
              </label>
            )}
            <ThemePicker />
          </div>
        </nav>
      </Masthead>
      {tab === 0 && (
        <button className={'mbar' + (remain < 0 ? ' over' : '')} onClick={() => go('sheet')}>
          <span>
            <b className="pe">{remain}</b> / {budget} PE
          </span>
          <span>
            <b>{stats.pv}</b> PV
          </span>
          <span>Ma fiche ↓</span>
        </button>
      )}
      <div className="wrap" hidden={tab !== 0}>
        <main>
          <nav className="steps" aria-label="Étapes">
            {steps.map(([key, label]) => (
              <button key={key} onClick={() => go(key)}>
                {label}
              </button>
            ))}
          </nav>
          {section(
            'identite',
            'Identité & points d’expérience',
            budget + ' PE',
            <>
              <p className="lead">
                Vos personnages partagent le même budget de PE. Pour déclarer de nouvelles
                participations aux foires, ouvrez le <strong>Journal PE</strong>.
              </p>
              <div className="grid2">
                <label className="f">
                  Nom du personnage
                  <input
                    key={detail.name}
                    defaultValue={detail.name}
                    readOnly={!editable}
                    maxLength={120}
                    required
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                    }}
                    onBlur={(e) => {
                      const name = e.target.value.trim();
                      e.target.value = name || detail.name;
                      setNameError(!name);
                      if (name && name !== detail.name) save({ name });
                    }}
                  />
                </label>
                <label className="f">
                  Joueur
                  <input readOnly value={profile?.displayName || ''} />
                </label>
              </div>
              {nameError && (
                <p role="alert" className="error">
                  Nom vide. Le nom précédent a été conservé.
                </p>
              )}
              <div className="save-line">
                <SyncStatus onSynced={reload} />
                <span role="status" className={failed ? 'error' : ''}>
                  {saving ? 'Enregistrement…' : message}
                </span>
                {failed && (
                  <button className="btn s" onClick={reload}>
                    Recharger
                  </button>
                )}
              </div>
            </>,
          )}
          {section(
            'race',
            'Race',
            'Un seul choix',
            <>
              {cards('race')}
              {m.powers.map((g) => (
                <p className="note" key={g.code}>
                  <strong>{g.label}</strong> {g.description}
                </p>
              ))}
            </>,
          )}
          {section(
            'archetypes',
            'Archétypes',
            s.archetypeCodes.length + ' / ' + byKind('archetype').length,
            <>
              <p className="lead">
                Choisissez vos archétypes pour ouvrir leurs compétences. Cliquez de nouveau pour les
                retirer.
              </p>
              {cards('archetype')}
              {s.archetypeCodes
                .filter((code) => !m.entries.has(code))
                .map((code) => (
                  <button
                    className="btn s"
                    disabled={!editable}
                    key={code}
                    onClick={() => save({ archetypeCodes: toggle(s.archetypeCodes, code) })}
                  >
                    Retirer {code}
                  </button>
                ))}
            </>,
          )}
          {section(
            'competences',
            'Compétences',
            s.skillCodes.length + ' / ' + byKind('skill').length,
            <CatalogOptions
              kind="skill"
              model={m}
              readOnly={!editable}
              showLocked={showLocked}
              onToggle={(code) => save({ skillCodes: toggle(draft.skillCodes, code) })}
            />,
          )}
          {hasSpells &&
            section(
              'magie',
              'Livre de sorts',
              m.spells.length + ' / ' + spells.length,
              <CatalogOptions
                kind="spell"
                model={m}
                readOnly={!editable}
                showLocked={showLocked}
                onToggle={(code) => save({ spellCodes: toggle(draft.spellCodes || [], code) })}
              />,
            )}
        </main>
        <Summary
          model={m}
          budget={budget}
          player={profile?.displayName}
          academies={enrollments}
          go={go}
        >
          {editable && (
            <button className="btn s" onClick={() => switchTab(1)}>
              {proposed.length ? 'Modifier les académies' : 'Ajouter une académie'}
            </button>
          )}
          <button className="btn s" onClick={() => switchTab(2)}>
            Voir fiche remplie
          </button>
          {editable && (
            <button
              className="btn p"
              disabled={saving || pending || failed || !detail.validation.valid}
              onClick={() => setConfirming(true)}
            >
              {t('sheets.submit', 'Soumettre à l’Orga')}
            </button>
          )}
          {confirming && (
            <div className="note">
              {proposed.length > 0 && 'Les académies proposées seront examinées avec la fiche. '}La
              fiche ne sera plus modifiable après envoi.
              <div className="acts">
                <button className="btn s" onClick={() => setConfirming(false)}>
                  Annuler
                </button>
                <button
                  className="btn p"
                  disabled={saving || pending || failed || !detail.validation.valid}
                  onClick={() => {
                    setConfirming(false);
                    submit();
                  }}
                >
                  Confirmer l’envoi
                </button>
              </div>
            </div>
          )}
          {(message || saving) && (
            <small role="status" className={failed ? 'error' : ''}>
              {saving ? 'Enregistrement…' : message}
            </small>
          )}
        </Summary>
      </div>
      {tab === 1 && (
        <AcademyPanel
          data={academies}
          model={m}
          budget={budget}
          savePlan={(choices) => save({}, { choices, disciplines: academies.disciplines })}
          saving={saving || submitting || failed}
          feedback={saving ? 'Enregistrement…' : message}
          back={() => switchTab(0)}
        />
      )}
      {tab === 2 && (
        <PaperSheet
          model={m}
          budget={budget}
          player={profile?.displayName || ''}
          enrollments={enrollments}
        />
      )}
    </div>
  );
}
