'use client';
import { useQueryClient } from '@tanstack/react-query';
import { ApiRequestError, authService, configureHttp } from '@jobtrack/api-client';
import type { AuthResponse, AuthUser, LoginInput, SignUpInput } from '@jobtrack/types';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { clearToken, getToken, setToken } from '@/lib/token';
type Status = 'loading' | 'authenticated' | 'anonymous' | 'unreachable';
interface State {
  user: AuthUser | null;
  status: Status;
  login: (v: LoginInput) => Promise<void>;
  signUp: (v: SignUpInput) => Promise<void>;
  logout: () => void;
  retry: () => void;
}
const C = createContext<State | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);
  const logout = useCallback(() => {
    clearToken();
    qc.clear();
    setUser(null);
    setStatus('anonymous');
  }, [qc]);
  useEffect(() => {
    configureHttp({
      baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api',
      getToken,
      onUnauthorized: logout,
    });
    if (!getToken()) {
      setStatus('anonymous');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    authService
      .me()
      .then((me) => {
        if (!cancelled) {
          setUser(me);
          setStatus('authenticated');
        }
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        if (e instanceof ApiRequestError && e.statusCode === 401) logout();
        else setStatus('unreachable');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, logout]);
  const complete = useCallback(
    (r: AuthResponse) => {
      setToken(r.token);
      qc.clear();
      setUser(r.user);
      setStatus('authenticated');
    },
    [qc],
  );
  const value = useMemo<State>(
    () => ({
      user,
      status,
      logout,
      login: async (v) => complete(await authService.login(v)),
      signUp: async (v) => complete(await authService.signUp(v)),
      retry: () => setAttempt((n) => n + 1),
    }),
    [user, status, logout, complete],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useAuth(): State {
  const c = useContext(C);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}
