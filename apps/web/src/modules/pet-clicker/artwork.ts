import type { Ring } from '../../clicker/types';
import type { Zone } from './relief';
import type { PetDesign } from './model';

export type Pigment = 'faceColor' | 'detailColor' | 'accentColor' | 'inkColor' | 'tongueColor' | 'trimColor';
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
  const eyes = (x: number, y: number, width = 1) => {
    const arch = curve(-11, 0, [-8, -10, 7, -10, 11, 0], [12, 3, 9, 5, 6, 2],
      [3, -3, -3, -3, -6, 2], [-8, 5, -12, 3, -11, 0]);
    both('eyes', dark, arch.map(([a, b]) => [x + a * width, y + b * 0.85]));
  };
  const laugh = (y: number, size = 1, nose: Pigment = blush) => {
    const local = (path: Ring): Ring => path.map(([a, b]) => [a * size, y + b * size]);
    draw('mouth', dark, local(symmetric(curve(0, 0, [8, 3, 14, -4, 15, 0],
      [16, 9, 11, 25, 0, 25]))));
    draw('tongue', red, local(symmetric(curve(0, 12, [6, 12, 10, 14, 12, 17],
      [9, 22, 5, 26, 0, 26]))));
    draw('nose', nose, local(symmetric(curve(0, -6, [8, -6, 8, -2, 0, 2]))));
  };
  const swept = symmetric(curve(0, 105, [27, 104, 52, 102, 71, 84],
    [86, 69, 104, 87, 95, 104], [79, 134, 45, 148, 0, 148]));
  const head = symmetric(curve(0, 21, [41, 21, 62, 49, 62, 80],
    [62, 108, 35, 119, 0, 119]));
  const hoof = curve(67, 87, [71, 78, 84, 72, 93, 81], [103, 90, 98, 102, 91, 109],
    [82, 108, 71, 98, 67, 87]);
  let center = 82;

  if (pet === 'goat') {
    both('horns', fur, curve(6, 35, [13, 11, 29, -6, 48, 1], [57, 4, 62, 17, 54, 14],
      [43, 9, 33, 24, 34, 40], [26, 43, 15, 39, 6, 35]), true);
    both('ears', cream, curve(40, 34, [63, 30, 68, 43, 95, 45], [110, 48, 94, 72, 75, 72],
      [63, 72, 51, 68, 40, 59]), true);
    both('inner', blush, curve(47, 42, [60, 37, 73, 50, 91, 51], [86, 65, 69, 70, 52, 58]));
    draw('arms', cream, symmetric(curve(0, 96, [32, 97, 55, 95, 69, 82],
      [81, 72, 101, 85, 93, 100], [81, 126, 45, 144, 0, 144])), true);
    draw('belly', fur, oval(0, 148, 30, 28));
    both('feet', fur, curve(68, 84, [72, 78, 82, 72, 87, 81], [94, 80, 100, 91, 92, 101],
      [85, 102, 72, 93, 68, 84]), true);
    draw('head', cream, symmetric(curve(0, 18, [36, 17, 62, 42, 62, 78],
      [62, 104, 31, 115, 0, 115])), true);
    draw('hair', fur, curve(-24, 24, [-33, 14, -17, 10, -11, 12], [0, 3, 13, 10, 16, 14],
      [23, 13, 33, 24, 28, 30], [26, 33, 24, 31, 21, 29], [19, 36, 15, 38, 10, 33],
      [3, 41, -7, 45, -6, 35], [-14, 40, -23, 38, -18, 30], [-29, 34, -34, 28, -24, 24]), true);
    eyes(28, 60, 1.04);
    laugh(72, 1.03);
  } else if (pet === 'hedgehog') {
    center = 88;
    // Uneven scallops sweep away from the crown and turn under the bib.
    draw('spines', fur, curve(-5, 6, [7, -4, 20, 1, 24, 9], [37, 2, 50, 9, 51, 18],
      [65, 11, 79, 24, 74, 33], [90, 31, 97, 45, 88, 53], [101, 56, 106, 72, 94, 76],
      [104, 84, 100, 96, 92, 98], [99, 110, 92, 120, 81, 119], [84, 130, 72, 139, 62, 134],
      [59, 146, 47, 148, 37, 141], [22, 150, -21, 151, -39, 142],
      [-49, 151, -63, 144, -62, 135], [-76, 139, -87, 129, -81, 118],
      [-93, 119, -101, 106, -92, 96], [-104, 91, -104, 80, -95, 73],
      [-109, 62, -99, 51, -88, 50], [-95, 37, -84, 29, -74, 31], [-77, 17, -61, 13, -52, 18],
      [-49, 6, -36, 3, -29, 9], [-24, -1, -12, -1, -5, 6]), true);
    both('ears', cream, oval(49, 44, 14, 10, -0.58));
    both('inner', fur, oval(49, 44, 8, 5.4, -0.58));
    draw('arms', cream, curve(-26, 109, [-59, 104, -57, 68, -76, 76], [-96, 86, -65, 127, -36, 130]), false);
    draw('arms', cream, curve(26, 107, [57, 109, 66, 75, 80, 86], [94, 100, 61, 131, 32, 130]));
    draw('belly', cream, symmetric(curve(0, 99, [38, 99, 54, 115, 54, 143],
      [54, 154, 45, 153, 0, 153])), true);
    draw('head', cream, symmetric(curve(0, 23, [7, 18, 13, 29, 18, 25], [24, 22, 28, 30, 29, 31],
      [67, 42, 67, 102, 20, 106], [12, 107, 5, 107, 0, 107])));
    eyes(27, 62, 0.9);
    laugh(70, 0.89);
  } else if (pet === 'pony') {
    center = 83;
    draw('tail', fur, curve(30, 25, [65, 25, 72, 38, 89, 43], [99, 47, 97, 56, 82, 55],
      [101, 65, 100, 78, 82, 74], [98, 90, 81, 101, 69, 98],
      [58, 123, 79, 126, 97, 111], [106, 102, 108, 127, 85, 136],
      [103, 139, 89, 152, 71, 151], [36, 148, 11, 128, 9, 119]), true);
    both('ears', cream, curve(30, 34, [44, 4, 68, -15, 78, 1], [90, 24, 70, 54, 51, 57]), true);
    both('inner', fur, curve(38, 33, [45, 18, 63, 2, 70, 6], [78, 13, 66, 39, 51, 48]));
    both('inner', 'trimColor', curve(43, 34, [49, 21, 61, 11, 68, 11], [71, 21, 62, 38, 51, 45]));
    draw('arms', cream, swept, true);
    draw('belly', blush, oval(0, 146, 36, 31));
    both('feet', dark, hoof, true);
    draw('head', cream, head, true);
    draw('hair', fur, curve(-28, 25, [-35, 16, -23, 5, -14, 10], [-11, -2, 5, -4, 11, 5],
      [25, 0, 36, 19, 28, 25], [22, 30, 11, 22, 4, 37], [-1, 49, -13, 37, -14, 28],
      [-19, 31, -26, 30, -28, 25]), true);
    eyes(32, 55, 1.02);
    draw('snout', blush, oval(0, 91, 49, 28));
    both('nose', dark, oval(10, 72, 2.5, 3.4, -0.38));
    draw('mouth', dark, symmetric(curve(0, 79, [10, 80, 18, 74, 16, 83], [14, 95, 8, 103, 0, 103])));
    draw('tongue', red, symmetric(curve(0, 91, [6, 91, 10, 93, 12, 97], [9, 102, 6, 104, 0, 104])));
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
      draw('patches', fur, curve(-74, 50, [-58, 25, -32, 13, -6, 17],
        [-16, 43, -42, 48, -54, 44], [-61, 50, -65, 51, -74, 50]));
      draw('patches', fur, curve(12, 18, [14, 42, 45, 50, 53, 49], [58, 56, 66, 54, 75, 53],
        [65, 21, 32, 12, 12, 18]));
      both('stripes', 'trimColor', oval(77, 119, 15, 7, -0.83));
      both('stripes', 'trimColor', oval(53, 136, 14, 7, -1.09));
      both('whiskers', dark, oval(70, 62, 12, 1.9, -0.37), true);
      both('whiskers', dark, oval(71, 70, 11, 1.9, 0), true);
      both('whiskers', dark, oval(69, 78, 10, 1.9, 0.34), true);
    }
    if (bear) draw('snout', cream, oval(0, 88, 34, 26));
    eyes(30, cat ? 60 : 65, cat ? 1.18 : 1);
    if (cat) {
      draw('mouth', dark, symmetric(curve(0, 74, [13, 78, 24, 64, 23, 74], [22, 86, 13, 99, 0, 99])));
      draw('tongue', red, symmetric(curve(0, 83, [7, 83, 14, 86, 17, 91], [11, 98, 6, 100, 0, 100])));
      draw('nose', blush, symmetric(curve(0, 65, [9, 65, 9, 70, 0, 73])));
    } else laugh(77, 1.04, bear ? dark : blush);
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
    trimColor: design.fourColors ? (pony ? design.accentColor : design.detailColor) : design.trimColor,
    tongueColor: design.fourColors ? (pony ? design.detailColor : design.accentColor) : design.tongueColor,
  };
}
