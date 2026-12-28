import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from './index';

const origin = 'https://web.example';
const assets = { fetch: vi.fn(async () => new Response('recurso')) };
const env = { ASSETS: assets, GITHUB_CLIENT_ID: 'cliente', GITHUB_CLIENT_SECRET: 'secreto' };
const get = (path: string, headers: HeadersInit = {}, values = env) =>
  worker.fetch(new Request(origin + path, { headers }), values);
const mockGitHub = (body: unknown) => {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => Response.json(body));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};
const sentBody = (mock: ReturnType<typeof mockGitHub>) =>
  JSON.parse(String(mock.mock.calls[0]?.[1].body));

const signIn = async () => {
  const response = await get('/auth?provider=github&site_id=web.example&scope=repo');
  const target = new URL(response.headers.get('Location') ?? '');
  const cookie = response.headers.get('Set-Cookie') ?? '';
  return { response, target, cookie, pair: cookie.split(';')[0] ?? '' };
};

afterEach(() => vi.unstubAllGlobals());

describe('inicio de sesión del panel', () => {
  it('envía a GitHub con estado y verificación PKCE', async () => {
    const { response, target, cookie } = await signIn();

    expect(response.status).toBe(302);
    expect(target.origin + target.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(target.searchParams.get('client_id')).toBe('cliente');
    expect(target.searchParams.get('redirect_uri')).toBe(`${origin}/callback`);
    expect(target.searchParams.get('code_challenge_method')).toBe('S256');
    expect(target.searchParams.get('code_challenge')).toMatch(/^[\w-]{43}$/);
    for (const attribute of ['__Host-', 'HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) {
      expect(cookie).toContain(attribute);
    }
    expect(target.href).not.toContain('secreto');
  });

  it('ignora los permisos pedidos en la dirección', async () => {
    const { target } = await signIn();
    expect(target.searchParams.get('scope')).toBe('offline_access');
  });

  it('avisa si faltan las claves o el proveedor no es GitHub', async () => {
    const missing = { ...env, GITHUB_CLIENT_SECRET: '' };
    expect(await (await get('/auth?provider=github', {}, missing)).text()).toContain(
      'MISCONFIGURED_CLIENT',
    );
    expect(await (await get('/auth?provider=otro')).text()).toContain('UNSUPPORTED_BACKEND');
  });
});

describe('regreso desde GitHub', () => {
  it('entrega el acceso solo a la propia web', async () => {
    const { target, pair } = await signIn();
    const github = mockGitHub({ access_token: 'acceso</script>', refresh_token: 'renovacion' });
    const state = target.searchParams.get('state');
    const response = await get(`/callback?code=abc&state=${state}`, { Cookie: pair });
    const html = await response.text();

    expect(github.mock.calls[0]?.[0]).toBe('https://github.com/login/oauth/access_token');
    expect(sentBody(github)).toMatchObject({ code: 'abc', client_secret: 'secreto' });
    expect(sentBody(github).code_verifier).toMatch(/^[\w-]{43,}$/);
    expect(html).toContain('authorization:github:success:');
    expect(html).toContain('renovacion');
    expect(html).not.toContain('acceso</script>');
    expect(html).not.toContain('secreto');
    expect(html).not.toMatch(/postMessage\([^)]*['"]\*['"]/);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('Content-Security-Policy')).toMatch(/script-src 'nonce-/);
    expect(response.headers.get('Set-Cookie')).toContain('Max-Age=0');
  });

  it.each([
    ['sin cookie', (state: string) => [`/callback?code=abc&state=${state}`, '']],
    ['con otro estado', (_state: string, pair: string) => ['/callback?code=abc&state=x', pair]],
  ])('rechaza el regreso %s sin pedir el acceso', async (_name, build) => {
    const { target, pair } = await signIn();
    const github = mockGitHub({ access_token: 'acceso' });
    const [path = '', cookie = ''] = build(target.searchParams.get('state') ?? '', pair);

    expect(await (await get(path, { Cookie: cookie })).text()).toContain('CSRF_DETECTED');
    expect(github).not.toHaveBeenCalled();
  });

  it('explica cuando la persona cancela o GitHub rechaza el código', async () => {
    expect(await (await get('/callback?error=access_denied')).text()).toContain(
      'AUTH_CODE_REQUEST_FAILED',
    );
    const { target, pair } = await signIn();
    mockGitHub({ error: 'bad_verification_code' });
    const state = target.searchParams.get('state');
    const response = await get(`/callback?code=abc&state=${state}`, { Cookie: pair });
    expect(await response.text()).toContain('Motivo: bad_verification_code');
  });
});

describe('claves incorrectas', () => {
  const rejected = { error: 'incorrect_client_credentials' };

  it('distingue un secreto equivocado de un código vencido', async () => {
    const { target, pair } = await signIn();
    mockGitHub(rejected);
    const state = target.searchParams.get('state');
    const response = await get(`/callback?code=abc&state=${state}`, { Cookie: pair });
    expect(await response.text()).toContain('GitHub rechazó las claves');
  });

  it('no cierra la sesión del editor al renovar', async () => {
    mockGitHub(rejected);
    const response = await worker.fetch(
      new Request(`${origin}/auth`, {
        method: 'POST',
        headers: { Origin: origin },
        body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: 'renovacion' }),
      }),
      env,
    );
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'incorrect_client_credentials' });
  });

  it('ignora espacios o saltos de línea copiados con las claves', async () => {
    const github = mockGitHub({ access_token: 'acceso' });
    const { target, pair } = await signIn();
    const spaced = { ...env, GITHUB_CLIENT_ID: ' cliente\n', GITHUB_CLIENT_SECRET: 'secreto\n' };
    await get(
      `/callback?code=abc&state=${target.searchParams.get('state')}`,
      { Cookie: pair },
      spaced,
    );
    expect(sentBody(github)).toMatchObject({ client_id: 'cliente', client_secret: 'secreto' });
  });
});

describe('renovación del acceso', () => {
  const renew = (requestOrigin: string | undefined, body: unknown) =>
    worker.fetch(
      new Request(`${origin}/auth`, {
        method: 'POST',
        headers: requestOrigin ? { Origin: requestOrigin } : {},
        body: JSON.stringify(body),
      }),
      env,
    );
  const valid = { grant_type: 'refresh_token', refresh_token: 'renovacion' };

  it('renueva desde la propia web', async () => {
    const github = mockGitHub({ access_token: 'nuevo', refresh_token: 'otra' });
    const response = await renew(origin, valid);

    expect(await response.json()).toEqual({ access_token: 'nuevo', refresh_token: 'otra' });
    expect(sentBody(github)).toMatchObject({ ...valid, client_id: 'cliente' });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('rechaza otras webs, solicitudes incompletas y accesos vencidos', async () => {
    const github = mockGitHub({ error: 'bad_refresh_token' });

    expect((await renew('https://otra.example', valid)).status).toBe(403);
    expect((await renew(undefined, valid)).status).toBe(403);
    expect((await renew(origin, { grant_type: 'otro' })).status).toBe(400);
    expect((await renew(origin, null)).status).toBe(400);
    expect(github).not.toHaveBeenCalled();
    const expired = await renew(origin, valid);
    expect(expired.status).toBe(401);
    expect(await expired.json()).toEqual({ error: 'bad_refresh_token' });
  });
});

it('deja las demás rutas a los archivos de la web', async () => {
  expect(await (await get('/no-existe')).text()).toBe('recurso');
  expect(assets.fetch).toHaveBeenCalledOnce();
});
