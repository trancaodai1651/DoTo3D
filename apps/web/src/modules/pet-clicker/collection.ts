import { restoreDesign, type PetDesign } from './model';

export interface SavedPet { id: string; title: string; design: PetDesign }
const KEY = 'doto3d-pet-collection-v1';

export function readCollection(store: Pick<Storage, 'getItem' | 'setItem'>) {
  const rows: SavedPet[] = JSON.parse(store.getItem(KEY) ?? '[]');
  if (!Array.isArray(rows)) throw new Error('collection');
  return rows.map(({ id, title, design }) => {
    if (typeof id !== 'string' || typeof title !== 'string' || !design) throw new Error('collection');
    return { id, title, design: restoreDesign(design) };
  });
}

export function writeCollection(store: Pick<Storage, 'getItem' | 'setItem'>, item: SavedPet | string) {
  const list = readCollection(store);
  const id = typeof item === 'string' ? item : item.id;
  const updated = list.filter((row) => row.id !== id);
  if (typeof item !== 'string') {
    if (!item.title.trim()) throw new Error('title');
    updated.unshift({ ...item, title: item.title.trim() });
  }
  store.setItem(KEY, JSON.stringify(updated));
  return updated;
}
