import type { LeadEvent, Member, Pillar } from '@/models/content';

export const getEventPillars = (event: LeadEvent, pillars: readonly Pillar[]): Pillar[] => {
  const pillarsBySlug = new Map(pillars.map((pillar) => [pillar.slug, pillar]));

  return (event.pillarSlugs ?? []).flatMap((slug) => {
    const pillar = pillarsBySlug.get(slug);
    return pillar ? [pillar] : [];
  });
};

export const getMembersForPillar = (
  pillarSlug: string,
  members: readonly Member[],
  pillars: readonly Pillar[],
): Member[] => {
  if (!pillars.some((pillar) => pillar.slug === pillarSlug)) return [];

  return members
    .filter((member) => member.pillarSlug === pillarSlug)
    .sort((first, second) => first.order - second.order);
};
