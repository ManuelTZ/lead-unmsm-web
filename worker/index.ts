/**
 * Acceso al panel con GitHub cuando la web se publica en Cloudflare.
 * Sigue el protocolo de Sveltia CMS (https://github.com/sveltia/sveltia-cms-auth) y solo
 * entrega el acceso a esta misma web. Las demás rutas son los archivos generados por Astro.
 */
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  error?: string;
}

const cookieName = '__Host-panel-acceso';
const cookieOptions = 'Path=/; HttpOnly; Secure; SameSite=Lax';

const errors = {
  UNSUPPORTED_BACKEND: 'El panel solo admite cuentas de GitHub.',
  MISCONFIGURED_CLIENT: 'Faltan las claves de GitHub en Cloudflare.',
  AUTH_CODE_REQUEST_FAILED: 'GitHub no autorizó el acceso. Inténtalo de nuevo.',
  CSRF_DETECTED: 'El inicio de sesión venció. Cierra esta ventana e inténtalo de nuevo.',
  INCORRECT_CREDENTIALS:
    'GitHub rechazó las claves. Revisa GITHUB_CLIENT_SECRET en Cloudflare: genera otro secreto y vuelve a pegarlo.',
  TOKEN_REQUEST_FAILED: 'GitHub no entregó el acceso. Inténtalo de nuevo.',
};

/** Respuesta de GitHub cuando el secreto no corresponde a la aplicación. */
const wrongCredentials = 'incorrect_client_credentials';

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const randomValue = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

const sha256 = async (value: string) =>
  base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));

/** Página de la ventana emergente: avisa al panel y le entrega el resultado. */
function popupPage(result: 'success' | 'error', data: Record<string, unknown>): Response {
  const nonce = randomValue();
  const message = `authorization:github:${result}:${JSON.stringify({ provider: 'github', ...data })}`;
  const script = JSON.stringify(message).replaceAll('<', '\\u003c');
  const text = result === 'success' ? 'Acceso concedido. Volviendo al panel…' : String(data.error);

  return new Response(
    `<!doctype html>
<html lang="es">
  <head><meta charset="utf-8" /><title>Acceso al panel</title></head>
  <body>
    <p>${text}</p>
    <script nonce="${nonce}">
      const panel = window.opener;
      const origin = window.location.origin;
      window.addEventListener('message', (event) => {
        if (event.source !== panel || event.origin !== origin) return;
        if (event.data === 'authorizing:github') panel.postMessage(${script}, origin);
      });
      panel?.postMessage('authorizing:github', origin);
    </script>
  </body>
</html>`,
    {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
        'Content-Type': 'text/html; charset=utf-8',
        'Referrer-Policy': 'no-referrer',
        'Set-Cookie': `${cookieName}=; Max-Age=0; ${cookieOptions}`,
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    },
  );
}

const fail = (errorCode: keyof typeof errors) =>
  popupPage('error', { error: errors[errorCode], errorCode });

/** GitHub responde con códigos como bad_verification_code; cualquier otro texto se descarta. */
const reasonOf = ({ error }: TokenResponse) =>
  typeof error === 'string' && /^[\w ]{1,60}$/.test(error) ? error : 'desconocido';

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function requestToken(env: Env, body: Record<string, string>): Promise<TokenResponse> {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      ...body,
    }),
  });
  return (await response.json()) as TokenResponse;
}

async function startSignIn(url: URL, env: Env): Promise<Response> {
  if (url.searchParams.get('provider') !== 'github') return fail('UNSUPPORTED_BACKEND');
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return fail('MISCONFIGURED_CLIENT');

  const state = randomValue();
  const verifier = randomValue();
  // Los permisos se definen en la GitHub App; este valor solo permite renovar el acceso.
  const query = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${url.origin}/callback`,
    scope: 'offline_access',
    state,
    code_challenge: await sha256(verifier),
    code_challenge_method: 'S256',
  });

  return new Response(null, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store',
      Location: `https://github.com/login/oauth/authorize?${query}`,
      'Set-Cookie': `${cookieName}=${state}.${verifier}; Max-Age=600; ${cookieOptions}`,
    },
  });
}

async function finishSignIn(request: Request, url: URL, env: Env): Promise<Response> {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state) return fail('AUTH_CODE_REQUEST_FAILED');

  const cookie = request.headers.get('Cookie') ?? '';
  const [, savedState, verifier] =
    /(?:^|;\s*)__Host-panel-acceso=([\w-]{43})\.([\w-]{43})(?:;|$)/.exec(cookie) ?? [];
  if (!verifier || savedState !== state) return fail('CSRF_DETECTED');

  const token = await requestToken(env, {
    code,
    code_verifier: verifier,
    redirect_uri: `${url.origin}/callback`,
  }).catch(() => null);
  if (!token) return fail('TOKEN_REQUEST_FAILED');
  if (token.error === wrongCredentials) return fail('INCORRECT_CREDENTIALS');
  if (!token.access_token) {
    return popupPage('error', {
      error: `GitHub no entregó el acceso. Motivo: ${reasonOf(token)}.`,
      errorCode: 'ACCESS_REJECTED',
    });
  }

  return popupPage('success', { token: token.access_token, refreshToken: token.refresh_token });
}

async function renewAccess(request: Request, url: URL, env: Env): Promise<Response> {
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'forbidden' }, 403);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const refreshToken = body?.refresh_token;
  if (body?.grant_type !== 'refresh_token' || typeof refreshToken !== 'string' || !refreshToken) {
    return json({ error: 'invalid_request' }, 400);
  }

  const token = await requestToken(env, {
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  }).catch(() => null);
  // Un fallo de red es pasajero: el panel lo reintenta sin cerrar la sesión.
  if (!token) return json({ error: 'token_request_failed' }, 502);
  if (token.error === wrongCredentials) return json({ error: wrongCredentials }, 500);
  if (!token.access_token) return json({ error: reasonOf(token) }, 401);

  return json({ access_token: token.access_token, refresh_token: token.refresh_token });
}

export default {
  async fetch(request: Request, settings: Env): Promise<Response> {
    const env = {
      ...settings,
      GITHUB_CLIENT_ID: settings.GITHUB_CLIENT_ID?.trim(),
      GITHUB_CLIENT_SECRET: settings.GITHUB_CLIENT_SECRET?.trim(),
    };
    const url = new URL(request.url);
    const route = `${request.method} ${url.pathname}`;

    if (route === 'GET /auth') return startSignIn(url, env);
    if (route === 'POST /auth') return renewAccess(request, url, env);
    if (route === 'GET /callback') return finishSignIn(request, url, env);
    return settings.ASSETS.fetch(request);
  },
};
