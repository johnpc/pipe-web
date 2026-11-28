import { useState, type Dispatch, type SetStateAction } from 'react';
import { pipedFailover, type Instances } from '../../core/api/failover';
import { useInstances } from '../../core/api/queryHelpers';
import type { ChannelResponse, RelatedStream } from '../../core/api/types';
import { failed, initialPages, received, startLoading, tokenToLoad, type Pages } from './pagination';

export interface ChannelPages {
  extra: RelatedStream[];
  hasMore: boolean;
  loading: boolean;
  loadMore: () => void;
}

function fetchMore(
  base: Instances,
  id: string,
  pages: Pages,
  setPages: Dispatch<SetStateAction<Pages>>,
): void {
  const token = tokenToLoad(pages);
  if (!token) return;
  setPages(startLoading);
  pipedFailover.channelNextPage(base, id, token).then(
    (page) => setPages((s) => received(s, page)),
    () => setPages(failed),
  );
}

/** "Load more" over Piped's nextpage token (see pagination.ts). */
export function useChannelPages(channel: ChannelResponse): ChannelPages {
  const base = useInstances();
  const [pages, setPages] = useState<Pages>(() => initialPages(channel.nextpage));
  return {
    extra: pages.items,
    hasMore: pages.page.kind !== 'exhausted',
    loading: pages.page.kind === 'loading',
    loadMore: () => fetchMore(base, channel.id, pages, setPages),
  };
}
