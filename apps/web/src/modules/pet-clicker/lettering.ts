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
  // A descender on the right and a tone mark in the middle need not
  // reserve two full strips across the entire name. Compare contour boxes
  // in mm and allow at most 30% of the cap height to interleave.
  const compact = font.data.familyName === 'DoTo Round';
  const previous: { left: number; right: number; bottom: number }[] = [];
  const lettering: Ring[] = measured.flatMap(({ rings, center, span, top, height }, index) => {
    let start = index ? depth + 1 : 0;
    if (compact) {
      const boxes = rings.map((ring) => {
        const x = ring.map((v) => (v.x - center) * scale);
        const y = ring.map((v) => (top - v.y) * scale);
        return { left: Math.min(...x), right: Math.max(...x), top: Math.min(...y), bottom: Math.max(...y) };
      });
      if (index) start -= fontSize * 0.3;
      for (const box of boxes) {
        for (const above of previous) {
          if (above.left < box.right + 1 && box.left < above.right + 1) {
            start = Math.max(start, above.bottom + 1 - box.top);
          }
        }
      }
      for (const box of boxes) previous.push({ ...box, bottom: start + box.bottom });
    }
    depth = Math.max(depth, start + height * scale);
    if (span * scale > 150 || depth > 125) throw new Error('name-too-long');
    return rings.map((ring) => ring.map(({ x, y }): [number, number] => [
      (x - center) * scale, (y - top) * scale - start,
    ]));
  });
  return { lettering, labelHeight: depth };
}
