import type { LeadEvent } from '@/models/content';

type CalendarEvent = Pick<
  LeadEvent,
  'title' | 'date' | 'location' | 'excerpt' | 'startTime' | 'endTime'
>;

const compact = (value: string) => value.replace(/[-:]/g, '');

const nextDay = (date: string): string => {
  const day = new Date(`${date}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
};

/** Sin hora de fin conocida se crea un evento de día completo, sin inventar su duración. */
export function buildGoogleCalendarUrl(event: CalendarEvent): string {
  const { title, date, location, excerpt, startTime, endTime } = event;
  const day = compact(date);
  const dates =
    startTime && endTime
      ? `${day}T${compact(startTime)}00/${day}T${compact(endTime)}00`
      : `${day}/${compact(nextDay(date))}`;
  const details = startTime && !endTime ? `Hora de inicio: ${startTime}. ${excerpt}` : excerpt;

  const url = new URL('https://calendar.google.com/calendar/render');
  url.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    ctz: 'America/Lima',
    location,
    details,
  }).toString();
  return url.toString();
}
