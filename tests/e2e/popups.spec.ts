import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const { items } = JSON.parse(readFileSync('content/general/popups.json', 'utf8')) as {
  items: Array<{ enabled: boolean; message: string }>;
};

test('ningún popup publicado contiene texto de demostración', async ({ page }) => {
  expect(
    items.filter(({ enabled, message }) => enabled && /demostraci[oó]n/i.test(message)),
  ).toEqual([]);

  await page.goto('/alianzas');
  await expect(page.getByText(/popup es de demostración/)).toHaveCount(0);
});
