import type { PhotoArt } from './model';

export const bundled = [
  'DoTo-Round', 'Nunito-1000', 'amatic-sc', 'anton', 'arvo', 'audiowide', 'bangers', 'bebas-neue',
  'bungee-shade', 'bungee', 'chakra-petch', 'creepster', 'dancing-script', 'kalam', 'lobster',
  'luckiest-guy', 'michroma', 'orbitron', 'oswald', 'pacifico', 'permanent-marker',
  'playfair-display', 'press-start-2p', 'rajdhani', 'righteous', 'russo-one',
  'share-tech-mono', 'sigmar-one', 'titillium-web', 'vt323',
];

type Store = 'fonts' | 'photos';
export type Entry = { id: string; name: string };

// Keep binary data out of drafts and collections. Resolve only after commit,
// including quota errors that may arrive after a successful put request.
function transaction<T>(table: Store, write: boolean, action: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open('doto3d-pet-assets', 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore('fonts');
      open.result.createObjectStore('photos');
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction(table, write ? 'readwrite' : 'readonly');
        tx.onabort = () => reject(tx.error);
        const req = action(tx.objectStore(table));
        tx.oncomplete = () => resolve(req.result);
      } catch (reason) { reject(reason); }
      finally { db.close(); }
    };
  });
}

export async function entries(table: Store): Promise<Entry[]> {
  const keys = await transaction(table, false, (db) => db.getAllKeys());
  return keys.map(String).map((id) => ({ id, name: id.split(':').slice(2).join(':') })).reverse();
}

export async function saveAsset(table: Store, name: string, value: PhotoArt | ArrayBuffer) {
  const id = (table === 'fonts' ? 'font:' : 'photo:') + crypto.randomUUID() + ':' + name;
  await transaction(table, true, (db) => db.put(value, id));
  return { id, name };
}

export const readFont = (id: string) => transaction<ArrayBuffer>('fonts', false, (db) => db.get(id));
export const readPhoto = (id: string) => transaction<PhotoArt>('photos', false, (db) => db.get(id));
export const deletePhoto = (id: string) => transaction('photos', true, (db) => db.delete(id));
