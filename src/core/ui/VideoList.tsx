import type { ReactNode } from 'react';
import type { MediaItem } from '../library/models';
import { VideoRow } from './VideoRow';

export function VideoList({
  items,
  playOnTap,
  showArtist,
  label,
}: {
  items: MediaItem[];
  playOnTap?: boolean;
  showArtist?: boolean;
  label?: string;
}): ReactNode {
  return (
    <ul className="flex flex-col gap-1 px-2 pb-4" aria-label={label}>
      {items.map((item) => (
        <VideoRow
          key={item.videoId}
          item={item}
          {...(playOnTap !== undefined ? { playOnTap } : {})}
          {...(showArtist !== undefined ? { showArtist } : {})}
        />
      ))}
    </ul>
  );
}
