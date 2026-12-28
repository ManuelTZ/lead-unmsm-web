import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const { formUrl } = JSON.parse(readFileSync('content/general/contact.json', 'utf8')) as {
  formUrl?: string;
};

test('inicio y alianzas muestran el formulario de contacto listo para Netlify', async ({
  page,
}) => {
  test.skip(Boolean(formUrl), 'El contacto usa un formulario de Google.');

  for (const path of ['/', '/alianzas']) {
    await page.goto(path);

    await expect(page.getByRole('heading', { name: 'Contáctanos' })).toBeVisible();
    await expect(page.getByText('leadunmsm@gmail.com', { exact: true })).toHaveCount(0);

    const form = page.locator('form[name="contacto-lead-unmsm"]');
    await expect(form).toHaveAttribute('method', 'POST');
    await expect(form).toHaveAttribute('data-netlify', 'true');
    await expect(form).toHaveAttribute('action', '/gracias');
    await expect(form.locator('input[name="form-name"]')).toHaveValue('contacto-lead-unmsm');

    await expect(page.getByLabel('Nombre Completo')).toHaveAttribute('placeholder', 'Tu nombre');
    await expect(page.getByLabel('Correo Electrónico')).toHaveAttribute(
      'placeholder',
      'ejemplo@email.com',
    );
    await expect(page.getByLabel('Asunto')).toHaveValue('');
    await expect(page.getByLabel('Mensaje')).toHaveAttribute(
      'placeholder',
      'Escribe tu mensaje aquí...',
    );
    await expect(page.getByRole('button', { name: 'Enviar Mensaje' })).toBeVisible();
  }

  await page.goto('/nosotros');
  await expect(page.getByRole('heading', { name: 'Contáctanos' })).toHaveCount(0);
});

test('alianzas enlaza directamente a su formulario y omite bloques provisionales', async ({
  page,
}) => {
  await page.goto('/alianzas');

  const contactLink = page.getByRole('link', { name: 'Conversemos sobre una alianza' });
  await expect(contactLink).toHaveAttribute('href', '#contacto');
  await contactLink.click();
  await expect(page).toHaveURL((url) => url.pathname === '/alianzas' && url.hash === '#contacto');
  await expect(page.locator('#contacto')).toBeInViewport();
  for (const title of ['Talento', 'Impacto', 'Contenido']) {
    await expect(page.getByRole('heading', { name: title, exact: true })).toHaveCount(0);
  }
});

test('nosotros omite el contenido institucional provisional', async ({ page }) => {
  await page.goto('/nosotros');

  await expect(
    page.getByRole('heading', { name: 'Conectar liderazgo y STEM.', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Leadership Team', exact: true })).toHaveCount(0);
  await expect(page.getByText(/Copy provisional/)).toHaveCount(0);
});

test('la confirmación del formulario ofrece volver al inicio', async ({ page }) => {
  await page.goto('/gracias');

  await expect(page.getByRole('heading', { level: 1, name: 'Mensaje recibido' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/');
});
