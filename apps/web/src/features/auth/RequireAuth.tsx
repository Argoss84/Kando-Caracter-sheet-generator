import React from 'react';
import { Redirect } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function RequireAuth({ children }: { children: React.ReactElement }) {
  const { profile, loading } = useAuth();
  if (loading) return null;
  if (!profile) return <Redirect to="/login" />;
  return children;
}
