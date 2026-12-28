import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { getTodayInLima } from '../../src/lib/date';

const eventsDirectory = 'content/events';
const events = readdirSync(eventsDirectory)
  .filter((file) => file.endsWith('.json'))
  .map((file) => ({
    ...(JSON.parse(readFileSync(join(eventsDirectory, file), 'utf8')) as {
      title: string;
      date: string;
      excerpt: string;
      status: 'upcoming' | 'past';
      pillarSlugs?: string[];
      imageSrc?: string;
      imageAlt?: string;
    }),
    slug: basename(file, '.json'),
  }));

const today = getTodayInLima();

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

test('eventos representa la agenda configurada y sus relaciones', async ({ page }) => {
  await page.goto('/eventos');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Aprende, conecta y transforma ideas en acción',
  );

  if (events.length === 0) {
    await expect(page.getByText('Actualmente no hay eventos programados.')).toBeVisible();
    await expect(page.locator('[data-event-card]')).toHaveCount(0);
    await expect(page.locator('[data-event-filters]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Seguir en Instagram' })).toBeVisible();
    return;
  }

  for (const event of events) {
    const card = page.locator('[data-event-card]').filter({ hasText: event.title });
    const link = card.getByRole('link', { name: event.title, exact: true });
    await expect(link).toBeVisible();
    await expect(card.locator('[data-event-status]')).toHaveText(
      event.status === 'upcoming' && event.date >= today ? 'Próximo' : 'Finalizado',
    );

    for (const pillarSlug of event.pillarSlugs ?? []) {
      const pillar = pillars.find(({ slug }) => slug === pillarSlug);
      if (pillar) {
        await expect(card.getByText(pillar.name, { exact: true })).toBeVisible();
      }
    }

    await link.click();
    await expect(page).toHaveURL(`/eventos/${event.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: event.title })).toBeVisible();
    await expect(page.getByText(event.excerpt, { exact: true })).toBeVisible();

    if (event.imageSrc && event.imageAlt) {
      await expect(page.getByRole('img', { name: event.imageAlt })).toHaveAttribute(
        'src',
        event.imageSrc,
      );
    }

    const relatedPillars = (event.pillarSlugs ?? [])
      .map((pillarSlug) => pillars.find(({ slug }) => slug === pillarSlug))
      .filter((pillar): pillar is (typeof pillars)[number] => Boolean(pillar));
    const organizers = page.locator('[data-event-organizers]');

    if (relatedPillars.length > 0) {
      await expect(organizers.getByRole('heading', { name: 'Organizado por' })).toBeVisible();
      for (const pillar of relatedPillars) {
        await expect(organizers.getByRole('link', { name: pillar.name })).toHaveAttribute(
          'href',
          `/nosotros/pilares/${pillar.slug}`,
        );
      }
    } else {
      await expect(organizers).toHaveCount(0);
    }

    await page.goto('/eventos');
  }
});
