import { useState } from 'react';
import { piped } from '../../core/api/piped';
import { useInstance } from '../../core/api/queries';
import type { ChannelResponse, RelatedStream } from '../../core/api/types';

export interface ChannelPages {
  extra: RelatedStream[];
  hasMore: boolean;
  loading: boolean;
  loadMore: () => void;
}

/** "Load more" over Piped's nextpage token. */
export function useChannelPages(channel: ChannelResponse): ChannelPages {
  const base = useInstance();
  const [extra, setExtra] = useState<RelatedStream[]>([]);
  const [next, setNext] = useState<string | null>(channel.nextpage ?? null);
  const [loading, setLoading] = useState(false);
  const loadMore = (): void => {
    if (!next || loading) return;
    setLoading(true);
    piped
      .channelNextPage(base, channel.id, next)
      .then((page) => {
        setExtra((e) => [...e, ...page.content]);
        setNext(page.nextpage ?? null);
      })
      .catch(() => setNext(null))
      .finally(() => setLoading(false));
  };
  return { extra, hasMore: next !== null, loading, loadMore };
}
