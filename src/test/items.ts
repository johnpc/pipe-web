// Small factories for library models used across component tests.
import type { MediaItem, Position, RecentItem } from '../core/library/models';

export function mediaItem(id: string, over: Partial<MediaItem> = {}): MediaItem {
  return {
    videoId: id,
    title: `Title ${id}`,
    artist: `Artist ${id}`,
    channelId: `UC${id}`,
    thumbnail: `https://img.test/${id}.jpg`,
    duration: 300,
    uploaded: null,
    uploadedDate: '2 days ago',
    isLive: false,
    isShort: false,
    ...over,
  };
}

export function recentItem(id: string, watchedAt = 1_000, over: Partial<RecentItem> = {}): RecentItem {
  return { ...mediaItem(id), watchedAt, ...over };
}

export function position(seconds: number, duration = 300, completed = false): Position {
  return { seconds, duration, completed, updatedAt: 1_000 };
}
