import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { isOneOf, isString, usePersistentState } from './usePersistentState';

const KEY = 'stockdash:test';
const isRange = isOneOf(['1W', '1M', '1Y'] as const);

describe('usePersistentState', () => {
  it('starts from the fallback when nothing is stored', () => {
    const { result } = renderHook(() => usePersistentState(KEY, '1M', isRange));
    expect(result.current[0]).toBe('1M');
  });

  it('mirrors every write into localStorage', async () => {
    const { result } = renderHook(() => usePersistentState(KEY, '1M', isRange));
    await act(async () => result.current[1]('1Y'));

    expect(result.current[0]).toBe('1Y');
    expect(window.localStorage.getItem(KEY)).toBe('"1Y"');
  });

  it('restores a stored value on the next mount', () => {
    window.localStorage.setItem(KEY, '"1W"');
    const { result } = renderHook(() => usePersistentState(KEY, '1M', isRange));
    expect(result.current[0]).toBe('1W');
  });

  it('supports the updater form', async () => {
    const { result } = renderHook(() => usePersistentState(KEY, 1, (v): v is number => typeof v === 'number'));
    await act(async () => result.current[1]((n) => n + 1));
    expect(result.current[0]).toBe(2);
  });

  it.each([
    ['a value outside the allowed set', '"6M"'],
    ['the wrong type', '42'],
    ['an object', '{"range":"1M"}'],
    ['malformed JSON', '{not json'],
  ])('falls back when storage holds %s', (_label, raw) => {
    window.localStorage.setItem(KEY, raw);
    const { result } = renderHook(() => usePersistentState(KEY, '1M', isRange));
    expect(result.current[0]).toBe('1M');
  });

  it('survives storage that throws on read', () => {
    const getItem = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('SecurityError');
      });

    const { result } = renderHook(() => usePersistentState(KEY, '1M', isRange));
    expect(result.current[0]).toBe('1M');
    getItem.mockRestore();
  });

  // Safari's private mode throws on setItem; a dashboard that forgets beats
  // one that white-screens.
  it('survives storage that throws on write', async () => {
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

    const { result } = renderHook(() => usePersistentState(KEY, '1M', isRange));
    await act(async () => result.current[1]('1Y'));

    expect(result.current[0]).toBe('1Y');
    setItem.mockRestore();
  });
});

describe('type guards', () => {
  it('isOneOf narrows to the allowed literals only', () => {
    expect(isRange('1W')).toBe(true);
    expect(isRange('6M')).toBe(false);
    expect(isRange(1)).toBe(false);
    expect(isRange(null)).toBe(false);
  });

  it('isString rejects non-strings', () => {
    expect(isString('RELIANCE')).toBe(true);
    expect(isString(42)).toBe(false);
    expect(isString(undefined)).toBe(false);
  });
});
