import type { Pillar } from '@/models/content';
import {
  addSlugsFromPaths,
  isNonEmptyString,
  isValidOrder,
  keepValidEntries,
  listFailedChecks,
  toEntries,
  type RawEntry,
} from '@/lib/contentFields';

const pillarIcons = new Set<unknown>([
  'briefcase',
  'network',
  'academy',
  'women',
  'community',
  'megaphone',
]);

const findInvalidFields = (pillar: RawEntry): string[] =>
  listFailedChecks({
    slug: isNonEmptyString(pillar.slug),
    name: isNonEmptyString(pillar.name),
    summary: isNonEmptyString(pillar.summary),
    icon: pillarIcons.has(pillar.icon),
    order: isValidOrder(pillar.order),
    active: typeof pillar.active === 'boolean',
  });

export const parsePillars = (items: unknown): Pillar[] =>
  (keepValidEntries('el pilar', toEntries(items), findInvalidFields) as unknown as Pillar[]).sort(
    (first, second) => first.order - second.order,
  );

export const parsePillarFiles = (files: Record<string, unknown>): Pillar[] =>
  parsePillars(addSlugsFromPaths(files));

const pillarFiles = import.meta.glob('../../content/pillars/*.json', {
  eager: true,
  import: 'default',
});

export const pillars = parsePillarFiles(pillarFiles);
