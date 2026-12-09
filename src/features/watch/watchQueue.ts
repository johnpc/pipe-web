import type { PlaylistResponse } from '../../core/api/types';
import { mediaItemFrom, type MediaItem } from '../../core/library/models';
import type { DetailKind } from '../detail/detailLogic';

export interface WatchQueue {
  items: MediaItem[];
  index: number;
}

/** The playlist around the video when it is in it (`list=`), else the video alone. */
export function queueFor(item: MediaItem, playlist: PlaylistResponse | undefined): WatchQueue {
  const items = (playlist?.relatedStreams ?? []).map(mediaItemFrom);
  const index = items.findIndex((i) => i.videoId === item.videoId);
  return index >= 0 ? { items, index } : { items: [item], index: 0 };
}

/** Only playable and live videos start; premieres and unavailable ones show their notice. */
export function startsPlayback(kind: DetailKind): boolean {
  return kind === 'playable' || kind === 'live';
}
