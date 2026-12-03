const inrNumber = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const plainNumber = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/** Guards every formatter against NaN / Infinity reaching the DOM. */
const isNum = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** `2845.6` → `₹2,845.60` */
export const formatPrice = (value: number): string =>
  isNum(value) ? `₹${inrNumber.format(value)}` : '—';

/** `32.5` → `+₹32.50`, `-18.45` → `-₹18.45` */
export const formatChange = (value: number): string => {
  if (!isNum(value)) return '—';
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}₹${inrNumber.format(Math.abs(value))}`;
};

/** `1.16` → `+1.16%` */
export const formatPercent = (value: number, withSign = true): string => {
  if (!isNum(value)) return '—';
  const sign = withSign && value > 0 ? '+' : withSign && value < 0 ? '-' : '';
  return `${sign}${Math.abs(value).toFixed(2)}%`;
};

/** Share counts: `8540000` → `85.40 L`, `34560000` → `3.46 Cr` */
export const formatVolume = (value: number): string => {
  if (!isNum(value)) return '—';
  if (value >= 1e7) return `${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `${(value / 1e5).toFixed(2)} L`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)} K`;
  return plainNumber.format(value);
};

/** Compact axis label for price charts: `₹2,846` (no decimals). */
export const formatPriceAxis = (value: number): string =>
  isNum(value) ? `₹${plainNumber.format(value)}` : '';

/** Compact axis label for volume charts, expressed in lakh. */
export const formatVolumeAxis = (value: number): string =>
  isNum(value) ? `${value.toFixed(value >= 100 ? 0 : 1)}L` : '';

/** Market cap held in crore: `1920000` → `₹19.20L Cr` */
export const formatMarketCap = (crore: number): string => {
  if (!isNum(crore)) return '—';
  if (crore >= 1e5) return `₹${(crore / 1e5).toFixed(2)}L Cr`;
  return `₹${plainNumber.format(crore)} Cr`;
};

/** Rupee turnover (price × volume): `₹2,430 Cr` */
export const formatTurnover = (rupees: number): string => {
  if (!isNum(rupees)) return '—';
  const crore = rupees / 1e7;
  if (crore >= 1e5) return `₹${(crore / 1e5).toFixed(2)}L Cr`;
  return `₹${plainNumber.format(crore)} Cr`;
};

const parseIsoDate = (iso: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Axis / tooltip date label. Long ranges drop the day number. */
export const formatChartDate = (iso: string, compact = false): string => {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString(
    'en-IN',
    compact
      ? { month: 'short', year: '2-digit' }
      : { day: 'numeric', month: 'short' },
  );
};

export const formatTooltipDate = (iso: string): string => {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatClock = (date: Date): string =>
  date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

/** Where the price sits inside its 52-week band, clamped to 0–100. */
export const rangePosition = (
  price: number,
  low: number,
  high: number,
): number => {
  if (!isNum(price) || !isNum(low) || !isNum(high) || high <= low) return 0;
  return Math.min(100, Math.max(0, ((price - low) / (high - low)) * 100));
};
