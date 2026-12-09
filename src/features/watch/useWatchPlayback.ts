import { useCallback, useEffect } from 'react';
import { usePlaylist } from '../../core/api/queries';
import type { PlaylistResponse } from '../../core/api/types';
import type { MediaItem } from '../../core/library/models';
import { currentItem } from '../../core/player/controller/playerState';
import { isActive } from '../../core/player/domain/phase';
import { usePlayerController } from '../../core/player/react/playerContext';
import type { PlayerController } from '../../core/player/controller/controller';
import type { DetailKind } from '../detail/detailLogic';
import { stage } from '../player/stage';
import { queueFor, startsPlayback } from './watchQueue';

export interface WatchPlayback {
  /** Start this video here (the poster's play button). */
  play: () => void;
}

/** The watch page owns the picture for its video while it is mounted (see stage.ts). */
function useStageClaim(videoId: string): void {
  useEffect(() => {
    stage.set({ kind: 'watch', videoId });
    return (): void => stage.set({ kind: 'none' });
  }, [videoId]);
}

/**
 * Opening a watch page is asking to watch: a new video starts in video mode (from `t=` when
 * given); the same video, already playing as audio, switches to its picture; a paused or
 * restored session is left alone until the viewer presses play.
 */
function autoplay(controller: PlayerController, videoId: string, play: () => void): void {
  const s = controller.state.get();
  if (currentItem(s)?.videoId !== videoId) play();
  else if (!s.videoMode && isActive(s.lifecycle.phase)) controller.setVideoMode(true);
}

/** "Play from here": the video (inside its playlist when known) in video mode, from `t=` when given. */
function usePlayFromHere(
  item: MediaItem,
  playlist: PlaylistResponse | undefined,
  startAt: number | null,
): () => void {
  const controller = usePlayerController();
  return useCallback((): void => {
    const q = queueFor(item, playlist);
    controller.playNow(q.items, q.index, { videoMode: true, ...(startAt !== null ? { startAt } : {}) });
  }, [controller, item, playlist, startAt]);
}

export function useWatchPlayback(
  item: MediaItem,
  kind: DetailKind,
  startAt: number | null,
  listId: string | null,
): WatchPlayback {
  const controller = usePlayerController();
  const playlist = usePlaylist(listId);
  useStageClaim(item.videoId);
  const play = usePlayFromHere(item, playlist.data, startAt);
  // Wait for the playlist (or its failure) so the queue is right the first time.
  const ready = listId === null || !playlist.isPending;
  useEffect(() => {
    if (ready && startsPlayback(kind)) autoplay(controller, item.videoId, play);
    // Runs once per video once its queue is known; later `play` identities must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, kind, item.videoId, controller]);
  return { play };
}
