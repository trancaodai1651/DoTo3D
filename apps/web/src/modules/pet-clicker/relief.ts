import type { PetDesign } from './model';

// Heights above the cap or body surface, in mm. Mirrored features stay paired.
export const zones = {
  head: ['Mặt', 'Face', 1.2], ears: ['Tai', 'Ears', 0.6], inner: ['Lòng tai', 'Inner ears', 0.4],
  horns: ['Sừng', 'Horns', 0.8], hair: ['Tóc / bờm', 'Mane', 1.8],
  arms: ['Tay', 'Arms', 0.6], feet: ['Móng', 'Hooves', 1.0],
  belly: ['Bụng', 'Belly', 0.8], eyes: ['Mắt', 'Eyes', 1.4],
  nose: ['Mũi', 'Nose', 1.6], mouth: ['Miệng', 'Mouth', 1.4], tongue: ['Lưỡi', 'Tongue', 1.4],
  spines: ['Gai', 'Quills', 0.4], tail: ['Đuôi', 'Tail', 0.4],
  snout: ['Mõm', 'Muzzle', 1.6], patches: ['Đốm lông', 'Patches', 1.4],
  stripes: ['Vằn tay', 'Arm stripes', 0.8],
  whiskers: ['Râu', 'Whiskers', 1.4], paws: ['Chân', 'Paws', 1.2], pads: ['Đệm chân', 'Pads', 1.6],
  photo0: ['Ảnh · 1', 'Photo · 1', 0.4], photo1: ['Ảnh · 2', 'Photo · 2', 0.8],
  photo2: ['Ảnh · 3', 'Photo · 3', 1.2], photo3: ['Ảnh · 4', 'Photo · 4', 1.6],
  'raised-name': ['Tên', 'Name', 1.2], logo: ['Logo', 'Logo', 1.2],
} as const;
export type Zone = keyof typeof zones;
export function heightOf(design: PetDesign, zone: Zone) {
  const base = zone === 'raised-name' || zone === 'logo';
  if (!base && !design.relief) return 0;
  const onMuzzle = design.pet === 'pony' && ['nose', 'mouth', 'tongue'].includes(zone);
  return Math.max(base ? 0.2 : 0, design.heights[zone] ?? (zones[zone][2] + (onMuzzle ? 0.4 : 0)));
}