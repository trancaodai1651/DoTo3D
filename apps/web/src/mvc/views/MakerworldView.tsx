import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  KeyRound,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { DesktopDownloadButton } from '../../pages/downloads/DesktopDownloadButton';
import { useMakerworldController } from '../controllers/useMakerworldController';

export function MakerworldView() {
  const { language } = useI18n();
  const isVi = language === 'vi';
  const ctrl = useMakerworldController();

  const tabs = isVi
    ? ['Các bàn in', 'Tài liệu & Hướng dẫn', 'Mô tả', 'Vật tư yêu cầu']
    : ['Print Profiles', 'Guides & Docs', 'Description', 'Bill of Materials'];

  const statItems: Array<[string, number | undefined]> = [
    [isVi ? 'Tổng lượt truy cập' : 'Total Visits', ctrl.stats?.total_visits],
    [isVi ? 'Tổng lượt tải' : 'Total Downloads', ctrl.stats?.total_downloads],
    [isVi ? 'Đã tải hôm nay' : 'Downloaded Today', ctrl.stats?.downloads_today],
    [isVi ? 'Còn lại hôm nay' : 'Remaining Today', ctrl.stats?.remaining_downloads],
  ];

  return (
    <main className="ff-page-container">
      <header className="ff-page-header">
        <div>
          <span className="ff-badge ff-badge-primary">MAKERWORLD CHINA · 3MF</span>
          <h1>{isVi ? 'Từ ý tưởng đến bàn in.' : 'From idea to build plate.'}</h1>
          <p>
            {isVi
              ? 'Dán liên kết mẫu MakerWorld China để xem trước các cấu hình bàn in, tài liệu hướng dẫn, danh sách vật tư và tải trực tiếp file 3MF.'
              : 'Paste any MakerWorld China model link to inspect print profiles, guides, materials, and download native 3MF files.'}
          </p>
        </div>
        <DesktopDownloadButton language={language} />
      </header>

      <section className="ff-stats-grid" aria-label={isVi ? 'Hạn mức máy chủ dùng chung' : 'Shared server quota'}>
        {statItems.map(([label, value]) => (
          <div key={label} className="ff-stat-card">
            <small>{label}</small>
            <strong>
              {typeof value === 'number' ? value.toLocaleString(isVi ? 'vi-VN' : 'en-US') : '—'}
            </strong>
          </div>
        ))}
      </section>

      <div className="ff-alert">
        <Layers size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--ff-primary-light)' }} />
        <div style={{ color: 'var(--ff-text-secondary)' }}>
          {isVi
            ? `Máy chủ dùng chung: ${ctrl.stats?.daily_limit ?? 20} file/ngày cho toàn trang, đặt lại lúc 00:00 giờ Việt Nam. Tài khoản cá nhân trên Desktop dùng hạn mức riêng của MakerWorld.`
            : `Shared server quota: ${ctrl.stats?.daily_limit ?? 20} files/day reset at 00:00 ICT. Personal China accounts on the Desktop app use your own MakerWorld quota.`}
          {ctrl.statsError && (
            <div style={{ marginTop: 6, color: 'var(--ff-warning)' }}>
              {ctrl.statsError}{' '}
              <a
                href="https://mwc.3dhubvn.net/"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--ff-primary-light)', textDecoration: 'underline' }}
              >
                {isVi ? 'Mở máy chủ tham chiếu' : 'Open reference mirror'}
              </a>
            </div>
          )}
        </div>
      </div>

      {ctrl.desktop && (
        <details className="ff-card" style={{ padding: 18 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <KeyRound size={15} style={{ color: 'var(--ff-primary-light)' }} />
            {isVi ? 'Kết nối tài khoản Bambu China cá nhân' : 'Connect personal Bambu China account'}
          </summary>
          <div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={ctrl.personal}
                disabled={Boolean(ctrl.busy)}
                onChange={(event) => ctrl.setPersonal(event.target.checked)}
              />
              {isVi ? 'Tải trực tiếp qua tài khoản của tôi' : 'Download directly with my personal account'}
            </label>
            {ctrl.personal && (
              <>
                <label htmlFor="mwc-token" style={{ fontSize: 12, fontWeight: 600, color: 'var(--ff-text-secondary)' }}>
                  Bambu China Access Token
                </label>
                <input
                  id="mwc-token"
                  type="password"
                  className="ff-input"
                  autoComplete="off"
                  spellCheck={false}
                  value={ctrl.token}
                  disabled={Boolean(ctrl.busy)}
                  onChange={(event) => ctrl.setToken(event.target.value)}
                />
                <small style={{ color: 'var(--ff-text-muted)' }}>
                  {isVi
                    ? 'Token chỉ lưu tạm trong bộ nhớ phiên hiện tại và gửi trực tiếp tới Bambu China.'
                    : 'Token stays in memory for this session only and is sent directly to Bambu China.'}
                </small>
              </>
            )}
          </div>
        </details>
      )}

      <section className="ff-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void ctrl.resolveModel();
          }}
          style={{ display: 'grid', gap: 10 }}
        >
          <label htmlFor="mwc-url" style={{ fontSize: 13, fontWeight: 600 }}>
            {isVi ? 'Liên kết mẫu MakerWorld China' : 'MakerWorld China Model URL'}
          </label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              id="mwc-url"
              className="ff-input"
              style={{ flex: '1 1 320px' }}
              placeholder="https://makerworld.cn/zh/models/..."
              value={ctrl.url}
              disabled={Boolean(ctrl.busy)}
              onChange={(event) => ctrl.setUrl(event.target.value)}
            />
            <button
              type="submit"
              className="ff-btn ff-btn-primary"
              disabled={Boolean(ctrl.busy) || !ctrl.url.trim()}
            >
              <RefreshCw size={15} />
              {ctrl.busy === 'resolve'
                ? isVi ? 'Đang tải thông tin…' : 'Resolving…'
                : isVi ? 'Xem mẫu' : 'Inspect Model'}
            </button>
          </div>
        </form>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ff-text-secondary)' }}>
          <input
            type="checkbox"
            checked={ctrl.preview}
            onChange={(event) => ctrl.setPreview(event.target.checked)}
          />
          {isVi ? 'Hiển thị ảnh xem trước' : 'Show preview thumbnails'}
        </label>
      </section>

      {ctrl.error && (
        <div className="ff-alert ff-alert-error" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{ctrl.error}</span>
        </div>
      )}

      {ctrl.message && (
        <div className="ff-alert ff-alert-success" role="status">
          <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{ctrl.message}</span>
        </div>
      )}

      {ctrl.exhausted && (
        <div className="ff-alert ff-alert-warning" role="status">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {isVi
              ? 'Máy chủ dùng chung đã hết lượt tải hôm nay. Hãy quay lại sau 00:00 hoặc dùng tài khoản cá nhân trên Desktop.'
              : 'Shared server daily quota reached. Return after 00:00 ICT or connect a personal account in the Desktop app.'}
          </span>
        </div>
      )}

      {ctrl.model && (
        <section className="ff-card" style={{ padding: 24, display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            {ctrl.preview && ctrl.safeLink(ctrl.model.design.coverUrl) && (
              <img
                src={ctrl.safeLink(ctrl.model.design.coverUrl)}
                alt={ctrl.model.design.title ?? 'Model cover'}
                referrerPolicy="no-referrer"
                style={{ width: 200, height: 150, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--ff-border)' }}
              />
            )}
            <div style={{ flex: 1, minWidth: 240, display: 'grid', gap: 6 }}>
              <span className="ff-badge ff-badge-primary" style={{ width: 'fit-content' }}>
                MODEL #{ctrl.model.model_id}
              </span>
              <h2 style={{ margin: 0, fontSize: 22, fontFamily: 'var(--ff-font-display)' }}>
                {ctrl.model.design.title ?? 'MakerWorld Model'}
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ff-text-secondary)' }}>
                {isVi ? 'Tác giả' : 'Creator'}: {ctrl.model.design.designCreator?.name ?? '—'} ·{' '}
                {ctrl.model.instances.length} {isVi ? 'cấu hình' : 'profiles'}
              </p>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ff-text-secondary)' }}>
                {isVi ? 'Giấy phép' : 'License'}: {ctrl.model.design.license ?? 'MakerWorld'}
              </p>
              <a
                href={`https://makerworld.cn/zh/models/${ctrl.model.model_id}`}
                target="_blank"
                rel="noreferrer"
                className="ff-btn ff-btn-sm"
                style={{ width: 'fit-content', marginTop: 4 }}
              >
                {isVi ? 'Mở trên MakerWorld' : 'Open on MakerWorld'}
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="ff-category-tabs" role="tablist">
            {tabs.map((label, index) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={ctrl.tab === index}
                className={`ff-cat-pill ${ctrl.tab === index ? 'active' : ''}`}
                onClick={() => ctrl.setTab(index)}
              >
                {label}
              </button>
            ))}
          </div>

          <div role="tabpanel">
            {ctrl.tab === 0 && (
              <div style={{ display: 'grid', gap: 14 }}>
                {ctrl.model.instances.length === 0 && (
                  <p style={{ color: 'var(--ff-text-secondary)' }}>
                    {isVi ? 'Mẫu chưa có cấu hình để tải.' : 'No downloadable profiles found.'}
                  </p>
                )}
                <div style={{ display: 'grid', gap: 10 }}>
                  {ctrl.model.instances.map((profile, index) => {
                    const selected = ctrl.profileId === profile.profileId;
                    const thumb = ctrl.safeLink(profile.cover ?? profile.thumbnailUrl);
                    return (
                      <label
                        key={profile.profileId ?? index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          padding: 14,
                          borderRadius: 12,
                          border: `1px solid ${selected ? 'var(--ff-primary-border)' : 'var(--ff-border)'}`,
                          background: selected ? 'var(--ff-primary-soft)' : 'var(--ff-bg-subtle)',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="mwc-profile"
                          disabled={Boolean(ctrl.busy) || !profile.profileId}
                          checked={selected}
                          onChange={() => ctrl.setProfileId(profile.profileId)}
                        />
                        {ctrl.preview && thumb && (
                          <img
                            src={thumb}
                            alt=""
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            style={{ width: 76, height: 58, objectFit: 'cover', borderRadius: 8 }}
                          />
                        )}
                        <span style={{ display: 'grid', gap: 4 }}>
                          <strong style={{ fontSize: 14 }}>
                            {profile.title ?? `${isVi ? 'Cấu hình' : 'Profile'} ${index + 1}`}
                          </strong>
                          <small style={{ color: 'var(--ff-text-secondary)', fontSize: 12 }}>
                            {profile.plateCount ?? '—'} {isVi ? 'bàn in' : 'plates'} ·{' '}
                            {profile.materialCnt ?? '—'} {isVi ? 'vật liệu' : 'materials'}
                            {profile.printTimeSeconds
                              ? ` · ${(profile.printTimeSeconds / 3600).toFixed(1)}h`
                              : ''}
                          </small>
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingTop: 8 }}>
                  <span className="ff-badge">3MF / PROFILE {ctrl.profileId ?? '—'}</span>
                  <button
                    type="button"
                    className="ff-btn ff-btn-primary"
                    onClick={() => void ctrl.download()}
                    disabled={
                      Boolean(ctrl.busy) ||
                      !ctrl.profileId ||
                      ctrl.exhausted ||
                      (!ctrl.personal && ctrl.cooldown > 0)
                    }
                  >
                    <Download size={15} />
                    {ctrl.busy === 'download'
                      ? isVi ? 'Đang tải và lưu…' : 'Downloading…'
                      : ctrl.cooldown && !ctrl.personal
                        ? `${isVi ? 'Chờ' : 'Wait'} ${ctrl.cooldown}s`
                        : isVi ? 'Tải file 3MF' : 'Download 3MF'}
                  </button>
                </div>
              </div>
            )}

            {ctrl.tab === 1 &&
              (ctrl.guides.length ? (
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8 }}>
                  {ctrl.guides.map((item, index) => {
                    const href = ctrl.safeLink(item.url ?? item.fileUrl);
                    const title = String(item.name ?? item.title ?? `Guide ${index + 1}`);
                    return (
                      <li key={index}>
                        {href ? (
                          <a href={href} target="_blank" rel="noreferrer" style={{ color: 'var(--ff-primary-light)' }}>
                            {title} <ExternalLink size={12} />
                          </a>
                        ) : (
                          title
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p style={{ color: 'var(--ff-text-secondary)' }}>
                  {isVi ? 'Không có tài liệu đính kèm.' : 'No attached guides.'}
                </p>
              ))}

            {ctrl.tab === 2 && (
              <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.75, color: 'var(--ff-text-secondary)', margin: 0 }}>
                {ctrl.plainText(ctrl.model.design.summary) ||
                  (isVi ? 'Mẫu chưa có mô tả.' : 'No description provided.')}
              </p>
            )}

            {ctrl.tab === 3 &&
              (ctrl.materials.length ? (
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8 }}>
                  {ctrl.materials.map((item, index) => (
                    <li key={index}>
                      {String(item.displayParentTitle ?? item.displayTitle ?? item.title ?? `Material ${index + 1}`)}
                      {typeof item.quantity === 'number' && ` × ${item.quantity}`}
                      {ctrl.safeLink(item.url) && (
                        <a
                          href={ctrl.safeLink(item.url)}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--ff-primary-light)', marginLeft: 8 }}
                        >
                          {isVi ? 'Xem vật tư' : 'View item'} <ExternalLink size={12} />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: 'var(--ff-text-secondary)' }}>
                  {isVi ? 'Không có danh sách vật tư.' : 'No bill of materials listed.'}
                </p>
              ))}
          </div>
        </section>
      )}

      <footer className="ff-dashboard-footer">
        <span>{isVi ? 'Tôn trọng giấy phép của tác giả.' : 'Respect original creator licenses.'}</span>
        <span>
          <Link to="/downloads" style={{ color: 'var(--ff-primary-light)' }}>
            {isVi ? 'Tải ứng dụng Desktop' : 'Download Desktop App'}
          </Link>
        </span>
      </footer>
    </main>
  );
}
