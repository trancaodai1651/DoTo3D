import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';

interface ErrorBoundaryProps {
  moduleId: string;
  moduleName: string;
  isVi: boolean;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  resetKey: number;
}

class ModuleErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    resetKey: 0,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected module runtime error.',
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.moduleId !== this.props.moduleId && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[DoTo3D Module Error: ${this.props.moduleId}]`, error, info);
  }

  handleRetry = () => {
    this.setState((prev) => ({
      hasError: false,
      errorMessage: '',
      resetKey: prev.resetKey + 1,
    }));
  };

  render() {
    if (this.state.hasError) {
      const { isVi, moduleName, moduleId } = this.props;
      return (
        <main className="ff-page-container">
          <section
            className="ff-card"
            role="alert"
            style={{
              maxWidth: 640,
              margin: '48px auto',
              padding: 32,
              display: 'grid',
              gap: 16,
              borderColor: 'rgba(244, 63, 94, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                className="ff-tool-icon"
                style={{
                  borderColor: 'rgba(244, 63, 94, 0.4)',
                  background: 'var(--ff-danger-soft)',
                  color: 'var(--ff-danger)',
                }}
              >
                <AlertTriangle size={20} />
              </span>
              <div>
                <span className="ff-badge">MODULE ISOLATION · {moduleId}</span>
                <h2 style={{ margin: '6px 0 0', fontSize: 20 }}>
                  {isVi
                    ? `Module "${moduleName}" gặp sự cố`
                    : `Module "${moduleName}" encountered an error`}
                </h2>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: 14, color: 'var(--ff-text-secondary)', lineHeight: 1.6 }}>
              {isVi
                ? 'Lỗi đã được cô lập trong phạm vi module này và không ảnh hưởng tới các module khác của DoTo3D.'
                : 'This error is strictly isolated to this module and does not affect any other DoTo3D modules.'}
            </p>

            <code
              style={{
                display: 'block',
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--ff-bg-subtle)',
                border: '1px solid var(--ff-border)',
                color: 'var(--ff-danger)',
                fontSize: 12,
                overflowX: 'auto',
              }}
            >
              {this.state.errorMessage}
            </code>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="ff-btn ff-btn-primary"
                onClick={this.handleRetry}
              >
                <RefreshCw size={15} />
                {isVi ? 'Tải lại module' : 'Reload module'}
              </button>
              <Link to="/" className="ff-btn">
                <Home size={15} />
                {isVi ? 'Về bảng điều khiển' : 'Back to Hub'}
              </Link>
            </div>
          </section>
        </main>
      );
    }

    return (
      <div key={this.state.resetKey} className="ff-module-host" data-module={this.props.moduleId}>
        {this.props.children}
      </div>
    );
  }
}

export function ModuleBoundary({
  moduleId,
  moduleName,
  children,
}: {
  moduleId: string;
  moduleName: string;
  children: ReactNode;
}) {
  const { language } = useI18n();
  const isVi = language === 'vi';

  return (
    <ModuleErrorBoundary moduleId={moduleId} moduleName={moduleName} isVi={isVi}>
      <Suspense
        fallback={
          <div
            role="status"
            style={{
              minHeight: 'calc(100dvh - var(--ff-topbar-height, 54px))',
              display: 'grid',
              placeItems: 'center',
              padding: 32,
            }}
          >
            <div
              className="ff-card"
              style={{
                padding: '20px 28px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--ff-text)',
              }}
            >
              <Loader2 size={18} style={{ color: 'var(--ff-primary-light)' }} />
              <span>
                {isVi ? `Đang tải ${moduleName}…` : `Loading ${moduleName}…`}
              </span>
            </div>
          </div>
        }
      >
        {children}
      </Suspense>
    </ModuleErrorBoundary>
  );
}
