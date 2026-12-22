import {
  findToolByPath,
  normalizeRoutePath,
  type ToolIconId,
} from './toolRegistry.model';

export type TabIconId = ToolIconId | 'home' | 'downloads';

export interface WorkspaceTab {
  id: string;
  path: string;
  moduleId: string;
  titleEn: string;
  titleVi: string;
  icon: TabIconId;
  closable: boolean;
}

export interface TabsState {
  tabs: WorkspaceTab[];
  activeTabId: string;
}

export const TABS_STORAGE_KEY = 'doto3d-explorer-tabs';
const HOME_TAB_ID = 'tab-home';

export function createHomeTab(): WorkspaceTab {
  return {
    id: HOME_TAB_ID,
    path: '/',
    moduleId: 'dashboard',
    titleEn: 'Home',
    titleVi: 'Trang chủ',
    icon: 'home',
    closable: true,
  };
}

export function resolveTabMetaForPath(
  pathname: string,
): Omit<WorkspaceTab, 'id' | 'closable'> {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === '/' || normalized === '/admin') {
    return {
      path: '/',
      moduleId: 'dashboard',
      titleEn: 'Home',
      titleVi: 'Trang chủ',
      icon: 'home',
    };
  }
  if (normalized === '/downloads') {
    return {
      path: '/downloads',
      moduleId: 'downloads',
      titleEn: 'Downloads',
      titleVi: 'Tải ứng dụng',
      icon: 'downloads',
    };
  }
  const tool = findToolByPath(normalized);
  if (tool) {
    return {
      path: tool.to,
      moduleId: tool.id,
      titleEn: tool.name.en,
      titleVi: tool.name.vi,
      icon: tool.icon,
    };
  }
  return {
    path: '/',
    moduleId: 'dashboard',
    titleEn: 'Home',
    titleVi: 'Trang chủ',
    icon: 'home',
  };
}

export function createInitialTabsState(initialPathname = '/'): TabsState {
  const home = createHomeTab();
  const meta = resolveTabMetaForPath(initialPathname);
  if (meta.moduleId === 'dashboard') {
    return { tabs: [home], activeTabId: home.id };
  }
  const tab: WorkspaceTab = {
    id: `tab-${meta.moduleId}`,
    ...meta,
    closable: true,
  };
  return { tabs: [home, tab], activeTabId: tab.id };
}

export function openOrActivateTab(
  state: TabsState,
  pathname: string,
): TabsState {
  const meta = resolveTabMetaForPath(pathname);
  const existing = state.tabs.find((tab) => tab.moduleId === meta.moduleId);
  if (existing) {
    if (state.activeTabId === existing.id && existing.path === meta.path) {
      return state;
    }
    return {
      tabs: state.tabs.map((tab) =>
        tab.id === existing.id ? { ...tab, ...meta } : tab,
      ),
      activeTabId: existing.id,
    };
  }

  const nextTab: WorkspaceTab = {
    id: meta.moduleId === 'dashboard' ? HOME_TAB_ID : `tab-${meta.moduleId}`,
    ...meta,
    closable: true,
  };

  const tabs =
    meta.moduleId === 'dashboard'
      ? [nextTab, ...state.tabs]
      : [...state.tabs, nextTab];

  return {
    tabs,
    activeTabId: nextTab.id,
  };
}

export function closeWorkspaceTab(
  state: TabsState,
  tabId: string,
): { nextState: TabsState; navigateTo: string | null } {
  const index = state.tabs.findIndex((tab) => tab.id === tabId);
  if (index === -1) {
    return { nextState: state, navigateTo: null };
  }

  const remaining = state.tabs.filter((tab) => tab.id !== tabId);

  if (remaining.length === 0) {
    const home = createHomeTab();
    return {
      nextState: { tabs: [home], activeTabId: home.id },
      navigateTo: '/',
    };
  }

  if (state.activeTabId !== tabId) {
    return {
      nextState: { tabs: remaining, activeTabId: state.activeTabId },
      navigateTo: null,
    };
  }

  const nextActive = remaining[Math.min(index, remaining.length - 1)];
  return {
    nextState: { tabs: remaining, activeTabId: nextActive.id },
    navigateTo: nextActive.path,
  };
}

export function loadTabsState(
  initialPathname: string,
  storage?: Pick<Storage, 'getItem'> | null,
): TabsState {
  try {
    const store =
      storage ??
      (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    const raw = store?.getItem(TABS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TabsState>;
      if (
        Array.isArray(parsed.tabs) &&
        parsed.tabs.length > 0 &&
        typeof parsed.activeTabId === 'string'
      ) {
        const validTabs = parsed.tabs.filter(
          (t): t is WorkspaceTab =>
            Boolean(t) &&
            typeof t.id === 'string' &&
            typeof t.path === 'string' &&
            typeof t.moduleId === 'string',
        );
        if (validTabs.length > 0) {
          const restored: TabsState = {
            tabs: validTabs,
            activeTabId: validTabs.some((t) => t.id === parsed.activeTabId)
              ? parsed.activeTabId
              : validTabs[0].id,
          };
          return openOrActivateTab(restored, initialPathname);
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return createInitialTabsState(initialPathname);
}

export function saveTabsState(
  state: TabsState,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    const store =
      storage ??
      (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    store?.setItem(TABS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
