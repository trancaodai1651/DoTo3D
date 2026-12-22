import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clearAuthSession,
  createAuthSession,
  loadAuthSession,
  saveAuthSession,
  verifyCredentials,
  type AuthSession,
} from './auth.model';

export interface AuthControllerValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  login: (
    username: string,
    password: string,
    remember?: boolean,
  ) => { ok: true; session: AuthSession } | { ok: false; code: 'INVALID_CREDENTIALS' };
  logout: () => void;
}

const AuthContext = createContext<AuthControllerValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadAuthSession(),
  );

  const login = useCallback(
    (username: string, password: string, remember = true) => {
      if (!verifyCredentials(username, password)) {
        return { ok: false as const, code: 'INVALID_CREDENTIALS' as const };
      }
      const nextSession = createAuthSession(username);
      saveAuthSession(nextSession, remember);
      setSession(nextSession);
      return { ok: true as const, session: nextSession };
    },
    [],
  );

  const logout = useCallback(() => {
    clearAuthSession();
    setSession(null);
  }, []);

  const value = useMemo<AuthControllerValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthController(): AuthControllerValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthController must be used within AuthProvider.');
  }
  return ctx;
}
