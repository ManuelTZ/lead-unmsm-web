export interface CountdownState {
  isValid: boolean;
  isExpired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const invalidState: CountdownState = {
  isValid: false,
  isExpired: false,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

const LIMA_OFFSET = '-05:00';

/** Sin zona explícita, la fecha es de Lima; sin hora, vale hasta el final de ese día. */
const parseDeadline = (deadline: string): number => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return Date.parse(`${deadline}T23:59:59${LIMA_OFFSET}`);
  }
  const hasTimeZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(deadline);
  return Date.parse(hasTimeZone ? deadline : `${deadline}${LIMA_OFFSET}`);
};

export function getCountdownState(deadline: string, now: Date = new Date()): CountdownState {
  const deadlineMs = parseDeadline(deadline);
  const nowMs = now.getTime();

  if (!deadline || Number.isNaN(deadlineMs) || Number.isNaN(nowMs)) return invalidState;

  const diff = deadlineMs - nowMs;
  if (diff <= 0) {
    return { isValid: true, isExpired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  return { isValid: true, isExpired: false, days, hours, minutes, seconds };
}
