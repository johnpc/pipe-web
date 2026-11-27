import { reduce } from '../domain/lifecycle';
import * as Q from '../domain/queue';
import type { ControllerDeps } from './deps';
import type { PersistedPlayer } from './persistence';
import { INITIAL_SNAPSHOT, type PlayerSnapshot } from './playerState';

/** A previous session's queue comes back paused at its position; play fetches a fresh URL. */
export function restoreSnapshot(p: PersistedPlayer, deps: ControllerDeps): PlayerSnapshot {
  const queue = Q.replaceWith(p.items, p.index);
  const item = Q.current(queue);
  const lifecycle = item
    ? reduce(INITIAL_SNAPSHOT.lifecycle, { type: 'restored', item, startAt: p.position }).state
    : INITIAL_SNAPSHOT.lifecycle;
  return {
    ...INITIAL_SNAPSHOT,
    queue,
    lifecycle,
    videoMode: p.items.length > 0 ? p.videoMode : deps.settings().videoMode,
    rate: p.items.length > 0 ? p.rate : deps.settings().playbackRate,
    currentTime: p.position,
    volume: p.volume,
    muted: p.muted,
    duration: item?.duration ?? 0,
  };
}
