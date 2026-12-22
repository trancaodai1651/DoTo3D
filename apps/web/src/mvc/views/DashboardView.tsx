import {
  ArrowRight,
  Clock,
  Download,
  LayoutGrid,
  LayoutList,
  Pin,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { useDashboardController } from '../controllers/useDashboardController';
import { useAppShellController } from '../controllers/useAppShellController';
import { ToolIcon } from './ToolIcon';

export function DashboardView() {
  const { language } = useI18n();
  const isVi = language === 'vi';
  const { openCommandPalette } = useAppShellController();
  const {
    categories,
    categoryCounts,
    totalTools,
    query,
    setQuery,
    category,
    setCategory,
    onlyPinned,
    setOnlyPinned,
    density,
    setDensity,
    filteredTools,
    recentTools,
    isPinned,
    togglePin,
    hasActiveFilter,
    resetFilters,
  } = useDashboardController();

  return (
    <main className="ff-dashboard">
      <section className="ff-hero">
        <div>
          <span className="ff-hero-eyebrow">
            <Sparkles size={13} />
            {isVi ? 'DOTO3D · HỆ SINH THÁI MODULE 3D ĐỘC LẬP' : 'DOTO3D · ISOLATED MODULAR 3D SUITE'}
          </span>
          <h1>
            {isVi ? (
              <>
                Thiết kế 3D chuyên nghiệp.
                <br />
                <span>Đồng nhất, nhanh và cô lập lỗi.</span>
              </>
            ) : (
              <>
                Precision 3D Creation.
                <br />
                <span>Unified, fast, and fault-isolated.</span>
              </>
            )}
          </h1>
          <p>
            {isVi
              ? 'Mỗi công cụ 3D trong DoTo3D vận hành như một module độc lập theo kiến trúc MVC với nền giao diện đồng bộ tự động theo hệ thống.'
              : 'Every 3D workspace in DoTo3D runs as an independently isolated MVC module with automatic system-matched light and dark theming.'}
          </p>
          <div className="ff-hero-actions">
            <Link to="/clicker" className="ff-btn ff-btn-primary">
              {isVi ? 'Mở Clicker Lab' : 'Launch Clicker Lab'}
              <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              className="ff-btn"
              onClick={openCommandPalette}
            >
              <Search size={15} />
              {isVi ? 'Tìm nhanh module' : 'Quick Finder'}
              <kbd className="ff-kbd">Ctrl K</kbd>
            </button>
            <Link to="/downloads" className="ff-btn ff-btn-ghost">
              <Download size={15} />
              {isVi ? 'Tải bản Desktop' : 'Desktop App'}
            </Link>
          </div>
        </div>

        <div
          className="ff-hero-metrics"
          aria-label={isVi ? 'Thống kê nền tảng' : 'Platform highlights'}
        >
          <div className="ff-metric-tile">
            <strong>{totalTools}</strong>
            <span>{isVi ? 'Module 3D Độc lập' : 'Isolated 3D Modules'}</span>
          </div>
          <div className="ff-metric-tile">
            <strong>MVC</strong>
            <span>{isVi ? 'Cô lập lỗi từng trang' : 'Per-module fault isolation'}</span>
          </div>
          <div className="ff-metric-tile">
            <strong>3MF / STL</strong>
            <span>{isVi ? 'Xuất đa màu chuẩn FDM' : 'Multi-color FDM ready'}</span>
          </div>
          <div className="ff-metric-tile">
            <strong>Auto</strong>
            <span>{isVi ? 'Nền theo hệ thống · VI/EN' : 'System theme · VI/EN'}</span>
          </div>
        </div>
      </section>

      {recentTools.length > 0 && (
        <section
          className="ff-quick-strip"
          aria-label={isVi ? 'Mở gần đây' : 'Recently used'}
        >
          <div className="ff-strip-header">
            <h2>
              <Clock size={15} style={{ color: 'var(--ff-primary-light)' }} />
              {isVi ? 'Module mở gần đây' : 'Recently opened'}
            </h2>
          </div>
          <div className="ff-recent-pills">
            {recentTools.map((tool) => (
              <Link key={tool.id} to={tool.to} className="ff-recent-pill">
                <ToolIcon icon={tool.icon} size={14} />
                <span>{isVi ? tool.name.vi : tool.name.en}</span>
                <ArrowRight size={13} style={{ color: 'var(--ff-text-muted)' }} />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        className="ff-toolbar"
        aria-label={isVi ? 'Lọc và tìm kiếm module' : 'Filter and search modules'}
      >
        <div className="ff-toolbar-top">
          <div className="ff-search-box">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                isVi
                  ? 'Tìm theo tên hoặc tính năng (clicker, móc khóa, 3MF, OpenSCAD, đèn...)'
                  : 'Filter by name or capability (clicker, keychain, 3MF, OpenSCAD, lamp...)'
              }
              aria-label={isVi ? 'Tìm kiếm module' : 'Search modules'}
            />
            {query && (
              <button
                type="button"
                className="ff-search-clear"
                onClick={() => setQuery('')}
                aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="ff-toolbar-controls">
            <button
              type="button"
              className={`ff-btn ff-btn-sm ${onlyPinned ? 'ff-btn-primary' : ''}`}
              onClick={() => setOnlyPinned((prev) => !prev)}
              aria-pressed={onlyPinned}
            >
              <Star size={14} />
              {isVi ? 'Đã ghim' : 'Pinned'}
            </button>

            <div
              className="ff-lang-switch"
              role="group"
              aria-label={isVi ? 'Chế độ hiển thị' : 'View density'}
            >
              <button
                type="button"
                className={density === 'comfortable' ? 'active' : ''}
                onClick={() => setDensity('comfortable')}
                aria-label={isVi ? 'Lưới tiêu chuẩn' : 'Standard grid'}
                title={isVi ? 'Lưới tiêu chuẩn' : 'Standard grid'}
              >
                <LayoutGrid size={13} />
              </button>
              <button
                type="button"
                className={density === 'compact' ? 'active' : ''}
                onClick={() => setDensity('compact')}
                aria-label={isVi ? 'Lưới thu gọn' : 'Compact grid'}
                title={isVi ? 'Lưới thu gọn' : 'Compact grid'}
              >
                <LayoutList size={13} />
              </button>
            </div>
          </div>
        </div>

        <div
          className="ff-category-tabs"
          role="tablist"
          aria-label={isVi ? 'Danh mục module' : 'Module categories'}
        >
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={category === item.id}
              className={`ff-cat-pill ${category === item.id ? 'active' : ''}`}
              onClick={() => setCategory(item.id)}
            >
              {isVi ? item.label.vi : item.label.en}
              <span>{categoryCounts[item.id]}</span>
            </button>
          ))}
        </div>
      </section>

      {filteredTools.length > 0 ? (
        <section
          className={`ff-tools-grid ${density === 'compact' ? 'compact' : ''}`}
          aria-label={isVi ? 'Danh sách module 3D' : 'Available 3D modules'}
        >
          {filteredTools.map((tool) => {
            const pinned = isPinned(tool.id);
            return (
              <article key={tool.id} className="ff-tool-card">
                <div className="ff-tool-card-top">
                  <span className="ff-tool-icon">
                    <ToolIcon icon={tool.icon} size={20} />
                  </span>
                  <button
                    type="button"
                    className={`ff-tool-pin ${pinned ? 'pinned' : ''}`}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      togglePin(tool.id);
                    }}
                    aria-label={
                      pinned
                        ? isVi ? 'Bỏ ghim module' : 'Unpin module'
                        : isVi ? 'Ghim module' : 'Pin module'
                    }
                    title={
                      pinned
                        ? isVi ? 'Bỏ ghim' : 'Unpin'
                        : isVi ? 'Ghim lên đầu' : 'Pin'
                    }
                  >
                    <Pin size={14} />
                  </button>
                </div>

                <div className="ff-tool-card-body">
                  <h3>
                    <Link to={tool.to} className="ff-card-stretched-link">
                      {isVi ? tool.name.vi : tool.name.en}
                    </Link>
                  </h3>
                  <p>{isVi ? tool.description.vi : tool.description.en}</p>
                </div>

                <div className="ff-tool-card-footer">
                  <div className="ff-tool-badges">
                    {tool.badges
                      .slice(0, density === 'compact' ? 1 : 2)
                      .map((badge) => (
                        <span key={badge} className="ff-badge">
                          {badge}
                        </span>
                      ))}
                  </div>
                  <span className="ff-tool-open-arrow">
                    {isVi ? 'Mở' : 'Open'}
                    <ArrowRight size={13} />
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="ff-empty">
          <h3>{isVi ? 'Không tìm thấy module nào' : 'No matching modules'}</h3>
          <p>
            {isVi
              ? 'Thử đổi từ khóa tìm kiếm hoặc chọn lại danh mục "Tất cả Module".'
              : 'Try adjusting your search query or switching back to "All Modules".'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              className="ff-btn ff-btn-primary"
              onClick={resetFilters}
            >
              {isVi ? 'Đặt lại bộ lọc' : 'Reset filters'}
            </button>
          )}
        </section>
      )}

      <footer className="ff-dashboard-footer">
        <span>DOTO3D · MODULAR MVC 3D PLATFORM</span>
        <span>
          {filteredTools.length} / {totalTools}{' '}
          {isVi
            ? 'module sẵn sàng · chạy độc lập cục bộ trên trình duyệt'
            : 'modules ready · isolated local-first browser engine'}
        </span>
      </footer>
    </main>
  );
}
