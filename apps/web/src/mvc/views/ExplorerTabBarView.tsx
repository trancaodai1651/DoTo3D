import { Download, Home, Plus, X } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import type { TabIconId } from '../models/tabs.model';
import { useAppShellController } from '../controllers/useAppShellController';
import { ToolIcon } from './ToolIcon';

function ExplorerTabIcon({ icon }: { icon: TabIconId }) {
  if (icon === 'home') {
    return (
      <span className="ff-tab-icon ff-tab-icon-home" aria-hidden="true">
        <Home size={14} />
      </span>
    );
  }
  if (icon === 'downloads') {
    return (
      <span className="ff-tab-icon ff-tab-icon-downloads" aria-hidden="true">
        <Download size={14} />
      </span>
    );
  }
  return (
    <span className="ff-tab-icon" aria-hidden="true">
      <ToolIcon icon={icon} size={14} />
    </span>
  );
}

export function ExplorerTabBarView() {
  const { language } = useI18n();
  const isVi = language === 'vi';
  const { tabs, activeTabId, selectTab, closeTab, openNewTab } =
    useAppShellController();

  return (
    <div
      className="ff-win11-tabbar"
      role="tablist"
      aria-label={isVi ? 'Thanh tab cửa sổ DoTo3D' : 'DoTo3D workspace tabs'}
    >
      <div className="ff-win11-tabs-scroll">
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTabId;
          const nextTab = tabs[index + 1];
          const hideSeparator =
            isActive || (nextTab && nextTab.id === activeTabId);
          const title = isVi ? tab.titleVi : tab.titleEn;

          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              className={`ff-win11-tab ${isActive ? 'active' : ''} ${hideSeparator ? 'no-sep' : ''}`}
              onClick={() => selectTab(tab.id)}
              onMouseDown={(event) => {
                // Support middle-click to close tab like Windows 11 File Explorer
                if (event.button === 1) {
                  event.preventDefault();
                  closeTab(tab.id);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  selectTab(tab.id);
                }
              }}
              title={title}
            >
              <ExplorerTabIcon icon={tab.icon} />
              <span className="ff-win11-tab-title">{title}</span>
              <button
                type="button"
                className="ff-win11-tab-close"
                aria-label={
                  isVi ? `Đóng tab ${title}` : `Close ${title} tab`
                }
                onClick={(event) => {
                  event.stopPropagation();
                  closeTab(tab.id);
                }}
              >
                <X size={13} />
              </button>
            </div>
          );
        })}

        <button
          type="button"
          className="ff-win11-new-tab"
          onClick={openNewTab}
          title={isVi ? 'Mở tab mới (Ctrl+K)' : 'New tab (Ctrl+K)'}
          aria-label={isVi ? 'Mở tab mới' : 'New tab'}
        >
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}
