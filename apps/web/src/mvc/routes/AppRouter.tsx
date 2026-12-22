import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PageTransition } from '../../components/Shell';
import { useI18n } from '../../lib/i18n';
import { LoginView, useAuthController } from '../../modules/auth';
import { ISOLATED_PAGE_MODULES } from '../../modules/registry';
import { ModuleBoundary } from '../views/ModuleBoundary';

export function AppRouter() {
  const { language } = useI18n();
  const isVi = language === 'vi';
  const { isAuthenticated } = useAuthController();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginView />} />
        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
              state={{ from: location.pathname }}
            />
          }
        />
      </Routes>
    );
  }

  const dashboardModule = ISOLATED_PAGE_MODULES[0];
  const DashboardFallback = dashboardModule.Component;

  return (
    <PageTransition>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />

        {ISOLATED_PAGE_MODULES.flatMap((mod) => {
          const ModuleComponent = mod.Component;
          const moduleName = isVi ? mod.name.vi : mod.name.en;
          return mod.paths.map((routePath) => (
            <Route
              key={`${mod.id}:${routePath}`}
              path={routePath}
              element={
                <ModuleBoundary moduleId={mod.id} moduleName={moduleName}>
                  <ModuleComponent />
                </ModuleBoundary>
              }
            />
          ));
        })}

        <Route
          path="*"
          element={
            <ModuleBoundary
              moduleId={dashboardModule.id}
              moduleName={isVi ? dashboardModule.name.vi : dashboardModule.name.en}
            >
              <DashboardFallback />
            </ModuleBoundary>
          }
        />
      </Routes>
    </PageTransition>
  );
}
