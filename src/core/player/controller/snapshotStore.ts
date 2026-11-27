// The persisted half of the controller: the snapshot store mirrors queue, mode, rate,
// position and audio prefs into Web Storage, and restores them on creation.
import { createStore, type Store } from '../../store/store';
import type { ControllerDeps } from './deps';
import { playerKv, type PersistedPlayer } from './persistence';
import type { PlayerSnapshot } from './playerState';
import { restoreSnapshot } from './restore';

const persisted = (s: PlayerSnapshot): PersistedPlayer => ({
  items: s.queue.items,
  index: s.queue.index,
  videoMode: s.videoMode,
  rate: s.rate,
  position: s.currentTime,
  volume: s.volume,
  muted: s.muted,
});

/** Volume, mute and speed survive a reload; the element learns them when the UI binds. */
export function applyAudioPrefs(deps: ControllerDeps, s: PlayerSnapshot): void {
  deps.engine.setVolume(s.volume);
  deps.engine.setMuted(s.muted);
  deps.engine.setRate(s.rate);
}

/** The snapshot store: restored from the persisted queue on creation, mirrored back on every change. */
export function createSnapshotStore(deps: ControllerDeps): Store<PlayerSnapshot> {
  const kv = playerKv(deps.storage);
  return createStore<PlayerSnapshot>({
    get: () => restoreSnapshot(kv.get(), deps),
    set: (s) => kv.set(persisted(s)),
    clear: kv.clear,
  });
}
