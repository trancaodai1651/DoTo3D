import { useEffect, useRef, useState } from 'react';
import type { ClickerMode } from './clicker/bootstrap';
import { bootstrapClickerWorkspace, unmountClickerWorkspace } from './clicker/bootstrap';
import clickerStyle from './clicker/style.css?inline';
import flexKeychainStyle from './clicker/features/flexKeychain/styles.css?inline';
import flexOrganizerStyle from './clicker/features/flexOrganizer/styles.css?inline';
import svgLayersStyle from './clicker/features/svgLayers/styles.css?inline';
import imageVectorizerStyle from './clicker/features/imageVectorizer/styles.css?inline';
import multiColorStyle from './clicker/features/multiColor/styles.css?inline';
import referenceStyle from './pages/clicker/reference.css?inline';
import type { ClickerLanguage } from './clicker/i18n';
import { useAppShellController } from './mvc/controllers/useAppShellController';

type ClickerWorkspaceLabels = {
  clicker: string;
  flexKeychain: string;
  flexOrganizer: string;
  svgLayers: string;
  imageVectorizer: string;
  multiColor: string;
};

const runtimeOverrides = `
:host { display: block; position: relative; height: 100%; min-height: 0; overflow: hidden; color-scheme: dark; --bg: #080c14; --panel: #111827; --panel-2: #172033; --line: rgba(148,163,184,.16); --text: #f1f5f9; --muted: #94a3b8; --accent: #3b82f6; --accent-text: #ffffff; --accent-2: #10b981; }
:host([data-theme='light']) { color-scheme: light; --bg: #f4f7fb; --panel: #ffffff; --panel-2: #f1f5f9; --line: rgba(15,23,42,.12); --text: #0f172a; --muted: #475569; --accent: #2563eb; --accent-text: #ffffff; --accent-2: #059669; }
:host, .clicker-surface { background: var(--bg); color: var(--text); font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; }
.clicker-surface { position: relative; height: 100%; min-height: 0; overflow: hidden; border-radius: inherit; background: var(--bg); }
#layout { grid-template-columns: minmax(250px, 294px) minmax(0, 1fr) minmax(340px, 420px); background: var(--bg); }
#viewport { background: radial-gradient(circle at 50% 38%, rgba(59,130,246,.12), transparent 34%), linear-gradient(145deg, #0d1424 0%, #090e19 72%); }
.sidebar { padding: 20px 18px; background: var(--panel); backdrop-filter: blur(18px); }
.sidebar.left { border-right-color: var(--line); }
.sidebar.right { border-left-color: var(--line); }
.app-header { gap: 8px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
.app-header h1 { font-family: 'Space Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif; font-size: 20px; letter-spacing: -.03em; }
.app-subtitle { max-width: 240px; color: var(--muted); font-size: 13px; line-height: 1.55; }
.btn-back-home { align-self: flex-start; min-height: 34px; padding: 0 12px; border-radius: 10px; background: var(--panel-2); color: var(--muted); font-size: 12px; }
.btn-back-home:hover { background: rgba(59,130,246,.14); color: var(--accent); }
.section { padding: 16px 0; }
.label, details.section-collapsible > summary { color: var(--muted); font: 600 12px/1.4 'JetBrains Mono', monospace; letter-spacing: .07em; text-transform: uppercase; }
.field label, .prow-header > label, .switch-row .switch-label { font-size: 13.5px; }
.prow-stacked { gap: 8px; margin-bottom: 14px; }
.prow-stacked .val, .field input, .field select, textarea, input { border-color: var(--line); border-radius: 10px; background: var(--panel-2); color: var(--text); font-size: 13.5px; }
button { border-radius: 10px; font-size: 13.5px; }
button.primary, .tab.active, .shape-group button.active, .btn.primary { border-color: var(--accent); border-radius: 10px; background: var(--accent); color: var(--accent-text); }
button.secondary, .utility-btn { border-color: var(--line); border-radius: 10px; background: var(--panel-2); color: var(--text); }
button.secondary:hover, .utility-btn:hover { border-color: rgba(59,130,246,.6); background: rgba(59,130,246,.12); color: var(--accent); }
.tabs, .import-grid, .sample-inline-item, .fil-row { border-color: var(--line); background: var(--panel-2); }
.tab { border-radius: 8px; color: var(--muted); }
.drop { border-color: rgba(59,130,246,.68); outline-color: rgba(59,130,246,.18); border-radius: 14px; background: rgba(59,130,246,.06); }
.sample-inline-item { border-radius: 12px; padding: 7px; }
.sample-inline-item:hover { border-color: var(--accent); background: rgba(59,130,246,.12); }
.sidebar-sticky-footer { position: static; bottom: auto; margin: 16px -18px 0; padding: 16px 18px 18px; border-top: 1px solid var(--line); background: var(--panel); }
#status { left: 18px; bottom: 18px; border-color: var(--line); border-radius: 12px; background: rgba(17,24,39,.92); color: #f1f5f9; box-shadow: 0 14px 35px rgba(0,0,0,.22); font: 500 12px/1.45 'JetBrains Mono', monospace; }
#tool-screen { display: block !important; height: 100%; min-height: 0; opacity: 1 !important; }
#layout { width: 100%; height: 100%; min-height: 0; }
.flex-shell, #flex-organizer { position: absolute !important; inset: 0 !important; width: 100%; height: 100%; }
.flex-topbar, .org-topbar { height: 66px; padding-inline: 24px; }
.flex-main { inset: 66px 0 0; grid-template-columns: minmax(0, 1fr) clamp(380px, 31vw, 480px); }
.flex-sidebar { padding: 24px 22px 32px; }
.flex-sidebar-title h1, .org-sidebar-heading h1 { font-size: 22px; }
.flex-card { padding: 16px; border-radius: 15px; }
.org-main { inset: 66px 0 0; grid-template-columns: minmax(0, 1fr) clamp(420px, 35vw, 540px); }
.org-sidebar { padding: 22px 20px 30px; }
.org-sidebar-heading { padding: 4px 7px 18px; }
.org-section summary { padding-inline: 7px; }
.org-section-body { padding-inline: 7px; }
.org-sidebar-footer { margin-inline: -20px; padding-inline: 20px; }
@media (max-width: 820px) {
  .flex-main { grid-template-columns: minmax(0, 1fr) 350px; }
  .org-main { grid-template-columns: minmax(0, 1fr) 390px; }
}
@media (max-width: 680px) {
  .flex-topbar, .org-topbar { height: 58px; padding-inline: 16px; }
  .flex-main { inset: 58px 0 0; }
  .org-main { inset: 58px 0 0; }
  .org-sidebar-footer { margin-inline: -14px; padding-inline: 14px; }
}
@media (max-width: 980px) { #layout { grid-template-columns: minmax(220px, .82fr) minmax(260px, 1fr) minmax(220px, .82fr); } }
@media (max-width: 900px) {
  #layout { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(220px, .8fr) minmax(380px, 1fr) minmax(300px, 1fr); overflow: auto; }
  .sidebar { height: 100%; max-height: none; overflow-y: auto; padding: 18px 16px; }
  #viewport { min-height: clamp(380px, 52vh, 520px); }
  button, [role='button'], input:not([type='range']), select { min-height: 42px; }
}
@media (max-width: 520px) {
  .sidebar { padding: 15px 13px; }
  .section { padding: 14px 0; }
  .app-header h1 { font-size: 21px; }
  .app-subtitle { font-size: 14px; }
  .prow-stacked { gap: 7px; margin-bottom: 13px; }
  #viewport { min-height: 380px; }
  #status { left: 12px; bottom: 12px; }
}
.only-dark { display: inline-block !important; }
.only-light { display: none !important; }
`;

function ClickerRuntime({ mode, language, presentation = 'studio' }: { mode: ClickerMode; language: ClickerLanguage; presentation?: 'studio' | 'reference' }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { theme } = useAppShellController();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
    shadow.replaceChildren();
    const style = document.createElement('style');
    style.textContent = `${clickerStyle}\n${flexKeychainStyle}\n${flexOrganizerStyle}\n${svgLayersStyle}\n${imageVectorizerStyle}\n${multiColorStyle}\n${runtimeOverrides}\n${presentation === 'reference' ? referenceStyle : ''}`;
    const surface = document.createElement('div');
    surface.className = 'clicker-surface';
    shadow.append(style, surface);
    let controller: { destroy?: () => void } | void;
    try {
      controller = bootstrapClickerWorkspace(surface, mode, language, presentation) as { destroy?: () => void } | void;
    } catch (error) {
      surface.textContent = error instanceof Error ? error.message : String(error);
    }
    return () => {
      controller?.destroy?.();
      unmountClickerWorkspace(surface);
      shadow.replaceChildren();
    };
  }, [mode, language, presentation]);

  return <div className="clicker-runtime" data-theme={theme} ref={hostRef} />;
}

export function ClickerWorkspacePage({ labels, initialMode = 'clicker', showModeTabs = true, language = 'en', presentation = 'studio' }: { labels: ClickerWorkspaceLabels; initialMode?: ClickerMode; showModeTabs?: boolean; language?: ClickerLanguage; presentation?: 'studio' | 'reference' }) {
  const [mode, setMode] = useState<ClickerMode>(initialMode);
  const modes: Array<[ClickerMode, string]> = [['clicker', labels.clicker], ['flex-keychain', labels.flexKeychain], ['flex-organizer', labels.flexOrganizer], ['svg-layers', labels.svgLayers], ['image-vectorizer', labels.imageVectorizer], ['multi-color', labels.multiColor]];
  return <div className={`clicker-workspace-shell ${showModeTabs ? '' : 'clicker-workspace-shell-standalone'}`}>{showModeTabs && <div className="clicker-mode-tabs" role="tablist">{modes.map(([value, label]) => <button key={value} className={mode === value ? 'active' : ''} type="button" role="tab" aria-selected={mode === value} onClick={() => setMode(value)}>{label}</button>)}</div>}<ClickerRuntime key={`${mode}-${language}-${presentation}`} mode={mode} language={language} presentation={presentation} /></div>;
}
