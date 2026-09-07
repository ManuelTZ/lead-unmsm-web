import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const members = JSON.parse(readFileSync('src/content/members.json', 'utf8')) as {
  items: Array<{ name: string; role: string; imageSrc?: string }>;
};

test('nosotros muestra los integrantes publicados desde el CMS', async ({ page }) => {
  await page.goto('/nosotros');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Una comunidad que convierte potencial en impacto',
  );
  await expect(page.locator('[data-member]')).toHaveCount(members.items.length);

  for (const member of members.items) {
    const memberCard = page.locator('[data-member]').filter({
      has: page.getByRole('heading', { name: member.name, exact: true }),
    });

    await expect(memberCard).toHaveCount(1);
    await expect(memberCard.locator('.role')).toHaveText(member.role);
    if (member.imageSrc) {
      await expect(
        memberCard.getByRole('img', { name: `Fotografía de ${member.name}` }),
      ).toHaveAttribute('src', member.imageSrc);
    }
  }
});
