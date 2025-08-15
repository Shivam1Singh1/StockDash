import { Stock, StockData } from '@/types/stock';

export const mockStocks: Stock[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    price: 2845.60,
    change: 32.50,
    changePercent: 1.16,
    volume: 8540000,
    marketCap: '19.2L Cr',
    high52Week: 3024.90,
    low52Week: 2220.30
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    price: 4127.85,
    change: -18.45,
    changePercent: -0.44,
    volume: 2340000,
    marketCap: '15.1L Cr',
    high52Week: 4592.25,
    low52Week: 3311.00
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd.',
    price: 1689.40,
    change: 12.30,
    changePercent: 0.73,
    volume: 15670000,
    marketCap: '12.8L Cr',
    high52Week: 1794.50,
    low52Week: 1363.55
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd.',
    price: 1834.75,
    change: -21.60,
    changePercent: -1.16,
    volume: 7890000,
    marketCap: '7.6L Cr',
    high52Week: 1953.90,
    low52Week: 1351.65
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd.',
    price: 1267.30,
    change: 8.95,
    changePercent: 0.71,
    volume: 12450000,
    marketCap: '8.9L Cr',
    high52Week: 1257.35,
    low52Week: 945.00
  },
  {
    symbol: 'HINDUNILVR',
    name: 'Hindustan Unilever Ltd.',
    price: 2456.20,
    change: 15.80,
    changePercent: 0.65,
    volume: 1890000,
    marketCap: '5.8L Cr',
    high52Week: 2998.00,
    low52Week: 2172.00
  },
  {
    symbol: 'ITC',
    name: 'ITC Ltd.',
    price: 453.85,
    change: -2.15,
    changePercent: -0.47,
    volume: 34560000,
    marketCap: '5.6L Cr',
    high52Week: 514.75,
    low52Week: 400.05
  }
];

// Generate mock historical data for charts
export const generateMockHistoricalData = (symbol: string, days: number = 30): StockData[] => {
  const stock = mockStocks.find(s => s.symbol === symbol);
  if (!stock) return [];

  const data: StockData[] = [];
  const currentPrice = stock.price;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Generate realistic price movements
    const volatility = 0.02; // 2% daily volatility
    const trend = (Math.random() - 0.5) * volatility;
    const basePrice = currentPrice * (1 + trend * i / days);
    
    const dailyChange = (Math.random() - 0.5) * volatility * basePrice;
    const open = basePrice + dailyChange;
    const close = basePrice - dailyChange;
    const high = Math.max(open, close) + Math.random() * 0.01 * basePrice;
    const low = Math.min(open, close) - Math.random() * 0.01 * basePrice;
    const volume = Math.floor(stock.volume * (0.5 + Math.random()));

    data.push({
      date: date.toISOString().split('T')[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume
    });
  }
  
  return data;
};