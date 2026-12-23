import type { ClickerPart, Ring } from '../../clicker/types';

export const CAP_TRAVEL_MM = 4;
const ivory = '#fff4df';
const pink = '#f0a5bd';
const wine = '#c03235';
const butter = '#ffcf59';

export const PETS = {
  goat: { vi: 'Dê', en: 'Goat', color: '#d6ae70' },
  hedgehog: { vi: 'Nhím', en: 'Hedgehog', color: '#47332d' },
  pony: { vi: 'Ngựa', en: 'Pony', color: '#c18d64' },
  cat: { vi: 'Mèo', en: 'Cat', color: '#f38a49' },
  rabbit: { vi: 'Thỏ', en: 'Rabbit', color: '#c49ce0' },
  bear: { vi: 'Gấu', en: 'Bear', color: '#ad7958' },
} as const;

export type Pet = keyof typeof PETS;

export interface PhotoArt {
  libraryId?: string;
  name: string;
  regions: { rings: Ring[]; color: string }[];
  outline: Ring[];
}

export interface PetDesign {
  extraLines: string[];
  fontId: string;
  fontSize: number;
  wall: number;
  labelGap: number;
  tapered: boolean;
  photo?: PhotoArt;
  logo?: PhotoArt;
  logoSize: number;
  logoRegion: number;
  rounding: number;
  relief: boolean;
  heights: Record<string, number>;
  pet: Pet;
  name: string;
  secondLine: string;
  faceWidth: number;
  socketFit: number;
  bodyColor: string;
  textColor: string;
  faceColor: string;
  detailColor: string;
  accentColor: string;
  inkColor: string;
  tongueColor: string;
  trimColor: string;
  fourColors: boolean;
}

export function petColors(pet: Pet) {
  return { trimColor: pet === 'cat' ? '#ca6137' : pink, detailColor: PETS[pet].color, faceColor: pet === 'pony' ? '#dbc096' : ivory,
    accentColor: pet === 'pony' ? ivory : '#f8a4ac' };
}

export const SAMPLES = [
  { pet: 'goat', name: 'Hải', secondLine: 'Đăng', bodyColor: wine, textColor: ivory },
  { pet: 'hedgehog', name: 'Uyên', secondLine: 'Nhím', bodyColor: butter, textColor: '#be3035' },
  { pet: 'pony', name: 'MUN', secondLine: '', bodyColor: pink, textColor: butter },
  { pet: 'cat', name: 'Hồng', secondLine: 'Vân', bodyColor: pink, textColor: ivory },
] as const;

export const PAIRS = [
  [wine, ivory], [butter, wine], [pink, butter], [pink, ivory],
  ['#063e55', '#8bf6dc'], ['#26796e', ivory], ['#bfe7cd', '#253e36'], ['#73d6e1', '#163352'],
  ['#4258b7', '#e4f3ff'], ['#9abffc', '#222662'], ['#213451', butter], ['#04aadc', ivory],
  ['#572774', '#f9ccec'], ['#e8669e', ivory], ['#f9d6e3', '#873661'], ['#cf325b', '#ffdc9c'],
  ['#f27532', ivory], ['#fcb38c', '#5c2b20'], ['#af5436', '#ffe5af'], ['#804a32', ivory],
  ['#523837', '#f7c392'], ['#ebebec', '#223148'], ['#353940', '#cbea49'], ['#15171a', ivory],
  ['#9ebf45', '#163b34'], ['#d2e996', '#413665'], ['#436448', '#ffe1a6'], ['#c584e4', '#47246e'],
  ['#b8a1e3', ivory], ['#8a1e3d', butter], [ivory, wine], [butter, '#593421'],
];

export function sampleDesign(sample: typeof SAMPLES[number]): PetDesign {
  return {
    ...sample, extraLines: [], fontId: 'DoTo-Round', fontSize: { goat: 11, hedgehog: 9.25, pony: 10.75, cat: 9.5 }[sample.pet],
    wall: 1.9, labelGap: 0, tapered: true, rounding: 1.4, relief: true, heights: {}, logoSize: 15, logoRegion: -1,
    photo: undefined, logo: undefined, faceWidth: 40, socketFit: 0, ...petColors(sample.pet), inkColor: '#302323',
    tongueColor: '#e53746', fourColors: false,
  };
}

export const DEFAULT_DESIGN = sampleDesign(SAMPLES[0]);

const STORAGE_KEY = 'doto3d-pet-clicker-draft';

function art(value?: PhotoArt) {
  const rings = (paths: Ring[]) => Array.isArray(paths) && paths.length > 0 && paths.every((path) =>
    Array.isArray(path) && path.length >= 3 && path.every((p) =>
      Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && Math.abs(n) <= 1)));
  if (value && typeof value.name === 'string' && rings(value.outline) && Array.isArray(value.regions)
    && value.regions.length <= 4 && value.regions.length > 0 && value.regions.every((r) =>
      r && /^#[a-f\d]{6}$/i.test(r.color) && rings(r.rings))) return value;
}

export function restoreDesign(saved: (Partial<PetDesign> & { thirdLine?: string }) | null): PetDesign {
  try {
    if (!saved) return DEFAULT_DESIGN;
    const inRange = (value: number | undefined, min: number, max: number, fallback: number) =>
      typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    const color = (value: string | undefined, fallback: string) =>
      typeof value === 'string' && /^#[a-f\d]{6}$/i.test(value) ? value : fallback;
    return {
      extraLines: Array.isArray(saved.extraLines)
        ? saved.extraLines.slice(0, 4).map((v) => typeof v === 'string' ? v.slice(0, 32) : '')
        : typeof saved.thirdLine === 'string' && saved.thirdLine ? [saved.thirdLine.slice(0, 32)] : [],
      fontId: typeof saved.fontId === 'string' && saved.fontId ? saved.fontId : DEFAULT_DESIGN.fontId,
      fontSize: inRange(saved.fontSize, 4, 14, 8),
      wall: inRange(saved.wall, 1.6, 8, 1.9),
      labelGap: inRange(saved.labelGap, 0, 15, 0),
      tapered: saved.tapered !== false,
      rounding: inRange(saved.rounding, 0, 1.4, 1),
      logoRegion: Math.floor(inRange(saved.logoRegion, -1, 3, -1)),
      logoSize: inRange(saved.logoSize, 8, 28, 15),
      relief: saved.relief !== false,
      heights: Object.fromEntries(Object.entries(saved.heights ?? {}).filter(([, h]) =>
        Number.isFinite(h) && h >= 0 && h <= 3)),
      photo: art(saved.photo), logo: art(saved.logo),
      pet: saved.pet && Object.hasOwn(PETS, saved.pet) ? saved.pet : DEFAULT_DESIGN.pet,
      name: typeof saved.name === 'string' ? saved.name.slice(0, 32) : DEFAULT_DESIGN.name,
      secondLine: typeof saved.secondLine === 'string' ? saved.secondLine.slice(0, 32) : DEFAULT_DESIGN.secondLine,
      faceWidth: inRange(saved.faceWidth, 30, 64, DEFAULT_DESIGN.faceWidth),
      socketFit: inRange(saved.socketFit, -2, 3, DEFAULT_DESIGN.socketFit),
      bodyColor: color(saved.bodyColor, DEFAULT_DESIGN.bodyColor),
      textColor: color(saved.textColor, DEFAULT_DESIGN.textColor),
      faceColor: color(saved.faceColor, DEFAULT_DESIGN.faceColor),
      detailColor: color(saved.detailColor, DEFAULT_DESIGN.detailColor),
      accentColor: color(saved.accentColor, DEFAULT_DESIGN.accentColor),
      inkColor: color(saved.inkColor, DEFAULT_DESIGN.inkColor),
      trimColor: color(saved.trimColor, saved.pet === 'cat' ? petColors('cat').trimColor : pink),
      tongueColor: color(saved.tongueColor, DEFAULT_DESIGN.tongueColor),
      fourColors: saved.fourColors === true,
    };
  } catch {
    return DEFAULT_DESIGN;
  }
}

export function readDraft() {
  try {
    return restoreDesign(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch { return DEFAULT_DESIGN; }
}

export function saveDraft(design: PetDesign) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(design));
  } catch {
    // The current design is still editable when storage is unavailable.
  }
}

export interface BuildRequest {
  id: number;
  design: PetDesign;
  lettering: Ring[];
  labelHeight: number;
}

export type WorkerRequest = (BuildRequest | { previewSwitch: true }) & { assetRoot: string };

export interface PetModel {
  faceUp: boolean;
  parts: ClickerPart[];
  monochrome: ClickerPart[];
  dimensions: [number, number, number];
}

export type BuildReply = { id: number; model: PetModel } | { id: number; error: string };
