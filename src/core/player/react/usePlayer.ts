import { useStore } from '../../store/useStore';
import type { PlayerController } from '../controller/controller';
import { currentItem, type PlayerSnapshot } from '../controller/playerState';
import { intendsToPlay, type PlaybackPhase } from '../domain/lifecycle';
import type { MediaItem } from '../../library/models';
import { usePlayerController } from './playerContext';

export interface PlayerView {
  controller: PlayerController;
  snapshot: PlayerSnapshot;
  item: MediaItem | null;
  phase: PlaybackPhase;
  /** pipe's `isPlaying`: the user intends playback (true while loading too). */
  isPlaying: boolean;
  isBuffering: boolean;
}

export function usePlayer(): PlayerView {
  const controller = usePlayerController();
  const snapshot = useStore(controller.state);
  const phase = snapshot.lifecycle.phase;
  return {
    controller,
    snapshot,
    item: currentItem(snapshot),
    phase,
    isPlaying: intendsToPlay(phase),
    isBuffering: phase.kind === 'buffering' || phase.kind === 'loading' || phase.kind === 'resolving',
  };
}
