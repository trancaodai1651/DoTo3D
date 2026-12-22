export const RECENT_TOOLS_STORAGE_KEY = 'doto3d-recent-tools';
export const PINNED_TOOLS_STORAGE_KEY = 'doto3d-pinned-tools';
export const MAX_RECENT_TOOLS = 6;

const DEFAULT_PINNED_TOOLS = [
  'makerworld',
  'clicker-lab',
  'mekey-studio',
  'parametric-model-maker',
];

function readStringArray(
  key: string,
  fallback: string[],
  storage?: Pick<Storage, 'getItem'> | null,
): string[] {
  try {
    const target =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const raw = target?.getItem(key);
    if (!raw) return [...fallback];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...fallback];
    return parsed.filter(
      (item): item is string =>
        typeof item === 'string' && item.trim().length > 0,
    );
  } catch {
    return [...fallback];
  }
}

function writeStringArray(
  key: string,
  values: readonly string[],
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    const target =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    target?.setItem(key, JSON.stringify(values));
  } catch {
    // Ignore storage quota/access failures.
  }
}

export function loadRecentToolIds(
  storage?: Pick<Storage, 'getItem'> | null,
): string[] {
  return readStringArray(RECENT_TOOLS_STORAGE_KEY, [], storage).slice(
    0,
    MAX_RECENT_TOOLS,
  );
}

export function recordRecentToolId(
  current: readonly string[],
  toolId: string,
  storage?: Pick<Storage, 'setItem'> | null,
): string[] {
  const next = [toolId, ...current.filter((id) => id !== toolId)].slice(
    0,
    MAX_RECENT_TOOLS,
  );
  writeStringArray(RECENT_TOOLS_STORAGE_KEY, next, storage);
  return next;
}

export function loadPinnedToolIds(
  storage?: Pick<Storage, 'getItem'> | null,
): string[] {
  return readStringArray(PINNED_TOOLS_STORAGE_KEY, DEFAULT_PINNED_TOOLS, storage);
}

export function togglePinnedToolId(
  current: readonly string[],
  toolId: string,
  storage?: Pick<Storage, 'setItem'> | null,
): string[] {
  const exists = current.includes(toolId);
  const next = exists
    ? current.filter((id) => id !== toolId)
    : [toolId, ...current];
  writeStringArray(PINNED_TOOLS_STORAGE_KEY, next, storage);
  return next;
}
