import type { LeadEvent } from '@/models/content';
import { withCurrentStatus } from '@/data/eventAgenda';
import {
  addSlugsFromPaths,
  hasValidOptionalImage,
  isIsoDate,
  isNonEmptyString,
  isOptional,
  keepValidEntries,
  listFailedChecks,
  toEntries,
  type RawEntry,
} from '@/lib/contentFields';
import { getTodayInLima } from '@/lib/date';

const eventModes = new Set<unknown>(['Presencial', 'Virtual', 'Híbrido']);
const eventStatuses = new Set<unknown>(['upcoming', 'past']);

const isTime = (value: unknown): value is string =>
  typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

const isUniqueSlugList = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.every(isNonEmptyString) &&
  new Set<unknown>(value).size === value.length;

/** Un horario mal escrito se retira: no debe ocultar el evento completo. */
const omitInvalidSchedule = ({ startTime, endTime, ...event }: RawEntry): RawEntry => {
  if (!isTime(startTime)) return event;
  return isTime(endTime) && endTime > startTime
    ? { ...event, startTime, endTime }
    : { ...event, startTime };
};

const findInvalidFields = (event: RawEntry): string[] =>
  listFailedChecks({
    slug: isNonEmptyString(event.slug),
    title: isNonEmptyString(event.title),
    date: isIsoDate(event.date),
    mode: eventModes.has(event.mode),
    location: isNonEmptyString(event.location),
    excerpt: isNonEmptyString(event.excerpt),
    status: eventStatuses.has(event.status),
    'imageSrc/imageAlt': hasValidOptionalImage(event),
    pillarSlugs: isOptional(event.pillarSlugs, isUniqueSlugList),
    registrationUrl: isOptional(event.registrationUrl, isNonEmptyString),
    isDemo: isOptional(event.isDemo, (value) => typeof value === 'boolean'),
  });

export const parseEvents = (items: unknown): LeadEvent[] =>
  keepValidEntries(
    'el evento',
    toEntries(items).map(omitInvalidSchedule),
    findInvalidFields,
  ) as unknown as LeadEvent[];

export const parseEventFiles = (files: Record<string, unknown>): LeadEvent[] =>
  parseEvents(addSlugsFromPaths(files));

const eventFiles = import.meta.glob('@content/events/*.json', {
  eager: true,
  import: 'default',
});

const today = getTodayInLima();

export const events = parseEventFiles(eventFiles).map((event) => withCurrentStatus(event, today));
