import type { ReactNode } from 'react';
import type { ChannelResponse } from '../../core/api/types';
import { useChannelTab } from '../../core/api/queries';
import { mediaItemFrom } from '../../core/library/models';
import { Button } from '../../core/ui/Button';
import { EmptyState, Skeleton } from '../../core/ui/States';
import { VideoList } from '../../core/ui/VideoList';
import { useChannelPages } from './useChannelPages';

/** The Videos tab (paginated via nextpage) or a secondary tab (shorts / live). */
export function ChannelVideos({
  channel,
  tabData,
}: {
  channel: ChannelResponse;
  tabData: string | null;
}): ReactNode {
  const tab = useChannelTab(tabData);
  const pages = useChannelPages(channel);
  if (tabData !== null) {
    if (tab.isPending) return <Skeleton rows={3} />;
    const items = (tab.data?.content ?? []).map(mediaItemFrom);
    return items.length === 0 ? (
      <EmptyState icon="video" title="Nothing here yet" />
    ) : (
      <VideoList items={items} showArtist={false} />
    );
  }
  const items = [...channel.relatedStreams, ...pages.extra].map(mediaItemFrom);
  return (
    <>
      {items.length === 0 ? (
        <EmptyState icon="video" title="No videos" />
      ) : (
        <VideoList items={items} showArtist={false} label="Channel videos" />
      )}
      {pages.hasMore ? (
        <div className="flex justify-center pb-6">
          <Button onClick={pages.loadMore} disabled={pages.loading}>
            {pages.loading ? 'Loading…' : 'Load more'}
          </Button>
        </div>
      ) : null}
    </>
  );
}
