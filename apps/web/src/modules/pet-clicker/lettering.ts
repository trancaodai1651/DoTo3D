import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import type { Ring } from '../../clicker/types';

export async function loadNameFont() {
  const response = await fetch(`${import.meta.env.BASE_URL}clicker-assets/fonts/Nunito-1000.ttf`);
  if (!response.ok) throw new Error('Nunito font is unavailable.');
  return parseNameFont(await response.arrayBuffer());
}

export function parseNameFont(bytes: ArrayBuffer) {
  return new FontLoader().parse(new TTFLoader().parse(bytes));
}

export function buildLettering(font: Awaited<ReturnType<typeof loadNameFont>>, names: string[], width: number) {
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

  // Use the same type size for both lines where possible. A short first name
  // stays visibly narrower than the surname. Accents count towards line spacing.
  const maxSpan = Math.max(1, ...measured.map((line) => line.span));
  const lineWidth = width * (lines.length === 1 || lines.every((line) => line.length >= 4) ? 0.85 : 0.936);
  const size = Math.min(width * 0.00255, lineWidth / maxSpan);
  let depth = 0;
  const lettering: Ring[] = measured.flatMap(({ rings, center, span, top, height }, index) => {
    const scale = Math.min(size * 1.1, lineWidth / span, width * 0.00255);
    if (height * scale < 3.2) throw new Error('name-too-long');
    if (index) depth += 0.65;
    const start = depth;
    depth += height * scale;
    return rings.map((ring) => ring.map(({ x, y }): [number, number] => [
      (x - center) * scale, (y - top) * scale - start,
    ]));
  });
  return { lettering, labelHeight: depth };
}
