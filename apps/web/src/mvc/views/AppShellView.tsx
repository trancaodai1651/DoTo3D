import type { ReactNode } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { useAuthController } from '../../modules/auth';
import { DesktopUpdater } from '../../pages/downloads/DesktopUpdater';
import { TOOL_CATEGORIES, TOOL_REGISTRY } from '../models/toolRegistry.model';
import { useAppShellController } from '../controllers/useAppShellController';
import { CommandPaletteView } from './CommandPaletteView';
import { ExplorerTabBarView } from './ExplorerTabBarView';
import { ToolIcon } from './ToolIcon';

export function AppShellView({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useI18n();
  const isVi = language === 'vi';
  const navigate = useNavigate();
  const { session, logout } = useAuthController();
  const {
    themePreference,
    theme,
    cycleTheme,
    isHubPage,
    isDownloadsPage,
    isWorkspacePage,
    isDesktop,
    activeTool,
    openCommandPalette,
    drawerOpen,
    setDrawerOpen,
    toggleDrawer,
  } = useAppShellController();

  const shellClass = [
    'ff-app-shell',
    'app-shell',
    isDesktop ? 'desktop-app-shell' : '',
    isWorkspacePage
      ? 'ff-shell-workspace app-shell-admin-tool public-tool-runtime'
      : 'ff-shell-hub public-tools-shell',
  ]
    .filter(Boolean)
    .join(' ');

  const themeTitle =
    themePreference === 'system'
      ? isVi ? 'Nền theo hệ thống (Tự động)' : 'System theme (Auto)'
      : themePreference === 'light'
        ? isVi ? 'Giao diện sáng' : 'Light theme'
        : isVi ? 'Giao diện tối' : 'Dark theme';

  const renderThemeIcon = () => {
    if (themePreference === 'system') return <Monitor size={15} />;
    return theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />;
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className={shellClass} data-theme={theme}>
      <header className="ff-window-chrome" role="banner">
        {/* Row 1: Windows 11 File Explorer Tab Strip */}
        <ExplorerTabBarView />

        {/* Row 2: Seamlessly merged Command & Address Bar */}
        <div className="ff-topbar">
          <div className="ff-topbar-left">
            <button
              type="button"
              className={`ff-icon-btn ${drawerOpen ? 'active' : ''}`}
              onClick={toggleDrawer}
              aria-label={isVi ? 'Mở danh mục module' : 'Toggle module directory'}
              aria-expanded={drawerOpen}
            >
              {drawerOpen ? <X size={16} /> : <Menu size={16} />}
            </button>

            <Link className="ff-brand" to="/" aria-label="DoTo3D Home">
              <span className="ff-brand-mark">D</span>
              <span className="ff-brand-text">
                <strong>DoTo3D</strong>
              </span>
            </Link>

            {!isHubPage && (
              <Link
                className="ff-icon-btn"
                to="/"
                title={isVi ? 'Quay về Trang chủ' : 'Back to Home'}
                aria-label={isVi ? 'Quay về Trang chủ' : 'Back to Home'}
              >
                <ArrowLeft size={15} />
              </Link>
            )}

            <div className="ff-address-bar" aria-label="Path">
              <Link to="/" className="ff-address-root">
                DoTo3D
              </Link>
              <ChevronRight size={13} className="ff-address-sep" />
              <span className="ff-address-current">
                {activeTool
                  ? isVi ? activeTool.name.vi : activeTool.name.en
                  : isDownloadsPage
                    ? isVi ? 'Tải ứng dụng' : 'Downloads'
                    : isVi ? 'Trang chủ' : 'Home'}
              </span>
            </div>
          </div>

          <div className="ff-topbar-center">
            <button
              type="button"
              className="ff-search-trigger"
              onClick={openCommandPalette}
              aria-label={
                isVi
                  ? 'Tìm kiếm nhanh module (Ctrl+K)'
                  : 'Quick switch module (Ctrl+K)'
              }
            >
              <Search size={14} />
              <span>
                {isVi ? 'Mở hoặc tìm module...' : 'Open or search module...'}
              </span>
              <kbd className="ff-kbd">Ctrl K</kbd>
            </button>
          </div>

          <div className="ff-topbar-right">
            {isDesktop && <DesktopUpdater />}
            <Link
              to="/downloads"
              className={`ff-icon-btn ${isDownloadsPage ? 'active' : ''}`}
              aria-label={isVi ? 'Tải ứng dụng' : 'Download apps'}
            >
              <Download size={14} />
              <span className="ff-btn-label">{isVi ? 'Tải app' : 'Apps'}</span>
            </Link>

            <button
              type="button"
              className="ff-icon-btn"
              onClick={cycleTheme}
              aria-label={themeTitle}
              title={themeTitle}
            >
              {renderThemeIcon()}
            </button>

            <div
              className="ff-lang-switch"
              role="group"
              aria-label={isVi ? 'Chọn ngôn ngữ' : 'Language selector'}
            >
              <button
                type="button"
                className={language === 'vi' ? 'active' : ''}
                aria-pressed={language === 'vi'}
                onClick={() => setLanguage('vi')}
              >
                VI
              </button>
              <button
                type="button"
                className={language === 'en' ? 'active' : ''}
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
              >
                EN
              </button>
            </div>

            {session && (
              <button
                type="button"
                className="ff-icon-btn"
                onClick={handleLogout}
                title={
                  isVi
                    ? `Đăng xuất (${session.username})`
                    : `Sign out (${session.username})`
                }
                aria-label={isVi ? 'Đăng xuất' : 'Sign out'}
              >
                <User size={14} />
                <span className="ff-btn-label">{session.username}</span>
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div
            className="ff-drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="ff-drawer"
            aria-label={isVi ? 'Danh mục module' : 'Module navigation'}
          >
            <div className="ff-drawer-header">
              <strong>
                {isVi ? 'Danh mục Module' : 'Module Directory'} ({TOOL_REGISTRY.length})
              </strong>
              <button
                type="button"
                className="ff-icon-btn"
                style={{ width: 30, height: 30, minWidth: 30, padding: 0 }}
                onClick={() => setDrawerOpen(false)}
                aria-label={isVi ? 'Đóng menu' : 'Close menu'}
              >
                <X size={15} />
              </button>
            </div>
            <div className="ff-drawer-body">
              <div className="ff-drawer-list">
                <Link
                  to="/"
                  className={`ff-drawer-link ${isHubPage ? 'active' : ''}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span className="ff-drawer-link-icon">
                    <LayoutGrid size={15} />
                  </span>
                  <span>{isVi ? 'Trang chủ / Tổng quan' : 'Studio Hub'}</span>
                </Link>
                <Link
                  to="/downloads"
                  className={`ff-drawer-link ${isDownloadsPage ? 'active' : ''}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span className="ff-drawer-link-icon">
                    <Download size={15} />
                  </span>
                  <span>{isVi ? 'Tải ứng dụng Desktop' : 'Desktop Downloads'}</span>
                </Link>
              </div>

              {TOOL_CATEGORIES.filter((cat) => cat.id !== 'all').map((cat) => {
                const items = TOOL_REGISTRY.filter((tool) => tool.category === cat.id);
                return (
                  <div key={cat.id}>
                    <div className="ff-drawer-group-title">
                      {isVi ? cat.label.vi : cat.label.en}
                    </div>
                    <div className="ff-drawer-list">
                      {items.map((tool) => (
                        <Link
                          key={tool.id}
                          to={tool.to}
                          className={`ff-drawer-link ${activeTool?.id === tool.id ? 'active' : ''}`}
                          onClick={() => setDrawerOpen(false)}
                        >
                          <span className="ff-drawer-link-icon">
                            <ToolIcon icon={tool.icon} size={15} />
                          </span>
                          <span>{isVi ? tool.name.vi : tool.name.en}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </>
      )}

      <CommandPaletteView />

      <div className="ff-app-content">{children}</div>
    </div>
  );
}
