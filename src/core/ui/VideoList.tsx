import type { ReactNode } from 'react';
import type { MediaItem } from '../library/models';
import { VideoRow } from './VideoRow';

/** Rows likely above the fold load their thumbnails at once; the rest stay lazy. */
export const EAGER_ROWS = 8;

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
      {items.map((item, index) => (
        <VideoRow
          key={item.videoId}
          item={item}
          eager={index < EAGER_ROWS}
          {...(playOnTap !== undefined ? { playOnTap } : {})}
          {...(showArtist !== undefined ? { showArtist } : {})}
        />
      ))}
    </ul>
  );
}
