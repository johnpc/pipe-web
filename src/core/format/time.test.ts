import { describe, expect, it } from 'vitest';
import { compactCount, formatTime, relativeDate } from './time';

describe('format', () => {
  it('formats durations', () => {
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(3725)).toBe('1:02:05');
    expect(formatTime(-3)).toBe('0:00');
    expect(formatTime(Number.NaN)).toBe('0:00');
  });
  it('formats relative dates', () => {
    const now = 1_700_000_000_000;
    expect(relativeDate(now - 3 * 86400_000, null, now)).toBe('3 days ago');
    expect(relativeDate(now - 30_000, null, now)).toBe('just now');
    expect(relativeDate(now - 2 * 31536000_000, null, now)).toBe('2 years ago');
    expect(relativeDate(null, '2 weeks ago', now)).toBe('2 weeks ago');
    expect(relativeDate(0, null, now)).toBe('');
  });
  it('compacts counts', () => {
    expect(compactCount(1234567)).toBe('1.2M');
    expect(compactCount(15300)).toBe('15.3K');
    expect(compactCount(null)).toBe('');
  });
});
