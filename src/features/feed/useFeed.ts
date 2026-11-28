import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { pipedFailover as piped } from '../../core/api/failover';
import { useInstances } from '../../core/api/queries';
import { useLibrary } from '../../core/library/libraryContext';
import { mediaItemFrom, type MediaItem } from '../../core/library/models';
import { useStore } from '../../core/store/useStore';

export interface FeedData {
  items: MediaItem[];
  loading: boolean;
  /** Every channel failed (nothing to show) vs. some failed (show what we have). */
  allFailed: boolean;
  refetch: () => void;
  followingCount: number;
}

/** Fan-out fetch of every followed channel's uploads (pipe's FeedLoader.fetch). */
export function useFeed(): FeedData {
  const instances = useInstances();
  const base = instances.primary;
  const following = useStore(useLibrary().following);
  const queries = useQueries({
    queries: following.map((ch) => ({
      queryKey: ['channel', base, ch.id],
      queryFn: ({ signal }: { signal: AbortSignal }) => piped.channel(instances, ch.id, { signal }),
      enabled: base !== '',
      staleTime: 5 * 60_000,
    })),
  });
  const items = useMemo(
    () => queries.flatMap((q) => (q.data ? q.data.relatedStreams.map(mediaItemFrom) : [])),
    [queries],
  );
  const loading = queries.some((q) => q.isPending) && items.length === 0;
  const allFailed = following.length > 0 && queries.every((q) => q.isError);
  return {
    items,
    loading,
    allFailed,
    refetch: () => queries.forEach((q) => void q.refetch()),
    followingCount: following.length,
  };
}
