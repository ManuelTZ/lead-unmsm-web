import { expect, test } from '@playwright/test';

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

test('el aviso de privacidad se encuentra antes de escribir y desde el pie', async ({ page }) => {
  await page.goto('/alianzas');
  const footerLink = page.getByRole('contentinfo').getByRole('link', { name: 'Privacidad' });
  await expect(footerLink).toHaveAttribute('href', '/privacidad');
  await page.locator('#contacto').getByRole('link', { name: 'aviso de privacidad' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Aviso de privacidad' })).toBeVisible();
  // Lo que exige informar el artículo 18 de la Ley 29733.
  for (const topic of [
    'Quién es responsable',
    'Qué datos pedimos y para qué',
    'Dónde se guardan y quién los recibe',
    'Cuánto tiempo los conservamos',
    'Tus derechos',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name: topic })).toBeVisible();
  }
});
