import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLiveQuotes } from './useLiveQuotes';
import { mockStocks } from '@/data/mockStocks';

const prices = (stocks: { price: number }[]) => stocks.map((s) => s.price);

/** Drives the feed forward by whole ticks. */
const advance = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};

const setHidden = async (hidden: boolean) => {
  Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
};

describe('useLiveQuotes', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // A fixed drift makes each tick's direction predictable; the feed's own
    // arithmetic is still the thing under test.
    vi.spyOn(Math, 'random').mockReturnValue(0.75);
  });

  afterEach(async () => {
    await setHidden(false);
    vi.useRealTimers();
  });

  it('starts from the supplied dataset', () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks));
    expect(prices(result.current.stocks)).toEqual(prices(mockStocks));
    expect(result.current.isLive).toBe(true);
    expect(result.current.isSuspended).toBe(false);
  });

  it('moves prices on each tick and re-stamps the clock', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 1000 }));
    const before = prices(result.current.stocks);
    const stamp = result.current.lastTick;

    await advance(1000);

    expect(prices(result.current.stocks)).not.toEqual(before);
    expect(result.current.lastTick).not.toBe(stamp);
  });

  it('keeps change and changePercent agreeing with the new price', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 1000 }));
    await advance(3000);

    for (const stock of result.current.stocks) {
      expect(stock.change).toBeCloseTo(stock.price - stock.previousClose, 1);
      expect(stock.changePercent).toBeCloseTo(
        (stock.change / stock.previousClose) * 100,
        1,
      );
    }
  });

  it('never lets a quote leave its 52-week band', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 100 }));
    await advance(100 * 50);

    for (const stock of result.current.stocks) {
      expect(stock.price).toBeGreaterThanOrEqual(stock.low52Week);
      expect(stock.price).toBeLessThanOrEqual(stock.high52Week);
    }
  });

  it('only ever accumulates traded volume', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 500 }));
    const before = result.current.stocks.map((s) => s.volume);
    await advance(2000);

    result.current.stocks.forEach((stock, i) => {
      expect(stock.volume).toBeGreaterThanOrEqual(before[i]);
    });
  });

  it('freezes when paused and resumes on the next toggle', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 1000 }));

    await act(async () => result.current.toggleLive());
    expect(result.current.isLive).toBe(false);

    const paused = prices(result.current.stocks);
    await advance(5000);
    expect(prices(result.current.stocks)).toEqual(paused);

    await act(async () => result.current.toggleLive());
    expect(result.current.isLive).toBe(true);
    await advance(1000);
    expect(prices(result.current.stocks)).not.toEqual(paused);
  });

  it('suspends itself while the tab is in the background', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 1000 }));

    await setHidden(true);
    expect(result.current.isSuspended).toBe(true);

    const hidden = prices(result.current.stocks);
    await advance(10_000);
    expect(prices(result.current.stocks)).toEqual(hidden);

    // Returning must not replay the missed ticks in a burst.
    await setHidden(false);
    expect(result.current.isSuspended).toBe(false);
    expect(prices(result.current.stocks)).toEqual(hidden);
  });

  it('reports suspension only while the user wants the feed running', async () => {
    const { result } = renderHook(() => useLiveQuotes(mockStocks, { intervalMs: 1000 }));
    await act(async () => result.current.toggleLive());
    await setHidden(true);
    expect(result.current.isSuspended).toBe(false);
  });

  it('can start paused', () => {
    const { result } = renderHook(() =>
      useLiveQuotes(mockStocks, { enabled: false }),
    );
    expect(result.current.isLive).toBe(false);
  });

  it('clears its interval on unmount', async () => {
    const clear = vi.spyOn(window, 'clearInterval');
    const { unmount } = renderHook(() =>
      useLiveQuotes(mockStocks, { intervalMs: 1000 }),
    );
    unmount();
    expect(clear).toHaveBeenCalled();
  });
});
