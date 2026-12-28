import { describe, expect, it, vi } from 'vitest';
import { keepValidEntries, omitEmptyFields } from './contentFields';

describe('campos editoriales', () => {
  it('trata los campos vaciados en el CMS como ausentes', () => {
    expect(omitEmptyFields({ name: 'Ana', bio: '', photo: null, note: '  ', order: 0 })).toEqual({
      name: 'Ana',
      order: 0,
    });
  });

  it('avisa qué archivo se omite y por qué campos', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(
      keepValidEntries('evento', [{ slug: 'sin-fecha' }, { slug: 'completo', date: 'x' }], (e) =>
        'date' in e ? [] : ['date'],
      ),
    ).toEqual([{ slug: 'completo', date: 'x' }]);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('sin-fecha');
    expect(warn.mock.calls[0][0]).toContain('date');

    warn.mockRestore();
  });
});
