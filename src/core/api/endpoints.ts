// Pure URL builders for the Piped API — one place that knows the paths, so the
// client stays tiny and every URL is unit-testable without a network.
const enc = encodeURIComponent;

export const endpoints = {
  search: (base: string, q: string, filter = 'all'): string =>
    `${base}/search?q=${enc(q)}&filter=${enc(filter)}`,
  suggestions: (base: string, q: string): string => `${base}/suggestions?query=${enc(q)}`,
  trending: (base: string, region: string): string => `${base}/trending?region=${enc(region)}`,
  streams: (base: string, id: string): string => `${base}/streams/${enc(id)}`,
  channel: (base: string, id: string): string => `${base}${channelLookupPath(id)}`,
  channelTab: (base: string, data: string): string => `${base}/channels/tabs?data=${enc(data)}`,
  channelNextPage: (base: string, id: string, next: string): string =>
    `${base}/nextpage/channel/${enc(id)}?nextpage=${enc(next)}`,
  playlist: (base: string, id: string): string => `${base}/playlists/${enc(id)}`,
  comments: (base: string, id: string): string => `${base}/comments/${enc(id)}`,
  healthz: (base: string): string => `${base}/healthz`,
};

/**
 * Piped looks channels up four ways; the route param carries which: a `UC…` id,
 * an `@handle`, or a `c:` / `user:` prefixed legacy name (youtube.com/c/…, /user/…).
 */
export function channelLookupPath(id: string): string {
  if (id.startsWith('@')) return `/@/${enc(id.slice(1))}`;
  const legacy = /^(c|user):(.+)$/.exec(id);
  if (legacy) return `/${legacy[1]}/${enc(legacy[2] ?? '')}`;
  return `/channel/${enc(id)}`;
}

export const SPONSOR_CATEGORIES = ['sponsor', 'selfpromo', 'intro', 'outro', 'interaction', 'preview'];

export function sponsorSegmentsUrl(sponsorBase: string, videoId: string): string {
  const cats = SPONSOR_CATEGORIES.map((c) => `category=${c}`).join('&');
  return `${sponsorBase}/api/skipSegments?videoID=${enc(videoId)}&${cats}`;
}

/** Normalises what a user types into an instance base URL (no trailing slash, https when bare). */
export function normalizeInstance(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '');
  if (trimmed === '') return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}
