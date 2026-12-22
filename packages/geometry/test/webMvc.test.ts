import { describe, expect, it } from 'vitest';
import {
  filterTools,
  findToolByPath,
  getCategoryCounts,
  normalizeRoutePath,
  TOOL_CATEGORIES,
  TOOL_REGISTRY,
} from '../../../apps/web/src/mvc/models/toolRegistry.model';
import {
  applyThemeToDocument,
  cycleThemePreference,
  DEFAULT_THEME_PREFERENCE,
  detectSystemTheme,
  persistThemePreference,
  resolveEffectiveTheme,
  resolveInitialThemePreference,
  THEME_STORAGE_KEY,
} from '../../../apps/web/src/mvc/models/theme.model';
import {
  loadPinnedToolIds,
  loadRecentToolIds,
  MAX_RECENT_TOOLS,
  recordRecentToolId,
  togglePinnedToolId,
} from '../../../apps/web/src/mvc/models/navigation.model';
import { detectUserPlatform } from '../../../apps/web/src/mvc/models/platform.model';
import {
  closeWorkspaceTab,
  createInitialTabsState,
  loadTabsState,
  openOrActivateTab,
  saveTabsState,
} from '../../../apps/web/src/mvc/models/tabs.model';
import {
  AUTH_STORAGE_KEY,
  clearAuthSession,
  createAuthSession,
  loadAuthSession,
  saveAuthSession,
  verifyCredentials,
} from '../../../apps/web/src/modules/auth/auth.model';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe('DoTo3D Web MVC — Tool Registry Model', () => {
  it('registers unique bilingual modules and excludes all removed tools', () => {
    const ids = new Set(TOOL_REGISTRY.map((tool) => tool.id));
    expect(ids.size).toBe(TOOL_REGISTRY.length);
    expect(TOOL_REGISTRY.length).toBe(12);

    const removedIds = [
      'hunyuan-3d',
      'price-reader',
      'split-3mf',
      'stl-cutter',
      'block-cars',
      'home-item',
      'module-studio',
      'module-sketch',
      'paramacraft',
      'tulip-creator',
      'product-studio',
    ];
    for (const removed of removedIds) {
      expect(ids.has(removed)).toBe(false);
    }

    const validCategories = new Set(
      TOOL_CATEGORIES.filter((cat) => cat.id !== 'all').map((cat) => cat.id),
    );

    for (const tool of TOOL_REGISTRY) {
      expect(tool.to.startsWith('/')).toBe(true);
      expect(validCategories.has(tool.category)).toBe(true);
      expect(tool.name.en.trim().length).toBeGreaterThan(0);
      expect(tool.name.vi.trim().length).toBeGreaterThan(0);
      expect(tool.description.en.trim().length).toBeGreaterThan(10);
      expect(tool.description.vi.trim().length).toBeGreaterThan(10);
      expect(tool.badges.length).toBeGreaterThan(0);
    }
  });

  it('resolves routes, aliases, and rejects removed routes', () => {
    expect(normalizeRoutePath('/clicker/')).toBe('/clicker');
    expect(normalizeRoutePath('/')).toBe('/');

    expect(findToolByPath('/clicker')?.id).toBe('clicker-lab');
    expect(findToolByPath('/admin/clicker')?.id).toBe('clicker-lab');
    expect(findToolByPath('/mekey-studio')?.id).toBe('mekey-studio');
    expect(findToolByPath('/pet-clicker')?.id).toBe('pet-clicker');
    expect(findToolByPath('/parametric-model-maker')?.id).toBe('parametric-model-maker');
    expect(findToolByPath('/makerworld')?.id).toBe('makerworld');
    expect(findToolByPath('/stl-cutter')).toBeUndefined();
    expect(findToolByPath('/product-studio')).toBeUndefined();
    expect(findToolByPath('/price-reader')).toBeUndefined();
  });

  it('filters by Vietnamese accent-insensitive query, category, and pinned state', () => {
    const counts = getCategoryCounts(TOOL_REGISTRY);
    const categorySum =
      counts.keychains +
      counts.vector +
      counts.parametric +
      counts.lighting +
      counts.library;
    expect(categorySum).toBe(counts.all);

    const vectorTools = filterTools(TOOL_REGISTRY, { category: 'vector' });
    expect(vectorTools.map((t) => t.id)).toEqual([
      'multi-color',
      'svg-layers',
      'image-vectorizer',
    ]);

    const viAccented = filterTools(TOOL_REGISTRY, { query: 'móc khóa' });
    const viPlain = filterTools(TOOL_REGISTRY, { query: 'moc khoa' });
    expect(viAccented.length).toBeGreaterThanOrEqual(3);
    expect(viPlain.map((t) => t.id)).toEqual(viAccented.map((t) => t.id));

    const pinnedOnly = filterTools(TOOL_REGISTRY, {
      onlyPinned: true,
      pinnedIds: ['makerworld', 'flex-lamp'],
    });
    expect(pinnedOnly.map((t) => t.id)).toEqual(['makerworld', 'flex-lamp']);
  });
});

describe('DoTo3D Web MVC — System Default Theme Model', () => {
  it('defaults to system preference and follows OS prefers-color-scheme', () => {
    const storage = createMemoryStorage();
    expect(DEFAULT_THEME_PREFERENCE).toBe('system');
    expect(resolveInitialThemePreference(storage)).toBe('system');

    expect(detectSystemTheme(() => ({ matches: true }))).toBe('dark');
    expect(detectSystemTheme(() => ({ matches: false }))).toBe('light');

    expect(resolveEffectiveTheme('system', 'dark')).toBe('dark');
    expect(resolveEffectiveTheme('system', 'light')).toBe('light');
    expect(resolveEffectiveTheme('light', 'dark')).toBe('light');
    expect(resolveEffectiveTheme('dark', 'light')).toBe('dark');

    expect(cycleThemePreference('system')).toBe('light');
    expect(cycleThemePreference('light')).toBe('dark');
    expect(cycleThemePreference('dark')).toBe('system');

    persistThemePreference('dark', storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(resolveInitialThemePreference(storage)).toBe('dark');

    storage.setItem(THEME_STORAGE_KEY, 'unknown');
    expect(resolveInitialThemePreference(storage)).toBe('system');

    const attrs = new Map<string, string>();
    const metaAttrs = new Map<string, string>();
    const fakeDoc = {
      documentElement: {
        style: { colorScheme: '' },
        setAttribute: (k: string, v: string) => attrs.set(k, v),
      },
      querySelector: () => ({
        setAttribute: (k: string, v: string) => metaAttrs.set(k, v),
      }),
    } as unknown as Document;

    applyThemeToDocument('light', fakeDoc);
    expect(attrs.get('data-theme')).toBe('light');
    expect(fakeDoc.documentElement.style.colorScheme).toBe('light');
    expect(metaAttrs.get('content')).toBe('#f4f7fb');
  });
});

describe('DoTo3D Auth Module — Credentials & Session Persistence', () => {
  it('accepts admin / Dai1651 and rejects invalid credentials', () => {
    expect(verifyCredentials('admin', 'Dai1651')).toBe(true);
    expect(verifyCredentials(' admin ', 'Dai1651')).toBe(true);
    expect(verifyCredentials('admin', 'wrong')).toBe(false);
    expect(verifyCredentials('user', 'Dai1651')).toBe(false);
    expect(verifyCredentials('', '')).toBe(false);
  });

  it('persists, restores, and clears sessions across localStorage and sessionStorage', () => {
    const local = createMemoryStorage();
    const sess = createMemoryStorage();
    expect(loadAuthSession(local, sess)).toBeNull();

    const authSession = createAuthSession('admin');
    saveAuthSession(authSession, true, local, sess);
    expect(local.getItem(AUTH_STORAGE_KEY)).toBeTruthy();
    expect(sess.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(loadAuthSession(local, sess)?.username).toBe('admin');

    saveAuthSession(authSession, false, local, sess);
    expect(local.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(sess.getItem(AUTH_STORAGE_KEY)).toBeTruthy();
    expect(loadAuthSession(local, sess)?.username).toBe('admin');

    clearAuthSession(local, sess);
    expect(loadAuthSession(local, sess)).toBeNull();

    // Reject forged session payload
    local.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ username: 'hacker', role: 'ADMIN', loggedInAt: 'now' }),
    );
    expect(loadAuthSession(local, sess)).toBeNull();
  });
});

describe('DoTo3D Navigation Model & Platform Detection', () => {
  it('tracks recent modules with deduplication and max cap', () => {
    const storage = createMemoryStorage();
    let recents = loadRecentToolIds(storage);
    expect(recents).toEqual([]);

    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
      recents = recordRecentToolId(recents, id, storage);
    }
    expect(recents).toHaveLength(MAX_RECENT_TOOLS);
    expect(recents[0]).toBe('g');

    recents = recordRecentToolId(recents, 'c', storage);
    expect(recents[0]).toBe('c');
    expect(recents.filter((id) => id === 'c')).toHaveLength(1);
    expect(loadRecentToolIds(storage)).toEqual(recents);
  });

  it('toggles pinned modules and detects OS platforms', () => {
    const storage = createMemoryStorage();
    const initial = loadPinnedToolIds(storage);
    expect(initial.length).toBeGreaterThan(0);

    const added = togglePinnedToolId(initial, 'flex-lamp', storage);
    expect(added).toContain('flex-lamp');
    const removed = togglePinnedToolId(added, 'flex-lamp', storage);
    expect(removed).not.toContain('flex-lamp');

    expect(detectUserPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(detectUserPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('macos');
    expect(detectUserPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('other');
  });
});

describe('DoTo3D Windows 11 Explorer Tab Manager Model', () => {
  it('opens multiple module tabs, activates existing ones without duplication, and persists state', () => {
    const storage = createMemoryStorage();
    let state = createInitialTabsState('/');
    expect(state.tabs).toHaveLength(1);
    expect(state.tabs[0].moduleId).toBe('dashboard');

    state = openOrActivateTab(state, '/clicker');
    state = openOrActivateTab(state, '/mekey-studio');
    state = openOrActivateTab(state, '/flex-lamp');
    expect(state.tabs.map((t) => t.moduleId)).toEqual([
      'dashboard',
      'clicker-lab',
      'mekey-studio',
      'flex-lamp',
    ]);
    expect(state.activeTabId).toBe('tab-flex-lamp');

    // Activating an already-open tab focuses it without duplicating
    state = openOrActivateTab(state, '/clicker');
    expect(state.tabs).toHaveLength(4);
    expect(state.activeTabId).toBe('tab-clicker-lab');

    saveTabsState(state, storage);
    const restored = loadTabsState('/clicker', storage);
    expect(restored.tabs).toHaveLength(4);
    expect(restored.activeTabId).toBe('tab-clicker-lab');
  });

  it('closes inactive and active tabs cleanly and spawns a fresh Home tab when closing the last tab', () => {
    let state = createInitialTabsState('/');
    state = openOrActivateTab(state, '/clicker');
    state = openOrActivateTab(state, '/mekey-studio');

    // Close inactive tab
    const res1 = closeWorkspaceTab(state, 'tab-clicker-lab');
    expect(res1.navigateTo).toBeNull();
    expect(res1.nextState.tabs.map((t) => t.moduleId)).toEqual([
      'dashboard',
      'mekey-studio',
    ]);

    // Close active tab -> switches to neighbor Home
    const res2 = closeWorkspaceTab(res1.nextState, 'tab-mekey-studio');
    expect(res2.navigateTo).toBe('/');
    expect(res2.nextState.tabs.map((t) => t.moduleId)).toEqual(['dashboard']);

    // Close the very last tab -> spawns fresh Home tab so window never goes empty
    const res3 = closeWorkspaceTab(res2.nextState, 'tab-home');
    expect(res3.navigateTo).toBe('/');
    expect(res3.nextState.tabs).toHaveLength(1);
    expect(res3.nextState.tabs[0].moduleId).toBe('dashboard');
  });
});
