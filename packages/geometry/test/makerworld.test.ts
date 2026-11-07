import { describe, expect, it } from 'vitest';
import { parseChinaUrl, safeLink } from '../../../apps/web/src/pages/makerworld/client';

describe('MakerWorld China links', () => {
  it('normalizes shared China model URLs and profile fragments', () => {
    expect(parseChinaUrl('Xem mẫu: https://www.makerworld.cn/zh/models/123-name?from=share#profileId-456')).toEqual({ url: 'https://makerworld.cn/zh/models/123#profileId-456', modelId: 123, profileId: 456 });
  });
  it.each(['https://makerworld.cn.evil.test/zh/models/123', 'https://makerworld.com/en/models/123', 'http://makerworld.cn/zh/models/123', 'https://user@makerworld.cn/zh/models/123', 'https://makerworld.cn:8443/zh/models/123', 'https://makerworld.cn/zh/models/0', 'https://makerworld.cn/zh/models/123/extra'])('rejects unsupported links: %s', value => expect(() => parseChinaUrl(value)).toThrow());
  it('rejects active content in external resources', () => { expect(safeLink('javascript:alert(1)')).toBeUndefined(); expect(safeLink('https://example.com/guide.pdf')).toBe('https://example.com/guide.pdf'); });
});
