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
    // Netlify y Cloudflare leen el mismo archivo.
    const headers = read('public/_headers');

    expect(headers).toMatch(/^\/\*$/m);
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain("frame-ancestors 'self'");
    expect(headers).toContain("form-action 'self' https://formspree.io");
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toMatch(/^\/admin\/\*$/m);
    expect(headers).toContain('Cache-Control: no-store');
    expect(read('netlify.toml')).not.toContain('[[headers]]');
  });

  it('publica en Cloudflare los archivos del build y reserva las rutas de acceso', () => {
    const wrangler = JSON.parse(read('wrangler.json'));

    expect(wrangler).toMatchObject({
      name: 'lead-unmsm',
      main: 'worker/index.ts',
      assets: {
        directory: './dist',
        binding: 'ASSETS',
        not_found_handling: '404-page',
        run_worker_first: ['/auth', '/callback'],
      },
    });
    expect(JSON.stringify(wrangler)).not.toMatch(/secret/i);
    expect(read('package.json')).toMatch(/wrangler@\d+\.\d+\.\d+ deploy/);
  });

  it('el panel entra por Netlify o por la propia web según dónde esté publicado', () => {
    const panel = read('public/admin/panel.js');

    expect(panel).toContain("endsWith('.netlify.app')");
    expect(panel).toContain('base_url: window.location.origin');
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
