import type { ReactNode } from 'react';
import type { MediaItem } from '../../core/library/models';
import { VideoList } from '../../core/ui/VideoList';
import { splitLive } from './feedLogic';

function Heading({ children }: { children: ReactNode }): ReactNode {
  return <h2 className="px-4 pt-3 pb-1 text-sm font-semibold text-muted">{children}</h2>;
}

/** Live & upcoming (when any) above the latest uploads from followed channels. */
export function FeedLists({ items }: { items: MediaItem[] }): ReactNode {
  const { live, uploads } = splitLive(items);
  return (
    <>
      {live.length > 0 ? (
        <>
          <Heading>Live &amp; upcoming</Heading>
          <VideoList items={live} playOnTap label="Live and upcoming" />
        </>
      ) : null}
      <Heading>Latest from channels you follow</Heading>
      <VideoList items={uploads} playOnTap label="Feed" />
    </>
  );
}
