import type { FastifyInstance } from 'fastify';
import { makerworldRoutes } from '../../makerworld.js';
import {
  getAdminGeometryController,
  getAdminOverviewController,
  getAdminSettingsController,
  updateAdminSettingsController,
} from '../controllers/admin.controller.js';
import { listProductsController } from '../controllers/catalog.controller.js';
import { getHealthStatus } from '../controllers/health.controller.js';
import {
  createOrderController,
  getOrderController,
  listAdminOrdersController,
  updateAdminOrderStatusController,
} from '../controllers/order.controller.js';

export async function registerApiRoutes(app: FastifyInstance) {
  await app.register(makerworldRoutes);

  // Health & Public Catalog
  app.get('/health', getHealthStatus);
  app.get('/api/products', listProductsController);

  // Public Orders
  app.post('/api/orders', createOrderController);
  app.get('/api/orders/:id', getOrderController);

  // Admin Operations
  app.get('/api/admin/orders', listAdminOrdersController);
  app.patch('/api/admin/orders/:id', updateAdminOrderStatusController);
  app.get('/api/admin/overview', getAdminOverviewController);
  app.get('/api/admin/geometry', getAdminGeometryController);
  app.get('/api/admin/settings', getAdminSettingsController);
  app.patch('/api/admin/settings', updateAdminSettingsController);
}
