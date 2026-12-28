import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const configuredHomeSections = (
  JSON.parse(readFileSync('content/general/home.json', 'utf8')) as {
    sections: Array<{ sectionType: string; enabled: boolean }>;
  }
).sections.filter((section) => section.enabled);
const applicationOpen = (
  JSON.parse(readFileSync('content/general/site.json', 'utf8')) as {
    application: { open: boolean };
  }
).application.open;
const teamSectionEnabled = configuredHomeSections.some(({ sectionType }) => sectionType === 'team');
const activePillarCount = readdirSync('content/pillars')
  .filter((file) => file.endsWith('.json'))
  .map(
    (file) =>
      JSON.parse(readFileSync(join('content/pillars', file), 'utf8')) as { active: boolean },
  )
  .filter(({ active }) => active).length;

test('home muestra navegación y CTA principal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Liderazgo STEM');
  await expect(page.getByRole('link', { name: 'Explorar eventos' })).toBeVisible();
});

test('la portada abre la cinta en un hilo enlazado por cada pilar', async ({ page }) => {
  await page.goto('/');

  const strands = page.getByRole('navigation', { name: 'Nuestros pilares' });
  await expect(strands.locator('[data-strand]')).toHaveCount(activePillarCount);
  const links = strands.getByRole('link');
  await expect(links).toHaveCount(activePillarCount);

  await links.first().click();
  await expect(page).toHaveURL(/\/nosotros\/pilares\//);
});

test('la cinta respeta la preferencia de movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  for (const drawing of await page.locator('[data-strands] svg').all()) {
    await expect(drawing).toHaveCSS('animation-name', 'none');
  }
});

test('el titular y las acciones no quedan sobre la cinta', async ({ page, isMobile }) => {
  for (const width of isMobile ? [320, 412] : [900, 1024, 1280, 1600]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const overlaps = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.hero h1, .hero-copy, .hero .button')].map(
        (element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return [...range.getClientRects()];
        },
      );
      return [...document.querySelectorAll<SVGPathElement>('[data-strands] path')].some((path) => {
        if (!path.getClientRects().length) return false;
        const matrix = path.getScreenCTM()!;
        const length = path.getTotalLength();
        for (let at = 0; at < length; at += 6) {
          const point = path.getPointAtLength(at).matrixTransform(matrix);
          if (
            boxes
              .flat()
              .some(
                (box) =>
                  point.x > box.left - 8 &&
                  point.x < box.right + 8 &&
                  point.y > box.top - 8 &&
                  point.y < box.bottom + 8,
              )
          )
            return true;
        }
        return false;
      });
    });
    expect(overlaps, `${width}px`).toBe(false);
  }
});

test('home respeta el orden de las secciones activadas desde el CMS', async ({ page }) => {
  await page.goto('/');

  expect(configuredHomeSections.map((section) => section.sectionType)).not.toContain('profile');
  const sections = page.locator('[data-home-section]');
  await expect(sections).toHaveCount(configuredHomeSections.length);

  for (const [index, section] of configuredHomeSections.entries()) {
    await expect(sections.nth(index)).toHaveAttribute('data-home-section', section.sectionType);
  }
});

test('home resume los pilares cuando la sección de equipo está activa', async ({ page }) => {
  test.skip(!teamSectionEnabled, 'La sección de equipo está desactivada en la portada');
  await page.goto('/');

  const teamSection = page.locator('[data-home-section="team"]');
  await expect(teamSection.locator('[data-home-pillar]')).toHaveCount(activePillarCount);
  await expect(teamSection.locator('[data-member]')).toHaveCount(0);
  await expect(teamSection.getByRole('link', { name: 'Conocer la estructura' })).toHaveAttribute(
    'href',
    '/nosotros',
  );
});

test('home publica metadatos sociales coherentes', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Inicio · LEAD UNMSM');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /Comunidad universitaria/,
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Inicio · LEAD UNMSM',
  );
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    /Comunidad universitaria/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
});

test('el prototipo bloquea el rastreo automatico', async ({ request }) => {
  const response = await request.get('/robots.txt');

  expect(response.ok()).toBe(true);
  await expect(response.text()).resolves.toBe(['User-agent: *', 'Disallow: /', ''].join('\n'));
});

test('la imagen social publica esta disponible', async ({ request }) => {
  const response = await request.get('/brand/social-share.png');

  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toBe('image/png');
});

test('todas las páginas publican el favicon institucional', async ({ page, request }) => {
  await page.goto('/');

  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/brand/favicon.png');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('type', 'image/png');

  const response = await request.get('/brand/favicon.png');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toBe('image/png');
});

test('el encabezado muestra el logo oficial', async ({ page }) => {
  await page.goto('/');

  const logo = page.locator('.brand img');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('src', '/brand/lead-mark.png');
  await expect
    .poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});

test('el encabezado enlaza al sitio institucional de LEAD Americas', async ({ page }) => {
  await page.goto('/');

  const menu = page.getByText('Menú', { exact: true });
  if (await menu.isVisible()) {
    await menu.click();
  }

  const leadPeruLink = page.getByRole('link', { name: 'LEAD Americas', exact: true }).filter({
    visible: true,
  });
  await expect(leadPeruLink).toHaveAttribute('href', 'https://www.leadmindset.org/');
  await expect(leadPeruLink).toHaveAttribute('target', '_blank');
  await expect(leadPeruLink).toHaveAttribute('rel', 'noreferrer');
  await expect(page.getByRole('link', { name: 'Tu perfil', exact: true })).toHaveCount(0);
});

test('permite saltar la navegación principal con teclado', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Saltar al contenido principal' });
  await expect(skipLink).toBeVisible();
  await expect(skipLink).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('el menu movil comunica su estado y se cierra con Escape', async ({ page }) => {
  await page.goto('/');

  const disclosure = page.locator('details.mobile-nav');
  const control = disclosure.locator('summary');
  test.skip(!(await control.isVisible()), 'Comportamiento exclusivo de la navegación móvil');

  await expect(control).toHaveAttribute('aria-controls', 'mobile-navigation');
  await expect(control).toHaveAttribute('aria-expanded', 'false');
  await expect(control).toHaveAttribute('aria-label', 'Abrir menú');

  await control.focus();
  await page.keyboard.press('Enter');
  await expect(disclosure).toHaveAttribute('open', '');
  await expect(control).toHaveAttribute('aria-expanded', 'true');
  await expect(control).toHaveAttribute('aria-label', 'Cerrar menú');

  await page.keyboard.press('Escape');
  await expect(disclosure).not.toHaveAttribute('open', '');
  await expect(control).toHaveAttribute('aria-expanded', 'false');
  await expect(control).toHaveAttribute('aria-label', 'Abrir menú');
  await expect(control).toBeFocused();
});

test('la navegación principal recorre todas las rutas institucionales', async ({ page }) => {
  const routes = [
    { href: '/', heading: 'Liderazgo STEM' },
    { href: '/eventos', heading: 'Aprende, conecta y transforma ideas en acción' },
    { href: '/noticias', heading: 'Ideas que movilizan a nuestra comunidad' },
    { href: '/nosotros', heading: 'Una comunidad que convierte potencial en impacto' },
    { href: '/alianzas', heading: 'Construyamos oportunidades que generan impacto' },
  ];

  for (const route of routes) {
    await page.goto('/');

    const menu = page.getByText('Menú', { exact: true });
    if (await menu.isVisible()) {
      await menu.click();
    }

    await page.locator(`a[href="${route.href}"]:visible`).first().click();
    await expect(page).toHaveURL((url) => url.pathname === route.href);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(route.heading);
    const currentLinks = page.locator('header nav a[aria-current="page"]');
    await expect(currentLinks).toHaveCount(2);
    await expect(currentLinks.nth(0)).toHaveAttribute('href', route.href);
    await expect(currentLinks.nth(1)).toHaveAttribute('href', route.href);
  }
});

test('la experiencia pública ya no expone la ruta Tu perfil', async ({ page }) => {
  const response = await page.goto('/perfil');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Esta ruta no existe');
});

test('home no muestra la convocatoria cuando está cerrada', async ({ page }) => {
  test.skip(applicationOpen, 'La convocatoria está abierta en la configuración editorial');
  await page.goto('/');

  const countdown = page.locator('[data-countdown]');
  await expect(countdown).toHaveCount(0);
  await expect(page.getByText('Actualmente no hay convocatoria abierta.')).toHaveCount(0);
  await expect(page.getByText('Convocatoria', { exact: true })).toHaveCount(0);
});

test('footer moderno presenta marca, navegación e iconos sociales', async ({ page }) => {
  await page.goto('/');

  const footer = page.getByRole('contentinfo');
  const footerLogo = footer.locator('.footer-brand-logo img');
  await expect(footerLogo).toHaveAttribute('src', '/brand/lead-mark.png');
  await expect
    .poll(() => footerLogo.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  const instagram = footer.getByRole('link', { name: 'Instagram' });
  await expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/lead_unmsm/');
  await expect(instagram.locator('[data-social-icon]')).toHaveCount(1);

  const linkedin = footer.getByRole('link', { name: 'LinkedIn' });
  await expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/company/lead-unmsm');
  await expect(linkedin.locator('[data-social-icon]')).toHaveCount(1);

  await expect(footer.getByRole('link', { name: 'Conocer LEAD Americas' })).toHaveAttribute(
    'href',
    'https://www.leadmindset.org/',
  );
  await expect(footer.locator('[data-footer-nav-icon]')).toHaveCount(4);

  const footerShell = footer.locator('.footer-shell');
  await expect(footerShell).toHaveCSS('border-radius', '0px');
  await expect(footerShell).toHaveCSS('box-shadow', 'none');
  await expect(footerShell).toHaveCSS('background-image', 'none');
});

test('la interfaz usa una base visual carbón', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(27, 25, 28)');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#1B191C');
});

test('el countdown no interrumpe al lector de pantalla cada segundo', async ({ page }) => {
  test.skip(!applicationOpen, 'La convocatoria está cerrada en la configuración editorial');
  await page.goto('/');

  const countdown = page.locator('[data-countdown]');
  await expect(countdown).not.toHaveAttribute('aria-live', /.+/);
  await expect(countdown.locator('[data-units]')).toHaveAttribute('role', 'timer');
  await expect(countdown.locator('[data-units]')).toHaveAttribute('aria-label', 'Tiempo restante');
  await expect(countdown.locator('[data-status]')).toHaveAttribute('role', 'status');
  await expect(countdown.locator('[data-status]')).toHaveAttribute('aria-atomic', 'true');
});
