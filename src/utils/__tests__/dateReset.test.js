import { describe, expect, it } from 'vitest';
import { ONE_WEEK_MS } from '../../constants/storage';
import {
  formatCountdown,
  getLatestWednesdayResetMs,
  getNextWednesdayResetMs,
} from '../dateReset';

describe('dateReset utilities', () => {
  it('returns the same Wednesday 06:00 UTC when reference is after 06:00 UTC on Wednesday', () => {
    const wedAfter = Date.UTC(2026, 11, 9, 8, 30, 0); // Wed Dec 9 2026 08:30 UTC
    const expected = Date.UTC(2026, 11, 9, 6, 0, 0);
    expect(getLatestWednesdayResetMs(wedAfter)).toBe(expected);
  });

  it('returns the previous Wednesday 06:00 UTC when reference is before 06:00 UTC on Wednesday', () => {
    const wedBefore = Date.UTC(2026, 11, 9, 5, 59, 59); // Wed Dec 9 2026 05:59:59 UTC
    const expected = Date.UTC(2026, 11, 2, 6, 0, 0);
    expect(getLatestWednesdayResetMs(wedBefore)).toBe(expected);
  });

  it('computes next Wednesday reset exactly 7 days after latest reset', () => {
    const ref = Date.UTC(2026, 11, 10, 15, 0, 0); // Thu Dec 10 2026
    const latest = getLatestWednesdayResetMs(ref);
    const next = getNextWednesdayResetMs(ref);
    expect(next - latest).toBe(ONE_WEEK_MS);
    expect(next).toBeGreaterThan(ref);
  });

  it('formats countdowns cleanly and clamps negative values to zero', () => {
    expect(formatCountdown(-5000)).toBe('0d 00h 00m 00s');
    const ms = ((2 * 86400) + (5 * 3600) + (9 * 60) + 4) * 1000;
    expect(formatCountdown(ms)).toBe('2d 05h 09m 04s');
  });
});
