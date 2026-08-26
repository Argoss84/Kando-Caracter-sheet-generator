import React from 'react';
import { Redirect } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function RequireRole({
  roles,
  children,
}: {
  roles: string[];
  children: React.ReactElement;
}) {
  const { profile, loading } = useAuth();
  if (loading) return null;
  if (!profile) return <Redirect to="/login" />;
  const ok = roles.some((r) => profile.roles.includes(r) || profile.roles.includes('SUPER_ADMIN'));
  if (!ok) return <Redirect to="/sheets" />;
  return children;
}
