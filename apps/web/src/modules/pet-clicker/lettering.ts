import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import type { Ring } from '../../clicker/types';

import { getDesktopInvoke } from '../../lib/downloadFile';
import { readFont, bundled } from './assets';

export async function loadNameFont(id = 'Nunito-1000') {
  if (id.startsWith('font:')) return parseNameFont(await readFont(id));
  if (id.startsWith('system:')) {
    const invoke = getDesktopInvoke();
    if (!invoke) throw new Error('font');
    return parseNameFont(await invoke<ArrayBuffer>('read_installed_font', { id: id.slice(7) }));
  }
  if (!bundled.includes(id)) throw new Error('font');
  const response = await fetch(`${import.meta.env.BASE_URL}clicker-assets/fonts/${id}.ttf`);
  if (!response.ok) throw new Error('Nunito font is unavailable.');
  return parseNameFont(await response.arrayBuffer());
}

export function parseNameFont(bytes: ArrayBuffer) {
  return new FontLoader().parse(new TTFLoader().parse(bytes));
}

export function buildLettering(font: Awaited<ReturnType<typeof loadNameFont>>, names: string[], fontSize: number) {
  const lines = names.map((name) => name.trim().normalize('NFC')).filter(Boolean);
  const measured = lines.map((line) => {
    if (Array.from(line).some((character) => !font.data.glyphs[character])) {
      throw new Error('unsupported-character');
    }
    const rings = font.generateShapes(line, 100).flatMap((shape) => {
      const { shape: outer, holes } = shape.extractPoints(8);
      return [outer, ...holes].filter((ring) => ring.length >= 3);
    });
    const points = rings.flat();
    if (!points.length) throw new Error('unsupported-character');
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    const top = Math.max(...ys);
    return { rings, center: (left + right) / 2, span: right - left, top, height: top - Math.min(...ys) };
  });

  if (!measured.length) return { lettering: [], labelHeight: 0 };
  // Cap height in mm is independent of the pet, plate and other lines.
  const ref = font.data.glyphs.H ? 'H' : lines[0];
  const ys = font.generateShapes(ref, 100).flatMap((shape) => shape.getPoints(8).map((p) => p.y));
  const scale = fontSize / (Math.max(...ys) - Math.min(...ys));
  if (!Number.isFinite(scale) || scale <= 0) throw new Error('unsupported-character');
  let depth = 0;
  const lettering: Ring[] = measured.flatMap(({ rings, center, span, top, height }, index) => {
    if (span * scale > 150 || depth + height * scale > 125) throw new Error('name-too-long');
    if (index) depth += 0.65;
    const start = depth;
    depth += height * scale;
    return rings.map((ring) => ring.map(({ x, y }): [number, number] => [
      (x - center) * scale, (y - top) * scale - start,
    ]));
  });
  return { lettering, labelHeight: depth };
}
