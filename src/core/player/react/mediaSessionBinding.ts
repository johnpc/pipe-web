// Lock screen / Control Center / keyboard media keys via the Media Session API.
// Pure wiring over an injectable `MediaSession` so tests pass a fake.
import type { MediaItem } from '../../library/models';
import type { PlayerController } from '../controller/controller';
import { currentItem, type PlayerSnapshot } from '../controller/playerState';
import { isActive } from '../domain/phase';

export interface SessionLike {
  metadata: MediaMetadata | null;
  playbackState: MediaSessionPlaybackState;
  setActionHandler(action: MediaSessionAction, handler: MediaSessionActionHandler | null): void;
  setPositionState?(state?: MediaPositionState): void;
}

type Handlers = Partial<Record<MediaSessionAction, MediaSessionActionHandler>>;
type MakeMetadata = (init: MediaMetadataInit) => MediaMetadata;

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

export function handlers(c: PlayerController): Handlers {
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

const metadataFor = (item: MediaItem): MediaMetadataInit => ({
  title: item.title,
  artist: item.artist,
  artwork: item.thumbnail ? [{ src: item.thumbnail }] : [],
});

function publishPosition(session: SessionLike, snap: PlayerSnapshot): void {
  if (session.setPositionState && snap.duration > 0 && snap.currentTime <= snap.duration) {
    session.setPositionState({
      duration: snap.duration,
      position: snap.currentTime,
      playbackRate: snap.rate,
    });
  }
}

export function applySnapshot(session: SessionLike, snap: PlayerSnapshot, makeMetadata: MakeMetadata): void {
  const item = currentItem(snap);
  if (!item) {
    session.metadata = null;
    session.playbackState = 'none';
    return;
  }
  session.metadata = makeMetadata(metadataFor(item));
  session.playbackState = isActive(snap.lifecycle.phase) ? 'playing' : 'paused';
  publishPosition(session, snap);
}

/** Installs the handlers for every action; an empty map clears them. Browsers throw on actions they lack. */
function setHandlers(session: SessionLike, h: Handlers): void {
  for (const a of ACTIONS) {
    try {
      session.setActionHandler(a, h[a] ?? null);
    } catch {
      // unsupported action on this browser
    }
  }
}

export function bindMediaSession(
  c: PlayerController,
  session: SessionLike,
  makeMetadata: MakeMetadata,
): () => void {
  setHandlers(session, handlers(c));
  const publish = (): void => applySnapshot(session, c.state.get(), makeMetadata);
  const unsubscribe = c.state.subscribe(publish);
  publish();
  return (): void => {
    unsubscribe();
    setHandlers(session, {});
  };
}
