import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

describe('seguridad y entorno de despliegue', () => {
  it('carga una versión exacta y verificada del panel', () => {
    const admin = read('public/admin/index.html');

    expect(admin).toMatch(/@sveltia\/cms@\d+\.\d+\.\d+\/dist\/sveltia-cms\.js/);
    expect(admin).toMatch(/integrity="sha384-[A-Za-z0-9+/=]{64}"/);
    expect(admin).toContain('crossorigin="anonymous"');
  });

  it('publica cabeceras de seguridad en todo el sitio', () => {
    const netlify = read('netlify.toml');

    expect(netlify).toContain('for = "/*"');
    expect(netlify).toContain('X-Content-Type-Options = "nosniff"');
    expect(netlify).toContain("frame-ancestors 'self'");
    expect(netlify).toContain('Referrer-Policy = "strict-origin-when-cross-origin"');
  });

  it('usa la misma versión de Node en Netlify y en CI', () => {
    const version = read('.nvmrc').trim();

    expect(read('netlify.toml')).toContain(`NODE_VERSION = "${version}"`);
    expect(read('.github/workflows/ci.yml')).toContain('node-version-file: .nvmrc');
  });

  it('genera robots.txt desde una única fuente', () => {
    expect(existsSync('public/robots.txt')).toBe(false);
  });
});
