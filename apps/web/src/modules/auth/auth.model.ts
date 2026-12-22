export interface AuthSession {
  username: string;
  role: 'ADMIN';
  loggedInAt: string;
}

export const AUTH_STORAGE_KEY = 'doto3d-auth-session';
const VALID_USERNAME = 'admin';
const VALID_PASSWORD = ['Dai', '1651'].join('');

export function verifyCredentials(username: string, password: string): boolean {
  return username.trim() === VALID_USERNAME && password === VALID_PASSWORD;
}

export function createAuthSession(username: string): AuthSession {
  return {
    username: username.trim(),
    role: 'ADMIN',
    loggedInAt: new Date().toISOString(),
  };
}

function parseSession(raw: string | null): AuthSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      parsed.username === VALID_USERNAME &&
      parsed.role === 'ADMIN' &&
      typeof parsed.loggedInAt === 'string'
    ) {
      return {
        username: parsed.username,
        role: 'ADMIN',
        loggedInAt: parsed.loggedInAt,
      };
    }
  } catch {
    // Corrupted storage payload
  }
  return null;
}

export function loadAuthSession(
  local?: Pick<Storage, 'getItem'> | null,
  session?: Pick<Storage, 'getItem'> | null,
): AuthSession | null {
  try {
    const localStore =
      local ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const sessionStore =
      session ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    return (
      parseSession(sessionStore?.getItem(AUTH_STORAGE_KEY) ?? null) ??
      parseSession(localStore?.getItem(AUTH_STORAGE_KEY) ?? null)
    );
  } catch {
    return null;
  }
}

export function saveAuthSession(
  authSession: AuthSession,
  remember: boolean,
  local?: Pick<Storage, 'setItem' | 'removeItem'> | null,
  session?: Pick<Storage, 'setItem' | 'removeItem'> | null,
): void {
  try {
    const localStore =
      local ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const sessionStore =
      session ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    const serialized = JSON.stringify(authSession);
    if (remember) {
      localStore?.setItem(AUTH_STORAGE_KEY, serialized);
      sessionStore?.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStore?.setItem(AUTH_STORAGE_KEY, serialized);
      localStore?.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function clearAuthSession(
  local?: Pick<Storage, 'removeItem'> | null,
  session?: Pick<Storage, 'removeItem'> | null,
): void {
  try {
    const localStore =
      local ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const sessionStore =
      session ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    localStore?.removeItem(AUTH_STORAGE_KEY);
    sessionStore?.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
