/** 65 → "1:05", 3725 → "1:02:05". Negative or NaN → "0:00". */
export function formatTime(totalSeconds: number): string {
  const s = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** Piped's `uploaded` epoch-millis → "3 days ago"; falls back to the given text. */
export function relativeDate(
  uploaded: number | null | undefined,
  fallback: string | null | undefined,
  now = Date.now(),
): string {
  if (!uploaded || uploaded <= 0) return fallback ?? '';
  const diff = Math.max(0, now - uploaded) / 1000;
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [31536000, 'year'],
    [2592000, 'month'],
    [604800, 'week'],
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ];
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [secs, unit] of units) {
    if (diff >= secs) return rtf.format(-Math.floor(diff / secs), unit);
  }
  return 'just now';
}

/** 1234567 → "1.2M", 15300 → "15.3K". */
export function compactCount(n: number | null | undefined): string {
  if (n === null || n === undefined || n < 0) return '';
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

const UTC_MINUTE = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/;

/** Piped's premiere date, a UTC "yyyy-MM-dd HH:mm" → epoch ms; any other text → null. */
export function parseUtcMinute(text: string | null | undefined): number | null {
  const m = text ? UTC_MINUTE.exec(text) : null;
  if (!m) return null;
  const n = (i: number): number => Number(m[i]);
  return Date.UTC(n(1), n(2) - 1, n(3), n(4), n(5));
}

/** "Jan 1, 2099 · 8:00 PM" for a premiere's start, in the viewer's zone (`timeZone` pins it for tests). */
export function formatPremiere(epochMs: number, timeZone?: string): string {
  const zone = timeZone ? { timeZone } : {};
  const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', ...zone }).format(epochMs);
  const time = new Intl.DateTimeFormat('en', { timeStyle: 'short', ...zone }).format(epochMs);
  return `${date} · ${time}`;
}

/** An ISO upload date → "Jun 27, 2026" in the viewer's zone (`timeZone` pins it for tests); unparsable → "". */
export function formatDate(iso: string | null | undefined, timeZone?: string): string {
  const ms = iso ? Date.parse(iso) : Number.NaN;
  if (Number.isNaN(ms)) return '';
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', ...(timeZone ? { timeZone } : {}) }).format(ms);
}
