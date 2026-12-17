import React from 'react';
import { IonHeader, IonIcon } from '@ionic/react';
import { homeOutline, logOutOutline, chevronDownOutline } from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import './menu.css';

export default function Menu({ title }: { title?: string }) {
  const { profile, logout } = useAuth();
  const history = useHistory();
  const { pathname } = useLocation();
  const has = (role: string) => profile?.roles.some((r) => r === role || r === 'SUPER_ADMIN');
  const admin = has('RULE_ADMIN'),
    orga = has('ORGANIZER');
  const pages = [
    ['/pe', 'Journal PE'],
    ['/settings', 'Paramètres'],
  ];
  if (orga) pages.push(['/orga/queue', 'File Orga']);
  if (admin) pages.push(['/admin/catalog', 'Catalogue'], ['/admin/locales', 'Langues']);
  if (has('SUPER_ADMIN')) pages.push(['/admin/users', 'Utilisateurs']);
  if (orga || admin) pages.push(['/orga/audit', 'Audit']);
  function navigate(url: string) {
    if (url && url !== pathname) history.push(url);
    else if (url === pathname)
      document
        .querySelector<HTMLIonContentElement>(
          'ion-page:not(.ion-page-hidden) ion-content, .ion-page:not(.ion-page-hidden) > ion-content',
        )
        ?.scrollToTop(0);
  }
  function disconnect() {
    logout();
    // Discard the cached Ionic navigation stack when changing accounts.
    window.location.replace('/login');
  }
  const current = pages.find(([url]) => url === pathname);
  return (
    <IonHeader className="appbar ion-no-border">
      <nav aria-label="Navigation principale">
        <button
          className="home-link"
          aria-current={pathname === '/sheets' ? 'page' : undefined}
          onClick={() => navigate('/sheets')}
        >
          <IonIcon aria-hidden="true" icon={homeOutline} />
          Accueil
        </button>
        <div className="nav-links">
          {pages.map(([url, label]) => (
            <button
              key={url}
              aria-current={pathname === url ? 'page' : undefined}
              onClick={() => navigate(url)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="nav-compact">
          Menu <IonIcon icon={chevronDownOutline} aria-hidden="true" />
          <select
            aria-label="Menu"
            value={current?.[0] || ''}
            onChange={(e) => navigate(e.target.value)}
          >
            <option value="" disabled>
              Navigation
            </option>
            {pages.map(([url, label]) => (
              <option key={url} value={url}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button className="sign-out" onClick={disconnect}>
          <IonIcon aria-hidden="true" icon={logOutOutline} />
          Se déconnecter
        </button>
      </nav>
      {title && <h1>{title}</h1>}
    </IonHeader>
  );
}
