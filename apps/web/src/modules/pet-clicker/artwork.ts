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
  const eyes = (x: number, y: number) => both('eyes', dark, curve(x - 11, y,
    [x - 6, y - 10, x + 6, y - 10, x + 11, y],
    [x + 13, y + 4, x + 8, y + 6, x + 6, y + 3],
    [x + 2, y - 3, x - 2, y - 3, x - 6, y + 3],
    [x - 8, y + 6, x - 13, y + 4, x - 11, y]));
  const laugh = (y: number, size = 1, nose: Pigment = blush) => {
    const local = (path: Ring): Ring => path.map(([a, b]) => [a * size, y + b * size]);
    draw('mouth', dark, local(symmetric(curve(0, 1, [7, 5, 12, -2, 15, 0],
      [18, 5, 12, 25, 0, 25]))));
    draw('tongue', red, local(symmetric(curve(0, 11, [5, 11, 9, 12, 11, 15],
      [9, 20, 5, 24, 0, 24]))));
    draw('nose', nose, local(symmetric(curve(0, -8, [8, -9, 9, -4, 0, 0]))));
  };
  const brow = symmetric(curve(0, 14, [6, 10, 18, 14, 20, 19], [30, 18, 34, 28, 28, 34],
    [24, 35, 22, 33, 20, 33], [19, 42, 15, 41, 11, 38], [9, 42, 5, 47, 0, 47]));
  const swept = symmetric(curve(0, 105, [25, 103, 55, 102, 73, 86],
    [87, 73, 103, 88, 95, 103], [81, 132, 42, 145, 0, 145]));
  const head = symmetric(curve(0, 23, [41, 23, 63, 49, 63, 80],
    [63, 106, 34, 116, 0, 116]));
  const hoof = curve(85, 82, [88, 79, 94, 82, 94, 86], [104, 90, 97, 102, 91, 109],
    [83, 108, 73, 100, 69, 92], [73, 88, 78, 79, 85, 82]);
  let center = 82;

  if (pet === 'goat') {
    both('horns', fur, curve(5, 34, [10, 9, 26, -7, 47, 3], [57, 8, 59, 19, 51, 17],
      [37, 14, 34, 25, 34, 41], [24, 46, 12, 42, 5, 34]), true);
    both('ears', cream, curve(39, 38, [60, 29, 68, 43, 90, 42], [111, 42, 97, 63, 81, 70],
      [67, 77, 53, 71, 39, 65]), true);
    both('inner', blush, curve(49, 46, [64, 42, 75, 51, 91, 49], [91, 57, 74, 72, 54, 62]));
    draw('arms', cream, swept, true);
    draw('belly', fur, oval(0, 150, 32, 29));
    both('feet', fur, hoof, true);
    draw('head', cream, head, true);
    draw('hair', fur, brow, true);
    eyes(28, 64);
    laugh(76);
  } else if (pet === 'hedgehog') {
    center = 88;
    // Rounded quills, with a flat lower edge where the name meets the belly.
    const spikes: Ring = [];
    for (let i = 0; i <= 360; i++) {
      const t = i * Math.PI / 180;
      const bulge = 9 * (Math.sqrt(0.025 + Math.cos(10 * t) ** 2) - 0.3);
      spikes.push([(94 + bulge) * Math.cos(t), Math.min(153, 86 + (81 + bulge) * Math.sin(t))]);
    }
    draw('spines', fur, spikes, true);
    both('ears', cream, oval(56, 53, 13, 9, -0.5));
    both('inner', blush, oval(56, 53, 7, 4, -0.5));
    both('arms', cream, curve(20, 113, [51, 120, 68, 78, 80, 97],
      [91, 111, 63, 134, 33, 135], [21, 131, 19, 123, 20, 113]));
    draw('belly', cream, symmetric(curve(0, 106, [38, 105, 44, 128, 42, 159],
      [30, 166, 6, 164, 0, 164])));
    draw('head', cream, symmetric(curve(0, 33, [7, 26, 11, 38, 17, 34], [23, 29, 27, 36, 28, 39],
      [65, 48, 72, 110, 20, 115], [12, 116, 5, 116, 0, 116])));
    eyes(29, 72);
    laugh(85, 0.83, dark);
  } else if (pet === 'pony') {
    center = 83;
    draw('tail', fur, curve(32, 32, [71, 34, 76, 51, 89, 56], [98, 62, 88, 66, 81, 65],
      [104, 83, 89, 89, 79, 85], [91, 98, 79, 110, 69, 105],
      [59, 120, 82, 128, 92, 116], [108, 103, 100, 145, 67, 147],
      [33, 150, 12, 132, 9, 120]), true);
    both('ears', cream, curve(30, 33, [44, 10, 69, -7, 73, 4], [81, 27, 68, 49, 52, 56]), true);
    both('inner', blush, curve(41, 34, [46, 25, 59, 13, 66, 12], [69, 24, 62, 39, 51, 45]));
    draw('arms', cream, swept, true);
    draw('belly', blush, oval(0, 146, 36, 31));
    both('feet', dark, hoof, true);
    draw('head', cream, head, true);
    draw('hair', fur, curve(-24, 32, [-32, 15, -18, 6, -8, 13], [-1, -1, 13, 6, 15, 11],
      [32, 8, 35, 30, 24, 32], [17, 34, 15, 30, 10, 32], [-5, 34, -3, 48, -16, 44],
      [-20, 43, -24, 38, -24, 32]), true);
    eyes(32, 61);

    draw('snout', blush, oval(0, 91, 42, 26));
    both('nose', dark, oval(12, 75, 3, 2.5));
    draw('mouth', dark, symmetric(curve(0, 82, [9, 83, 17, 78, 15, 87], [14, 95, 8, 104, 0, 104])));
    draw('tongue', red, oval(0, 98, 9, 5));
  } else {
    const cat = pet === 'cat';
    const bear = pet === 'bear';
    if (cat) {
      both('ears', fur, curve(21, 25, [30, 12, 58, -8, 68, 4], [82, 18, 72, 52, 64, 62]), true);
      both('inner', blush, curve(31, 31, [41, 21, 53, 12, 62, 13], [68, 22, 64, 35, 60, 47]));
    } else if (bear) {
      both('ears', fur, oval(51, 31, 27, 27), true);
      both('inner', blush, oval(51, 31, 16, 16));
    } else {
      both('ears', cream, oval(41, 14, 19, 46, 0.35), true);
      both('inner', blush, oval(42, 12, 10, 33, 0.35));
    }
    draw('arms', fur, swept, true);
    draw('belly', cream, oval(0, 144, 37, 33));
    if (cat) both('patches', red, oval(62, 123, 6, 13, -0.7));
    draw('head', bear ? fur : cream, symmetric(curve(0, 18, [46, 17, 70, 43, 73, 79],
      [75, 104, 42, 120, 0, 120])), true);
    if (cat) {
      both('patches', fur, curve(7, 19, [10, 44, 31, 51, 50, 51], [57, 58, 65, 58, 75, 57],
        [65, 21, 26, 10, 7, 19]));
      both('whiskers', dark, oval(71, 65, 11, 2.1, -0.36), true);
      both('whiskers', dark, oval(72, 74, 11, 2.1, 0), true);
      both('whiskers', dark, oval(70, 83, 10, 2.1, 0.32), true);
    }
    if (bear) draw('snout', cream, oval(0, 88, 34, 26));
    eyes(30, 65);
    laugh(78, 1.04, bear ? dark : blush);
    both('paws', blush, oval(82, 98, 18, 19), true);
    both('pads', red, oval(82, 103, 8, 7));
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
