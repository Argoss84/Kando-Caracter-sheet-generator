import React from 'react';
import { useHistory } from 'react-router-dom';

export function Initial({ text }: { text: string }) {
  return (
    <span>
      <span className="ini" aria-hidden="true">
        {text[0]}
      </span>
      <span className="sr">{text[0]}</span>
      {text.slice(1)}
    </span>
  );
}

function subscribeTheme(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

export function ThemePicker() {
  const value = React.useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme || '',
  );
  return (
    <label className="themesel">
      Thème
      <select
        value={value}
        onChange={({ target }) => {
          const theme = target.value;
          if (theme) document.documentElement.dataset.theme = theme;
          else delete document.documentElement.dataset.theme;
          try {
            localStorage.setItem('kandorya-ui-theme', theme);
          } catch {
            /* Private session */
          }
        }}
      >
        <option value="">Automatique</option>
        <option value="light">Clair</option>
        <option value="dark">Sombre</option>
      </select>
    </label>
  );
}

export function Masthead({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="top">
      <div className="top-in">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="acts">
          {actions}
          {!children && <ThemePicker />}
        </div>
      </div>
      {children}
    </header>
  );
}

export function BackToSheets() {
  const history = useHistory();
  return (
    <button className="btn" onClick={() => history.replace('/sheets')}>
      Mes fiches
    </button>
  );
}

const statuses: Record<string, string> = {
  DRAFT: 'Brouillon',
  SUBMITTED: 'En attente de validation',
  ACTIVE: 'Actif',
  WITHDRAWN: 'Retiré',
  DEAD: 'Décédé',
};
export const statusLabel = (code: string) => statuses[code] || code;
