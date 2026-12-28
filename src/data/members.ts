import type { Member } from '@/models/content';
import {
  addSlugsFromPaths,
  isNonEmptyString,
  isOptional,
  isValidOrder,
  keepValidEntries,
  listFailedChecks,
  toEntries,
  type RawEntry,
} from '@/lib/contentFields';
import { isLocalMediaPath } from '@/lib/media';
import { normalizeLinkedInUrl } from '@/lib/publicUrl';

const pillarPositionTypes = new Set<unknown>(['director', 'member']);
const memberPositionTypes = new Set<unknown>([
  'president',
  'vice-president',
  'chief-of-staff',
  ...pillarPositionTypes,
]);

const hasValidPillarAssignment = ({ positionType, pillarSlug }: RawEntry): boolean =>
  pillarPositionTypes.has(positionType) ? isNonEmptyString(pillarSlug) : pillarSlug === undefined;

/** Un enlace inseguro se retira: no debe ocultar a la persona. */
const omitUnsafeLink = ({ linkedinUrl, ...member }: RawEntry): RawEntry => {
  const safeUrl = normalizeLinkedInUrl(linkedinUrl);
  return safeUrl ? { ...member, linkedinUrl: safeUrl } : member;
};

const findInvalidFields = (member: RawEntry): string[] =>
  listFailedChecks({
    slug: isNonEmptyString(member.slug),
    name: isNonEmptyString(member.name),
    positionType: memberPositionTypes.has(member.positionType),
    pillarSlug: hasValidPillarAssignment(member),
    roleLabel: isOptional(member.roleLabel, isNonEmptyString),
    term: isNonEmptyString(member.term),
    active: typeof member.active === 'boolean',
    order: isValidOrder(member.order),
    bio: isOptional(member.bio, isNonEmptyString),
    imageSrc: isOptional(member.imageSrc, isLocalMediaPath),
    isDemo: isOptional(member.isDemo, (value) => typeof value === 'boolean'),
  });

export const parseMembers = (items: unknown): Member[] =>
  (
    keepValidEntries(
      'el integrante',
      toEntries(items).map(omitUnsafeLink),
      findInvalidFields,
    ) as unknown as Member[]
  ).sort((first, second) => first.order - second.order);

export const parseMemberFiles = (files: Record<string, unknown>): Member[] =>
  parseMembers(addSlugsFromPaths(files));

const memberFiles = import.meta.glob('@content/members/*.json', {
  eager: true,
  import: 'default',
});

export const members = parseMemberFiles(memberFiles);
