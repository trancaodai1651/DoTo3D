import { getStoreMode } from '../models/index.js';

export async function getHealthStatus() {
  return {
    ok: true,
    service: 'hometown-api',
    architecture: 'modular-mvc',
    store: getStoreMode(),
  };
}
