import { memo, useEffect, useRef, useState } from 'react';
import { Box, Download, Focus, Layers3, MousePointerClick, RotateCcw } from 'lucide-react';
import { zipSync } from 'fflate';
import type { MeshData } from '../../clicker/types';
import { buildSTLPart } from '../../clicker/export/stlExport';
import { buildThreeMF } from '../../clicker/export/threemfExport';
import { createViewer, type Viewer } from '../../clicker/viewer/viewer';
import { downloadFile } from '../../lib/downloadFile';
import { useI18n } from '../../lib/i18n';
import { useAppShellController } from '../../mvc/controllers/useAppShellController';
import { buildLettering, loadNameFont } from './lettering';
import {
  DEFAULT_DESIGN, PAIRS, PETS, SAMPLES, petColors, readDraft, sampleDesign, saveDraft,
  type BuildReply, type WorkerRequest, type Pet, type PetDesign, type PetModel,
} from './model';
import { petArtwork, pigments } from './artwork';
import { CAP_TRAVEL_MM } from './model';
import { zones, type Zone } from './relief';
import { Library, ReliefControls, ImportButton, type Panel } from './StudioControls';
import { FontControls, Measure, Palettes } from './DesignControls';
import './pet-clicker.css';

const PetIcon = memo(function PetIcon({ pet }: { pet: Pet }) {
  const art = petArtwork({ pet });
  const colors = pigments({ ...DEFAULT_DESIGN, pet, ...petColors(pet) });
  const outline = art.layers.filter((layer) => layer.outline).map(({ path }) =>
    'M' + path.map(([x, y]) => x + ',' + y).join('L') + 'Z').join('');
  const clipId = 'pet-shape-' + pet;
  return <svg viewBox={[-108, art.top - 6, 216, art.bottom - art.top + 12].join(' ')} aria-hidden="true">
    <defs><clipPath id={clipId}><path d={outline} /></clipPath></defs>
    <path d={outline} stroke="#8f604f" strokeWidth="6" fill={colors.faceColor} />
    <g clipPath={'url(#' + clipId + ')'}>
      {art.layers.map(({ path, color }, index) => <polygon key={index} fill={colors[color]}
        points={path.map(([x, y]) => x + ',' + y).join(' ')} />)}
    </g>
  </svg>;
});

const assetRoot = new URL(import.meta.env.BASE_URL + 'clicker-assets/', document.baseURI).href;
const copy = {
  vi: {
    title: 'Clicker Móc Khóa Thú', subtitle: 'Mặt thú bấm MX và đế tên nổi theo yêu cầu.',
    samples: 'Mẫu có sẵn', press: 'Giữ để bấm', split: 'Tách 3MF', four: 'Gộp hồng và đỏ trên nắp (4 màu)',
    ink: 'Nét mặt', accent: 'Mũi và tai', tongue: 'Lưỡi và chân',
    pet: 'Mẫu thú', name: 'Tên hoặc biệt danh', line1: 'Dòng 1', line2: 'Dòng 2 (tùy chọn)',
    width: 'Rộng mặt thú', fit: 'Chỉnh độ khít hốc MX', fitHint: 'Tăng giá trị nếu switch vào quá chặt.',
    palette: 'Màu in', body: 'Đế', text: 'Tên', face: 'Mặt thú', details: 'Lông',
    preview: 'Xem mô hình 3D', assembled: 'Lắp ráp', exploded: 'Tách chi tiết', frame: 'Vừa khung',
    working: 'Đang dựng mô hình…', ready: 'Sẵn sàng xuất', exported: 'Đã lưu file.',
    meshError: 'Dựng mô hình thất bại. Thử nạp lại hoặc đổi thiết lập.',
    glyphError: 'Tên có ký tự ngoài phông chữ. Hãy dùng chữ, số hoặc dấu có trong phông.',
    longError: 'Dòng tên quá dài ở kích thước này. Hãy chia dòng hoặc giảm cỡ chữ.',
    previewError: 'Không mở được WebGL. Bạn vẫn có thể xuất file khi mô hình sẵn sàng.',
    exportError: 'Lưu file thất bại. Vui lòng thử lại.',
    retry: 'Nạp lại mô hình', reset: 'Đặt lại',
    print: 'Lắp sau khi in', instructions: 'Ấn switch MX vào hốc đế, rồi ấn mặt thú lên trục chữ thập. Luồn dây qua lỗ Ø3,6 mm.',
    orbit: 'Kéo để xoay · Cuộn để phóng · Chuột phải để dịch',
    stl: 'STL riêng (ZIP)', mf: '3MF đa màu',
  },
  en: {
    title: 'Pet Clicker Keychain', subtitle: 'A pressable MX pet face with a custom raised name.',
    samples: 'Presets', press: 'Hold to press', split: 'Split 3MF', four: 'Combine pink and red on cap (4 colors)',
    ink: 'Features', accent: 'Nose and ears', tongue: 'Tongue and paws',
    pet: 'Pet design', name: 'Name or nickname', line1: 'Line 1', line2: 'Line 2 (optional)',
    width: 'Face width', fit: 'MX socket fit', fitHint: 'Increase this value if the switch is too tight.',
    palette: 'Print colors', body: 'Body', text: 'Name', face: 'Pet face', details: 'Fur',
    preview: '3D model preview', assembled: 'Assembled', exploded: 'Exploded', frame: 'Fit',
    working: 'Building model…', ready: 'Ready to export', exported: 'File saved.',
    meshError: 'Could not build the model. Reload it or change the settings.',
    glyphError: 'The name contains a character outside the font. Use supported lettering, numbers or punctuation.',
    longError: 'The name is too long for this size. Add a line or reduce the type size.',
    previewError: 'WebGL is unavailable. You can export once the model is ready.',
    exportError: 'Could not save the file. Please try again.',
    retry: 'Reload model', reset: 'Reset',
    print: 'Assemble after printing', instructions: 'Press the MX switch into the body and the face onto the cross stem. Thread a cord through the 3.6 mm hole.',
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
  const vi = language === 'vi';
  const [panel, setPanel] = useState<Panel>('design');
  const [selected, setSelected] = useState<Zone>('head');
  const [build, setBuild] = useState<BuildState>();
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<'assembled' | 'exploded' | 'base' | 'top'>('assembled');
  const exploded = view === 'exploded';
  const isolated = view === 'base' || view === 'top' ? view : null;
  const [webglError, setWebglError] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'error'>();
  const [saving, setSaving] = useState(false);
  const [lightBase, setLightBase] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const lastFrame = useRef<string | undefined>(undefined);
  const worker = useRef<Worker | null>(null);
  const font = useRef<{ id: string; value: Awaited<ReturnType<typeof loadNameFont>> } | null>(null);
  const sequence = useRef(0);
  const switchRequested = useRef(false);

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
      const instance = createViewer(element, 'portrait');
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

  useEffect(() => {
    const instance = viewer.current;
    if (!instance || !model) return;
    const visibleParts = isolated ? model.parts.filter((p) => p.group === isolated) : model.parts;
    instance.onPartPick((i, _x, _y, _shift, region) => {
      if (i === null) return;
      const name = visibleParts[i]?.name ?? '';
      const zone = region ?? (name === 'raised-name' ? name : name.replace(/^(raised|inlay)-/, '').split('-')[0]);
      if (Object.hasOwn(zones, zone)) {
        setPanel('relief');
        setSelected(zone as Zone);
      }
    });
    const frame = (isolated ?? 'both') + model.dimensions.slice(0, 2).map((dim) => dim.toFixed(1)).join('/');
    instance.setParts(visibleParts, frame === lastFrame.current);
    instance.setSwitchPlacements([{ x: 0, y: 0, rotation: 0, topZ: 30 }]);
    lastFrame.current = frame;
  }, [model, isolated]);
  useEffect(() => {
    const instance = new Worker(new URL('./geometry.worker.ts', import.meta.url), { type: 'module' });
    worker.current = instance;
    switchRequested.current = false;
    instance.addEventListener('message', ({ data }: MessageEvent<{ previewSwitch?: MeshData | null }>) => {
      if (!('previewSwitch' in data)) return;
      if (!data.previewSwitch) { switchRequested.current = false; return; }
      viewer.current?.setSwitch(data.previewSwitch);
      viewer.current?.setSwitchPlacements([{ x: 0, y: 0, rotation: 0, topZ: 30 }]);
    });
    return () => { instance.terminate(); worker.current = null; };
  }, [attempt]);

  useEffect(() => {
    viewer.current?.setView(exploded ? 'exploded' : 'assembled');
    viewer.current?.showSwitch(exploded);
    if (exploded && !switchRequested.current && worker.current) {
      worker.current.postMessage({ previewSwitch: true, assetRoot } satisfies WorkerRequest);
      switchRequested.current = true;
    }
  }, [exploded, attempt]);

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
        const names = [design.name, design.secondLine, ...design.extraLines];
        const fontKey = names.some((v) => v.trim()) ? design.fontId : 'Nunito-1000';
        const typeface = font.current?.id === fontKey ? font.current.value
          : await loadNameFont(fontKey).catch(() => { throw new Error('font'); });
        if (!active) return;
        font.current = { id: fontKey, value: typeface };
        const letters = buildLettering(typeface, names, design.fontSize);
        instance.postMessage({ id, design, ...letters, assetRoot } satisfies WorkerRequest);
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

  const exportModel = async (format: '3mf' | 'split' | 'zip' | 'png') => {
    if (!current || !('model' in current) || saving) return;
    setSaving(true);
    setSaveStatus(undefined);
    const label = [design.name, design.secondLine, ...design.extraLines].join('-').normalize('NFC').slice(0, 80)
      .replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '');
    const fileName = ['doto3d', design.photo ? 'photo' : design.pet, label, format === 'png' && isolated, format === 'split' ? '3mf' : 'clicker']
      .filter(Boolean).join('-') + (['zip', 'split'].includes(format) ? '.zip' : '.' + format);
    try {
      if (format === 'png') {
        const picture = await viewer.current?.renderToPng();
        if (!picture) throw new Error('Preview unavailable.');
        if (await downloadFile(picture, fileName)) setSaveStatus('saved');
        return;
      }
      const { parts, faceUp } = current.model;
      const slice = (group?: 'base' | 'top') => buildThreeMF(group ? parts.filter((p) => p.group === group) : parts,
        { target: 'bambu', lightBase, topOrientation: faceUp ? 'face-up' : 'face-down', supports: faceUp && group !== 'base' ? 'on' : 'off' });
      const data = format === '3mf' ? slice()
        : format === 'split' ? zipSync({ '01-mx-body.3mf': slice('base'), '02-mx-cap.3mf': slice('top') })
        : zipSync({
          '01-mx-body.stl': buildSTLPart(current.model.monochrome, 'base'),
          '02-mx-cap.stl': buildSTLPart(current.model.monochrome, 'top', faceUp),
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
    : error === 'font' ? (vi ? 'Không đọc được phông. Chọn phông khác hoặc thêm lại tệp.' : 'Cannot load this font. Pick another or add the file again.')
    : error === 'name-too-long' ? t.longError
      : error ? t.meshError : saveStatus === 'saved' ? t.exported
        : saveStatus === 'error' ? t.exportError : current ? t.ready : t.working;

  return (
    <main className="pet-clicker">
      <header className="pet-clicker-header">
        <div><h1>{t.title}</h1><p>{t.subtitle}</p></div>
        <div className="pet-clicker-samples" role="group" aria-label={t.samples}>
          {SAMPLES.map((sample) => <button key={sample.pet} type="button"
            onClick={() => { update(sampleDesign(sample)); setPanel('design'); setSelected('head'); }}>
            <i style={{ background: sample.bodyColor }} />{sample.name} {sample.secondLine}
          </button>)}
        </div>
        <button type="button" onClick={() => { update(DEFAULT_DESIGN); setPanel('design'); setSelected('head'); }}><RotateCcw size={15} />{t.reset}</button>
      </header>
      <div className="pet-clicker-workbench">
        <aside className="pet-clicker-controls">
          <div className="pet-tabs">
            {([['design', vi ? 'Mẫu' : 'Design'], ['relief', vi ? 'Bo & nổi' : 'Relief'],
              ['library', vi ? 'Bộ sưu tập' : 'Collection']] as const).map(([key, label]) =>
                <button type="button" key={key} aria-pressed={panel === key} onClick={() => setPanel(key)}>{label}</button>)}
          </div>
          <div hidden={panel !== 'library'}><Library vi={vi} design={design} update={update} /></div>
          {panel === 'relief' && <ReliefControls vi={vi} design={design} update={update} selected={selected} select={setSelected} />}
          <div className="pet-design" hidden={panel !== 'design'}>
          <fieldset>
            <legend>{t.pet}</legend>
            <div className="pet-clicker-pets">
              {(Object.keys(PETS) as Pet[]).map((pet) => {
                return <button type="button" key={pet} aria-pressed={!design.photo && pet === design.pet}
                  onClick={() => update({ pet, ...petColors(pet), photo: undefined, heights: {} })}>
                  <PetIcon pet={pet} />{PETS[pet][language]}
                </button>;
              })}
            </div>
            <ImportButton vi={vi} design={design} update={update} kind="photo" />
            <Measure title={design.photo ? (vi ? 'Cạnh dài ảnh' : 'Image long side') : t.width}
              value={design.faceWidth} min={30} max={64} step={0.5} change={(faceWidth) => update({ faceWidth })} />
          </fieldset>
          <fieldset>
            <legend>{vi ? 'Kích thước sản phẩm' : 'Product size'}</legend>
            <Measure title={vi ? 'Viền ngoài đế' : 'Outer margin'} value={design.wall}
              min={1.6} max={8} step={0.1} change={(wall) => update({ wall })} />
            <Measure title={vi ? 'Kéo dài phần nối tên' : 'Extend name plate'} value={design.labelGap}
              min={0} max={15} step={0.5} change={(labelGap) => update({ labelGap })} />
            <small>{vi ? 'Giữ nguyên cỡ chữ, hình thú và hốc MX.' : 'Preserves text, artwork and MX dimensions.'}</small>
          </fieldset>
          <fieldset>
            <legend>{t.name}</legend>
            <input aria-label={t.line1} placeholder={t.line1} value={design.name} maxLength={32}
              onChange={(event) => update({ name: event.target.value })} />
            <input aria-label={t.line2} placeholder={t.line2} value={design.secondLine} maxLength={32}
              onChange={(event) => update({ secondLine: event.target.value })} />
            {design.extraLines.map((line, i) => <div className="pet-actions" key={i}>
              <input aria-label={(vi ? 'Dòng ' : 'Line ') + (i + 3)} placeholder={(vi ? 'Dòng ' : 'Line ') + (i + 3)}
                value={line} maxLength={32} onChange={(e) =>
                  update({ extraLines: design.extraLines.map((v, j) => i === j ? e.target.value : v) })} />
              <button type="button" aria-label={(vi ? 'Xóa dòng ' : 'Remove line ') + (i + 3)}
                onClick={() => update({ extraLines: design.extraLines.filter((_, j) => i !== j) })}>×</button>
            </div>)}
            {design.extraLines.length < 4 && <button type="button"
              onClick={() => update({ extraLines: [...design.extraLines, ''] })}>{vi ? '+ Thêm hàng chữ' : '+ Add line'}</button>}
            <FontControls design={design} update={update} vi={vi} />
            <ImportButton vi={vi} design={design} update={update} kind="logo" />
          </fieldset>
          <fieldset>
            <legend>{t.palette}</legend>
            <div className="pet-clicker-pairs">
              {PAIRS.map(([bodyColor, textColor]) => <button type="button" key={bodyColor + textColor}
                aria-label={t.body + ' ' + bodyColor + ' / ' + t.text + ' ' + textColor}
                aria-pressed={bodyColor === design.bodyColor && textColor === design.textColor}
                style={{ backgroundColor: bodyColor, color: textColor }}
                onClick={() => update({ bodyColor, textColor })}>A</button>)}
            </div>
            <div className="pet-clicker-colors">
              {([
                ['bodyColor', t.body], ['textColor', t.text],
                ['faceColor', t.face], ['detailColor', t.details], ['inkColor', t.ink],
                ['accentColor', design.pet === 'pony' ? (vi ? 'Mõm và bụng' : 'Muzzle') : t.accent], ['tongueColor', t.tongue],
                ['trimColor', design.pet === 'pony' ? (vi ? 'Lòng tai' : 'Inner ears') : (vi ? 'Vằn tay' : 'Arm stripes')],
              ] as const).filter(([key]) => key !== 'trimColor' || ['cat', 'pony'].includes(design.pet))
                .filter(([key]) => !design.photo || key === 'bodyColor' || key === 'textColor').map(([key, label]) => <label key={key}>
                <input type="color" disabled={(key === 'tongueColor' || key === 'trimColor') && design.fourColors}
                  value={(key === 'tongueColor' || key === 'trimColor') && design.fourColors ? pigments(design)[key] : design[key]} onChange={(event) => update({ [key]: event.target.value })} />
                {label}
              </label>)}
            </div>
            {!design.photo && <label className="pet-clicker-four"><input type="checkbox" checked={design.fourColors}
              onChange={(event) => update({ fourColors: event.target.checked })} />{['cat', 'pony'].includes(design.pet) ? (vi ? 'Gộp màu nắp cho AMS 4 khe' : 'Merge cap colors for 4-slot AMS') : t.four}</label>}
            <Palettes design={design} update={update} vi={vi} />
          </fieldset>
          <div className="pet-clicker-dimensions">
            <label><span>{t.fit}<span>{design.socketFit}%</span></span>
              <input type="range" aria-label={t.fit} min={-2} max={3} step={0.25} value={design.socketFit}
                onChange={(event) => update({ socketFit: event.target.valueAsNumber })} />
            </label>
            <small>{t.fitHint}</small>
            <label className="pet-clicker-four"><input type="checkbox" checked={lightBase}
              onChange={(event) => setLightBase(event.target.checked)} />
              {vi ? 'Tiết kiệm nhựa đế 3MF · infill 12%' : 'Save filament · 12% base infill (3MF)'}</label>
            <small>{vi ? 'Chỉ áp dụng cho đế khi mở dưới dạng dự án Bambu Studio. Tắt để dùng cấu hình máy.'
              : 'Base only in Bambu Studio projects. Turn off to use the printer profile.'}</small>
          </div>
          </div>
        </aside>

        <section className="pet-clicker-stage" aria-label={t.preview} aria-busy={!current}>
          <div className="pet-clicker-view-bar">
            <div role="group" aria-label={t.preview}>
              <button type="button" aria-pressed={view === 'assembled'} onClick={() => setView('assembled')}><Box size={16} />{t.assembled}</button>
              <button type="button" aria-pressed={exploded} onClick={() => setView('exploded')}><Layers3 size={16} />{t.exploded}</button>
              <button type="button" aria-pressed={view === 'base'} onClick={() => setView('base')}>{vi ? 'Đế MX' : 'MX base'}</button>
              <button type="button" aria-pressed={view === 'top'} onClick={() => setView('top')}>{vi ? 'Nắp thú' : 'Pet cap'}</button>
              <button type="button" disabled={view !== 'assembled' || !model || webglError} className="pet-clicker-press"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  viewer.current?.setCapTravel(CAP_TRAVEL_MM);
                }}
                onLostPointerCapture={() => viewer.current?.setCapTravel(0)}
                onBlur={() => viewer.current?.setCapTravel(0)}
                onKeyDown={(event) => { if (['Enter', ' '].includes(event.key)) viewer.current?.setCapTravel(CAP_TRAVEL_MM); }}
                onKeyUp={() => viewer.current?.setCapTravel(0)}><MousePointerClick size={16} />{t.press}</button>
            </div>
            <div>
              <button type="button" disabled={!current || !!error || saving || webglError} onClick={() => void exportModel('png')}>
                <Download size={16} />PNG
              </button>
              <button type="button" disabled={!model || webglError} onClick={() => viewer.current?.resetCamera()}>
                <Focus size={16} />{t.frame}
              </button>
            </div>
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
          <strong>{model?.faceUp ? (vi ? 'In nắp ngửa, bật hỗ trợ bên dưới' : 'Print cap face up with supports underneath') : t.print}</strong><p>{t.instructions}</p>
        </div>
        <div className="pet-clicker-export">
          <p role="status" data-error={Boolean(error || saveStatus === 'error')}>{message}</p>
          <div>
            {error && error !== 'unsupported-character' && error !== 'name-too-long' &&
              <button type="button" onClick={() => { setBuild(undefined); setAttempt(attempt + 1); }}>{t.retry}</button>}
            <button type="button" disabled={!current || !!error || saving} onClick={() => void exportModel('zip')}>{t.stl}</button>
            <button type="button" disabled={!current || !!error || saving} onClick={() => void exportModel('split')}>{t.split}</button>
            <button type="button" className="pet-clicker-primary" disabled={!current || !!error || saving}
              onClick={() => void exportModel('3mf')}><Download size={16} />{t.mf}</button>
          </div>
        </div>
      </footer>
    </main>
  );
}
