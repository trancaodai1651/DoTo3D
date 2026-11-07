import { getDesktopInvoke } from '../../lib/downloadFile';

export type Stats = { total_visits: number; total_downloads: number; downloads_today: number; daily_limit: number; remaining_downloads: number; resets_at: string };
export type Profile = { id?: number; profileId?: number; title?: string; cover?: string; thumbnailUrl?: string; plateCount?: number; printTimeSeconds?: number; materialCnt?: number; compatibility?: { devProductName?: string } };
export type Model = { model_id: number; profile_id?: number; design: { title?: string; summary?: string; coverUrl?: string; license?: string; designCreator?: { name?: string }; designExtension?: Record<string, unknown> }; instances: Profile[] };

export function parseChinaUrl(value: string) {
  const match = value.trim().match(/https:\/\/[^\s<>]+/i);
  if (!match) throw new Error('Dán liên kết HTTPS của mẫu MakerWorld China.');
  const url = new URL(match[0]);
  if (!['makerworld.cn', 'www.makerworld.cn', 'makerworld.com.cn', 'www.makerworld.com.cn'].includes(url.hostname) || url.port || url.username || url.password) throw new Error('Chỉ hỗ trợ liên kết MakerWorld China (makerworld.cn).');
  const model = url.pathname.match(/^\/(?:[a-z]{2}\/)?models\/(\d+)(?:-[^/]*)?\/?$/i);
  if (!model || !Number.isSafeInteger(Number(model[1])) || Number(model[1]) <= 0) throw new Error('Không tìm thấy mã mẫu trong liên kết.');
  const profile = url.hash.match(/^#profileId[-=](\d+)$/);
  if (profile && (!Number.isSafeInteger(Number(profile[1])) || Number(profile[1]) <= 0)) throw new Error('Mã cấu hình không hợp lệ.');
  return { url: `https://makerworld.cn/zh/models/${model[1]}${profile ? `#profileId-${profile[1]}` : ''}`, modelId: Number(model[1]), profileId: profile ? Number(profile[1]) : undefined };
}

export async function makerworldRequest<T>(action: 'stats' | 'resolve' | 'download', payload: Record<string, unknown> = {}, token = ''): Promise<T> {
  const invoke = getDesktopInvoke();
  if (invoke) return invoke<T>('makerworld_request', { action, payload, token: token.trim() || null });
  if (token) throw new Error('Tài khoản cá nhân chỉ được dùng trong ứng dụng desktop.');
  const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
  let response: Response;
  try {
    response = await fetch(`${base}/api/makerworld/${action}`, { method: action === 'stats' ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json' }, body: action === 'stats' ? undefined : JSON.stringify(payload), signal: AbortSignal.timeout(action === 'download' ? 180_000 : 40_000) });
  } catch { throw new Error('Không kết nối được API MakerWorld. Hãy mở ứng dụng desktop hoặc khởi động API của FormaForgeDT.'); }
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.detail === 'string' ? error.detail : `API MakerWorld trả lỗi ${response.status}.`);
  }
  if (action === 'download') {
    const blob = await response.blob();
    const bytes = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
    if (bytes[0] !== 80 || bytes[1] !== 75) throw new Error('Máy chủ không trả về file 3MF hợp lệ.');
    const { downloadFile } = await import('../../lib/downloadFile');
    return await downloadFile(blob, `makerworld-${payload.model_id}-${payload.profile_id}.3mf`) as T;
  }
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Phiên web cần API FormaForgeDT được cấu hình. Bạn có thể tải ngay bằng ứng dụng desktop.');
  return response.json() as Promise<T>;
}

export function safeLink(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined; } catch { return undefined; }
}

export function plainText(value: unknown): string {
  if (typeof value !== 'string') return '';
  const doc = new DOMParser().parseFromString(value, 'text/html');
  doc.querySelectorAll('script, style, iframe, object').forEach(node => node.remove());
  doc.querySelectorAll('br, p, div, li, h1, h2, h3').forEach(node => node.append('\n'));
  return doc.body.textContent?.trim() ?? '';
}
