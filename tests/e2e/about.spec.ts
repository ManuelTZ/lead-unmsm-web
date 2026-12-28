import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const pillarsDirectory = 'content/pillars';
const pillars = readdirSync(pillarsDirectory)
  .filter((file) => file.endsWith('.json'))
  .map((file) => ({
    ...(JSON.parse(readFileSync(join(pillarsDirectory, file), 'utf8')) as {
      name: string;
      active: boolean;
      order: number;
    }),
    slug: basename(file, '.json'),
  }))
  .filter(({ active }) => active)
  .sort((left, right) => left.order - right.order);

test('nosotros presenta los pilares activos sin cargos vacantes', async ({ page }) => {
  await page.goto('/nosotros');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Una comunidad que convierte potencial en impacto',
  );

  await expect(page.getByText('Por anunciar')).toHaveCount(0);

  const pillarGrid = page.locator('[data-pillar-grid]');
  await expect(pillarGrid.locator('[data-pillar-card]')).toHaveCount(pillars.length);

  for (const pillar of pillars) {
    const pillarCard = pillarGrid.locator('[data-pillar-card]').filter({
      has: page.getByRole('heading', { name: pillar.name, exact: true }),
    });
    await expect(pillarCard.getByRole('link', { name: `Conocer ${pillar.name}` })).toHaveAttribute(
      'href',
      `/nosotros/pilares/${pillar.slug}`,
    );
  }
});

test('cada pilar tiene una página propia sin bloques vacíos', async ({ page }) => {
  await page.goto('/nosotros');

  for (const pillar of pillars) {
    await page.getByRole('link', { name: `Conocer ${pillar.name}` }).click();
    await expect(page).toHaveURL(`/nosotros/pilares/${pillar.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: pillar.name })).toBeVisible();
    await expect(page.locator('[data-pillar-purpose]')).toBeVisible();

    const memberSection = page.locator('[data-pillar-members]');
    if ((await memberSection.count()) > 0) {
      await expect(memberSection.locator('[data-member]')).not.toHaveCount(0);
    }

    await expect(page.getByRole('link', { name: 'Escribir al equipo' })).toHaveAttribute(
      'href',
      '/#contacto',
    );

    const eventSections = page.locator('[data-pillar-events]:visible');
    for (const eventSection of await eventSections.all()) {
      await expect(eventSection.locator('[data-event-card]')).not.toHaveCount(0);
    }

    await page.goto('/nosotros');
  }
});
