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
