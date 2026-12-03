export type MarketPhase = 'pre-open' | 'open' | 'closed' | 'weekend';

export interface MarketStatus {
  phase: MarketPhase;
  isOpen: boolean;
  label: string;
  /** IST wall clock, e.g. `14:58`. */
  istTime: string;
}

const IST_PARTS = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const OPEN_MINUTES = 9 * 60 + 15;
const CLOSE_MINUTES = 15 * 60 + 30;
const PRE_OPEN_MINUTES = 9 * 60;

export const getMarketStatus = (now: Date = new Date()): MarketStatus => {
  const parts = IST_PARTS.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  const weekday = read('weekday');
  // `hour` can come back as "24" at midnight in some runtimes.
  const hour = Number(read('hour')) % 24;
  const minute = Number(read('minute'));
  const minutes = hour * 60 + minute;
  const istTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  if (weekday === 'Sat' || weekday === 'Sun') {
    return { phase: 'weekend', isOpen: false, label: 'Weekend · Market closed', istTime };
  }

  if (minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES) {
    return { phase: 'open', isOpen: true, label: 'Market open', istTime };
  }

  if (minutes >= PRE_OPEN_MINUTES && minutes < OPEN_MINUTES) {
    return { phase: 'pre-open', isOpen: false, label: 'Pre-open session', istTime };
  }

  return { phase: 'closed', isOpen: false, label: 'Market closed', istTime };
};
