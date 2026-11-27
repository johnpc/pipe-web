// Lock screen / Control Center / keyboard media keys via the Media Session API.
// Pure wiring over an injectable `MediaSession` so tests pass a fake.
import type { PlayerController } from '../controller/controller';
import { currentItem, type PlayerSnapshot } from '../controller/playerState';

export interface SessionLike {
  metadata: MediaMetadata | null;
  playbackState: MediaSessionPlaybackState;
  setActionHandler(action: MediaSessionAction, handler: MediaSessionActionHandler | null): void;
  setPositionState?(state?: MediaPositionState): void;
}

export const ACTIONS: MediaSessionAction[] = [
  'play',
  'pause',
  'seekbackward',
  'seekforward',
  'previoustrack',
  'nexttrack',
  'seekto',
  'stop',
];

export function handlers(
  c: PlayerController,
): Partial<Record<MediaSessionAction, MediaSessionActionHandler>> {
  return {
    play: () => c.resume(),
    pause: () => c.pause(),
    seekbackward: (d) => c.skip(-(d.seekOffset ?? 10)),
    seekforward: (d) => c.skip(d.seekOffset ?? 10),
    previoustrack: () => c.previous(),
    nexttrack: () => c.next(),
    seekto: (d) => {
      if (typeof d.seekTime === 'number') c.seek(d.seekTime);
    },
    stop: () => c.stop(),
  };
}

export function applySnapshot(
  session: SessionLike,
  snap: PlayerSnapshot,
  makeMetadata: (init: MediaMetadataInit) => MediaMetadata,
): void {
  const item = currentItem(snap);
  if (!item) {
    session.metadata = null;
    session.playbackState = 'none';
    return;
  }
  session.metadata = makeMetadata({
    title: item.title,
    artist: item.artist,
    artwork: item.thumbnail ? [{ src: item.thumbnail }] : [],
  });
  const kind = snap.lifecycle.phase.kind;
  session.playbackState =
    kind === 'playing' || kind === 'buffering' || kind === 'loading' ? 'playing' : 'paused';
  if (session.setPositionState && snap.duration > 0 && snap.currentTime <= snap.duration) {
    session.setPositionState({
      duration: snap.duration,
      position: snap.currentTime,
      playbackRate: snap.rate,
    });
  }
}

export function bindMediaSession(
  c: PlayerController,
  session: SessionLike,
  makeMetadata: (init: MediaMetadataInit) => MediaMetadata,
): () => void {
  const h = handlers(c);
  for (const a of ACTIONS) {
    try {
      session.setActionHandler(a, h[a] ?? null);
    } catch {
      // unsupported action on this browser
    }
  }
  const unsubscribe = c.state.subscribe(() => applySnapshot(session, c.state.get(), makeMetadata));
  applySnapshot(session, c.state.get(), makeMetadata);
  return (): void => {
    unsubscribe();
    for (const a of ACTIONS) {
      try {
        session.setActionHandler(a, null);
      } catch {
        // ignore
      }
    }
  };
}
