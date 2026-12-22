import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { createApiApp } from '../src/app.js';

describe('API MVC integration tests', () => {
  let app: FastifyInstance;

  before(async () => {
    app = await createApiApp({ logger: false });
  });

  after(async () => {
    await app.close();
  });

  it('GET /health reports modular-mvc architecture and store mode', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    assert.equal(res.statusCode, 200);
    const body = res.json();
    assert.equal(body.ok, true);
    assert.equal(body.service, 'hometown-api');
    assert.equal(body.architecture, 'modular-mvc');
    assert.ok(typeof body.store === 'string');
  });

  it('GET /api/products returns published catalog products', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/products' });
    assert.equal(res.statusCode, 200);
    const products = res.json();
    assert.ok(Array.isArray(products));
    assert.ok(products.length >= 5);
    assert.equal(products[0].id, 'py01');
  });

  it('POST /api/orders creates and prices an order, and GET /api/orders/:id retrieves it', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/orders',
      payload: {
        customer: {
          name: 'Nguyễn Minh An',
          email: 'an@example.com',
          phone: '0901234567',
          address: '123 Lê Lợi, Quận 1, TP.HCM',
          note: 'Giao giờ hành chính',
        },
        items: [
          {
            productId: 'py01',
            colorId: 'porcelain',
            base: 'e27',
            quantity: 2,
          },
        ],
      },
    });
    assert.equal(createRes.statusCode, 201);
    const order = createRes.json();
    assert.equal(order.status, 'PENDING');
    assert.equal(order.total, (2890000 + 180000) * 2);
    assert.ok(order.orderNumber.startsWith('HL-'));

    const getRes = await app.inject({
      method: 'GET',
      url: `/api/orders/${order.id}`,
    });
    assert.equal(getRes.statusCode, 200);
    assert.equal(getRes.json().id, order.id);
    assert.equal(getRes.json().total, order.total);
  });

  it('POST /api/orders rejects invalid payloads with 400 and GET unknown order returns 404', async () => {
    const badRes = await app.inject({
      method: 'POST',
      url: '/api/orders',
      payload: { customer: {}, items: [] },
    });
    assert.equal(badRes.statusCode, 400);

    const missingRes = await app.inject({
      method: 'GET',
      url: '/api/orders/does-not-exist',
    });
    assert.equal(missingRes.statusCode, 404);
  });

  it('Admin endpoints enforce authentication and return 401 without token', async () => {
    for (const url of ['/api/admin/orders', '/api/admin/overview', '/api/admin/settings']) {
      const res = await app.inject({ method: 'GET', url });
      assert.equal(res.statusCode, 401);
    }
  });

  it('MakerWorld validates invalid URLs with 400 and removed routes return 404', async () => {
    const badMakerworld = await app.inject({
      method: 'POST',
      url: '/api/makerworld/resolve',
      payload: { url: 'https://evil.example/models/123' },
    });
    assert.equal(badMakerworld.statusCode, 400);

    const removedRoute = await app.inject({
      method: 'POST',
      url: '/api/price-reader/inspect',
      payload: { url: 'https://item.taobao.com/item.htm?id=12345' },
    });
    assert.equal(removedRoute.statusCode, 404);
  });
});
