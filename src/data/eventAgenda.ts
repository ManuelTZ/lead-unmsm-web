import type { LeadEvent } from '@/models/content';

/** `today` y `event.date` usan YYYY-MM-DD, por lo que se comparan como texto. */
export const withCurrentStatus = (event: LeadEvent, today: string): LeadEvent =>
  event.status === 'upcoming' && event.date < today ? { ...event, status: 'past' } : event;

export const selectUpcomingEvents = (events: readonly LeadEvent[]): LeadEvent[] =>
  events
    .filter(({ status }) => status === 'upcoming')
    .sort((left, right) => left.date.localeCompare(right.date));

export const selectPastEvents = (events: readonly LeadEvent[]): LeadEvent[] =>
  events
    .filter(({ status }) => status === 'past')
    .sort((left, right) => right.date.localeCompare(left.date));
