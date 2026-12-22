import './env.js';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { registerApiRoutes } from './mvc/routes/index.js';

export async function createApiApp(options?: { logger?: boolean }) {
  const app = Fastify({
    logger:
      options?.logger === false
        ? false
        : { level: process.env.NODE_ENV === 'production' ? 'info' : 'warn' },
  });

  await app.register(cors, { origin: true });
  await app.register(helmet);
  await app.register(rateLimit, { max: 30, timeWindow: '1 minute' });
  await registerApiRoutes(app);

  return app;
}
