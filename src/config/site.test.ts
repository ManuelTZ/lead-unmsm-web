import { afterEach, describe, expect, it, vi } from 'vitest';
import { siteConfig } from './site';

describe('configuración editorial del sitio', () => {
  it('publica las redes oficiales confirmadas', () => {
    expect(siteConfig.socials).toMatchObject({
      instagram: 'https://www.instagram.com/lead_unmsm/',
      linkedin: 'https://www.linkedin.com/company/lead-unmsm',
    });
  });

  it('publica el enlace institucional de LEAD Americas', () => {
    expect(siteConfig.leadPeruUrl).toBe('https://www.leadmindset.org/');
  });

  it('mantiene cerrada la convocatoria mientras no exista una oficial', () => {
    expect(siteConfig.applicationOpen).toBe(false);
    expect(siteConfig.applicationFormUrl).toBe('');
    expect(siteConfig.applicationDeadline).toBe('');
  });
});

const loadWith = async (content: unknown) => {
  vi.resetModules();
  vi.doMock('@content/general/site.json', () => ({ default: content }));
  return (await import('@/config/site')).siteConfig;
};

describe('configuración general editable', () => {
  afterEach(() => vi.doUnmock('@content/general/site.json'));

  it('funciona cuando el panel elimina los campos opcionales vacíos', async () => {
    const config = await loadWith({
      name: 'LEAD UNMSM',
      description: 'Descripción',
      leadPeruUrl: 'https://www.leadmindset.org/',
    });

    expect(config.applicationOpen).toBe(false);
    expect(config.applicationFormUrl).toBe('');
    expect(config.applicationDeadline).toBe('');
    expect(config.socials).toEqual({ instagram: '', linkedin: '', tiktok: '' });
  });
});
