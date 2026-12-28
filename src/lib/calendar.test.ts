import { describe, expect, it } from 'vitest';
import { buildGoogleCalendarUrl } from './calendar';

const event = { title: 'Taller LEAD', date: '2026-12-31', location: 'UNMSM', excerpt: 'Resumen' };
const datesOf = (url: string) => new URL(url).searchParams.get('dates');

describe('buildGoogleCalendarUrl', () => {
  it('usa el día completo si no se conoce el horario', () => {
    const url = buildGoogleCalendarUrl(event);

    expect(datesOf(url)).toBe('20261231/20270101');
    expect(new URL(url).searchParams.get('text')).toBe('Taller LEAD');
  });

  it('usa el horario de Lima cuando hay inicio y fin', () => {
    const url = buildGoogleCalendarUrl({ ...event, startTime: '18:00', endTime: '20:30' });

    expect(datesOf(url)).toBe('20261231T180000/20261231T203000');
    expect(new URL(url).searchParams.get('ctz')).toBe('America/Lima');
  });
});
