import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { useAppShellController } from '../../mvc/controllers/useAppShellController';
import { useAuthController } from './useAuthController';

export function LoginView() {
  const { language, setLanguage } = useI18n();
  const isVi = language === 'vi';
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthController();
  const { themePreference, theme, cycleTheme } = useAppShellController();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const fromPath =
    (location.state as { from?: string } | null)?.from || '/';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const result = login(username, password, remember);
    if (!result.ok) {
      setError(
        isVi
          ? 'Tài khoản hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.'
          : 'Invalid username or password. Please try again.',
      );
      return;
    }
    navigate(fromPath === '/login' ? '/' : fromPath, { replace: true });
  };

  const renderThemeIcon = () => {
    if (themePreference === 'system') return <Monitor size={15} />;
    return theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />;
  };

  const themeLabel =
    themePreference === 'system'
      ? isVi ? 'Theo hệ thống' : 'System'
      : themePreference === 'light'
        ? isVi ? 'Sáng' : 'Light'
        : isVi ? 'Tối' : 'Dark';

  return (
    <div className="ff-login-screen" data-theme={theme}>
      <header className="ff-login-topbar">
        <div className="ff-brand" aria-label="DoTo3D">
          <span className="ff-brand-mark">D</span>
          <span className="ff-brand-text">
            <strong>DoTo3D</strong>
            <small>3D STUDIO</small>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="ff-icon-btn"
            onClick={cycleTheme}
            title={themeLabel}
            aria-label={isVi ? `Chế độ nền: ${themeLabel}` : `Theme mode: ${themeLabel}`}
          >
            {renderThemeIcon()}
            <span className="ff-btn-label">{themeLabel}</span>
          </button>

          <div className="ff-lang-switch" role="group" aria-label="Language">
            <button
              type="button"
              className={language === 'vi' ? 'active' : ''}
              onClick={() => setLanguage('vi')}
            >
              VI
            </button>
            <button
              type="button"
              className={language === 'en' ? 'active' : ''}
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className="ff-login-main">
        <section className="ff-login-card ff-card">
          <div className="ff-login-head">
            <span className="ff-badge ff-badge-primary">
              <ShieldCheck size={12} />
              {isVi ? 'XÁC THỰC HỆ THỐNG DOTO3D' : 'DOTO3D STUDIO ACCESS'}
            </span>
            <h1>{isVi ? 'Đăng nhập vào DoTo3D' : 'Sign in to DoTo3D'}</h1>
            <p>
              {isVi
                ? 'Nhập tài khoản quản trị để truy cập toàn bộ các module thiết kế và xuất file 3D.'
                : 'Enter your administrator credentials to unlock all modular 3D creation studios.'}
            </p>
          </div>

          <form className="ff-login-form" onSubmit={handleSubmit}>
            <div className="ff-field">
              <label htmlFor="doto3d-username">
                {isVi ? 'Tài khoản' : 'Username'}
              </label>
              <div className="ff-input-icon-wrap">
                <User size={16} />
                <input
                  id="doto3d-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  required
                  className="ff-input"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError('');
                  }}
                  placeholder={isVi ? 'Nhập tên tài khoản...' : 'Enter username...'}
                />
              </div>
            </div>

            <div className="ff-field">
              <label htmlFor="doto3d-password">
                {isVi ? 'Mật khẩu' : 'Password'}
              </label>
              <div className="ff-input-icon-wrap">
                <Lock size={16} />
                <input
                  id="doto3d-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className="ff-input"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError('');
                  }}
                  placeholder={isVi ? 'Nhập mật khẩu...' : 'Enter password...'}
                />
                <button
                  type="button"
                  className="ff-input-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? isVi ? 'Ẩn mật khẩu' : 'Hide password'
                      : isVi ? 'Hiện mật khẩu' : 'Show password'
                  }
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <label className="ff-checkbox-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>
                {isVi ? 'Ghi nhớ phiên đăng nhập trên trình duyệt này' : 'Keep me signed in on this browser'}
              </span>
            </label>

            {error && (
              <div className="ff-alert ff-alert-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="ff-btn ff-btn-primary"
              style={{ width: '100%', height: 44, fontSize: 14 }}
            >
              {isVi ? 'Đăng nhập' : 'Sign in'}
              <ArrowRight size={16} />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
