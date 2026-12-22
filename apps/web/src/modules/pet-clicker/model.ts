import type { ClickerPart, Ring } from '../../clicker/types';

export const PETS = {
  cat: { vi: 'Mèo', en: 'Cat', color: '#e79158' },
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
}

export const DEFAULT_DESIGN: PetDesign = {
  pet: 'cat',
  name: 'Minh',
  secondLine: 'Châu',
  faceWidth: 36,
  socketFit: 0,
  bodyColor: '#dc6589',
  textColor: '#fff1b7',
  faceColor: PETS.cat.color,
  detailColor: '#ffe5c9',
};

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

export interface PetModel {
  parts: ClickerPart[];
  monochrome: ClickerPart[];
  dimensions: [number, number, number];
}

export type BuildReply = { id: number; model: PetModel } | { id: number; error: string };
