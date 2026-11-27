import type { RelatedStream } from '../api/types';
import { channelIdFrom, videoIdFrom } from '../api/ids';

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
}

export function mediaItemFrom(s: RelatedStream): MediaItem {
  return {
    videoId: videoIdFrom(s.url),
    title: s.title,
    artist: s.uploaderName ?? '',
    channelId: channelIdFrom(s.uploaderUrl),
    thumbnail: s.thumbnail,
    duration: s.duration,
    uploaded: s.uploaded ?? null,
    uploadedDate: s.uploadedDate ?? null,
    isLive: s.duration < 0 && !s.isShort,
    isShort: s.isShort === true,
  };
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
