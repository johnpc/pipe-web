import type { RelatedStream } from '../api/types';
import { channelIdFrom, videoIdFrom } from '../api/ids';
import { parseUtcMinute } from '../format/time';

/** What every list, the queue and history carry about a video. */
export interface MediaItem {
  videoId: string;
  title: string;
  artist: string;
  channelId: string | null;
  thumbnail: string;
  duration: number;
  uploaded: number | null;
  uploadedDate: string | null;
  isLive: boolean;
  isShort: boolean;
  /** A premiere's scheduled start (epoch ms). Optional: items persisted before this field lack it. */
  premiereAt?: number | null;
}

/**
 * pipe's StreamStatus: Piped marks live streams AND premieres with `duration: -1`; a premiere
 * also carries its start as a UTC "yyyy-MM-dd HH:mm" `uploadedDate`, a live stream carries none.
 */
export function mediaItemFrom(s: RelatedStream): MediaItem {
  const premiereAt = s.duration < 0 ? parseUtcMinute(s.uploadedDate) : null;
  return {
    videoId: videoIdFrom(s.url),
    title: s.title,
    artist: s.uploaderName ?? '',
    channelId: channelIdFrom(s.uploaderUrl),
    thumbnail: s.thumbnail,
    duration: s.duration,
    uploaded: s.uploaded ?? null,
    uploadedDate: s.uploadedDate ?? null,
    isLive: s.duration < 0 && premiereAt === null && s.isShort !== true,
    isShort: s.isShort === true,
    premiereAt,
  };
}

/** The premiere start when the item is an upcoming premiere, else null. */
export function premiereOf(item: MediaItem): number | null {
  return item.premiereAt ?? null;
}

export interface FollowedChannel {
  id: string;
  name: string;
  thumbnail: string;
}

export interface SavedPlaylist {
  id: string;
  name: string;
  thumbnail: string;
  uploader: string;
}

export interface Position {
  seconds: number;
  duration: number;
  completed: boolean;
  updatedAt: number;
}

export interface RecentItem extends MediaItem {
  watchedAt: number;
}
