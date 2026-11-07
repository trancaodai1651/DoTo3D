import type { FastifyInstance } from 'fastify';

const upstream = 'https://mwc.3dhubvn.net/api/v1/makerworld/public/china';
const maxBytes = 512 * 1024 * 1024;

/** Fixed upstream: callers cannot turn this endpoint into an arbitrary HTTP proxy. */
export async function makerworldRoutes(app: FastifyInstance) {
  for (const action of ['stats', 'resolve', 'download'] as const) {
    app.route({
      method: action === 'stats' ? 'GET' : 'POST', url: `/api/makerworld/${action}`,
      config: { rateLimit: { max: action === 'download' ? 3 : 20, timeWindow: '1 minute' } },
      handler: async (request, reply) => {
        const body = request.body as Record<string, unknown> | undefined;
        if (action === 'resolve') {
          try {
            const url = new URL(String(body?.url ?? ''));
            if (url.protocol !== 'https:' || url.username || url.password || url.port || !['makerworld.cn', 'www.makerworld.cn', 'makerworld.com.cn', 'www.makerworld.com.cn'].includes(url.hostname) || !/^\/(?:[a-z]{2}\/)?models\/\d+(?:-[^/]*)?\/?$/i.test(url.pathname)) throw new Error();
          } catch { return reply.code(400).send({ detail: 'Liên kết MakerWorld China không hợp lệ.' }); }
        }
        if (action === 'download' && !['model_id', 'profile_id'].every(key => Number.isSafeInteger(body?.[key]) && Number(body?.[key]) > 0)) return reply.code(400).send({ detail: 'Mã mẫu hoặc cấu hình không hợp lệ.' });
        try {
          const response = await fetch(`${upstream}/${action}`, { method: action === 'stats' ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json' }, body: action === 'stats' ? undefined : JSON.stringify(action === 'resolve' ? { url: body?.url } : { model_id: body?.model_id, profile_id: body?.profile_id }), signal: AbortSignal.timeout(action === 'download' ? 180_000 : 40_000) });
          reply.header('Cache-Control', 'no-store');
          if (!response.ok) return reply.code(response.status).send({ detail: String((await response.json().catch(() => ({})) as { detail?: string }).detail ?? `MakerWorld HTTP ${response.status}`) });
          if (action !== 'download') return reply.send(await response.json());
          if (!response.body || Number(response.headers.get('content-length')) > maxBytes) return reply.code(502).send({ detail: 'File tải về vượt quá 512 MB.' });
          // Bound the body even when the upstream uses chunked transfer.
          const chunks: Uint8Array[] = []; let size = 0;
          const reader = response.body.getReader();
          try { while (true) { const { value, done } = await reader.read(); if (done) break; size += value.length; if (size > maxBytes) throw new Error('File vượt quá 512 MB.'); chunks.push(value); } }
          finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
          const file = Buffer.concat(chunks);
          if (file[0] !== 80 || file[1] !== 75) throw new Error('Máy chủ không trả về file 3MF hợp lệ.');
          return reply.type('application/vnd.ms-package.3dmanufacturing-3dmodel+xml').header('Content-Disposition', `attachment; filename="makerworld-${body?.model_id}-${body?.profile_id}.3mf"`).send(file);
        } catch { return reply.code(502).send({ detail: 'Không tải được dữ liệu từ máy chủ MakerWorld. Vui lòng thử lại.' }); }
      },
    });
  }
}
