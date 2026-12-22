import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getDesktopInvoke } from '../../lib/downloadFile';
import {
  applyThemeToDocument,
  cycleThemePreference,
  detectSystemTheme,
  persistThemePreference,
  resolveEffectiveTheme,
  resolveInitialThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from '../models/theme.model';
import {
  loadPinnedToolIds,
  loadRecentToolIds,
  recordRecentToolId,
  togglePinnedToolId,
} from '../models/navigation.model';
import {
  closeWorkspaceTab,
  loadTabsState,
  openOrActivateTab,
  saveTabsState,
  type TabsState,
  type WorkspaceTab,
} from '../models/tabs.model';
import {
  findToolByPath,
  normalizeRoutePath,
  TOOL_REGISTRY,
  type ToolDefinition,
} from '../models/toolRegistry.model';

export interface AppShellControllerValue {
  themePreference: ThemePreference;
  theme: ResolvedTheme;
  setThemePreference: (pref: ThemePreference) => void;
  cycleTheme: () => void;
  toggleTheme: () => void;
  pathname: string;
  isHubPage: boolean;
  isDownloadsPage: boolean;
  isWorkspacePage: boolean;
  isDesktop: boolean;
  activeTool: ToolDefinition | undefined;
  tabs: WorkspaceTab[];
  activeTabId: string;
  selectTab: (tabId: string) => void;
  closeTab: (tabId: string) => void;
  openNewTab: () => void;
  recentToolIds: string[];
  recentTools: ToolDefinition[];
  pinnedToolIds: string[];
  pinnedTools: ToolDefinition[];
  isPinned: (toolId: string) => boolean;
  togglePin: (toolId: string) => void;
  commandPaletteOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
}

const AppShellContext = createContext<AppShellControllerValue | null>(null);

export function AppShellProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = normalizeRoutePath(location.pathname);

  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(() =>
    resolveInitialThemePreference(),
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    detectSystemTheme(),
  );
  const [tabsState, setTabsState] = useState<TabsState>(() =>
    loadTabsState(pathname === '/login' ? '/' : pathname),
  );
  const [recentToolIds, setRecentToolIds] = useState<string[]>(() =>
    loadRecentToolIds(),
  );
  const [pinnedToolIds, setPinnedToolIds] = useState<string[]>(() =>
    loadPinnedToolIds(),
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const theme = useMemo<ResolvedTheme>(
    () => resolveEffectiveTheme(themePreference, systemTheme),
    [themePreference, systemTheme],
  );

  const isDesktop = useMemo(() => Boolean(getDesktopInvoke()), []);
  const activeTool = useMemo(() => findToolByPath(pathname), [pathname]);
  const isHubPage = pathname === '/' || pathname === '/admin';
  const isDownloadsPage = pathname === '/downloads';
  const isWorkspacePage = !isHubPage && !isDownloadsPage && pathname !== '/login';

  // Live OS color-scheme listener
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    setSystemTheme(media.matches ? 'dark' : 'light');
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    applyThemeToDocument(theme);
    persistThemePreference(themePreference);
  }, [theme, themePreference]);

  // Sync Windows 11 Explorer tabs whenever route changes
  useEffect(() => {
    setDrawerOpen(false);
    setCommandPaletteOpen(false);
    if (pathname !== '/login') {
      setTabsState((current) => openOrActivateTab(current, pathname));
    }
    if (activeTool) {
      setRecentToolIds((current) => recordRecentToolId(current, activeTool.id));
    }
  }, [activeTool, pathname]);

  useEffect(() => {
    saveTabsState(tabsState);
  }, [tabsState]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }
      if (event.key === 'Escape') {
        setCommandPaletteOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const selectTab = useCallback(
    (tabId: string) => {
      const target = tabsState.tabs.find((tab) => tab.id === tabId);
      if (!target) return;
      setTabsState((current) => ({ ...current, activeTabId: target.id }));
      if (normalizeRoutePath(location.pathname) !== normalizeRoutePath(target.path)) {
        navigate(target.path);
      }
    },
    [location.pathname, navigate, tabsState.tabs],
  );

  const closeTab = useCallback(
    (tabId: string) => {
      setTabsState((current) => {
        const { nextState, navigateTo } = closeWorkspaceTab(current, tabId);
        if (navigateTo) {
          window.queueMicrotask(() => navigate(navigateTo));
        }
        return nextState;
      });
    },
    [navigate],
  );

  const openNewTab = useCallback(() => {
    if (isHubPage) {
      setCommandPaletteOpen(true);
      return;
    }
    setTabsState((current) => openOrActivateTab(current, '/'));
    navigate('/');
  }, [isHubPage, navigate]);

  const setThemePreference = useCallback(
    (next: ThemePreference) => setThemePreferenceState(next),
    [],
  );

  const cycleTheme = useCallback(
    () => setThemePreferenceState((current) => cycleThemePreference(current)),
    [],
  );

  const toggleTheme = useCallback(
    () =>
      setThemePreferenceState((current) => {
        const effective = resolveEffectiveTheme(current, systemTheme);
        return effective === 'dark' ? 'light' : 'dark';
      }),
    [systemTheme],
  );

  const togglePin = useCallback((toolId: string) => {
    setPinnedToolIds((current) => togglePinnedToolId(current, toolId));
  }, []);

  const isPinned = useCallback(
    (toolId: string) => pinnedToolIds.includes(toolId),
    [pinnedToolIds],
  );

  const openCommandPalette = useCallback(() => setCommandPaletteOpen(true), []);
  const closeCommandPalette = useCallback(() => setCommandPaletteOpen(false), []);
  const toggleCommandPalette = useCallback(
    () => setCommandPaletteOpen((open) => !open),
    [],
  );
  const toggleDrawer = useCallback(() => setDrawerOpen((open) => !open), []);

  const toolById = useMemo(
    () => new Map(TOOL_REGISTRY.map((tool) => [tool.id, tool])),
    [],
  );

  const recentTools = useMemo(
    () =>
      recentToolIds
        .map((id) => toolById.get(id))
        .filter((tool): tool is ToolDefinition => Boolean(tool)),
    [recentToolIds, toolById],
  );

  const pinnedTools = useMemo(
    () =>
      pinnedToolIds
        .map((id) => toolById.get(id))
        .filter((tool): tool is ToolDefinition => Boolean(tool)),
    [pinnedToolIds, toolById],
  );

  const value = useMemo<AppShellControllerValue>(
    () => ({
      themePreference,
      theme,
      setThemePreference,
      cycleTheme,
      toggleTheme,
      pathname,
      isHubPage,
      isDownloadsPage,
      isWorkspacePage,
      isDesktop,
      activeTool,
      tabs: tabsState.tabs,
      activeTabId: tabsState.activeTabId,
      selectTab,
      closeTab,
      openNewTab,
      recentToolIds,
      recentTools,
      pinnedToolIds,
      pinnedTools,
      isPinned,
      togglePin,
      commandPaletteOpen,
      openCommandPalette,
      closeCommandPalette,
      toggleCommandPalette,
      drawerOpen,
      setDrawerOpen,
      toggleDrawer,
    }),
    [
      themePreference,
      theme,
      setThemePreference,
      cycleTheme,
      toggleTheme,
      pathname,
      isHubPage,
      isDownloadsPage,
      isWorkspacePage,
      isDesktop,
      activeTool,
      tabsState.tabs,
      tabsState.activeTabId,
      selectTab,
      closeTab,
      openNewTab,
      recentToolIds,
      recentTools,
      pinnedToolIds,
      pinnedTools,
      isPinned,
      togglePin,
      commandPaletteOpen,
      openCommandPalette,
      closeCommandPalette,
      toggleCommandPalette,
      drawerOpen,
      toggleDrawer,
    ],
  );

  return (
    <AppShellContext.Provider value={value}>{children}</AppShellContext.Provider>
  );
}

export function useAppShellController(): AppShellControllerValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error('useAppShellController must be used inside AppShellProvider.');
  }
  return ctx;
}
