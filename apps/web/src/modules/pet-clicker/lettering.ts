import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import type { Ring } from '../../clicker/types';

export async function loadNameFont() {
  const response = await fetch(`${import.meta.env.BASE_URL}clicker-assets/fonts/anton.ttf`);
  if (!response.ok) throw new Error('Anton font is unavailable.');
  return parseNameFont(await response.arrayBuffer());
}

export function parseNameFont(bytes: ArrayBuffer) {
  return new FontLoader().parse(new TTFLoader().parse(bytes));
}

export function buildLettering(font: Awaited<ReturnType<typeof loadNameFont>>, names: string[], width: number) {
  const lines = names.map((name) => name.trim().normalize('NFC')).filter(Boolean);
  const labelHeight = lines.length === 2 ? 19 : 13;
  const lettering: Ring[] = lines.flatMap((line, index) => {
    if (Array.from(line).some((character) => !font.data.glyphs[character])) {
      throw new Error('unsupported-character');
    }
    const rings = font.generateShapes(line, 100).flatMap((shape) => {
      const { shape: outer, holes } = shape.extractPoints(12);
      return [outer, ...holes].filter((ring) => ring.length >= 3);
    });
    if (!rings.length) return [];
    const points = rings.flat();
    const minX = Math.min(...points.map((point) => point.x));
    const maxX = Math.max(...points.map((point) => point.x));
    const minY = Math.min(...points.map((point) => point.y));
    const maxY = Math.max(...points.map((point) => point.y));
    const scale = Math.min((width - 7) / (maxX - minX), 6.4 / (maxY - minY));
    if ((maxY - minY) * scale < 3.2) throw new Error('name-too-long');
    const centerY = lines.length === 2 ? (index === 0 ? 4 : -4) : 0;
    return rings.map((ring) => ring.map(({ x, y }): [number, number] => [
      (x - (minX + maxX) / 2) * scale,
      (y - (minY + maxY) / 2) * scale + centerY,
    ]));
  });
  return { lettering, labelHeight };
}
