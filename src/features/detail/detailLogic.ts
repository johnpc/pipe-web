import type { Chapter, StreamResponse } from '../../core/api/types';
import { channelIdFrom } from '../../core/api/ids';
import type { MediaItem } from '../../core/library/models';

export type DetailKind = 'playable' | 'live' | 'premiere' | 'unavailable';

/** pipe #77: premieres, live and unavailable videos get their own page treatment. */
export function detailKind(s: StreamResponse, now = Date.now()): DetailKind {
  if (s.livestream) return 'live';
  const playable = Boolean(s.hls) || s.audioStreams.length > 0 || s.videoStreams.length > 0;
  if (playable) return 'playable';
  return s.uploadDate && Date.parse(s.uploadDate) > now ? 'premiere' : 'unavailable';
}

/** A stream response as a queue item (what "Play" on the detail page enqueues). */
export function itemFromStreams(videoId: string, s: StreamResponse): MediaItem {
  const premiere = detailKind(s) === 'premiere' && s.uploadDate ? Date.parse(s.uploadDate) : null;
  return {
    videoId,
    title: s.title,
    artist: s.uploader,
    channelId: channelIdFrom(s.uploaderUrl),
    thumbnail: s.thumbnailUrl,
    duration: s.livestream ? -1 : s.duration,
    uploaded: null,
    uploadedDate: s.uploadDate ?? null,
    isLive: s.livestream === true,
    isShort: false,
    premiereAt: premiere,
  };
}

/** The chapter the playhead is in (pipe's ChaptersLogic.current). */
export function currentChapter(chapters: Chapter[], time: number): Chapter | null {
  let found: Chapter | null = null;
  for (const c of chapters) if (c.start <= time) found = c;
  return found;
}
