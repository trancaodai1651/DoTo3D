import { useEffect, useRef, useState } from 'react';
import { entries, deletePhoto, readPhoto, saveAsset, type Entry } from './assets';
import { importArt } from './image';
import { petArtwork } from './artwork';
import { readCollection, writeCollection, type SavedPet } from './collection';
import type { PetDesign } from './model';
import { heightOf, zones, type Zone } from './relief';

export type Panel = 'design' | 'relief' | 'library';

interface Props {
  vi: boolean;
  design: PetDesign;
  update: (patch: Partial<PetDesign>) => void;
}
export function ImportButton({ vi, design, update, kind }: Props & { kind: 'photo' | 'logo' }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);
  const [removeMatte, setRemoveMatte] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Entry[]>([]);
  const photoId = design.photo?.libraryId ?? '';
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    if (kind === 'photo') entries('photos').then(setSaved).catch(() => setStorageError(true));
  }, [kind]);
  const art = design[kind];
  const label = kind === 'photo' ? (vi ? 'Nhập ảnh thú cưng' : 'Import pet photo') : (vi ? 'Thêm logo' : 'Add logo');
  return <div className="pet-import">
    <input type="file" hidden ref={input} accept="image/png,image/jpeg,image/webp" aria-label={label}
      onChange={async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        event.target.value = '';
        setBusy(true);
        setError(false);
        try {
          const parsed = await importArt(file, removeMatte);
          if (kind === 'logo') update({ logo: parsed, logoRegion: -1 });
          else {
            try {
              const row = await saveAsset('photos', parsed.name, parsed);
              setSaved((old) => [row, ...old]);
              update({ photo: { ...parsed, libraryId: row.id } });
              setStorageError(false);
            } catch { update({ photo: parsed }); setStorageError(true); }
          }
        } catch { setError(true); }
        finally { setBusy(false); }
      }} />
    <button type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? '…' : label}</button>
    <label className="pet-clicker-four"><input type="checkbox" checked={removeMatte}
      onChange={(e) => setRemoveMatte(e.target.checked)} />{vi ? 'Bỏ nền đồng màu khi nhập' : 'Remove plain background on import'}</label>
    <small>{kind === 'photo' ? (vi ? 'Ảnh thành tối đa 4 mảng màu nổi.' : 'Up to 4 raised color groups.')
      : (vi ? 'Logo một màu bên dưới tên. Dùng ảnh nền trong hoặc trắng.' : 'Single color below the name. Use transparent or white backgrounds.')}</small>
    {kind === 'photo' && <>
      <small>{vi ? 'Tự lưu mẫu ảnh đã tách màu trên máy.' : 'Converted artwork is saved automatically on this device.'}</small>
      {saved.length > 0 && <div className="pet-actions">
        <select aria-label={vi ? 'Ảnh đã lưu' : 'Saved photos'} value={art ? photoId : ''} disabled={busy}
          onChange={async (e) => {
            const id = e.target.value;
            if (!id) return;
            setBusy(true);
            try {
              const photo = await readPhoto(id);
              if (!photo) throw new Error();
              update({ photo: { ...photo, libraryId: id } });
              setStorageError(false);
            } catch { setStorageError(true); }
            finally { setBusy(false); }
          }}>
          <option value="" disabled>{vi ? 'Ảnh đã lưu' : 'Saved photos'} ({saved.length})</option>
          {saved.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
        </select>
        {art && saved.some((row) => row.id === photoId) && <button type="button" disabled={busy} onClick={async () => {
          try {
            await deletePhoto(photoId);
            setSaved((old) => old.filter((row) => row.id !== photoId));
            update({ photo: { ...art, libraryId: undefined } });
          } catch { setStorageError(true); }
        }}>{vi ? 'Xóa khỏi kho' : 'Delete saved'}</button>}
      </div>}
      {storageError && <small role="alert">{vi ? 'Không truy cập được kho ảnh. Kiểm tra dung lượng.' : 'Could not access saved photos. Check available storage.'}</small>}
    </>}
    {error && <small role="alert">{vi ? 'Không đọc được hình. Chọn PNG, JPG, WebP có nội dung, tối đa 20 MB.' : 'Use a nonempty PNG, JPG or WebP up to 20 MB.'}</small>}
    {art && <>
      <div className="pet-actions"><span>{art.name}</span><button type="button" onClick={() => {setError(false); update({ [kind]: undefined });}}>
        {vi ? 'Gỡ' : 'Remove'}</button></div>
      {kind === 'logo' ? <>
        <small>{vi ? 'Chọn nét cần nổi nếu logo có nền.' : 'Pick the artwork color if the logo has a background.'}</small>
        <div className="pet-zones">
          <button type="button" aria-pressed={design.logoRegion === -1} onClick={() => update({ logoRegion: -1 })}>
            {vi ? 'Toàn hình' : 'Outline'}</button>
          {art.regions.map((region, i) => <button type="button" key={i} aria-pressed={design.logoRegion === i}
            onClick={() => update({ logoRegion: i })} aria-label={'Logo ' + (i + 1)}>
            <i style={{ background: region.color, width: 16, height: 16, borderRadius: '50%' }} />{i + 1}</button>)}
        </div>
        <label>Logo · {design.logoSize} mm
        <input aria-label="Logo mm" type="range" min={8} max={28} value={design.logoSize}
          onChange={(e) => update({ logoSize: e.target.valueAsNumber })} /></label></>
        : <div className="pet-clicker-colors">{art.regions.map((region, i) => <label key={i}>
          <input type="color" value={region.color} onChange={(e) => update({ photo: { ...art, regions:
            art.regions.map((part, index) => index === i ? { ...part, color: e.target.value } : part) } })} />
          {vi ? 'Ảnh' : 'Photo'} · {i+1}</label>)}</div>}
    </>}
  </div>;
}

export function ReliefControls({ vi, design, update, selected, select }: Props & {
  selected: Zone; select: (value: Zone) => void;
}) {
  const list: Zone[] = design.photo ? design.photo.regions.map((_, i) => ('photo' + i) as Zone)
    : Array.from(new Set(petArtwork(design).layers.map((layer) => layer.zone)));
  if ([design.name, design.secondLine, ...design.extraLines].some((v) => v.trim())) list.push('raised-name');
  if (design.logo) list.push('logo');
  const zone = list.includes(selected) ? selected : list[0];
  const base = zone === 'raised-name' || zone === 'logo';
  const height = heightOf(design, zone);
  return <fieldset className="pet-clicker-dimensions">
    <legend>{vi ? 'Bo cạnh và độ nổi' : 'Rounding and relief'}</legend>
    <label><span>{vi ? 'Bo viền đế' : 'Body radius'}<span>{design.rounding.toFixed(1)} mm</span></span>
      <input type="range" min={0} max={1.4} step={0.1} value={design.rounding}
        aria-label={vi ? 'Bo viền đế' : 'Body radius'} onChange={(e) => update({ rounding: e.target.valueAsNumber })} /></label>
    <label className="pet-clicker-four"><input type="checkbox" checked={design.tapered}
      onChange={(e) => update({ tapered: e.target.checked })} />{vi ? 'Vát cong từ chân mảng nổi' : 'Slope relief from its base'}</label>
    <small>{vi ? 'Mép chữ và các vùng nhỏ được bo theo tỉ lệ.' : 'Letters and fine details use proportional radii.'}</small>
    <label className="pet-clicker-four"><input type="checkbox" checked={design.relief}
      onChange={(e) => update({ relief: e.target.checked })} />{vi ? 'Nổi từng vùng trên nắp' : 'Raised cap regions'}</label>
    <small>{vi ? 'Bấm vào vùng trên mô hình hoặc chọn bên dưới. Các cặp đối xứng thay đổi cùng nhau.'
      : 'Click the model or choose a region. Mirrored features move together.'}</small>
    <div className="pet-zones">{list.map((id) => <button type="button" key={id} aria-pressed={zone === id}
      onClick={() => select(id)}>{zones[id][vi ? 0 : 1]}</button>)}</div>
    <label><span>{zones[zone][vi ? 0 : 1]}<span>{height.toFixed(1)} mm</span></span>
      <input type="range" aria-label={vi ? 'Độ nổi' : 'Extrusion'} min={base ? 0.2 : 0} max={3} step={0.2}
        disabled={!base && !design.relief} value={height} onChange={(e) =>
          update({ heights: { ...design.heights, [zone]: e.target.valueAsNumber } })} /></label>
    <button type="button" onClick={() => update({ heights: {}, rounding: 1.3, relief: true, tapered: true })}>
      {vi ? 'Khôi phục độ nổi và bo cạnh' : 'Restore heights and rounding'}</button>
  </fieldset>;
}

export function Library({ vi, design, update }: Props) {
  const [rows, setRows] = useState<SavedPet[] | null>(() => {
    try { return readCollection(localStorage); } catch { return null; }
  });
  const [id, setId] = useState('');
  const [title, setTitle] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [status, setStatus] = useState('');
  const error = vi ? 'Không thể đọc hoặc lưu. Kiểm tra dung lượng và quyền lưu trên máy.' : 'Check storage space and permissions.';
  function commit(mode: 'add' | 'edit' | 'remove') {
    try {
      const key = mode === 'add' ? crypto.randomUUID() : id;
      const remove = mode === 'remove';
      setRows(writeCollection(localStorage, remove ? key : { id: key, title, design }));
      setId(remove ? '' : key);
      setTitle(remove ? '' : title.trim());
      setConfirm(false);
      setStatus(remove ? (vi ? 'Đã xóa mẫu.' : 'Removed.') : (vi ? 'Đã lưu mẫu.' : 'Saved.'));
    } catch { setStatus(error); }
  }
  return <fieldset>
    <legend>{vi ? 'Bộ sưu tập của tôi' : 'My collection'}</legend>
    <small>{vi ? 'Lưu trên máy này. Mở mẫu, chỉnh thiết kế rồi bấm Cập nhật.' : 'Stored on this device. Open a design, edit, then Update.'}</small>
    <div className="pet-list">{rows?.map((row) => <button type="button" key={row.id} aria-pressed={row.id === id}
      onClick={() => {setId(row.id); setTitle(row.title); setStatus(''); setConfirm(false); update(row.design);}}>
      <i style={{ background: row.design.bodyColor }} />{row.title}</button>)}</div>
    <input placeholder={vi ? 'Tên mẫu' : 'Design title'} aria-label={vi ? 'Tên mẫu' : 'Design title'} maxLength={60}
      value={title} onChange={(e) => {setTitle(e.target.value); setConfirm(false); setStatus('');}} />
    <div className="pet-actions">
      <button type="button" disabled={!rows || !title.trim()} onClick={() => commit('add')}>{vi ? 'Lưu mới' : 'Save new'}</button>
      <button type="button" disabled={!id || !title.trim()} onClick={() => commit('edit')}>{vi ? 'Cập nhật' : 'Update'}</button>
      <button type="button" disabled={!id} onClick={() => setConfirm(true)}>{vi ? 'Xóa' : 'Delete'}</button>
    </div>
    {confirm && <div>{vi ? 'Xóa mẫu' : 'Delete'} “{rows?.find((row) => row.id === id)?.title}”?
      <div className="pet-actions"><button type="button" onClick={() => setConfirm(false)}>{vi ? 'Hủy' : 'Cancel'}</button>
        <button type="button" onClick={() => commit('remove')}>{vi ? 'Xác nhận xóa' : 'Confirm deletion'}</button></div></div>}
    <small role="status">{rows ? status : error}</small>
  </fieldset>;
}
