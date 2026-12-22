import { LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { signOutAdmin } from './lib/supabase';
import { useI18n } from './lib/i18n';

type AdminWorkspaceNavProps = { compact?: boolean };
type WorkspaceLink = { to: string; label: string; mark: string; labelKey?: string };

const workspaces: WorkspaceLink[] = [
  { to: '/admin/makerworld', label: 'MakerWorld China', mark: 'MW' },
  { to: '/admin/clicker', label: 'Clicker', mark: 'C' },
  { to: '/admin/svg-layers', label: 'SVG Layers', mark: 'S' },
  { to: '/admin/image-vectorizer', label: 'Vectorizer', mark: 'V' },
  { to: '/admin/multi-color', label: 'Multi Color', mark: 'MC' },
  { to: '/admin/flex-keychain', label: 'Flex Keychain', mark: 'K' },
  { to: '/admin/mekey-studio', label: 'MeKey Studio', labelKey: 'admin.mekeyStudio', mark: 'MK' },
  { to: '/admin/flex-organizer', label: 'Flex Organizer', mark: 'O' },
  { to: '/admin/flex-lamp', label: 'Flex Lamp', mark: 'L' },
  { to: '/admin/parametric-model-maker', label: 'Model Maker', mark: 'PM' },
];

export function AdminWorkspaceNav({ compact = false }: AdminWorkspaceNavProps) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const handleSignOut = async () => {
    await signOutAdmin();
    navigate('/admin', { replace: true });
  };

  return <nav className={`admin-workspace-nav${compact ? ' compact' : ''}`} aria-label="Admin workspaces">
    <NavLink className="admin-workspace-nav-home" to="/admin" end><span className="admin-workspace-nav-mark">D</span><span>DoTo3D</span></NavLink>
    <div className="admin-workspace-nav-links">{workspaces.map((workspace) => <NavLink key={workspace.to} to={workspace.to} className={({ isActive }) => `admin-workspace-nav-link${isActive ? ' active' : ''}`}><span className="admin-workspace-nav-mark">{workspace.mark}</span><span>{workspace.labelKey ? t(workspace.labelKey) : workspace.label}</span></NavLink>)}</div>
    <button type="button" className="admin-workspace-nav-signout" onClick={() => { void handleSignOut(); }} aria-label={t('admin.signOut')}><LogOut size={14} /><span>{t('admin.signOut')}</span></button>
  </nav>;
}
