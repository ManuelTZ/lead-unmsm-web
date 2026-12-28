import { describe, expect, it } from 'vitest';
import { parsePartners } from './partners';

describe('parsePartners', () => {
  it('conserva aliados y descarta enlaces que no sean HTTPS', () => {
    expect(
      parsePartners({
        items: [
          { name: ' Aliado ', url: 'https://example.com' },
          { name: 'Sin web', url: '' },
          { name: 'Inseguro', url: 'javascript:alert(1)' },
          { name: '' },
        ],
      }),
    ).toEqual([
      { name: 'Aliado', url: 'https://example.com/' },
      { name: 'Sin web' },
      { name: 'Inseguro' },
    ]);
  });
});
