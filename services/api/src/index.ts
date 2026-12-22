import { createApiApp } from './app.js';

const app = await createApiApp();
const port = Number(process.env.API_PORT ?? 8787);
await app.listen({ port, host: '0.0.0.0' });

export { app, createApiApp };
