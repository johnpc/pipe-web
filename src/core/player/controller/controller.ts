// The player: owns the snapshot store, feeds events through the lifecycle
// reducer, performs effects, and exposes the actions the UI calls. React only
// subscribes to `state` (useStore) and calls these methods.
import type { Store } from '../../store/store';
import { applyAudioPrefs, createSnapshotStore } from './snapshotStore';
import { reduce, type LifecycleEffect, type LifecycleEvent } from '../domain/lifecycle';
import { isActive } from '../domain/phase';
import type { ControllerDeps } from './deps';
import { perform, type EffectContext } from './effects';
import { bindEngine } from './engineBridge';
import { phaseOf, type PlayerSnapshot } from './playerState';
import { createQueueActions, type QueueActions } from './queueActions';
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
  /** The last engine events, newest last — what a bug report or a failing CI step needs. */
  engineLog(): readonly string[];
  /** Starts listening to the engine; returns the unbind. Called from the provider's effect (StrictMode-safe). */
  bind(): () => void;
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

function diagnostics(
  deps: ControllerDeps,
  log: string[],
): Pick<PlayerController, 'videoFrames' | 'engineLog' | 'element'> {
  return { videoFrames: () => deps.engine.videoFrames(), engineLog: () => log, element: deps.engine.element };
}

interface Wired {
  ctx: EffectContext;
  session: SessionCommands;
}

/** Binding applies the persisted audio prefs, then routes engine events through the bridge. */
function binder(
  deps: ControllerDeps,
  state: Store<PlayerSnapshot>,
  w: Wired,
  log: string[],
): () => () => void {
  return () => {
    applyAudioPrefs(deps, state.get());
    return bindEngine({ deps, state, dispatch: w.ctx.dispatch, stopForSleep: w.session.stop, log });
  };
}

export function createPlayerController(deps: ControllerDeps): PlayerController {
  const state = createSnapshotStore(deps);
  const log: string[] = [];
  const w = wire(deps, state);
  return {
    ...createQueueActions(state, w.session.playIndex, w.session.load),
    ...createTransportActions(deps, state, w.session.playIndex, w.session.load),
    ...playbackCommands(state, w.session, w.ctx.dispatch),
    ...diagnostics(deps, log),
    state,
    clearSkipToast: () => state.set((s) => ({ ...s, lastSkip: null })),
    bind: binder(deps, state, w, log),
  };
}
