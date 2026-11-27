import { useEffect } from 'react';
import type { PlayerController } from '../controller/controller';
import { bindMediaSession } from './mediaSessionBinding';

export function useMediaSession(controller: PlayerController): void {
  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      !('mediaSession' in navigator) ||
      typeof MediaMetadata === 'undefined'
    )
      return;
    return bindMediaSession(controller, navigator.mediaSession, (init) => new MediaMetadata(init));
  }, [controller]);
}
