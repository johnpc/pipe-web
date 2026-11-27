import type { PlaylistResponse } from '../../core/api/types';
import { mediaItemFrom, type MediaItem, type SavedPlaylist } from '../../core/library/models';

/** Rows Piped sometimes pads with malformed entries (no title) are dropped, as in pipe. */
export function playlistItems(p: PlaylistResponse): MediaItem[] {
  return p.relatedStreams.filter((r) => typeof r.title === 'string').map(mediaItemFrom);
}

export function savedPlaylistFrom(id: string, p: PlaylistResponse, art: string): SavedPlaylist {
  return { id, name: p.name, thumbnail: art, uploader: p.uploader ?? '' };
}
