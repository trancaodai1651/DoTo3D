import type { Ring } from '../../clicker/types';
import type { Zone } from './relief';
import type { PetDesign } from './model';

export type Pigment = 'faceColor' | 'detailColor' | 'accentColor' | 'inkColor' | 'tongueColor';
export interface Layer { zone: Zone; color: Pigment; path: Ring; outline: boolean }

// Artwork is drawn in a 200-unit frame, Y down. Separate filled paths let
// thumbnails, color inlays and single-filament engraving use the same master.
function curve(x: number, y: number, ...segments: [number, number, number, number, number, number][]): Ring {
  const path: Ring = [[x, y]];
  for (const [a, b, c, d, endX, endY] of segments) {
    const steps = Math.max(5, Math.ceil((Math.hypot(a - x, b - y) + Math.hypot(c - a, d - b)
      + Math.hypot(endX - c, endY - d)) / 3));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      path.push([
        u ** 3 * x + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * endX,
        u ** 3 * y + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * endY,
      ]);
    }
    x = endX;
    y = endY;
  }
  return path;
}

function oval(x: number, y: number, rx: number, ry: number, angle = 0): Ring {
  const count = Math.max(28, Math.ceil(Math.PI * (rx + ry) / 2));
  return Array.from({ length: count }, (_, i) => {
    const t = i * 2 * Math.PI / count;
    const a = rx * Math.cos(t);
    const b = ry * Math.sin(t);
    return [x + a * Math.cos(angle) - b * Math.sin(angle), y + b * Math.cos(angle) + a * Math.sin(angle)];
  });
}

const flip = (path: Ring): Ring => path.map(([x, y]) => [-x, y]);
const symmetric = (half: Ring): Ring => [...half, ...flip(half).reverse().slice(1, -1)];
const cream = 'faceColor';
const fur = 'detailColor';
const blush = 'accentColor';
const dark = 'inkColor';
const red = 'tongueColor';

export function petArtwork({ pet }: Pick<PetDesign, 'pet'>) {
  const layers: Layer[] = [];
  const draw = (zone: Zone, color: Pigment, path: Ring, outline = false) => layers.push({ zone, color, path, outline });
  const both = (zone: Zone, color: Pigment, path: Ring, outline = false) => {
    draw(zone, color, path, outline);
    draw(zone, color, flip(path), outline);
  };
  const eyes = (x: number, y: number) => both('eyes', dark, curve(x - 10, y,
    [x - 6, y - 10, x + 7, y - 10, x + 10, y],
    [x + 11, y + 3, x + 8, y + 5, x + 6, y + 2],
    [x + 3, y - 4, x - 3, y - 4, x - 6, y + 2],
    [x - 8, y + 5, x - 12, y + 3, x - 10, y]));
  const laugh = (y: number, size = 1, nose: Pigment = blush) => {
    const local = (path: Ring): Ring => path.map(([a, b]) => [a * size, y + b * size]);
    draw('mouth', dark, local(symmetric(curve(0, 1, [7, 5, 12, -2, 15, 0],
      [18, 5, 12, 25, 0, 25]))));
    draw('tongue', red, local(symmetric(curve(0, 14, [5, 14, 8, 15, 10, 17],
      [8, 21, 5, 24, 0, 24]))));
    draw('nose', nose, local(symmetric(curve(0, -8, [7, -9, 8, -4, 0, 0]))));
  };
  const brow = symmetric(curve(0, 14, [6, 10, 18, 14, 20, 19], [30, 18, 34, 28, 28, 34],
    [24, 35, 22, 33, 20, 33], [19, 42, 15, 41, 11, 38], [9, 42, 5, 47, 0, 47]));
  const swept = symmetric(curve(0, 105, [27, 104, 52, 102, 71, 84],
    [86, 69, 104, 87, 95, 104], [79, 134, 45, 148, 0, 148]));
  const head = symmetric(curve(0, 21, [41, 21, 62, 49, 62, 80],
    [62, 108, 35, 119, 0, 119]));
  const hoof = curve(85, 82, [88, 79, 94, 82, 94, 86], [104, 90, 97, 102, 91, 109],
    [83, 108, 73, 100, 69, 92], [73, 88, 78, 79, 85, 82]);
  let center = 82;

  if (pet === 'goat') {
    both('horns', fur, curve(5, 34, [13, 5, 32, -9, 50, 4], [59, 11, 58, 21, 51, 16],
      [38, 10, 32, 27, 32, 41], [24, 46, 12, 42, 5, 34]), true);
    both('ears', cream, curve(39, 38, [59, 30, 73, 44, 92, 47], [110, 50, 96, 72, 80, 75],
      [66, 79, 53, 75, 39, 65]), true);
    both('inner', blush, curve(49, 46, [63, 43, 77, 54, 90, 54], [86, 65, 72, 74, 54, 64]));
    draw('arms', cream, swept, true);
    draw('belly', fur, oval(0, 150, 32, 29));
    both('feet', fur, hoof, true);
    draw('head', cream, head, true);
    draw('hair', fur, brow, true);
    eyes(29, 65);
    laugh(77, 1.06);
  } else if (pet === 'hedgehog') {
    center = 88;
    // Rounded quills, with a shallow arc under the wide bib.
    const spikes: Ring = [];
    for (let i = 0; i <= 360; i++) {
      const t = i * Math.PI / 180;
      const bulge = 10 * (Math.sqrt(0.065 + Math.cos(9 * t) ** 2) - 0.38);
      spikes.push([(94 + bulge) * Math.cos(t), 86 + (75 + bulge) * Math.sin(t)]);
    }
    draw('spines', fur, spikes, true);
    both('ears', cream, oval(56, 53, 13, 9, -0.5));
    both('inner', fur, oval(56, 53, 7, 4, -0.5));
    both('arms', cream, curve(20, 113, [51, 116, 65, 72, 81, 92],
      [97, 111, 62, 139, 33, 138], [21, 131, 19, 123, 20, 113]));
    draw('belly', cream, symmetric(curve(0, 106, [39, 104, 51, 130, 50, 153],
      [49, 169, 44, 169, 0, 169])), true);
    draw('head', cream, symmetric(curve(0, 33, [7, 26, 11, 38, 17, 34], [23, 29, 27, 36, 28, 39],
      [65, 48, 72, 110, 20, 115], [12, 116, 5, 116, 0, 116])));
    eyes(29, 72);
    laugh(83, 0.88, dark);
  } else if (pet === 'pony') {
    center = 83;
    draw('tail', fur, curve(32, 32, [71, 34, 76, 51, 89, 56], [98, 62, 88, 66, 81, 65],
      [104, 83, 89, 89, 79, 85], [91, 98, 79, 110, 69, 105],
      [54, 130, 80, 139, 94, 116], [110, 101, 107, 148, 71, 152],
      [33, 150, 12, 132, 9, 120]), true);
    both('ears', cream, curve(30, 33, [46, 2, 71, -13, 78, 2], [88, 24, 69, 52, 52, 56]), true);
    both('inner', fur, curve(38, 33, [45, 19, 63, 3, 70, 6], [78, 13, 66, 39, 51, 48]));
    both('inner', blush, curve(43, 34, [49, 21, 61, 11, 68, 11], [71, 21, 62, 38, 51, 45]));
    draw('arms', cream, swept, true);
    draw('belly', blush, oval(0, 146, 36, 31));
    both('feet', dark, hoof, true);
    draw('head', cream, head, true);
    draw('hair', fur, curve(-24, 32, [-32, 15, -18, 6, -8, 13], [-1, -1, 13, 6, 15, 11],
      [32, 8, 35, 30, 24, 32], [17, 34, 15, 30, 10, 32], [-5, 34, -3, 48, -16, 44],
      [-20, 43, -24, 38, -24, 32]), true);
    eyes(32, 61);

    draw('snout', blush, oval(0, 94, 47, 26));
    both('nose', dark, oval(12, 77, 2.5, 3.4, -0.38));
    draw('mouth', dark, symmetric(curve(0, 82, [9, 83, 17, 78, 15, 87], [14, 95, 8, 104, 0, 104])));
    draw('tongue', red, oval(0, 99, 8.5, 4));
  } else {
    const cat = pet === 'cat';
    const bear = pet === 'bear';
    if (cat) {
      both('ears', fur, curve(21, 25, [34, 9, 63, -12, 73, 3], [84, 19, 74, 53, 64, 62]), true);
      both('inner', blush, curve(31, 31, [43, 18, 58, 8, 65, 10], [72, 19, 65, 35, 60, 47]));
    } else if (bear) {
      both('ears', fur, oval(51, 31, 27, 27), true);
      both('inner', blush, oval(51, 31, 16, 16));
    } else {
      both('ears', cream, oval(41, 14, 19, 46, 0.35), true);
      both('inner', blush, oval(42, 12, 10, 33, 0.35));
    }
    draw('arms', fur, swept, true);
    draw('belly', cream, oval(0, 144, 37, 33));
    draw('head', bear ? fur : cream, symmetric(curve(0, 18, [46, 17, 70, 43, 73, 79],
      [75, 104, 42, 120, 0, 120])), true);
    if (cat) {
      both('patches', fur, curve(7, 19, [10, 44, 31, 51, 50, 51], [57, 58, 65, 58, 75, 57],
        [65, 21, 26, 10, 7, 19]));
      both('whiskers', dark, oval(71, 65, 11, 1.85, -0.36), true);
      both('whiskers', dark, oval(72, 74, 11, 1.85, 0), true);
      both('whiskers', dark, oval(70, 83, 10, 1.85, 0.32), true);
    }
    if (bear) draw('snout', cream, oval(0, 88, 34, 26));
    eyes(30, 65);
    laugh(77, cat ? 1.16 : 1.04, bear ? dark : blush);
    both('paws', blush, oval(82, 98, 18, 19), true);
    both('pads', red, oval(82, 104, 8, 7));
    both('pads', red, oval(72, 94, 3.6, 4));
    both('pads', red, oval(80, 88, 3.6, 4));
    both('pads', red, oval(90, 91, 3.6, 4));
  }

  const outline = layers.filter((layer) => layer.outline).flatMap((layer) => layer.path);
  const xs = outline.map(([x]) => x);
  const ys = outline.map(([, y]) => y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  return { layers, center, width: right - left, left, top: Math.min(...ys), bottom: Math.max(...ys) };
}

export function pigments(design: PetDesign): Record<Pigment, string> {
  const pony = design.pet === 'pony';
  return {
    faceColor: design.faceColor, inkColor: design.inkColor, detailColor: design.detailColor,
    accentColor: design.accentColor,
    tongueColor: design.fourColors ? (pony ? design.detailColor : design.accentColor) : design.tongueColor,
  };
}
