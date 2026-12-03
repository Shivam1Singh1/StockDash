import { describe, expect, it } from 'vitest';
import {
  formatChange,
  formatChartDate,
  formatMarketCap,
  formatPercent,
  formatPrice,
  formatTooltipDate,
  formatTurnover,
  formatVolume,
  rangePosition,
} from './format';

describe('currency and percentage formatting', () => {
  it('groups rupees the Indian way and always shows paise', () => {
    expect(formatPrice(2845.6)).toBe('₹2,845.60');
    expect(formatPrice(1124860)).toBe('₹11,24,860.00');
  });

  it('signs a change without doubling the minus', () => {
    expect(formatChange(32.5)).toBe('+₹32.50');
    expect(formatChange(-18.45)).toBe('-₹18.45');
    expect(formatChange(0)).toBe('₹0.00');
  });

  it('signs percentages and prints the magnitude once', () => {
    expect(formatPercent(1.16)).toBe('+1.16%');
    expect(formatPercent(-1.16)).toBe('-1.16%');
    expect(formatPercent(-1.16, false)).toBe('1.16%');
  });

  // Every formatter is a guard against a bad number reaching the DOM; a
  // dashboard that prints "NaN" where a price belongs is worse than a dash.
  it.each([NaN, Infinity, -Infinity])('renders an em dash for %s', (bad) => {
    expect(formatPrice(bad)).toBe('—');
    expect(formatChange(bad)).toBe('—');
    expect(formatPercent(bad)).toBe('—');
    expect(formatVolume(bad)).toBe('—');
    expect(formatMarketCap(bad)).toBe('—');
    expect(formatTurnover(bad)).toBe('—');
  });
});

describe('Indian magnitude words', () => {
  it('switches between thousand, lakh and crore at the right boundaries', () => {
    expect(formatVolume(999)).toBe('999');
    expect(formatVolume(8540)).toBe('8.5 K');
    expect(formatVolume(854000)).toBe('8.54 L');
    expect(formatVolume(34560000)).toBe('3.46 Cr');
  });

  it('expresses market cap held in crore, promoting to lakh crore', () => {
    expect(formatMarketCap(497000)).toBe('₹4.97L Cr');
    expect(formatMarketCap(5000)).toBe('₹5,000 Cr');
  });

  it('converts a rupee turnover into crore', () => {
    expect(formatTurnover(2430e7)).toBe('₹2,430 Cr');
  });
});

describe('date labels', () => {
  it('parses YYYY-MM-DD as a local date, not a UTC instant', () => {
    expect(formatChartDate('2024-06-12')).toContain('12');
    expect(formatTooltipDate('2024-06-12')).toContain('12');
  });

  it('drops the day number on long ranges', () => {
    expect(formatChartDate('2024-06-12', true)).not.toContain('12 ');
    expect(formatChartDate('2024-06-12', true)).toMatch(/\d{2}$/);
  });

  it('returns the raw string when the date cannot be parsed', () => {
    expect(formatChartDate('not-a-date')).toBe('not-a-date');
    expect(formatTooltipDate('not-a-date')).toBe('not-a-date');
  });
});

describe('rangePosition', () => {
  it('places the price proportionally inside its band', () => {
    expect(rangePosition(150, 100, 200)).toBe(50);
    expect(rangePosition(100, 100, 200)).toBe(0);
    expect(rangePosition(200, 100, 200)).toBe(100);
  });

  it('clamps a price that has escaped its band instead of overflowing the bar', () => {
    expect(rangePosition(260, 100, 200)).toBe(100);
    expect(rangePosition(40, 100, 200)).toBe(0);
  });

  it('returns 0 for a degenerate band rather than dividing by zero', () => {
    expect(rangePosition(150, 200, 200)).toBe(0);
    expect(rangePosition(150, 300, 200)).toBe(0);
    expect(rangePosition(NaN, 100, 200)).toBe(0);
  });
});
