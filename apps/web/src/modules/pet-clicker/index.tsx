import { useEffect, useRef, useState } from 'react';
import { Box, Cat, Download, Focus, Layers3, PawPrint, Rabbit, RotateCcw } from 'lucide-react';
import { zipSync } from 'fflate';
import { buildSTLPart } from '../../clicker/export/stlExport';
import { buildThreeMF } from '../../clicker/export/threemfExport';
import { createViewer, type Viewer } from '../../clicker/viewer/viewer';
import { downloadFile } from '../../lib/downloadFile';
import { useI18n } from '../../lib/i18n';
import { useAppShellController } from '../../mvc/controllers/useAppShellController';
import { buildLettering, loadNameFont } from './lettering';
import {
  DEFAULT_DESIGN, PETS, readDraft, saveDraft,
  type BuildReply, type BuildRequest, type Pet, type PetDesign, type PetModel,
} from './model';
import './pet-clicker.css';

const icons = { cat: Cat, rabbit: Rabbit, bear: PawPrint };
const copy = {
  vi: {
    title: 'Clicker Móc Khóa Thú', subtitle: 'Mặt thú bấm MX và đế tên nổi theo yêu cầu.',
    pet: 'Mẫu thú', name: 'Tên hoặc biệt danh', line1: 'Dòng 1', line2: 'Dòng 2 (tùy chọn)',
    width: 'Rộng mặt thú', fit: 'Chỉnh độ khít hốc MX', fitHint: 'Tăng giá trị nếu switch vào quá chặt.',
    palette: 'Màu in', body: 'Đế', text: 'Tên', face: 'Mặt thú', details: 'Tai và mõm',
    preview: 'Xem mô hình 3D', assembled: 'Lắp ráp', exploded: 'Tách chi tiết', frame: 'Vừa khung',
    working: 'Đang dựng mô hình…', ready: 'Sẵn sàng xuất', exported: 'Đã lưu file.',
    meshError: 'Dựng mô hình thất bại. Thử nạp lại hoặc đổi thiết lập.',
    glyphError: 'Tên có ký tự ngoài phông chữ. Hãy dùng chữ, số hoặc dấu có trong phông.',
    longError: 'Dòng tên quá dài ở kích thước này. Hãy chia hai dòng hoặc tăng bề rộng.',
    previewError: 'Không mở được WebGL. Bạn vẫn có thể xuất file khi mô hình sẵn sàng.',
    exportError: 'Lưu file thất bại. Vui lòng thử lại.',
    retry: 'Nạp lại mô hình', reset: 'Đặt lại',
    print: 'Lắp sau khi in', instructions: 'Ấn switch MX vào hốc đế, rồi ấn mặt thú lên trục chữ thập. Lắp khoen đường kính lỗ 4,2 mm.',
    orbit: 'Kéo để xoay · Cuộn để phóng · Chuột phải để dịch',
    stl: 'STL riêng (ZIP)', mf: '3MF đa màu',
  },
  en: {
    title: 'Pet Clicker Keychain', subtitle: 'A pressable MX pet face with a custom raised name.',
    pet: 'Pet design', name: 'Name or nickname', line1: 'Line 1', line2: 'Line 2 (optional)',
    width: 'Face width', fit: 'MX socket fit', fitHint: 'Increase this value if the switch is too tight.',
    palette: 'Print colors', body: 'Body', text: 'Name', face: 'Pet face', details: 'Ears and muzzle',
    preview: '3D model preview', assembled: 'Assembled', exploded: 'Exploded', frame: 'Fit',
    working: 'Building model…', ready: 'Ready to export', exported: 'File saved.',
    meshError: 'Could not build the model. Reload it or change the settings.',
    glyphError: 'The name contains a character outside the font. Use supported lettering, numbers or punctuation.',
    longError: 'The name is too long for this size. Use two lines or increase the width.',
    previewError: 'WebGL is unavailable. You can export once the model is ready.',
    exportError: 'Could not save the file. Please try again.',
    retry: 'Reload model', reset: 'Reset',
    print: 'Assemble after printing', instructions: 'Press the MX switch into the body and the face onto the cross stem. Attach a ring through the 4.2 mm hole.',
    orbit: 'Drag to orbit · Scroll to zoom · Right drag to pan',
    stl: 'Separate STL (ZIP)', mf: 'Color 3MF',
  },
} as const;

type BuildState = { design: PetDesign; model: PetModel } | { design: PetDesign; error: string };

export default function PetClickerPage() {
  const { language } = useI18n();
  const { theme } = useAppShellController();
  const t = copy[language];
  const [design, setDesign] = useState(readDraft);
  const [build, setBuild] = useState<BuildState>();
  const [attempt, setAttempt] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'error'>();
  const [saving, setSaving] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const hasFramed = useRef(false);
  const worker = useRef<Worker | null>(null);
  const font = useRef<ReturnType<typeof loadNameFont> | null>(null);
  const sequence = useRef(0);

  const model = build && 'model' in build ? build.model : undefined;
  const current = build?.design === design ? build : undefined;
  const error = current && 'error' in current ? current.error : undefined;
  const update = (fields: Partial<PetDesign>) => {
    setSaveStatus(undefined);
    setDesign((previous) => ({ ...previous, ...fields }));
  };

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    try {
      const instance = createViewer(element);
      viewer.current = instance;
      return () => {
        instance.dispose();
        viewer.current = null;
      };
    } catch {
      setWebglError(true);
    }
  }, []);

  useEffect(() => { viewer.current?.setTheme(theme); }, [theme]);
  useEffect(() => { viewer.current?.setView(exploded ? 'exploded' : 'assembled'); }, [exploded]);
  useEffect(() => {
    const instance = viewer.current;
    if (!instance || !model) return;
    instance.setParts(model.parts, hasFramed.current);
    if (!hasFramed.current) {
      instance.setCameraElevation(57);
      instance.resetCamera();
      hasFramed.current = true;
    }
  }, [model]);
  useEffect(() => {
    const instance = new Worker(new URL('./geometry.worker.ts', import.meta.url), { type: 'module' });
    worker.current = instance;
    return () => { instance.terminate(); worker.current = null; };
  }, [attempt]);

  useEffect(() => {
    saveDraft(design);
    const instance = worker.current;
    if (!instance) return;
    const id = ++sequence.current;
    let active = true;
    const handleError = () => { if (active) setBuild({ design, error: 'geometry' }); };
    const handleReply = ({ data }: MessageEvent<BuildReply>) => {
      if (!active || data.id !== id) return;
      setBuild('model' in data ? { design, model: data.model } : { design, error: 'geometry' });
    };
    instance.addEventListener('message', handleReply);
    instance.addEventListener('error', handleError);
    const timer = setTimeout(async () => {
      try {
        font.current ??= loadNameFont().catch((reason) => { font.current = null; throw reason; });
        const typeface = await font.current;
        if (!active) return;
        const letters = buildLettering(typeface, [design.name, design.secondLine], design.faceWidth);
        instance.postMessage({ id, design, ...letters } satisfies BuildRequest);
      } catch (reason) {
        if (active) setBuild({ design, error: reason instanceof Error ? reason.message : 'geometry' });
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
      instance.removeEventListener('message', handleReply);
      instance.removeEventListener('error', handleError);
    };
  }, [design, attempt]);

  const exportModel = async (format: '3mf' | 'zip') => {
    if (!current || !('model' in current) || saving) return;
    setSaving(true);
    setSaveStatus(undefined);
    const fileName = `doto3d-${design.pet}-clicker.${format}`;
    try {
      const data = format === '3mf'
        ? buildThreeMF(current.model.parts, { target: 'bambu', topOrientation: 'face-down', supports: 'off' })
        : zipSync({
          '01-mx-body.stl': buildSTLPart(current.model.monochrome, 'base'),
          '02-mx-cap.stl': buildSTLPart(current.model.monochrome, 'top'),
        });
      const saved = await downloadFile(new Blob([new Uint8Array(data)], {
        type: format === '3mf' ? 'model/3mf' : 'application/zip',
      }), fileName);
      if (saved) setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  const message = error === 'unsupported-character' ? t.glyphError
    : error === 'name-too-long' ? t.longError
      : error ? t.meshError : saveStatus === 'saved' ? t.exported
        : saveStatus === 'error' ? t.exportError : current ? t.ready : t.working;

  return (
    <main className="pet-clicker">
      <header className="pet-clicker-header">
        <div><h1>{t.title}</h1><p>{t.subtitle}</p></div>
        <button type="button" onClick={() => update(DEFAULT_DESIGN)}><RotateCcw size={15} />{t.reset}</button>
      </header>
      <div className="pet-clicker-workbench">
        <aside className="pet-clicker-controls">
          <fieldset>
            <legend>{t.pet}</legend>
            <div className="pet-clicker-pets">
              {(Object.keys(PETS) as Pet[]).map((pet) => {
                const Icon = icons[pet];
                return <button type="button" key={pet} aria-pressed={pet === design.pet}
                  onClick={() => update({ pet, faceColor: PETS[pet].color })}>
                  <Icon size={22} aria-hidden="true" />{PETS[pet][language]}
                </button>;
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.name}</legend>
            <input aria-label={t.line1} placeholder={t.line1} value={design.name} maxLength={18}
              onChange={(event) => update({ name: event.target.value })} />
            <input aria-label={t.line2} placeholder={t.line2} value={design.secondLine} maxLength={18}
              onChange={(event) => update({ secondLine: event.target.value })} />
          </fieldset>
          <div className="pet-clicker-dimensions">
            <label><span>{t.width}<span>{design.faceWidth} mm</span></span>
              <input type="range" aria-label={t.width} min={30} max={48} value={design.faceWidth}
                onChange={(event) => update({ faceWidth: event.target.valueAsNumber })} />
            </label>
            <label><span>{t.fit}<span>{design.socketFit}%</span></span>
              <input type="range" aria-label={t.fit} min={-2} max={3} step={0.25} value={design.socketFit}
                onChange={(event) => update({ socketFit: event.target.valueAsNumber })} />
            </label>
            <small>{t.fitHint}</small>
          </div>
          <fieldset>
            <legend>{t.palette}</legend>
            <div className="pet-clicker-colors">
              {([
                ['bodyColor', t.body], ['textColor', t.text],
                ['faceColor', t.face], ['detailColor', t.details],
              ] as const).map(([key, label]) => <label key={key}>
                <input type="color" value={design[key]} onChange={(event) => update({ [key]: event.target.value })} />
                {label}
              </label>)}
            </div>
          </fieldset>
        </aside>

        <section className="pet-clicker-stage" aria-label={t.preview} aria-busy={!current}>
          <div className="pet-clicker-view-bar">
            <div role="group" aria-label={t.preview}>
              <button type="button" aria-pressed={!exploded} onClick={() => setExploded(false)}><Box size={16} />{t.assembled}</button>
              <button type="button" aria-pressed={exploded} onClick={() => setExploded(true)}><Layers3 size={16} />{t.exploded}</button>
            </div>
            <button type="button" disabled={!model || webglError} onClick={() => viewer.current?.resetCamera()}><Focus size={16} />{t.frame}</button>
          </div>
          <div className="pet-clicker-viewport" ref={host} />
          {webglError && <p className="pet-clicker-preview-message" role="status">{t.previewError}</p>}
          <div className="pet-clicker-measure">
            <span>{webglError ? '' : t.orbit}</span>
            {model && <output>{model.dimensions.map((dimension) => dimension.toFixed(1)).join(' × ')} mm</output>}
          </div>
        </section>
      </div>
      <footer className="pet-clicker-footer">
        <div>
          <strong>{t.print}</strong><p>{t.instructions}</p>
        </div>
        <div className="pet-clicker-export">
          <p role="status" data-error={Boolean(error || saveStatus === 'error')}>{message}</p>
          <div>
            {error && error !== 'unsupported-character' && error !== 'name-too-long' &&
              <button type="button" onClick={() => { setBuild(undefined); setAttempt(attempt + 1); }}>{t.retry}</button>}
            <button type="button" disabled={!current || !!error || saving} onClick={() => void exportModel('zip')}>{t.stl}</button>
            <button type="button" className="pet-clicker-primary" disabled={!current || !!error || saving}
              onClick={() => void exportModel('3mf')}><Download size={16} />{t.mf}</button>
          </div>
        </div>
      </footer>
    </main>
  );
}
