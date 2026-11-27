// Pure feed arrangement (port of pipe's FeedLoader.arrange + FeedLogic):
// merge every followed channel's uploads, newest first, optionally hiding watched.
import { premiereOf, type MediaItem, type Position } from '../../core/library/models';

export type FeedSort = 'newest' | 'oldest' | 'channel';

type Comparator = (a: MediaItem, b: MediaItem) => number;

const uploadedAt = (i: MediaItem): number => i.uploaded ?? 0;
const newestFirst: Comparator = (a, b) => uploadedAt(b) - uploadedAt(a);

const COMPARATORS: Record<FeedSort, Comparator> = {
  newest: newestFirst,
  oldest: (a, b) => uploadedAt(a) - uploadedAt(b),
  channel: (a, b) => a.artist.localeCompare(b.artist) || newestFirst(a, b),
};

/** Drops repeated ids (a video can sit in two channels' lists) and shorts. */
function dedupe(items: MediaItem[]): MediaItem[] {
  const seen = new Set<string>();
  return items.filter((i) => {
    if (seen.has(i.videoId) || i.isShort) return false;
    seen.add(i.videoId);
    return true;
  });
}

export function arrangeFeed(
  items: MediaItem[],
  sort: FeedSort,
  hideWatched: boolean,
  positions: Record<string, Position>,
): MediaItem[] {
  const unique = dedupe(items);
  const visible = hideWatched ? unique.filter((i) => positions[i.videoId]?.completed !== true) : unique;
  return [...visible].sort(COMPARATORS[sort]);
}

const isLiveOrUpcoming = (i: MediaItem): boolean => i.isLive || premiereOf(i) !== null;

/** Live streams and upcoming premieres share one section ahead of the uploads (pipe #78). */
export function splitLive(items: MediaItem[]): { live: MediaItem[]; uploads: MediaItem[] } {
  return {
    live: items.filter(isLiveOrUpcoming),
    uploads: items.filter((i) => !isLiveOrUpcoming(i)),
  };
}

export const FEED_SORTS: { value: FeedSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'channel', label: 'By channel' },
];
