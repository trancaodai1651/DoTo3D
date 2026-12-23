import { quantize } from '../../clicker/image/quantize';
import { traceRegions } from '../../clicker/image/trace';
import type { RgbaImage } from '../../clicker/image/decode';
import type { Ring } from '../../clicker/types';
import type { PhotoArt } from './model';

const compact = (paths: Ring[]): Ring[] => paths.map((ring) => ring.map(([x, y]): [number, number] =>
  [Math.round(x * 100000) / 100000 || 0, Math.round(y * 100000) / 100000 || 0]));

// Only flood a uniform matte that reaches the border. Preserve light or dark
// details enclosed by other colors, and leave an already transparent edge alone.
function cutMatte({ data, width, height }: RgbaImage): RgbaImage {
  const output = data.slice();
  const edge: number[] = [];
  for (let x = 0; x < width; x++) edge.push(x, x + width * (height - 1));
  for (let y = 1; y < height - 1; y++) edge.push(y * width, y * width + width - 1);
  const near = (i: number, j: number) => data[i * 4 + 3] >= 128 &&
    [0, 1, 2].every((c) => Math.abs(data[i * 4 + c] - data[j * 4 + c]) <= 27);
  const seed = [0, width - 1, width * (height - 1), width * height - 1].find((p) =>
    data[p * 4 + 3] >= 128 && edge.filter((i) => near(i, p)).length > edge.length * 0.65);
  if (seed === undefined) return { data, width, height };
  let removed = 0;
  const stack = edge.slice();
  while (stack.length) {
    const i = stack.pop()!;
    if (!output[i * 4 + 3] || !near(i, seed)) continue;
    output[i * 4 + 3] = 0;
    removed++;
    if (i % width) stack.push(i - 1);
    if (i % width < width - 1) stack.push(i + 1);
    if (i >= width) stack.push(i - width);
    if (i < width * (height - 1)) stack.push(i + width);
  }
  if (removed >= width * height) throw new Error('empty');
  return { data: output, width, height };
}

export function imageToArt(image: RgbaImage, name: string, removeMatte: boolean): PhotoArt {
  const colors = quantize(removeMatte ? cutMatte(image) : image, 4);
  const trace = traceRegions(colors, 0.19, true);
  if (!trace.outline.length || !trace.regions.length) throw new Error('empty');
  const regions = trace.regions.sort((a, b) => b.coverage - a.coverage).map(({ quantRgb, components }) => ({
    color: '#' + quantRgb.map((n) => Math.round(n).toString(16).padStart(2, '0')).join(''),
    rings: compact(components.flatMap((c) => c.rings)),
  }));
  return { name, outline: compact(trace.outline), regions };
}

export async function importArt(file: File, removeMatte: boolean) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024)
    throw new Error('format');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = 320 / Math.max(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return imageToArt(ctx.getImageData(0, 0, canvas.width, canvas.height), file.name, removeMatte);
  } finally {
    bitmap.close();
  }
}
