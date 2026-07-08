'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface UserProfile {
  id: string;
  email: string;
  name?: string;
  phone?: string | null;
  avatar_url?: string | null;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getStorageToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('realnest_access_token');
}

function getStorageUser() {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem('realnest_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

function setStorageUser(user: UserProfile | null) {
  if (typeof window === 'undefined') return;
  if (user) window.localStorage.setItem('realnest_user', JSON.stringify(user));
  else window.localStorage.removeItem('realnest_user');
}

function setStorageToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('realnest_access_token', token);
  else window.localStorage.removeItem('realnest_access_token');
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getStorageUser();
    setUser(storedUser);
    setLoading(false);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (email: string, password: string) => {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
          const res = await fetch(`${apiUrl}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          let data: any = {};
          try {
            data = await res.json();
          } catch (err) {
            // Non-JSON response
            return { error: `Unexpected server response (status ${res.status})` };
          }

          if (!res.ok) {
            const errMsg = data?.error || data?.message || `Login failed (status ${res.status})`;
            return { error: errMsg };
          }

          if (!data || !data.user || !data.access_token) {
            return { error: 'Invalid server response. Missing user or token.' };
          }

          const profile = data.user;
          setUser(profile);
          setStorageUser(profile);
          setStorageToken(data.access_token);
          return {};
        } catch (err: any) {
          return { error: err?.message || 'Network error. Please try again.' };
        }
      },
      register: async (name: string, email: string, password: string, phone?: string) => {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
          const res = await fetch(`${apiUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, phone }),
          });

          let data: any = {};
          try {
            data = await res.json();
          } catch (err) {
            return { error: `Unexpected server response (status ${res.status})` };
          }

          if (!res.ok) {
            const errMsg = data?.error || data?.message || `Registration failed (status ${res.status})`;
            return { error: errMsg };
          }

          if (!data || !data.user || !data.access_token) {
            return { error: 'Invalid server response. Missing user or token.' };
          }

          const profile = data.user;
          setUser(profile);
          setStorageUser(profile);
          setStorageToken(data.access_token);
          return {};
        } catch (err: any) {
          return { error: err?.message || 'Network error. Please try again.' };
        }
      },
      logout: async () => {
        setUser(null);
        setStorageUser(null);
        setStorageToken(null);
      },
      getToken: () => getStorageToken(),
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
