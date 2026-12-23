import { useEffect, useRef, useState } from 'react';
import { getDesktopInvoke } from '../../lib/downloadFile';
import { bundled, entries, saveAsset, type Entry } from './assets';
import { parseNameFont } from './lettering';
import type { PetDesign } from './model';

type Props = { design: PetDesign; update: (patch: Partial<PetDesign>) => void; vi: boolean };
type BrowserFont = { fullName: string; blob: () => Promise<Blob> };

export function FontControls({ vi, design, update }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState<Entry[]>([]);
  const [installed, setInstalled] = useState<(Entry & { font?: BrowserFont })[]>([]);
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fontLabel = vi ? 'Phông chữ' : 'Font';
  const local = vi ? 'Phông trên máy' : 'System fonts';
  const failure = vi ? 'Không lưu được phông. Chọn TTF hoặc OTF hợp lệ, tối đa 16 MB và kiểm tra dung lượng.'
    : 'Could not save font. Use a valid TTF or OTF up to 16 MB and check storage.';
  useEffect(() => {
    entries('fonts').then(setSaved).catch(() => setError(failure));
  }, [failure]);
  const listFonts = async () => {
    setBusy(true);
    setError('');
    try {
      const invoke = getDesktopInvoke();
      const browser = window as Window & { queryLocalFonts?: () => Promise<BrowserFont[]> };
      const items = invoke ? (await invoke<[string, string][]>('installed_fonts')).map(([file, name]) => ({
        id: 'system:' + file, name,
      })) : (await browser.queryLocalFonts?.() ?? []).map((font, i) => ({
        id: 'browser:' + i, name: font.fullName, font,
      }));
      if (!items.length) throw new Error('fonts');
      setFilter('');
      setInstalled(items);
    } catch {
      setError(vi ? 'Không truy cập được danh sách phông. Bạn có thể thêm tệp TTF hoặc OTF.'
        : 'System fonts unavailable. Add a TTF or OTF file instead.');
    } finally { setBusy(false); }
  };
  const add = async (source: File | BrowserFont) => {
    setBusy(true);
    setError('');
    try {
      const blob = 'fullName' in source ? await source.blob() : source;
      if (blob.size > 16 * 1024 * 1024) throw new Error('size');
      const bytes = await blob.arrayBuffer();
      parseNameFont(bytes);
      const entry = await saveAsset('fonts', 'fullName' in source ? source.fullName : source.name, bytes);
      setSaved((old) => [entry, ...old]);
      update({ fontId: entry.id });
    } catch { setError(failure); }
    finally { setBusy(false); }
  };
  const id = design.fontId;
  const query = filter.trim().toLowerCase();
  const matches = installed.filter((row) => row.name.toLowerCase().includes(query) || row.id.toLowerCase().includes(query));
  return <>
    {!!installed.length && <>
      <input type="search" value={filter} aria-label={vi ? 'Tìm phông trên máy' : 'Find system font'}
        placeholder={vi ? 'Tìm phông trên máy…' : 'Find system font…'} onChange={(e) => setFilter(e.target.value)} />
      <small role="status">{local} · {matches.length} {vi ? 'kết quả. Chọn trong danh sách dưới.' : 'results. Select below.'}</small>
    </>}
    <select aria-label={fontLabel} value={id} disabled={busy} onChange={(e) => {
      const fontId = e.target.value;
      const source = installed.find((row) => row.id === fontId)?.font;
      setError('');
      if (source) void add(source);
      else update({ fontId });
    }}>
      {!bundled.includes(id) && ![...saved, ...matches].some((row) => row.id === id) &&
        <option value={id}>{installed.find((row) => row.id === id)?.name ?? id.split(/[:/]/).pop()}</option>}
      <optgroup label="DoTo3D">{bundled.map((name) =>
        <option value={name} key={name}>{name.replaceAll('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}</optgroup>
      {!!saved.length && <optgroup label={vi ? 'Đã thêm' : 'Added'}>{saved.map((row) =>
        <option value={row.id} key={row.id}>{row.name}</option>)}</optgroup>}
      {!!matches.length && <optgroup label={local}>{matches.map((row) =>
        <option value={row.id} key={row.id}>{row.name}</option>)}</optgroup>}
    </select>
    <div className="pet-actions">
      <button disabled={busy} type="button" onClick={() => void listFonts()}>{local}</button>
      <button disabled={busy} type="button" onClick={() => input.current?.click()}>{vi ? '+ Thêm phông' : '+ Add font'}</button>
    </div>
    <input hidden type="file" ref={input} accept=".ttf,.otf" onChange={(e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (file) void add(file);
    }} />
    {error && <small role="alert">{error}</small>}
    <Measure title={vi ? 'Cỡ chữ (chiều cao H)' : 'Type size (cap height)'} value={design.fontSize}
      min={4} max={14} step={0.25} change={(fontSize) => update({ fontSize })} />
  </>;
}

export function Measure({ title, value, min, max, step, change }: {
  title: string; value: number; min: number; max: number; step: number; change: (n: number) => void;
}) {
  return <div className="pet-clicker-dimensions"><label><span>{title}<span>{value} mm</span></span>
    <input type="range" aria-label={title} min={min} max={max} step={step} value={value}
      onChange={(e) => change(e.target.valueAsNumber)} /></label></div>;
}

const colors = ['bodyColor', 'textColor', 'faceColor', 'detailColor', 'accentColor', 'tongueColor', 'inkColor', 'trimColor'] as const;
type Palette = { title: string; values: Pick<PetDesign, typeof colors[number] | 'fourColors'>; photo?: string[] };
const storageKey = 'doto3d-pet-palettes-v1';
function loadPalettes(): Palette[] {
  const rows: Palette[] = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (!Array.isArray(rows) || !rows.every((row) => typeof row.title === 'string' &&
    colors.every((key) => (key === 'trimColor' && row.values[key] === undefined)
      || /^#[\da-f]{6}$/i.test(row.values[key])) &&
    (!row.photo || (Array.isArray(row.photo) && row.photo.every((v) => /^#[\da-f]{6}$/i.test(v)))))) throw new Error();
  return rows;
}

export function Palettes({ design, vi, update }: Props) {
  const [rows, setRows] = useState(() => { try { return loadPalettes(); } catch { return null; } });
  const [name, setName] = useState('');
  const [error, setError] = useState(false);
  const title = name.trim();
  const exists = rows?.some((p) => p.title === title);
  const commit = (remove: boolean) => {
    try {
      const next = loadPalettes().filter((p) => p.title !== title);
      const values = { ...Object.fromEntries(colors.map((k) => [k, design[k]])), fourColors: design.fourColors } as Palette['values'];
      if (!remove) next.unshift({ title, values, photo: design.photo?.regions.map((r) => r.color) });
      localStorage.setItem(storageKey, JSON.stringify(next));
      setRows(next);
      if (remove) setName('');
      setError(false);
    } catch { setError(true); }
  };
  const label = vi ? 'Tên bộ màu' : 'Palette name';
  return <>
    <div className="pet-list">{rows?.map((p) => <button type="button" key={p.title} onClick={() => {
      const patch: Partial<PetDesign> = { fourColors: p.values.fourColors === true };
      for (const k of colors) if (p.values[k]) patch[k] = p.values[k];
      if (design.photo && p.photo) patch.photo = { ...design.photo, regions: design.photo.regions.map((r, i) =>
        ({ ...r, color: p.photo?.[i] ?? r.color })) };
      update(patch);
      setName(p.title);
    }}>
      <span className="pet-swatches">{[p.values.bodyColor, p.values.textColor,
        ...(p.photo ?? colors.slice(2).map((k) => p.values[k]).filter(Boolean))].map((color, i) =>
          <i key={i} style={{ background: color }} />)}</span>{p.title}
    </button>)}</div>
    <input value={name} aria-label={label} placeholder={label} maxLength={40} onChange={(e) => setName(e.target.value)} />
    <div className="pet-actions">
      <button type="button" disabled={!rows || !title} onClick={() => commit(false)}>
        {exists ? (vi ? 'Cập nhật bộ màu' : 'Update palette') : (vi ? 'Lưu bộ màu' : 'Save palette')}</button>
      <button type="button" disabled={!exists} onClick={() => commit(true)}>{vi ? 'Xóa bộ màu' : 'Delete palette'}</button>
    </div>
    {(error || !rows) && <small role="alert">{vi ? 'Kiểm tra dung lượng và quyền lưu bộ màu.' : 'Check palette storage permissions and space.'}</small>}
  </>;
}
