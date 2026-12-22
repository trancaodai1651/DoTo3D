import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Download, Monitor, Moon, Search, Sun, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { filterTools, TOOL_REGISTRY } from '../models/toolRegistry.model';
import { useAppShellController } from '../controllers/useAppShellController';
import { ToolIcon } from './ToolIcon';

export function CommandPaletteView() {
  const { language, setLanguage } = useI18n();
  const isVi = language === 'vi';
  const navigate = useNavigate();
  const {
    commandPaletteOpen,
    closeCommandPalette,
    themePreference,
    theme,
    cycleTheme,
  } = useAppShellController();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matchingTools = useMemo(
    () => filterTools(TOOL_REGISTRY, { query }),
    [query],
  );

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandPaletteOpen) return null;

  const openRoute = (to: string) => {
    closeCommandPalette();
    navigate(to);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((current) =>
        matchingTools.length ? (current + 1) % matchingTools.length : 0,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((current) =>
        matchingTools.length
          ? (current - 1 + matchingTools.length) % matchingTools.length
          : 0,
      );
    } else if (event.key === 'Enter' && matchingTools[selectedIndex]) {
      event.preventDefault();
      openRoute(matchingTools[selectedIndex].to);
    }
  };

  const themeLabel =
    themePreference === 'system'
      ? isVi ? 'Nền: Hệ thống' : 'Theme: System'
      : themePreference === 'light'
        ? isVi ? 'Nền: Sáng' : 'Theme: Light'
        : isVi ? 'Nền: Tối' : 'Theme: Dark';

  return (
    <div
      className="ff-palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isVi ? 'Chuyển nhanh module' : 'Quick module switcher'}
      onClick={closeCommandPalette}
    >
      <div
        className="ff-palette"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="ff-palette-input-wrap">
          <Search size={18} />
          <input
            ref={inputRef}
            className="ff-palette-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              isVi
                ? 'Tìm module 3D, móc khóa, clicker, OpenSCAD, đèn, MakerWorld...'
                : 'Search 3D modules, keychains, clickers, OpenSCAD, lamp, MakerWorld...'
            }
          />
          <button
            type="button"
            className="ff-icon-btn"
            style={{ width: 28, height: 28, minWidth: 28, padding: 0 }}
            onClick={closeCommandPalette}
            aria-label={isVi ? 'Đóng' : 'Close'}
          >
            <X size={15} />
          </button>
        </div>

        <div className="ff-palette-results">
          {matchingTools.map((tool, index) => (
            <button
              type="button"
              key={tool.id}
              className={`ff-palette-item ${index === selectedIndex ? 'selected' : ''}`}
              onMouseEnter={() => setSelectedIndex(index)}
              onClick={() => openRoute(tool.to)}
            >
              <span className="ff-drawer-link-icon">
                <ToolIcon icon={tool.icon} size={16} />
              </span>
              <span className="ff-palette-item-copy">
                <strong>{isVi ? tool.name.vi : tool.name.en}</strong>
                <small>{isVi ? tool.description.vi : tool.description.en}</small>
              </span>
              <span className="ff-badge">{tool.badges[0]}</span>
              <ArrowRight size={14} style={{ color: 'var(--ff-text-muted)' }} />
            </button>
          ))}

          {matchingTools.length === 0 && (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--ff-text-secondary)', fontSize: 13 }}>
              {isVi ? 'Không tìm thấy module phù hợp.' : 'No matching module found.'}
            </div>
          )}
        </div>

        <div className="ff-palette-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="ff-btn ff-btn-sm ff-btn-ghost"
              onClick={() => openRoute('/downloads')}
            >
              <Download size={13} />
              {isVi ? 'Tải ứng dụng' : 'Downloads'}
            </button>
            <button
              type="button"
              className="ff-btn ff-btn-sm ff-btn-ghost"
              onClick={cycleTheme}
            >
              {themePreference === 'system' ? (
                <Monitor size={13} />
              ) : theme === 'dark' ? (
                <Moon size={13} />
              ) : (
                <Sun size={13} />
              )}
              {themeLabel}
            </button>
            <button
              type="button"
              className="ff-btn ff-btn-sm ff-btn-ghost"
              onClick={() => setLanguage(isVi ? 'en' : 'vi')}
            >
              {isVi ? 'English' : 'Tiếng Việt'}
            </button>
          </div>
          <span>↑↓ · Enter · Esc</span>
        </div>
      </div>
    </div>
  );
}
