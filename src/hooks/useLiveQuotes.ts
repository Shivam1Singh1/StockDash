import { useCallback, useEffect, useRef, useState } from 'react';
import { Stock } from '@/types/stock';

interface Options {
  intervalMs?: number;
  /** Start the simulated feed immediately. */
  enabled?: boolean;
}

export interface LiveQuotes {
  stocks: Stock[];
  lastTick: Date;
  /** User intent: is the feed meant to be running? */
  isLive: boolean;
  /** True when the feed is suspended because the tab is in the background. */
  isSuspended: boolean;
  toggleLive: () => void;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Applies one simulated tick, keeping every derived field consistent. */
const tickStock = (stock: Stock): Stock => {
  const drift = (Math.random() - 0.5) * 0.0025; // ±0.125% per tick
  const next = Math.min(
    stock.high52Week,
    Math.max(stock.low52Week, stock.price * (1 + drift)),
  );
  const price = round2(next);
  const change = round2(price - stock.previousClose);

  return {
    ...stock,
    price,
    change,
    changePercent: stock.previousClose
      ? round2((change / stock.previousClose) * 100)
      : 0,
    // Traded volume only accumulates.
    volume: stock.volume + Math.floor(stock.volume * Math.random() * 0.002),
  };
};

export const useLiveQuotes = (
  baseStocks: Stock[],
  { intervalMs = 4000, enabled = true }: Options = {},
): LiveQuotes => {
  const [stocks, setStocks] = useState<Stock[]>(() => baseStocks);
  const [lastTick, setLastTick] = useState<Date>(() => new Date());
  const [isLive, setIsLive] = useState(enabled);
  const [isHidden, setIsHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );

  // Keep the latest base dataset without restarting the timer on every render.
  const baseRef = useRef(baseStocks);

  useEffect(() => {
    baseRef.current = baseStocks;
    setStocks(baseStocks);
  }, [baseStocks]);

  useEffect(() => {
    const onVisibilityChange = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const isSuspended = isLive && isHidden;

  useEffect(() => {
    if (!isLive || isHidden) return undefined;

    const timer = window.setInterval(() => {
      setStocks((previous) => previous.map(tickStock));
      setLastTick(new Date());
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isLive, isHidden, intervalMs]);

  const toggleLive = useCallback(() => setIsLive((live) => !live), []);

  return { stocks, lastTick, isLive, isSuspended, toggleLive };
};
