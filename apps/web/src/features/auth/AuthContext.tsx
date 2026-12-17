import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, clearTokens, getToken, setTokens } from '../../api/client';

type Profile = {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
  preferredLocale: string;
  peBalance: number;
  privateLarpLinked: boolean;
};

type AuthCtx = {
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!getToken()) {
      setProfile(null);
      return;
    }
    const me = await api<Profile>('/me');
    setProfile(me);
  };

  useEffect(() => {
    refreshProfile()
      .catch(() => {
        clearTokens();
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const tokens = await api<{ accessToken: string; refreshToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setTokens(tokens.accessToken, tokens.refreshToken);
    await refreshProfile();
  };

  const logout = () => {
    sessionStorage.removeItem('privateLarpFlow');
    clearTokens();
    setProfile(null);
  };

  return (
    <Ctx.Provider value={{ profile, loading, login, logout, refreshProfile }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('AuthProvider missing');
  return ctx;
}
