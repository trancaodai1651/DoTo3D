import { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { getDesktopInvoke } from '../../lib/downloadFile';
import { useI18n } from '../../lib/i18n';
import './desktop-updater.css';

type Update = { version: string; currentVersion: string; notes?: string };
export function DesktopUpdater() {
  const { language } = useI18n();
  const vi = language === 'vi';
  const [update, setUpdate] = useState<Update>();
  const [status, setStatus] = useState<'idle' | 'checking' | 'installing'>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const dismissed = useRef('');
  const inFlight = useRef(false);
  async function check(manual = false) {
    const invoke = getDesktopInvoke();
    if (!invoke || inFlight.current) return;
    inFlight.current = true; setStatus('checking');
    if (manual) { setMessage(''); setError(false); }
    try {
      const value = await invoke<Update | null>('check_desktop_update');
      if (value && (manual || value.version !== dismissed.current)) setUpdate(value);
      if (!value && manual) setMessage(vi ? 'Bạn đang dùng phiên bản mới nhất.' : 'You are up to date.');
    } catch {
      if (manual) { setError(true); setMessage(vi ? 'Chưa kiểm tra được cập nhật. Kiểm tra kết nối rồi thử lại.' : 'Could not check for updates. Check your connection and retry.'); }
    } finally { inFlight.current = false; setStatus('idle'); }
  }
  useEffect(() => {
    const timer = window.setTimeout(() => { void check(); }, 5000);
    const interval = window.setInterval(() => { void check(); }, 4 * 60 * 60 * 1000);
    return () => { window.clearTimeout(timer); window.clearInterval(interval); };
  }, []);
  async function install() {
    const invoke = getDesktopInvoke();
    if (!invoke || inFlight.current) return;
    inFlight.current = true; setStatus('installing'); setMessage(''); setError(false);
    try { await invoke('install_desktop_update'); }
    catch { setError(true); setMessage(vi ? 'Cập nhật chưa thành công. Bản hiện tại vẫn dùng được; hãy thử lại.' : 'Update failed. Your current version is still available; please retry.'); }
    finally { inFlight.current = false; setStatus('idle'); }
  }
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 6500);
    return () => window.clearTimeout(timer);
  }, [message]);
  const label = status === 'checking' ? (vi ? 'Đang kiểm tra…' : 'Checking…')
    : (vi ? 'Kiểm tra cập nhật' : 'Check for updates');
  return <aside className="desktop-update" aria-label={vi ? 'Cập nhật ứng dụng' : 'App updates'}>
    <button className="ff-icon-btn" aria-label={label} title={label} disabled={status !== 'idle'}
      onClick={() => void check(true)}><RefreshCw size={15}/></button>
    {update && <section className="desktop-update-card" aria-label={vi ? 'Có bản cập nhật mới' : 'Update available'}>
      <strong>{vi ? 'Có phiên bản mới' : 'Update available'} · {update.version}</strong>
      <p>{vi ? 'Ứng dụng sẽ tải, xác minh chữ ký và tự cài đặt. Hãy lưu công việc trước khi cập nhật; ứng dụng sẽ khởi động lại.' : 'The app will download, verify and install the update, then restart. Save your work before updating.'}</p>
      {update.notes && <details><summary>{vi ? 'Nội dung cập nhật' : 'Release notes'}</summary><p className="desktop-update-notes">{update.notes}</p></details>}
      <div><button disabled={status !== 'idle'} onClick={() => void install()}><Download size={15}/>{status === 'installing' ? (vi ? 'Đang tải và cài đặt…' : 'Downloading and installing…') : (vi ? 'Đồng ý cập nhật' : 'Update now')}</button><button disabled={status === 'installing'} onClick={() => { dismissed.current = update.version; setUpdate(undefined); setMessage(''); }}><X size={15}/>{vi ? 'Để sau' : 'Later'}</button></div>
    </section>}
    {message && <p className="desktop-update-message" role={error ? 'alert' : 'status'}>{message}</p>}
  </aside>;
}
