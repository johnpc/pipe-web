import type { ReactNode } from 'react';
import type { MediaItem } from '../../core/library/models';
import { VideoList } from '../../core/ui/VideoList';
import { splitLive } from './feedLogic';

function Heading({ children }: { children: ReactNode }): ReactNode {
  return <h2 className="px-4 pt-3 pb-1 text-sm font-semibold text-muted">{children}</h2>;
}

/** Live & upcoming (when any) above the uploads. */
export function FeedLists({ items }: { items: MediaItem[] }): ReactNode {
  const { live, uploads } = splitLive(items);
  if (live.length === 0) return <VideoList items={uploads} playOnTap label="Feed" />;
  return (
    <>
      <Heading>Live &amp; upcoming</Heading>
      <VideoList items={live} playOnTap label="Live and upcoming" />
      <Heading>Uploads</Heading>
      <VideoList items={uploads} playOnTap label="Feed" />
    </>
  );
}
