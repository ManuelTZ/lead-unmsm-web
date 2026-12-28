import type { Partner } from '@/models/content';
import content from '@content/general/partners.json';
import { isNonEmptyString, keepValidEntries, toEntries } from '@/lib/contentFields';
import { normalizePublicUrl } from '@/lib/publicUrl';

export const parsePartners = (value: unknown): Partner[] =>
  keepValidEntries(
    'el aliado',
    toEntries((value as { items?: unknown } | null)?.items),
    ({ name }) => (isNonEmptyString(name) ? [] : ['name']),
  ).map((partner) => {
    const url = typeof partner.url === 'string' ? normalizePublicUrl(partner.url) : '';
    return { name: String(partner.name).trim(), ...(url ? { url } : {}) };
  });

export const partners = parsePartners(content);
