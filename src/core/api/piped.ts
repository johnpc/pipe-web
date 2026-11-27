// Typed calls over fetchJson. Each takes the instance base so react-query keys
// can include it and a change of instance drops the cache naturally.
import { fetchJson, PipedError, type ClientDeps } from './client';
import { endpoints, sponsorSegmentsUrl } from './endpoints';
import type {
  ChannelResponse,
  ChannelTabResponse,
  CommentsResponse,
  PlaylistResponse,
  PlaylistTabResponse,
  RelatedStream,
  SearchResponse,
  SponsorSegment,
  StreamResponse,
} from './types';

function requireBase(base: string): string {
  if (base === '') throw new PipedError('no-instance', 'No Piped instance configured');
  return base;
}

export const piped = {
  search: (base: string, q: string, filter = 'all', d?: ClientDeps): Promise<SearchResponse> =>
    fetchJson(endpoints.search(requireBase(base), q, filter), d),
  suggestions: (base: string, q: string, d?: ClientDeps): Promise<string[]> =>
    fetchJson(endpoints.suggestions(requireBase(base), q), d),
  trending: (base: string, region: string, d?: ClientDeps): Promise<RelatedStream[]> =>
    fetchJson(endpoints.trending(requireBase(base), region), d),
  streams: (base: string, id: string, d?: ClientDeps): Promise<StreamResponse> =>
    fetchJson(endpoints.streams(requireBase(base), id), d),
  channel: (base: string, id: string, d?: ClientDeps): Promise<ChannelResponse> =>
    fetchJson(endpoints.channel(requireBase(base), id), d),
  channelTab: (base: string, data: string, d?: ClientDeps): Promise<ChannelTabResponse> =>
    fetchJson(endpoints.channelTab(requireBase(base), data), d),
  channelPlaylists: (base: string, data: string, d?: ClientDeps): Promise<PlaylistTabResponse> =>
    fetchJson(endpoints.channelTab(requireBase(base), data), d),
  channelNextPage: (base: string, id: string, next: string, d?: ClientDeps): Promise<ChannelTabResponse> =>
    fetchJson(endpoints.channelNextPage(requireBase(base), id, next), d),
  playlist: (base: string, id: string, d?: ClientDeps): Promise<PlaylistResponse> =>
    fetchJson(endpoints.playlist(requireBase(base), id), d),
  comments: (base: string, id: string, d?: ClientDeps): Promise<CommentsResponse> =>
    fetchJson(endpoints.comments(requireBase(base), id), d),
};

/** Best-effort: SponsorBlock 404s when a video has no segments; any failure = none. */
export async function sponsorSegments(
  sponsorBase: string,
  videoId: string,
  d?: ClientDeps,
): Promise<SponsorSegment[]> {
  try {
    const body = await fetchJson<unknown>(sponsorSegmentsUrl(sponsorBase, videoId), d);
    return Array.isArray(body) ? (body as SponsorSegment[]) : [];
  } catch {
    return [];
  }
}
