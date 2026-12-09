// Pure mapping from YouTube's URL scheme onto pipe-web's routes, so any
// youtube.com / youtu.be link becomes a working pipe link by swapping the host.
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const VIDEO_PREFIXES = ['shorts', 'embed', 'v', 'e', 'live'];
const FEEDS: Record<string, string> = {
  subscriptions: '/',
  trending: '/',
  explore: '/',
  history: '/recents',
  library: '/saved',
  playlists: '/saved',
  channels: '/following',
  you: '/saved',
};

const UNITS: [RegExp, number][] = [
  [/(\d+)h/, 3600],
  [/(\d+)m/, 60],
  [/(\d+)s/, 1],
];
const CLOCK = /^(\d+h)?(\d+m)?(\d+s)?$/;

/** "1h2m3s", "2m", "90s" or "90" as seconds; null when it is none of those. */
export function parseStartTime(raw: string | null): number | null {
  const t = raw?.trim() ?? '';
  if (/^\d+$/.test(t)) return Number(t);
  if (t === '' || !CLOCK.test(t)) return null;
  return UNITS.reduce((sum, [re, scale]) => sum + Number(re.exec(t)?.[1] ?? 0) * scale, 0);
}

/** `/watch?v=<id>` plus whichever of `t` and `list` the source link carried. */
export function watchPath(id: string, params?: URLSearchParams): string {
  const out = new URLSearchParams({ v: id });
  const t = params?.get('t') ?? params?.get('start');
  if (t !== null && t !== undefined && parseStartTime(t) !== null) out.set('t', t);
  const list = params?.get('list');
  if (list) out.set('list', list);
  return `/watch?${out.toString()}`;
}

function channelPath(segments: string[]): string | null {
  const [head, name] = segments;
  if (head?.startsWith('@')) return `/channel/${encodeURIComponent(head)}`;
  if ((head === 'c' || head === 'user') && name) return `/channel/${head}:${encodeURIComponent(name)}`;
  if (head === 'channel' && name) return `/channel/${encodeURIComponent(name)}`;
  return null;
}

/** youtu.be's bare `/<id>`, and `/shorts|embed|v|e|live|watch/<id>`. */
function videoRedirect(segments: string[], params: URLSearchParams): string | null {
  const [head = '', second = ''] = segments;
  if (segments.length === 1 && VIDEO_ID.test(head)) return watchPath(head, params);
  const prefixed = VIDEO_PREFIXES.includes(head) || head === 'watch';
  return prefixed && VIDEO_ID.test(second) ? watchPath(second, params) : null;
}

/** Search results, playlists by path, the feed pages and hashtags. */
function listRedirect(segments: string[], params: URLSearchParams): string | null {
  const [head, second] = segments;
  if (head === 'results') return `/search?q=${encodeURIComponent(params.get('search_query') ?? '')}`;
  if (head === 'playlist' && second) return `/playlist?list=${encodeURIComponent(second)}`;
  if (head === 'feed') return FEEDS[second ?? ''] ?? '/';
  if (head === 'hashtag' && second) return `/search?q=${encodeURIComponent(`#${second}`)}`;
  return null;
}

/**
 * The pipe route for a YouTube-shaped path that is not one of our own, or null when
 * the path means nothing to either app. `/watch`, `/playlist`, `/channel/:id` and
 * `/search` are real routes; this covers the rest (short forms, feeds, handles).
 */
export function youtubeRedirect(pathname: string, search: string): string | null {
  const segments = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (segments.length === 0) return null;
  const params = new URLSearchParams(search);
  return videoRedirect(segments, params) ?? listRedirect(segments, params) ?? channelPath(segments);
}
