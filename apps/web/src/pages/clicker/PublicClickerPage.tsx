import { AdminToolPage } from '../../AdminToolPage';
import './public-clicker-page.css';

export function PublicClickerPage() {
  return (
    <div className="public-clicker-page-shell">
      <AdminToolPage mode="clicker" publicAccess />
    </div>
  );
}
