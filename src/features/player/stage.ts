// @stateMachine('Video stage')
// The watch page can claim the picture for the video it shows ("the stage");
// otherwise the Now Playing column / sheet hosts it. One <video> exists, so
// exactly one surface may adopt it at a time.
import { memoryStore } from '../../core/store/store';
import type { Layout } from '../../core/ui/layout';
import type { PlayerSheet } from './playerUi';

export type Stage = { kind: 'none' } | { kind: 'watch'; videoId: string };

export const stage = memoryStore<Stage>({ kind: 'none' });

export type VideoHost = 'sheet' | 'stage' | 'column' | 'none';

/**
 * Where the one engine element shows: an expanded phone/tablet sheet wins (it covers the
 * page), then a stage showing the current item, then the desktop column. Phones with the
 * sheet collapsed show nothing (the mini bar has no picture).
 */
export function videoHost(
  layout: Layout,
  sheet: PlayerSheet,
  stage: Stage,
  currentVideoId: string | null,
): VideoHost {
  if (layout !== 'desktop' && sheet === 'expanded') return 'sheet';
  if (stage.kind === 'watch' && stage.videoId === currentVideoId) return 'stage';
  return layout === 'desktop' ? 'column' : 'none';
}

/** The surface inside the player body (sheet or column) shows the picture unless the stage has it. */
export function bodyShowsVideo(host: VideoHost): boolean {
  return host === 'sheet' || host === 'column';
}
