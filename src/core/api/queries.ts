// react-query hooks for every server read. Keys include the instance so a
// change of instance never shows another server's cache; every call goes through
// the instance failover (src/core/api/failover.ts).
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useSettings } from '../settings/useSettings';
import { pipedFailover as piped } from './failover';
import { MINUTE, useInstance, useInstanceQuery, useInstances } from './queryHelpers';
import type {
  ChannelResponse,
  ChannelTabResponse,
  CommentsResponse,
  PlaylistResponse,
  PlaylistTabResponse,
  RelatedStream,
  SearchResponse,
  StreamResponse,
} from './types';

export { useInstance, useInstances };

export function useTrending(): UseQueryResult<RelatedStream[]> {
  const { trendingRegion } = useSettings().settings;
  return useInstanceQuery('trending', trendingRegion, piped.trending, 10 * MINUTE);
}

export function useSearch(q: string, filter = 'all'): UseQueryResult<SearchResponse> {
  const instances = useInstances();
  return useQuery({
    queryKey: ['search', instances.primary, q, filter],
    queryFn: ({ signal }) => piped.search(instances, q, filter, { signal }),
    enabled: instances.primary !== '' && q.trim() !== '',
    staleTime: 5 * MINUTE,
    placeholderData: (prev) => prev,
  });
}

export function useSuggestions(q: string): UseQueryResult<string[]> {
  return useInstanceQuery('suggestions', q.trim().length > 1 ? q : null, piped.suggestions);
}

export function useStreams(id: string | null): UseQueryResult<StreamResponse> {
  return useInstanceQuery('streams', id, piped.streams);
}

export function useChannel(id: string | null): UseQueryResult<ChannelResponse> {
  return useInstanceQuery('channel', id, piped.channel);
}

export function useChannelTab(data: string | null): UseQueryResult<ChannelTabResponse> {
  return useInstanceQuery('channelTab', data, piped.channelTab);
}

export function useChannelPlaylists(data: string | null): UseQueryResult<PlaylistTabResponse> {
  return useInstanceQuery('channelPlaylists', data, piped.channelPlaylists);
}

export function usePlaylist(id: string | null): UseQueryResult<PlaylistResponse> {
  return useInstanceQuery('playlist', id, piped.playlist);
}

export function useComments(id: string | null): UseQueryResult<CommentsResponse> {
  return useInstanceQuery('comments', id, piped.comments);
}
