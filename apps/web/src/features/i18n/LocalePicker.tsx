import React, { useEffect, useState } from 'react';
import { IonItem, IonLabel, IonSelect, IonSelectOption } from '@ionic/react';
import { api } from '../../api/client';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from './I18nProvider';

type Locale = { code: string; label: string; enabled: boolean };

export function LocalePicker() {
  const { profile, refreshProfile } = useAuth();
  const { reload } = useI18n();
  const [locales, setLocales] = useState<Locale[]>([]);

  useEffect(() => {
    api<Locale[]>('/i18n/locales')
      .then((l) => setLocales(l.filter((x) => x.enabled)))
      .catch(console.error);
  }, []);

  const onChange = async (code: string) => {
    await api('/me/locale', { method: 'PUT', body: JSON.stringify({ locale: code }) });
    await refreshProfile();
    await reload();
  };

  return (
    <IonItem>
      <IonLabel>Langue</IonLabel>
      <IonSelect
        value={profile?.preferredLocale || 'fr'}
        onIonChange={(e) => onChange(String(e.detail.value))}
      >
        {locales.map((l) => (
          <IonSelectOption key={l.code} value={l.code}>
            {l.label}
          </IonSelectOption>
        ))}
      </IonSelect>
    </IonItem>
  );
}
