import { describe, expect, it } from 'vitest';
import { getMarketStatus } from './market';

const utc = (iso: string) => new Date(iso);

describe('NSE session clock', () => {
  it('is open during the regular session', () => {
    // 2026-12-03 is a Thursday. 09:00Z = 14:30 IST.
    const status = getMarketStatus(utc('2026-12-03T09:00:00Z'));
    expect(status.phase).toBe('open');
    expect(status.isOpen).toBe(true);
    expect(status.istTime).toBe('14:30');
  });

  it('opens exactly at 09:15 IST and not a minute earlier', () => {
    expect(getMarketStatus(utc('2026-12-03T03:44:00Z')).phase).toBe('pre-open');
    expect(getMarketStatus(utc('2026-12-03T03:45:00Z')).phase).toBe('open');
  });

  it('closes at 15:30 IST', () => {
    expect(getMarketStatus(utc('2026-12-03T09:59:00Z')).phase).toBe('open');
    expect(getMarketStatus(utc('2026-12-03T10:00:00Z')).phase).toBe('closed');
  });

  it('reports the pre-open session between 09:00 and 09:15 IST', () => {
    const status = getMarketStatus(utc('2026-12-03T03:35:00Z'));
    expect(status.phase).toBe('pre-open');
    expect(status.isOpen).toBe(false);
    expect(status.istTime).toBe('09:05');
  });

  it('is closed overnight', () => {
    // 20:00Z Wednesday = 01:30 IST Thursday.
    const status = getMarketStatus(utc('2026-12-02T20:00:00Z'));
    expect(status.phase).toBe('closed');
    expect(status.istTime).toBe('01:30');
  });

  it('reports the weekend even during what would be session hours', () => {
    // 2026-12-05 is a Saturday; 09:00Z = 14:30 IST, mid-session on a weekday.
    const saturday = getMarketStatus(utc('2026-12-05T09:00:00Z'));
    expect(saturday.phase).toBe('weekend');
    expect(saturday.isOpen).toBe(false);
    expect(getMarketStatus(utc('2026-12-06T09:00:00Z')).phase).toBe('weekend');
  });

  it('normalises midnight IST to 00:xx rather than 24:xx', () => {
    // 18:40Z = 00:10 IST the next day, where some runtimes report hour 24.
    expect(getMarketStatus(utc('2026-12-02T18:40:00Z')).istTime).toBe('00:10');
  });

  it('always carries a human-readable label', () => {
    for (const instant of [
      '2026-12-03T09:00:00Z',
      '2026-12-03T03:35:00Z',
      '2026-12-02T20:00:00Z',
      '2026-12-05T09:00:00Z',
    ]) {
      expect(getMarketStatus(utc(instant)).label).toMatch(/\w/);
    }
  });
});
