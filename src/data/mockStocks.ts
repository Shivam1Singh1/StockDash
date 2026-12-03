import { Range, RANGE_DAYS, Sector, Stock, StockData } from '@/types/stock';

interface StockSeed {
  symbol: string;
  name: string;
  sector: Sector;
  price: number;
  previousClose: number;
  volume: number;
  /** Market capitalisation in crore. */
  marketCapCr: number;
  high52Week: number;
  low52Week: number;
}

const seeds: StockSeed[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    sector: 'Energy',
    price: 2845.6,
    previousClose: 2813.1,
    volume: 8540000,
    marketCapCr: 1920000,
    high52Week: 3024.9,
    low52Week: 2220.3,
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services Ltd.',
    sector: 'IT',
    price: 4127.85,
    previousClose: 4146.3,
    volume: 2340000,
    marketCapCr: 1510000,
    high52Week: 4592.25,
    low52Week: 3311.0,
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd.',
    sector: 'Banking',
    price: 1689.4,
    previousClose: 1677.1,
    volume: 15670000,
    marketCapCr: 1280000,
    high52Week: 1794.5,
    low52Week: 1363.55,
  },
  {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Ltd.',
    sector: 'Telecom',
    price: 1587.25,
    previousClose: 1562.8,
    volume: 6120000,
    marketCapCr: 940000,
    high52Week: 1779.0,
    low52Week: 1098.4,
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd.',
    sector: 'Banking',
    price: 1267.3,
    previousClose: 1258.35,
    volume: 12450000,
    marketCapCr: 890000,
    high52Week: 1362.35,
    low52Week: 945.0,
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd.',
    sector: 'IT',
    price: 1834.75,
    previousClose: 1856.35,
    volume: 7890000,
    marketCapCr: 760000,
    high52Week: 1953.9,
    low52Week: 1351.65,
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    sector: 'Banking',
    price: 812.45,
    previousClose: 818.9,
    volume: 21340000,
    marketCapCr: 725000,
    high52Week: 912.0,
    low52Week: 600.65,
  },
  {
    symbol: 'HINDUNILVR',
    name: 'Hindustan Unilever Ltd.',
    sector: 'FMCG',
    price: 2456.2,
    previousClose: 2440.4,
    volume: 1890000,
    marketCapCr: 580000,
    high52Week: 2998.0,
    low52Week: 2172.0,
  },
  {
    symbol: 'ITC',
    name: 'ITC Ltd.',
    sector: 'FMCG',
    price: 453.85,
    previousClose: 456.0,
    volume: 34560000,
    marketCapCr: 560000,
    high52Week: 514.75,
    low52Week: 400.05,
  },
  {
    symbol: 'LT',
    name: 'Larsen & Toubro Ltd.',
    sector: 'Infrastructure',
    price: 3621.7,
    previousClose: 3578.15,
    volume: 1760000,
    marketCapCr: 497000,
    high52Week: 3963.5,
    low52Week: 2925.0,
  },
  {
    symbol: 'SUNPHARMA',
    name: 'Sun Pharmaceutical Industries Ltd.',
    sector: 'Pharma',
    price: 1742.3,
    previousClose: 1729.55,
    volume: 2980000,
    marketCapCr: 418000,
    high52Week: 1960.35,
    low52Week: 1208.0,
  },
  {
    symbol: 'MARUTI',
    name: 'Maruti Suzuki India Ltd.',
    sector: 'Automobile',
    price: 11248.6,
    previousClose: 11402.35,
    volume: 640000,
    marketCapCr: 353000,
    high52Week: 13680.0,
    low52Week: 9738.0,
  },
];

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Derives `change` / `changePercent` so a quote is internally consistent. */
export const buildStock = (seed: StockSeed): Stock => {
  const change = round2(seed.price - seed.previousClose);
  return {
    ...seed,
    change,
    changePercent: seed.previousClose
      ? round2((change / seed.previousClose) * 100)
      : 0,
  };
};

export const mockStocks: Stock[] = seeds.map(buildStock);

if (import.meta.env.DEV) {
  mockStocks.forEach((stock) => {
    if (stock.low52Week > stock.high52Week) {
      console.warn(`[mockStocks] ${stock.symbol}: 52W low exceeds 52W high`);
    }
    if (stock.price > stock.high52Week || stock.price < stock.low52Week) {
      console.warn(
        `[mockStocks] ${stock.symbol}: price ${stock.price} sits outside its 52W band ` +
          `(${stock.low52Week} – ${stock.high52Week})`,
      );
    }
  });
}

/** Deterministic PRNG (mulberry32) so a symbol's chart never changes shape. */
const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

const toLocalDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

export const generateMockHistoricalData = (
  symbol: string,
  range: Range = '1M',
): StockData[] => {
  const stock = mockStocks.find((candidate) => candidate.symbol === symbol);
  if (!stock) return [];

  const calendarDays = RANGE_DAYS[range] ?? RANGE_DAYS['1M'];
  const random = mulberry32(hash(`${symbol}:${range}`));

  // Trading days, oldest first.
  const dates: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let offset = calendarDays; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(date.getDate() - offset);
    if (!isWeekend(date)) dates.push(date);
  }
  if (dates.length === 0) return [];

  // Daily volatility scales with the look-back so a 1Y chart has real shape.
  const dailyVolatility = 0.012 + (calendarDays / 365) * 0.008;
  const walk: number[] = [0];
  for (let i = 1; i < dates.length; i += 1) {
    const shock = (random() * 2 - 1) * dailyVolatility;
    const meanReversion = -walk[i - 1] * 0.02;
    walk.push(walk[i - 1] + shock + meanReversion);
  }

  // Anchor the walk so the last close lands exactly on the current price.
  const anchor = walk[walk.length - 1];
  const closes = walk.map((step) => {
    const value = stock.price * (1 + step - anchor);
    return Math.min(stock.high52Week, Math.max(stock.low52Week, value));
  });

  return dates.map((date, index) => {
    const close = closes[index];
    const open = index === 0 ? close * (1 + (random() * 2 - 1) * 0.004) : closes[index - 1];
    const high = Math.max(open, close) * (1 + random() * 0.006);
    const low = Math.min(open, close) * (1 - random() * 0.006);
    return {
      date: toLocalDate(date),
      open: round2(open),
      high: round2(high),
      low: round2(low),
      close: round2(close),
      volume: Math.floor(stock.volume * (0.55 + random() * 0.9)),
    };
  });
};
