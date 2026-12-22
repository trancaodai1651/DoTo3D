import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ExternalLink,
  MonitorDown,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDownloadsController } from '../controllers/useDownloadsController';

export function DownloadsView() {
  const { assets, copy, releaseRoot } = useDownloadsController();

  const renderIcon = (id: 'windows' | 'macos') => {
    if (id === 'windows') return <MonitorDown size={22} />;
    return <Package size={22} />;
  };

  return (
    <main className="ff-page-container">
      <header className="ff-page-header">
        <div>
          <span className="ff-badge ff-badge-primary">{copy.eyebrow}</span>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/" className="ff-btn">
            <ArrowLeft size={15} />
            {copy.backLabel}
          </Link>
          <a
            href={releaseRoot}
            target="_blank"
            rel="noreferrer"
            className="ff-btn ff-btn-primary"
          >
            <ExternalLink size={15} />
            {copy.releaseLabel}
          </a>
        </div>
      </header>

      <section className="ff-cards-2" aria-label={copy.eyebrow}>
        {assets.map((asset) => (
          <article
            key={asset.id}
            className="ff-card"
            style={{
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              borderColor: asset.recommended ? 'var(--ff-primary-border)' : undefined,
              boxShadow: asset.recommended ? 'var(--ff-shadow-md)' : undefined,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span className="ff-tool-icon">{renderIcon(asset.id)}</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {asset.recommended && (
                  <span className="ff-badge ff-badge-success">
                    <CheckCircle2 size={11} />
                    {copy.recommendedLabel}
                  </span>
                )}
                <span className="ff-badge">{asset.badge}</span>
              </div>
            </div>

            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 19, fontFamily: 'var(--ff-font-display)', color: 'var(--ff-text)' }}>
                {asset.title}
              </h2>
              <small style={{ color: 'var(--ff-text-muted)', fontSize: 12 }}>
                {asset.subtitle}
              </small>
            </div>

            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'var(--ff-text-secondary)', flex: 1 }}>
              {asset.description}
            </p>

            <a
              href={asset.href}
              target="_blank"
              rel="noreferrer"
              className={`ff-btn ${asset.recommended ? 'ff-btn-primary' : ''}`}
              style={{ width: '100%' }}
            >
              <Download size={15} />
              {copy.downloadLabel}
              <ArrowUpRight size={15} />
            </a>
          </article>
        ))}
      </section>

      <section className="ff-card" style={{ padding: 20, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <span className="ff-tool-icon" style={{ width: 40, height: 40 }}>
          <ShieldCheck size={19} />
        </span>
        <div>
          <strong style={{ display: 'block', fontSize: 14, color: 'var(--ff-text)', marginBottom: 4 }}>
            {copy.updaterTitle}
          </strong>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ff-text-secondary)', lineHeight: 1.6 }}>
            {copy.updaterNote}
          </p>
        </div>
      </section>
    </main>
  );
}
