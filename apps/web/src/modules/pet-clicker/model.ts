import type { ClickerPart, Ring } from '../../clicker/types';

export const CAP_TRAVEL_MM = 4;
const ivory = '#fff4df';
const pink = '#f1a3b9';
const wine = '#b52032';
const butter = '#ffcf59';

export const PETS = {
  goat: { vi: 'Dê', en: 'Goat', color: '#d9a15b' },
  hedgehog: { vi: 'Nhím', en: 'Hedgehog', color: '#58392f' },
  pony: { vi: 'Ngựa', en: 'Pony', color: '#c18d64' },
  cat: { vi: 'Mèo', en: 'Cat', color: '#ff9046' },
  rabbit: { vi: 'Thỏ', en: 'Rabbit', color: '#c49ce0' },
  bear: { vi: 'Gấu', en: 'Bear', color: '#ad7958' },
} as const;

export type Pet = keyof typeof PETS;

export interface PetDesign {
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
  fourColors: boolean;
}

export const SAMPLES = [
  { pet: 'goat', name: 'Hải', secondLine: 'Đăng', bodyColor: wine, textColor: ivory },
  { pet: 'hedgehog', name: 'Uyên', secondLine: 'Nhím', bodyColor: butter, textColor: '#a3252e' },
  { pet: 'pony', name: 'MUN', secondLine: '', bodyColor: pink, textColor: butter },
  { pet: 'cat', name: 'Hồng', secondLine: 'Vân', bodyColor: pink, textColor: ivory },
] as const;

export const PAIRS = [
  [wine, ivory], [butter, wine], [pink, butter], [pink, ivory],
  ['#b8a1e3', ivory], ['#8a1e3d', butter], [ivory, wine], [butter, '#593421'],
];

export function sampleDesign(sample: typeof SAMPLES[number]): PetDesign {
  return {
    ...sample, faceWidth: 40, socketFit: 0, faceColor: ivory,
    detailColor: PETS[sample.pet].color, accentColor: '#f8a4ac', inkColor: '#38282a',
    tongueColor: '#e53746', fourColors: false,
  };
}

export const DEFAULT_DESIGN = sampleDesign(SAMPLES[0]);

const STORAGE_KEY = 'doto3d-pet-clicker-draft';

export function readDraft(): PetDesign {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<PetDesign> | null;
    if (!saved) return DEFAULT_DESIGN;
    const inRange = (value: number | undefined, min: number, max: number, fallback: number) =>
      typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    const color = (value: string | undefined, fallback: string) =>
      typeof value === 'string' && /^#[a-f\d]{6}$/i.test(value) ? value : fallback;
    return {
      pet: saved.pet && Object.hasOwn(PETS, saved.pet) ? saved.pet : DEFAULT_DESIGN.pet,
      name: typeof saved.name === 'string' ? saved.name.slice(0, 18) : DEFAULT_DESIGN.name,
      secondLine: typeof saved.secondLine === 'string' ? saved.secondLine.slice(0, 18) : DEFAULT_DESIGN.secondLine,
      faceWidth: inRange(saved.faceWidth, 30, 48, DEFAULT_DESIGN.faceWidth),
      socketFit: inRange(saved.socketFit, -2, 3, DEFAULT_DESIGN.socketFit),
      bodyColor: color(saved.bodyColor, DEFAULT_DESIGN.bodyColor),
      textColor: color(saved.textColor, DEFAULT_DESIGN.textColor),
      faceColor: color(saved.faceColor, DEFAULT_DESIGN.faceColor),
      detailColor: color(saved.detailColor, DEFAULT_DESIGN.detailColor),
      accentColor: color(saved.accentColor, DEFAULT_DESIGN.accentColor),
      inkColor: color(saved.inkColor, DEFAULT_DESIGN.inkColor),
      tongueColor: color(saved.tongueColor, DEFAULT_DESIGN.tongueColor),
      fourColors: saved.fourColors === true,
    };
  } catch {
    return DEFAULT_DESIGN;
  }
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
  parts: ClickerPart[];
  monochrome: ClickerPart[];
  dimensions: [number, number, number];
}

export type BuildReply = { id: number; model: PetModel } | { id: number; error: string };
