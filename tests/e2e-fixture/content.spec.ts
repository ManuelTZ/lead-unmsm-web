import { expect, test } from '@playwright/test';

test('un evento abierto permite inscribirse y agregarlo al calendario', async ({ page }) => {
  await page.goto('/eventos/2099-01-20-cercano');

  await expect(page.getByRole('link', { name: 'Inscribirme' })).toHaveAttribute(
    'href',
    'https://forms.gle/evento-ejemplo',
  );
  await expect(page.getByRole('link', { name: 'Agregar a Google Calendar' })).toHaveAttribute(
    'href',
    /20990120T180000%2F20990120T200000/,
  );
  await expect(page.getByText('18:00 a 20:00', { exact: true })).toBeVisible();
});

test('un evento sin formulario lo explica en lugar de mostrar un botón muerto', async ({
  page,
}) => {
  await page.goto('/eventos/2099-03-10-lejano');

  await expect(page.getByRole('link', { name: 'Inscribirme' })).toHaveCount(0);
  await expect(page.getByText('Todavía no hay un formulario de inscripción.')).toBeVisible();
});

test('la agenda ordena lo próximo y archiva lo vencido', async ({ page }) => {
  await page.goto('/eventos');

  await expect(page.locator('[data-upcoming-events] h3')).toHaveText([
    'Evento cercano',
    'Evento lejano',
  ]);
  const past = page.locator('[data-past-events] [data-event-card]');
  await expect(past.locator('h3')).toHaveText(['Evento vencido']);
  await expect(past.locator('[data-event-status]')).toHaveText('Finalizado');

  await page.goto('/eventos/2020-03-01-vencido');
  await expect(page.getByRole('link', { name: 'Inscribirme' })).toHaveCount(0);
});

test('un evento que termina después del despliegue se archiva en el navegador', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2099-02-01T12:00:00-05:00'));

  await page.goto('/eventos');
  await expect(page.locator('[data-upcoming-events] h3')).toHaveText(['Evento lejano']);
  await expect(page.locator('[data-past-events] h3')).toHaveText([
    'Evento cercano',
    'Evento vencido',
  ]);

  await page.goto('/eventos/2099-01-20-cercano');
  await expect(page.getByRole('link', { name: 'Inscribirme' })).toHaveCount(0);
  await expect(page.locator('[data-event-status]')).toHaveText('Finalizado');

  await page.clock.setFixedTime(new Date('2099-06-01T12:00:00-05:00'));
  await page.goto('/');
  await expect(page.locator('[data-home-section="events"] [data-event-card]')).toHaveCount(0);
  await expect(page.locator('[data-upcoming-empty]')).toBeVisible();
});

test('los filtros por pilar son accesibles y no quedan bajo el encabezado', async ({ page }) => {
  await page.goto('/eventos');

  const filters = page.getByRole('navigation', { name: 'Filtrar eventos por pilar' });
  await expect(filters.getByRole('link', { name: 'Todos' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await filters.getByRole('link', { name: 'Marketing' }).click();
  await expect(page).toHaveURL('/eventos?pillar=marketing');
  await expect(filters.getByRole('link', { name: 'Marketing' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.locator('[data-event-card]:visible h3')).toHaveText(['Evento cercano']);

  await filters.getByRole('link', { name: 'LEAD Academia' }).click();
  await expect(page.getByText('No hay eventos vinculados a este pilar.')).toBeVisible();

  await filters.getByRole('link', { name: 'Todos' }).click();
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect
    .poll(async () => {
      const header = await page.locator('.site-header').boundingBox();
      const filter = await page.locator('.filter-shell').boundingBox();
      return header && filter ? filter.y - (header.y + header.height) : -100;
    })
    .toBeGreaterThanOrEqual(-1);
});

test('la convocatoria abierta ofrece postular y se retira al cerrar', async ({ page }) => {
  await page.goto('/');

  const apply = page.getByRole('link', { name: 'Postula a LEAD' });
  await expect(apply).toHaveAttribute('href', 'https://forms.gle/convocatoria-ejemplo');
  const units = page.locator('[data-countdown] [data-units]');
  await expect(units).toBeVisible();
  await expect(units).toHaveAttribute('role', 'timer');

  await page.clock.setFixedTime(new Date('2100-01-01T12:00:00-05:00'));
  await page.reload();
  await expect(page.getByText('La convocatoria ha cerrado.')).toBeVisible();
  await expect(apply).toHaveCount(0);
});

test('nosotros muestra el consejo completo aunque haya campos opcionales vacíos', async ({
  page,
}) => {
  await page.goto('/nosotros');

  const executive = page.locator('[data-executive-board]');
  await expect(executive.locator('[data-executive-slot]')).toHaveCount(3);
  const boxOf = (slot: string) =>
    executive.locator(`[data-executive-slot="${slot}"]`).boundingBox();
  const president = (await boxOf('president'))!;
  for (const slot of ['vice-president', 'chief-of-staff']) {
    expect(president.y + president.height).toBeLessThan((await boxOf(slot))!.y);
  }

  const marketing = page.locator('[data-pillar-card]').filter({ hasText: 'Marketing' });
  await expect(marketing).toContainText('Dani Ejemplo');
  await expect(page.getByText('Por anunciar')).toHaveCount(0);
});

test('noticias muestra primero lo más reciente y comparte su propia imagen', async ({ page }) => {
  await page.goto('/noticias');
  await expect(page.locator('main article h3')).toHaveText(['Noticia reciente', 'Noticia antigua']);

  await page.goto('/noticias/2026-12-01-reciente');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

test('alianzas muestra las organizaciones aliadas', async ({ page }) => {
  await page.goto('/alianzas');

  await expect(page.locator('[data-partners] li')).toHaveText(['Aliado Ejemplo', 'Aliado sin web']);
});

test('el popup lleva a su destino, se cierra y no reaparece en la sesión', async ({ page }) => {
  await page.goto('/alianzas');

  const popup = page.getByRole('dialog', { name: 'Aviso de ejemplo' });
  await expect(popup).toBeVisible();
  await popup.getByRole('link', { name: 'Ir a contacto' }).click();
  await expect(popup).toBeHidden();
  await expect(page.locator('#contacto')).toBeInViewport();

  await page.reload();
  await expect(popup).toBeHidden();
});

test('el popup se puede cerrar con su botón', async ({ page }) => {
  await page.goto('/alianzas');

  const popup = page.getByRole('dialog', { name: 'Aviso de ejemplo' });
  await popup.getByRole('button', { name: 'Cerrar aviso' }).click();
  await expect(popup).toBeHidden();
});

test('ninguna página desborda horizontalmente', async ({ page }) => {
  for (const path of [
    '/',
    '/eventos',
    '/eventos/2099-01-20-cercano',
    '/noticias',
    '/nosotros',
    '/nosotros/pilares/marketing',
    '/alianzas',
  ]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('el formulario externo confirma el envío y conserva el mensaje si falla', async ({ page }) => {
  let status = 500;
  const sent: string[] = [];
  await page.route('https://formspree.io/**', async (route) => {
    sent.push(route.request().postData() ?? '');
    await route.fulfill({
      status,
      json: { ok: status === 200 },
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });
  await page.goto('/alianzas');
  // El aviso emergente de ejemplo cubre la página hasta que se cierra.
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /cerrar/i })
    .click();

  const form = page.locator('form[name="contacto-lead-unmsm"]');
  await expect(form).toHaveAttribute('action', /^https:\/\/formspree\.io\/f\//);
  await expect(form).not.toHaveAttribute('data-netlify');
  await page.getByLabel('Nombre Completo').fill('Ana');
  await page.getByLabel('Correo Electrónico').fill('ana@example.com');
  await page.getByLabel('Asunto').selectOption({ index: 1 });
  await page.getByLabel('Mensaje').fill('Hola, equipo');

  const button = form.getByRole('button');
  await button.click();
  await expect(form.getByRole('alert')).toContainText('No pudimos enviar');
  await expect(page.getByLabel('Mensaje')).toHaveValue('Hola, equipo');
  await expect(button).toBeEnabled();

  status = 200;
  await button.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mensaje recibido' })).toBeVisible();
  expect(sent).toHaveLength(2);
  expect(sent[1]).toContain('Hola, equipo');
});
