import { describe, expect, it } from 'vitest';
import { generateMockHistoricalData, mockStocks } from './mockStocks';
import { RANGES, RANGE_DAYS } from '@/types/stock';

describe('the bundled dataset', () => {
  it('ships quotes', () => {
    expect(mockStocks.length).toBeGreaterThan(0);
  });

  it('uses each symbol once', () => {
    const symbols = mockStocks.map((stock) => stock.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
  });

  it('derives change and changePercent from price and previous close', () => {
    for (const stock of mockStocks) {
      expect(stock.change).toBeCloseTo(stock.price - stock.previousClose, 2);
      expect(stock.changePercent).toBeCloseTo(
        ((stock.price - stock.previousClose) / stock.previousClose) * 100,
        1,
      );
    }
  });

  // A quote trading outside its own 52-week band silently breaks the range bar.
  it('keeps every price inside its own 52-week band', () => {
    for (const stock of mockStocks) {
      expect(stock.low52Week).toBeLessThan(stock.high52Week);
      expect(stock.price).toBeGreaterThanOrEqual(stock.low52Week);
      expect(stock.price).toBeLessThanOrEqual(stock.high52Week);
    }
  });
});

describe('generateMockHistoricalData', () => {
  const symbol = mockStocks[0].symbol;

  it('is deterministic for a symbol and range', () => {
    expect(generateMockHistoricalData(symbol, '3M')).toEqual(
      generateMockHistoricalData(symbol, '3M'),
    );
  });

  it('gives different symbols different series', () => {
    const a = generateMockHistoricalData(mockStocks[0].symbol, '1M');
    const b = generateMockHistoricalData(mockStocks[1].symbol, '1M');
    expect(a.map((c) => c.close)).not.toEqual(b.map((c) => c.close));
  });

  it('returns an empty series for an unknown symbol instead of throwing', () => {
    expect(generateMockHistoricalData('NOT-A-SYMBOL', '1M')).toEqual([]);
  });

  it.each(RANGES)('builds a weekday-only series for %s', (range) => {
    const series = generateMockHistoricalData(symbol, range);
    expect(series.length).toBeGreaterThan(0);

    for (const candle of series) {
      const [y, m, d] = candle.date.split('-').map(Number);
      const day = new Date(y, m - 1, d).getDay();
      expect(day).not.toBe(0);
      expect(day).not.toBe(6);
    }
  });

  it.each(RANGES)('ends on the live quote for %s, so chart and header agree', (range) => {
    const stock = mockStocks[0];
    const series = generateMockHistoricalData(stock.symbol, range);
    expect(series[series.length - 1].close).toBeCloseTo(stock.price, 2);
  });

  it('scales the number of candles with the look-back', () => {
    const lengths = RANGES.map(
      (range) => generateMockHistoricalData(symbol, range).length,
    );
    const sorted = [...lengths].sort((a, b) => a - b);
    expect(lengths).toEqual(sorted);
    // ~5 trading days in every 7 calendar days, with some slack at the edges.
    expect(lengths[lengths.length - 1]).toBeLessThanOrEqual(RANGE_DAYS['1Y']);
  });

  it('keeps every candle internally consistent and inside the 52-week band', () => {
    const stock = mockStocks[0];
    for (const candle of generateMockHistoricalData(stock.symbol, '6M')) {
      expect(candle.high).toBeGreaterThanOrEqual(candle.low);
      expect(candle.high).toBeGreaterThanOrEqual(candle.close);
      expect(candle.low).toBeLessThanOrEqual(candle.close);
      expect(candle.close).toBeGreaterThanOrEqual(stock.low52Week);
      expect(candle.close).toBeLessThanOrEqual(stock.high52Week);
      expect(candle.volume).toBeGreaterThan(0);
    }
  });

  it('orders candles oldest first', () => {
    const dates = generateMockHistoricalData(symbol, '3M').map((c) => c.date);
    expect(dates).toEqual([...dates].sort());
  });
});
