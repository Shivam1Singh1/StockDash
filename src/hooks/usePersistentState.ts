import { Dispatch, SetStateAction, useEffect, useState } from 'react';

export const usePersistentState = <T,>(
  key: string,
  initial: T,
  isValid: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] => {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;

    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initial;

      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* Storage unavailable or full — the session simply is not persisted. */
    }
  }, [key, state]);

  return [state, setState];
};

/** Narrows an unknown value to one of a known set of string literals. */
export const isOneOf =
  <T extends string>(allowed: readonly T[]) =>
  (value: unknown): value is T =>
    typeof value === 'string' && (allowed as readonly string[]).includes(value);

export const isString = (value: unknown): value is string =>
  typeof value === 'string';
