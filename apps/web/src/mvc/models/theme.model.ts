export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'doto3d-ui-theme';
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system';

export function resolveInitialThemePreference(
  storage?: Pick<Storage, 'getItem'> | null,
): ThemePreference {
  try {
    const saved = (
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : null)
    )?.getItem(THEME_STORAGE_KEY);
    if (saved === 'system' || saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access failures in restricted environments.
  }
  return DEFAULT_THEME_PREFERENCE;
}

export function detectSystemTheme(
  matchMediaFn?: (query: string) => { matches: boolean },
): ResolvedTheme {
  try {
    const matcher =
      matchMediaFn ??
      (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia.bind(window)
        : null);
    if (matcher) {
      return matcher('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  } catch {
    // Ignore matchMedia errors in non-browser environments.
  }
  return 'light';
}

export function resolveEffectiveTheme(
  preference: ThemePreference,
  systemTheme: ResolvedTheme,
): ResolvedTheme {
  return preference === 'system' ? systemTheme : preference;
}

export function cycleThemePreference(current: ThemePreference): ThemePreference {
  if (current === 'system') return 'light';
  if (current === 'light') return 'dark';
  return 'system';
}

export function persistThemePreference(
  preference: ThemePreference,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    (
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : null)
    )?.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Ignore storage write errors.
  }
}

export function applyThemeToDocument(
  theme: ResolvedTheme,
  doc?: Document | null,
): void {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : null);
  if (!targetDoc) return;
  const root = targetDoc.documentElement;
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;

  const meta = targetDoc.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#080c14' : '#f4f7fb');
  }
}
