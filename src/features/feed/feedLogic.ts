// Pure feed arrangement (port of pipe's FeedLoader.arrange + FeedLogic):
// merge every followed channel's uploads, newest first, optionally hiding watched.
import type { Position } from '../../core/library/models';
import type { MediaItem } from '../../core/library/models';

export type FeedSort = 'newest' | 'oldest' | 'channel';

export function arrangeFeed(
  items: MediaItem[],
  sort: FeedSort,
  hideWatched: boolean,
  positions: Record<string, Position>,
): MediaItem[] {
  const seen = new Set<string>();
  const unique = items.filter((i) => {
    if (seen.has(i.videoId) || i.isShort) return false;
    seen.add(i.videoId);
    return true;
  });
  const visible = hideWatched ? unique.filter((i) => positions[i.videoId]?.completed !== true) : unique;
  return [...visible].sort(comparator(sort));
}

function comparator(sort: FeedSort): (a: MediaItem, b: MediaItem) => number {
  if (sort === 'oldest') return (a, b) => (a.uploaded ?? 0) - (b.uploaded ?? 0);
  if (sort === 'channel')
    return (a, b) => a.artist.localeCompare(b.artist) || (b.uploaded ?? 0) - (a.uploaded ?? 0);
  return (a, b) => (b.uploaded ?? 0) - (a.uploaded ?? 0);
}

/** Live and upcoming items are shown in their own section, ahead of the uploads (pipe #78). */
export function splitLive(items: MediaItem[]): { live: MediaItem[]; uploads: MediaItem[] } {
  return { live: items.filter((i) => i.isLive), uploads: items.filter((i) => !i.isLive) };
}

export const FEED_SORTS: { value: FeedSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'channel', label: 'By channel' },
];
