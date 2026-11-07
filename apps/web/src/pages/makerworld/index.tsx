import { useEffect, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getDesktopInvoke } from '../../lib/downloadFile';
import { DesktopDownloadButton } from '../downloads/DesktopDownloadButton';
import { makerworldRequest, parseChinaUrl, plainText, safeLink, type Model, type Stats } from './client';
import './makerworld.css';

const tabs = ['Các bàn in', 'Tài liệu và hướng dẫn', 'Mô tả', 'Vật tư yêu cầu'];
function records(value: unknown): Record<string, unknown>[] { return Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object') : []; }

export function MakerworldPage() {
  const desktop = !!getDesktopInvoke();
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [personal, setPersonal] = useState(false);
  const [stats, setStats] = useState<Stats>();
  const [statsError, setStatsError] = useState('');
  const [model, setModel] = useState<Model>();
  const [profileId, setProfileId] = useState<number>();
  const [preview, setPreview] = useState(true);
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState<'resolve' | 'download'>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let active = true;
    const refresh = () => makerworldRequest<Stats>('stats').then(value => { if (active) { setStats(value); setStatsError(''); } }).catch((cause: unknown) => { if (active) setStatsError(String(cause instanceof Error ? cause.message : cause)); });
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  useEffect(() => { if (!cooldown) return; const timer = window.setInterval(() => setCooldown(value => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer); }, [cooldown > 0]);

  async function resolveModel() {
    setError(''); setMessage(''); setModel(undefined); setProfileId(undefined);
    try {
      const parsed = parseChinaUrl(url);
      if (personal && !token.trim()) throw new Error('Nhập access token tài khoản Bambu China của bạn.');
      setBusy('resolve');
      const value = await makerworldRequest<Model>('resolve', { url: parsed.url, model_id: parsed.modelId, profile_id: parsed.profileId }, personal ? token : '');
      if (!value.design || !Array.isArray(value.instances)) throw new Error('Máy chủ trả dữ liệu mẫu không hợp lệ.');
      setModel(value); setProfileId(value.profile_id ?? value.instances.find(item => item.profileId)?.profileId); setTab(0);
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    finally { setBusy(undefined); }
  }
  async function download() {
    if (!model || !profileId) return;
    setBusy('download'); setError(''); setMessage('');
    try {
      const saved = await makerworldRequest<boolean | string | null>('download', { model_id: model.model_id, profile_id: profileId }, personal ? token : '');
      setMessage(saved ? 'Đã lưu file 3MF.' : 'Đã hủy lưu file.');
      if (!personal) setCooldown(20);
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    finally { setBusy(undefined); if (!personal) void makerworldRequest<Stats>('stats').then(setStats).catch(() => {}); }
  }
  const extension = model?.design.designExtension ?? {};
  const guides = records(extension.design_guide);
  const materials = ['boms', 'boms_of_filaments', 'boms_of_materials', 'boms_of_other_parts'].flatMap(key => records(extension[key]));
  const exhausted = !personal && stats?.remaining_downloads === 0;

  return <main className="mwc-page">
    <header className="mwc-header"><Link to="/"><ArrowLeft size={17} /> Dashboard</Link><span>FORMAFORGEDT / MODEL LIBRARY</span><DesktopDownloadButton language="vi" /></header>
    <section className="mwc-intro"><span className="mwc-eyebrow">MAKERWORLD CHINA</span><h1>Từ ý tưởng đến bàn in.</h1><p>Dán liên kết MakerWorld China, chọn cấu hình và tải file 3MF.</p></section>
    <section className="mwc-stats" aria-label="Hạn mức máy chủ dùng chung">{[['Tổng lượt truy cập', stats?.total_visits], ['Tổng lượt tải', stats?.total_downloads], ['Đã tải hôm nay', stats?.downloads_today], ['Còn lại hôm nay', stats?.remaining_downloads]].map(([label, value]) => <div key={label}><small>{label}</small><strong>{typeof value === 'number' ? value.toLocaleString('vi-VN') : '—'}</strong></div>)}</section>
    <p className="mwc-note">Máy chủ dùng chung: {stats?.daily_limit ?? 20} file/ngày cho toàn trang, đặt lại lúc 00:00 giờ Việt Nam. Tài khoản cá nhân trên desktop dùng hạn mức của MakerWorld.</p>
    {statsError && <p role="status" className="mwc-note">{statsError} <a href="https://mwc.3dhubvn.net/" target="_blank" rel="noreferrer">Mở phiên tham chiếu <ExternalLink size={12}/></a></p>}
    {desktop && <details className="mwc-account"><summary>Kết nối tài khoản China cá nhân</summary><label><input type="checkbox" checked={personal} disabled={!!busy} onChange={event => { setPersonal(event.target.checked); setModel(undefined); setToken(''); }} /> Tải trực tiếp qua tài khoản của tôi</label>{personal && <><label htmlFor="mwc-token">Bambu China access token</label><input id="mwc-token" type="password" autoComplete="off" spellCheck={false} value={token} disabled={!!busy} onChange={event => setToken(event.target.value)} /><p>Token chỉ giữ trong bộ nhớ phiên này; đóng trang để xóa. App gửi token trực tiếp đến Bambu China.</p></>}</details>}
    <form className="mwc-search" onSubmit={event => { event.preventDefault(); void resolveModel(); }}><label htmlFor="mwc-url">Liên kết mẫu MakerWorld China</label><div><input id="mwc-url" placeholder="https://makerworld.cn/zh/models/..." value={url} disabled={!!busy} onChange={event => { setUrl(event.target.value); setModel(undefined); setError(''); }} /><button disabled={!!busy || !url.trim()}><RefreshCw size={16} />{busy === 'resolve' ? 'Đang xem mẫu…' : 'Xem mẫu'}</button></div></form>
    <label className="mwc-preview-toggle"><input type="checkbox" checked={preview} onChange={event => setPreview(event.target.checked)} /> Hiện ảnh xem trước</label>
    {error && <p className="mwc-error" role="alert">{error}</p>}{message && <p role="status">{message}</p>}
    {exhausted && <p className="mwc-error" role="status">Máy chủ dùng chung đã hết lượt hôm nay. Hãy quay lại sau 00:00 hoặc kết nối tài khoản China cá nhân trong desktop.</p>}
    {model && <section className="mwc-model"><div className="mwc-model-heading">{preview && safeLink(model.design.coverUrl) && <img src={safeLink(model.design.coverUrl)} alt={model.design.title ?? 'Mẫu 3D'} referrerPolicy="no-referrer" />}<div><span className="mwc-eyebrow">MẪU {model.model_id}</span><h2>{model.design.title ?? 'Mẫu MakerWorld'}</h2><p>Tác giả: {model.design.designCreator?.name ?? '—'} · {model.instances.length} cấu hình</p><p>Giấy phép: {model.design.license ?? 'Xem trên MakerWorld'}</p><a href={`https://makerworld.cn/zh/models/${model.model_id}`} target="_blank" rel="noreferrer">Mở trên MakerWorld <ExternalLink size={13} /></a></div></div>
      <div className="mwc-tabs" role="tablist" aria-label="Nội dung mẫu">{tabs.map((label, index) => <button key={label} role="tab" id={`mwc-tab-${index}`} aria-selected={tab === index} aria-controls="mwc-panel" onClick={() => setTab(index)}>{label}</button>)}</div>
      <div id="mwc-panel" role="tabpanel" aria-labelledby={`mwc-tab-${tab}`}>
        {tab === 0 && <><div className="mwc-profiles">{model.instances.length === 0 && <p>Mẫu chưa có cấu hình để tải.</p>}{model.instances.map((profile, index) => <label key={profile.profileId ?? index} className={profileId === profile.profileId ? 'selected' : ''}><input type="radio" name="mwc-profile" disabled={!!busy || !profile.profileId} checked={profileId === profile.profileId} onChange={() => setProfileId(profile.profileId)} />{preview && safeLink(profile.cover ?? profile.thumbnailUrl) && <img src={safeLink(profile.cover ?? profile.thumbnailUrl)} alt="" loading="lazy" referrerPolicy="no-referrer" />}<span><strong>{profile.title ?? `Cấu hình ${index + 1}`}</strong><small>{profile.plateCount ?? '—'} bàn in · {profile.materialCnt ?? '—'} vật liệu{profile.printTimeSeconds ? ` · ${(profile.printTimeSeconds / 3600).toFixed(1)} giờ` : ''}</small></span></label>)}</div><div className="mwc-download"><span>3MF / CẤU HÌNH {profileId ?? '—'}</span><button onClick={() => void download()} disabled={!!busy || !profileId || exhausted || (!personal && cooldown > 0)}><Download size={17} />{busy === 'download' ? 'Đang tải và lưu…' : cooldown && !personal ? `Chờ ${cooldown}s` : 'Tải file 3MF'}</button></div></>}
        {tab === 1 && (guides.length ? <ul className="mwc-resources">{guides.map((item, index) => { const href = safeLink(item.url ?? item.fileUrl); return <li key={index}>{href ? <a href={href} target="_blank" rel="noreferrer">{String(item.name ?? item.title ?? `Tài liệu ${index + 1}`)} <ExternalLink size={13}/></a> : String(item.name ?? item.title ?? `Tài liệu ${index + 1}`)}</li>; })}</ul> : <p>Không có tài liệu đính kèm.</p>)}
        {tab === 2 && <p className="mwc-description">{plainText(model.design.summary) || 'Mẫu chưa có mô tả.'}</p>}
        {tab === 3 && (materials.length ? <ul className="mwc-resources">{materials.map((item, index) => <li key={index}>{String(item.displayParentTitle ?? item.displayTitle ?? item.title ?? `Vật tư ${index + 1}`)}{typeof item.quantity === 'number' && ` × ${item.quantity}`}{safeLink(item.url) && <a href={safeLink(item.url)} target="_blank" rel="noreferrer"> Xem vật tư <ExternalLink size={13}/></a>}</li>)}</ul> : <p>Không có danh sách vật tư.</p>)}
      </div></section>}
    <footer className="mwc-footer">Tôn trọng giấy phép của tác giả. <a href="https://mwc.3dhubvn.net/" target="_blank" rel="noreferrer">Tham chiếu DMbuddy</a> · <Link to="/downloads">Tải ứng dụng</Link></footer>
  </main>;
}
