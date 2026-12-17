import React from 'react';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthContext';
import { RequireAuth } from './features/auth/RequireAuth';
import { RequireRole } from './features/auth/RequireRole';
import { I18nProvider } from './features/i18n/I18nProvider';
import LoginPage from './pages/Login';
import Register from './pages/Register';
import { PrivateLarpCallback } from './features/auth/PrivateLarp';
import SheetsPage from './pages/SheetsPage';
import SheetEditPage from './pages/SheetEditPage';
import CatalogAdminPage from './pages/CatalogAdminPage';
import PePage from './pages/PePage';
import OrgaQueuePage from './pages/OrgaQueuePage';
import SettingsPage from './pages/Settings';
import Users from './pages/Users';
import LocaleAdminPage from './features/i18n/LocaleAdminPage';
import AuditPage from './pages/AuditPage';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <I18nProvider>
        <IonReactRouter>
          <IonRouterOutlet>
            <Route exact path="/login" component={LoginPage} />
            <Route exact path="/inscription" component={Register} />
            <Route exact path="/confirmation" render={() => <Register confirm />} />
            <Route exact path="/auth/private-larp/callback" component={PrivateLarpCallback} />
            <Route
              exact
              path="/sheets"
              render={() => (
                <RequireAuth>
                  <SheetsPage />
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/sheets/:id"
              render={() => (
                <RequireAuth>
                  <SheetEditPage />
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/pe"
              render={() => (
                <RequireAuth>
                  <PePage />
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/settings"
              render={() => (
                <RequireAuth>
                  <SettingsPage />
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/admin/users"
              render={() => (
                <RequireAuth>
                  <RequireRole roles={['SUPER_ADMIN']}>
                    <Users />
                  </RequireRole>
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/admin/catalog"
              render={() => (
                <RequireAuth>
                  <RequireRole roles={['RULE_ADMIN', 'SUPER_ADMIN']}>
                    <CatalogAdminPage />
                  </RequireRole>
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/admin/locales"
              render={() => (
                <RequireAuth>
                  <RequireRole roles={['RULE_ADMIN', 'SUPER_ADMIN']}>
                    <LocaleAdminPage />
                  </RequireRole>
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/orga/queue"
              render={() => (
                <RequireAuth>
                  <RequireRole roles={['ORGANIZER', 'SUPER_ADMIN']}>
                    <OrgaQueuePage />
                  </RequireRole>
                </RequireAuth>
              )}
            />
            <Route
              exact
              path="/orga/audit"
              render={() => (
                <RequireAuth>
                  <RequireRole roles={['ORGANIZER', 'SUPER_ADMIN', 'RULE_ADMIN']}>
                    <AuditPage />
                  </RequireRole>
                </RequireAuth>
              )}
            />
            <Route exact path="/">
              <Redirect to="/sheets" />
            </Route>
          </IonRouterOutlet>
        </IonReactRouter>
      </I18nProvider>
    </AuthProvider>
  </IonApp>
);

export default App;
