import { useEffect, useState } from 'react';
import { getMarketStatus, MarketStatus } from '@/lib/market';

/** Re-evaluates the NSE session clock on an interval, with timer cleanup. */
export const useMarketStatus = (intervalMs = 30_000): MarketStatus => {
  const [status, setStatus] = useState<MarketStatus>(() => getMarketStatus());

  useEffect(() => {
    const tick = () => setStatus(getMarketStatus());
    tick();
    const timer = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return status;
};
