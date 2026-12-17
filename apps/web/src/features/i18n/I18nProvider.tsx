import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../auth/AuthContext';

type I18nCtx = {
  t: (key: string, fallback?: string) => string;
  locale: string;
  reload: () => Promise<void>;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const [bundle, setBundle] = useState<Record<string, string>>({});
  const locale = profile?.preferredLocale || 'fr';

  const reload = async () => {
    if (!profile) {
      setBundle({});
      return;
    }
    try {
      const data = await api<Record<string, string>>(`/i18n/ui?locale=${locale}`);
      setBundle(data);
    } catch {
      setBundle({});
    }
  };

  useEffect(() => {
    reload().catch(() => undefined);
  }, [locale, profile?.id]);

  const t = (key: string, fallback?: string) => bundle[key] || fallback || key;

  return <Ctx.Provider value={{ t, locale, reload }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx)
    return { t: (_k: string, f?: string) => f || _k, locale: 'fr', reload: async () => undefined };
  return ctx;
}
