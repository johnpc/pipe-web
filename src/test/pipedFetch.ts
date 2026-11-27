// A fetch stub that answers Piped URLs from the acceptance fixtures, so a
// screen renders against the same data the Playwright suite sees.
import { vi, type Mock } from 'vitest';
import type {
  ChannelResponse,
  ChannelTabResponse,
  CommentsResponse,
  PlaylistResponse,
  PlaylistTabResponse,
  RelatedStream,
  SearchResponse,
  StreamResponse,
} from '../core/api/types';
import channel from '../../e2e/fixtures/piped/Fixtures/channel.json';
import channelPlaylistTab from '../../e2e/fixtures/piped/Fixtures/channelPlaylistTab.json';
import channelTab from '../../e2e/fixtures/piped/Fixtures/channelTab.json';
import comments from '../../e2e/fixtures/piped/Fixtures/comments.json';
import playlist from '../../e2e/fixtures/piped/Fixtures/playlist.json';
import search from '../../e2e/fixtures/piped/Fixtures/search.json';
import streams from '../../e2e/fixtures/piped/Fixtures/streams.json';
import trending from '../../e2e/fixtures/piped/Fixtures/trending.json';

export const FIXTURE_INSTANCE = 'https://piped.fixture.test';

export const fixtures = {
  channel: channel as ChannelResponse,
  channelPlaylistTab: channelPlaylistTab as PlaylistTabResponse,
  channelTab: channelTab as ChannelTabResponse,
  comments: comments as CommentsResponse,
  playlist: playlist as PlaylistResponse,
  search: search as unknown as SearchResponse,
  streams: streams as StreamResponse,
  trending: trending as RelatedStream[],
};

export const SPONSOR_SEGMENTS = [
  { category: 'sponsor', actionType: 'skip', segment: [5, 9], UUID: 'fixture-1' },
];

function suggestionsFor(url: URL): string[] {
  const q = (url.searchParams.get('query') ?? '').toLowerCase();
  const titles = fixtures.search.items.flatMap((i) => (i.type === 'stream' ? [i.title] : []));
  return titles.filter((t) => q !== '' && t.toLowerCase().includes(q)).slice(0, 8);
}

const TYPE_FOR_FILTER: Record<string, string> = {
  videos: 'stream',
  channels: 'channel',
  playlists: 'playlist',
};

/** Mirrors the fake server: `filter=videos|channels|playlists` narrows the mixed fixture. */
function searchFor(url: URL): SearchResponse {
  const wanted = TYPE_FOR_FILTER[url.searchParams.get('filter') ?? 'all'];
  if (!wanted) return fixtures.search;
  return { ...fixtures.search, items: fixtures.search.items.filter((i) => i.type === wanted) };
}

const ROUTES: [RegExp, (url: URL) => unknown][] = [
  [/^\/api\/skipSegments/, () => SPONSOR_SEGMENTS],
  [/^\/suggestions/, suggestionsFor],
  [/^\/search/, searchFor],
  [/^\/trending/, () => fixtures.trending],
  [
    /^\/channels\/tabs/,
    (url) =>
      (url.searchParams.get('data') ?? '').includes('playlist')
        ? fixtures.channelPlaylistTab
        : fixtures.channelTab,
  ],
  [/^\/nextpage\//, () => ({ content: [], nextpage: null })],
  [/^\/channel\//, () => fixtures.channel],
  [/^\/playlists\//, () => fixtures.playlist],
  [/^\/comments\//, () => fixtures.comments],
  [/^\/streams\//, () => fixtures.streams],
  [/^\/healthz$/, () => ({ ok: true })],
];

/** The fixture body for a Piped URL, or undefined when the fake server would 404. */
export function fixtureFor(url: URL): unknown {
  return ROUTES.find(([re]) => re.test(url.pathname))?.[1](url);
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

export type FetchStub = Mock<(input: string | URL | Request, init?: RequestInit) => Promise<Response>>;

function urlOf(input: string | URL | Request): URL {
  if (typeof input === 'string') return new URL(input);
  return input instanceof URL ? input : new URL(input.url);
}

/**
 * Replaces global fetch for the test: `override` may answer a URL first (return
 * undefined to fall through to the fixtures); unknown paths answer 404.
 */
export function stubPipedFetch(override?: (url: URL) => Response | undefined): FetchStub {
  const stub: FetchStub = vi.fn(async (input: string | URL | Request): Promise<Response> => {
    const url = urlOf(input);
    const custom = override?.(url);
    if (custom) return custom;
    const body = fixtureFor(url);
    return body === undefined ? jsonResponse({ error: 'Not found' }, 404) : jsonResponse(body);
  });
  vi.stubGlobal('fetch', stub);
  return stub;
}

/** Every request fails as if the instance were unreachable. */
export function stubOfflineFetch(): FetchStub {
  const stub: FetchStub = vi.fn(async (): Promise<Response> => {
    throw new TypeError('Failed to fetch');
  });
  vi.stubGlobal('fetch', stub);
  return stub;
}
