import { afterEach, describe, expect, it, vi } from 'vitest';

const loadWith = async (content: unknown) => {
  vi.resetModules();
  vi.doMock('@content/general/contact.json', () => ({ default: content }));
  return (await import('./contact')).contactContent;
};

describe('contacto editable', () => {
  afterEach(() => vi.doUnmock('@content/general/contact.json'));

  it('usa el formulario de Google cuando su enlace es válido', async () => {
    const formUrl = 'https://forms.gle/abc123';
    expect((await loadWith({ formUrl: ` ${formUrl} ` })).formUrl).toBe(formUrl);
  });

  it.each([undefined, '', 'https://otra.example/f', 'javascript:alert(1)'])(
    'ignora el enlace %s y conserva el formulario propio',
    async (formUrl) => {
      const contact = await loadWith({ formUrl });
      expect(contact.formUrl).toBe('');
      expect(contact.title).toBe('Contáctanos');
      expect(contact.subjects.length).toBeGreaterThan(0);
    },
  );
});
