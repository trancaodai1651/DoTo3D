import { HashRouter } from 'react-router-dom';
import './desktop-shell.css';
import { LanguageProvider } from './lib/i18n';
import { AuthProvider, useAuthController } from './modules/auth';
import { AppRouter, AppShellProvider, AppShellView } from './mvc';

function AppRoot() {
  const { isAuthenticated } = useAuthController();

  if (!isAuthenticated) {
    return <AppRouter />;
  }

  return (
    <AppShellView>
      <AppRouter />
    </AppShellView>
  );
}

export default function App() {
  return (
    <HashRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppShellProvider>
            <AppRoot />
          </AppShellProvider>
        </AuthProvider>
      </LanguageProvider>
    </HashRouter>
  );
}
