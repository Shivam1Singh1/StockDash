import { useEffect, useRef, useState } from 'react';

export type FlashDirection = 'up' | 'down' | null;

export const usePriceFlash = (value: number, durationMs = 900): FlashDirection => {
  const previous = useRef(value);
  const [direction, setDirection] = useState<FlashDirection>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = value;

    if (!Number.isFinite(value) || !Number.isFinite(before) || value === before) {
      return undefined;
    }

    setDirection(value > before ? 'up' : 'down');
    const timer = window.setTimeout(() => setDirection(null), durationMs);
    return () => window.clearTimeout(timer);
  }, [value, durationMs]);

  return direction;
};
