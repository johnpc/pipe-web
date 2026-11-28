import { describe, expect, it } from 'vitest';
import { compactCount, formatDate, formatPremiere, formatTime, parseUtcMinute, relativeDate } from './time';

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
  it('parses a premiere date as UTC and rejects anything else', () => {
    expect(parseUtcMinute('2099-01-01 20:00')).toBe(Date.UTC(2099, 0, 1, 20, 0));
    expect(parseUtcMinute('2 days ago')).toBeNull();
    expect(parseUtcMinute('2099-01-01')).toBeNull();
    expect(parseUtcMinute(null)).toBeNull();
    expect(parseUtcMinute(undefined)).toBeNull();
  });
  it('formats a premiere start as date · time', () => {
    const at = Date.UTC(2099, 0, 1, 20, 0);
    expect(formatPremiere(at, 'UTC')).toBe('Jan 1, 2099 · 8:00 PM');
    expect(formatPremiere(at, 'America/New_York')).toBe('Jan 1, 2099 · 3:00 PM');
    expect(formatPremiere(at)).toMatch(/^[A-Z][a-z]{2} \d{1,2}, 2099 · \d{1,2}:\d{2} [AP]M$/);
  });
  it('formats an ISO upload date and shrugs at anything else', () => {
    expect(formatDate('2026-06-27T09:00:05-07:00', 'UTC')).toBe('Jun 27, 2026');
    expect(formatDate('yesterday')).toBe('');
    expect(formatDate(null)).toBe('');
  });
});
