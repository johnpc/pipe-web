import { parseStartTime } from '../../app/youtubeUrls';

export interface WatchParams {
  videoId: string;
  /** Seconds to start at, from `t=` (YouTube's forms), or null. */
  startAt: number | null;
  /** The playlist to queue around the video, from `list=`, or null. */
  listId: string | null;
}

/** `/watch?v=<id>&t=1m30s&list=PL…` — the YouTube watch URL, exactly. */
export function parseWatchParams(search: string): WatchParams {
  const params = new URLSearchParams(search);
  return {
    videoId: params.get('v') ?? '',
    startAt: parseStartTime(params.get('t')),
    listId: params.get('list') || null,
  };
}
