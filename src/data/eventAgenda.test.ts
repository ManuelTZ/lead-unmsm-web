import { describe, expect, it } from 'vitest';
import type { LeadEvent } from '@/models/content';
import { selectPastEvents, selectUpcomingEvents, withCurrentStatus } from './eventAgenda';

const event = (slug: string, date: string, status: LeadEvent['status'] = 'upcoming') =>
  ({ slug, date, status }) as LeadEvent;

describe('agenda de eventos', () => {
  it('finaliza un evento cuya fecha ya pasó aunque nadie lo actualice', () => {
    const today = '2026-12-27';
    const statusOf = (date: string, status?: LeadEvent['status']) =>
      withCurrentStatus(event('a', date, status), today).status;

    expect(statusOf('2026-12-26')).toBe('past');
    expect(statusOf('2026-12-27')).toBe('upcoming');
    expect(statusOf('2026-12-28')).toBe('upcoming');
    expect(statusOf('2026-12-28', 'past')).toBe('past');
  });

  it('ordena primero lo más cercano y archiva primero lo más reciente', () => {
    const events = [
      event('lejano', '2027-05-01'),
      event('antiguo', '2025-01-01', 'past'),
      event('cercano', '2027-01-01'),
      event('reciente', '2026-01-01', 'past'),
    ];

    expect(selectUpcomingEvents(events).map(({ slug }) => slug)).toEqual(['cercano', 'lejano']);
    expect(selectPastEvents(events).map(({ slug }) => slug)).toEqual(['reciente', 'antiguo']);
  });
});
