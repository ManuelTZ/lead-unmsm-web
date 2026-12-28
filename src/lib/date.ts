export function formatDate(date: string, locale = 'es-PE'): string {
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

/** Fecha actual en Lima como YYYY-MM-DD, sin depender de la zona horaria del servidor. */
export function getTodayInLima(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Lima',
  }).format(now);
}

/** Partes de la fecha para destacar el día en la agenda. */
export function formatDateParts(date: string, locale = 'es-PE'): { day: string; month: string } {
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return { day: '', month: date };
  const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
    .format(parsed)
    .replace('.', '')
    .toLowerCase();
  return { day: String(parsed.getUTCDate()), month: `${month} ${parsed.getUTCFullYear()}` };
}
