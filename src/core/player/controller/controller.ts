// The player: owns the snapshot store, feeds events through the lifecycle
// reducer, performs effects, and exposes the actions the UI calls. React only
// subscribes to `state` (useStore) and calls these methods.
import { createStore, type Store } from '../../store/store';
import { reduce, type LifecycleEffect, type LifecycleEvent } from '../domain/lifecycle';
import { isActive } from '../domain/phase';
import type { ControllerDeps } from './deps';
import { perform, type EffectContext } from './effects';
import { bindEngine } from './engineBridge';
import { playerKv, type PersistedPlayer } from './persistence';
import { phaseOf, type PlayerSnapshot } from './playerState';
import { createQueueActions, type QueueActions } from './queueActions';
import { restoreSnapshot } from './restore';
import { createSessionCommands, type SessionCommands } from './sessionCommands';
import { createTransportActions, type TransportActions } from './transportActions';

export interface PlayerController extends QueueActions, TransportActions {
  state: Store<PlayerSnapshot>;
  /** The engine's media element; views mount it where the picture should show. */
  element: HTMLMediaElement;
  togglePlayPause(): void;
  pause(): void;
  resume(): void;
  stop(): void;
  clearSkipToast(): void;
  /** Decoded video frames so far (−1 when unknown). */
  videoFrames(): number;
  /** Starts listening to the engine; returns the unbind. Called from the provider's effect (StrictMode-safe). */
  bind(): () => void;
}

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
function applyAudioPrefs(deps: ControllerDeps, s: PlayerSnapshot): void {
  deps.engine.setVolume(s.volume);
  deps.engine.setMuted(s.muted);
  deps.engine.setRate(s.rate);
}

/** The snapshot store: restored from the persisted queue on creation, mirrored back on every change. */
function createSnapshotStore(deps: ControllerDeps): Store<PlayerSnapshot> {
  const kv = playerKv(deps.storage);
  return createStore<PlayerSnapshot>({
    get: () => restoreSnapshot(kv.get(), deps),
    set: (s) => kv.set(persisted(s)),
    clear: kv.clear,
  });
}

/** Runs one event through the reducer and publishes the new lifecycle; returns what to perform. */
function applyEvent(state: Store<PlayerSnapshot>, e: LifecycleEvent): LifecycleEffect[] {
  const { state: next, effects } = reduce(state.get().lifecycle, e);
  state.set((s) => ({ ...s, lifecycle: next }));
  return effects;
}

/** Dispatch, the session commands and the effect context all refer to one another; this ties the knot. */
function wire(
  deps: ControllerDeps,
  state: Store<PlayerSnapshot>,
): { ctx: EffectContext; session: SessionCommands } {
  const dispatch = (e: LifecycleEvent): void => {
    for (const effect of applyEvent(state, e)) perform(ctx, effect);
  };
  const session = createSessionCommands(deps, state, dispatch);
  const ctx: EffectContext = { deps, state, dispatch, advance: session.advance };
  return { ctx, session };
}

function playbackCommands(
  state: Store<PlayerSnapshot>,
  session: SessionCommands,
  dispatch: EffectContext['dispatch'],
): Pick<PlayerController, 'pause' | 'resume' | 'stop' | 'togglePlayPause'> {
  const pause = (): void => dispatch({ type: 'pause' });
  return {
    pause,
    resume: session.resume,
    stop: session.stop,
    togglePlayPause: () => (isActive(phaseOf(state.get())) ? pause() : session.resume()),
  };
}

export function createPlayerController(deps: ControllerDeps): PlayerController {
  const state = createSnapshotStore(deps);
  const { ctx, session } = wire(deps, state);
  return {
    ...createQueueActions(state, session.playIndex, session.load),
    ...createTransportActions(deps, state, session.playIndex, session.load),
    ...playbackCommands(state, session, ctx.dispatch),
    state,
    element: deps.engine.element,
    clearSkipToast: () => state.set((s) => ({ ...s, lastSkip: null })),
    videoFrames: () => deps.engine.videoFrames(),
    bind: () => {
      applyAudioPrefs(deps, state.get());
      return bindEngine({ deps, state, dispatch: ctx.dispatch, stopForSleep: session.stop });
    },
  };
}
