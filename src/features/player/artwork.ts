import type { PlayerSnapshot } from '../../core/player/controller/playerState';

/**
 * In video mode the picture surface shows the artwork until the engine has a frame:
 * a restored session (nothing loaded yet) or an item still resolving/loading.
 */
export function showsArtwork(s: PlayerSnapshot): boolean {
  if (!s.videoMode) return true;
  const kind = s.lifecycle.phase.kind;
  return (
    s.lifecycle.generation === 0 ||
    kind === 'idle' ||
    kind === 'resolving' ||
    kind === 'loading' ||
    kind === 'failed'
  );
}
