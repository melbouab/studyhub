'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/types';
import { authApi } from '@/lib/api';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface AuthContextType {
  user:            User | null;
  isAuthenticated: boolean;
  isLoading:       boolean;
  login:           (data: LoginPayload)    => Promise<void>;
  register:        (data: RegisterPayload) => Promise<void>;
  logout:          ()                      => Promise<void>;
  refreshUser:     ()                      => Promise<void>;
}

interface LoginPayload {
  username: string;
  password: string;
}

interface RegisterPayload {
  username:   string;
  email:      string;
  password:   string;
  firstName:  string;
  lastName:   string;
  major?:     string;
  semester?:  string;
  avatarUrl?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,            setUser]            = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading,       setIsLoading]       = useState(true);

  // ── refreshUser ────────────────────────────────────────────────────────────
  // Calls GET /api/auth/me and syncs state.
  // Exposed so pages can force a refresh (e.g. after avatar upload).
  //
  // WHY we always call getMe() after login/register:
  //   The login/register endpoints return a UserDto, but to guarantee the
  //   client state is always in sync with the server session we re-fetch via
  //   /auth/me.  This also handles edge cases where the login response body
  //   is empty (204) or the JSON is slightly different from UserDto.

  const refreshUser = useCallback(async () => {
    try {
      const u = await authApi.me();
      if (u && u.id) {
        setUser(u);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  // ── Boot: check existing session ───────────────────────────────────────────
  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  // ── login ──────────────────────────────────────────────────────────────────
  // Throws on failure so the calling page can catch and show an error message.

  const login = useCallback(async (data: LoginPayload) => {
    // authApi.login() already throws if the response is not ok (4xx/5xx).
    await authApi.login(data);
    // Re-fetch the canonical user object from the server so state is
    // guaranteed to match the active session.
    await refreshUser();
  }, [refreshUser]);

  // ── register ───────────────────────────────────────────────────────────────

  const register = useCallback(async (data: RegisterPayload) => {
    await authApi.register(data);
    // After registration the backend also logs the user in (session created).
    // Confirm by re-fetching /auth/me.
    await refreshUser();
  }, [refreshUser]);

  // ── logout ─────────────────────────────────────────────────────────────────

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the server call fails, clear local state.
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, isLoading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
