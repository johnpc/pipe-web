import { useStore } from '../../core/store/useStore';
import { useLayout } from '../../core/ui/useMediaQuery';
import { useNowPlayingId } from '../../core/ui/useNowPlaying';
import { playerSheet } from './playerUi';
import { stage, videoHost, type VideoHost } from './stage';

/** Which surface hosts the picture right now (see stage.ts). */
export function useVideoHost(): VideoHost {
  return videoHost(useLayout(), useStore(playerSheet), useStore(stage), useNowPlayingId());
}
