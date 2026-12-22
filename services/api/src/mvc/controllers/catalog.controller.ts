import { getCatalog } from '../models/index.js';

export async function listProductsController() {
  return getCatalog();
}
