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
