export interface Stock {
  symbol: string;
  name: string;
  sector: Sector;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  /** Market capitalisation in crore (₹ 1 crore = 10,000,000). */
  marketCapCr: number;
  high52Week: number;
  low52Week: number;
}

export const SECTORS = [
  'Banking',
  'IT',
  'FMCG',
  'Energy',
  'Telecom',
  'Infrastructure',
  'Automobile',
  'Pharma',
] as const;

export type Sector = (typeof SECTORS)[number];

/** One end-of-day candle. */
export interface StockData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ChartDataPoint {
  date: string;
  price: number;
  volume: number;
}

export const RANGES = ['1W', '1M', '3M', '6M', '1Y'] as const;
export type Range = (typeof RANGES)[number];

/** Calendar look-back per range; weekends are dropped when the series is built. */
export const RANGE_DAYS: Record<Range, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 91,
  '6M': 182,
  '1Y': 365,
};
