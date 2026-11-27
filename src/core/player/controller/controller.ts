// The player: owns the snapshot store, feeds events through the lifecycle
// reducer, performs effects, and exposes the actions the UI calls. React only
// subscribes to `state` (useStore) and calls these methods.
import { createStore, type Store } from '../../store/store';
import { reduce, type LifecycleEvent } from '../domain/lifecycle';
import type { ControllerDeps } from './deps';
import { perform, type EffectContext } from './effects';
import { bindEngine } from './engineBridge';
import { playerKv } from './persistence';
import type { PlayerSnapshot } from './playerState';
import { createQueueActions, type QueueActions } from './queueActions';
import { restoreSnapshot } from './restore';
import { createSessionCommands } from './sessionCommands';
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
  /** Starts listening to the engine; returns the unbind. Called from the provider's effect (StrictMode-safe). */
  bind(): () => void;
}

export function createPlayerController(deps: ControllerDeps): PlayerController {
  const kv = playerKv(deps.storage);
  const state = createStore<PlayerSnapshot>({
    get: () => restoreSnapshot(kv.get(), deps),
    set: () => undefined,
    clear: () => undefined,
  });
  state.subscribe(() => {
    const s = state.get();
    kv.set({
      items: s.queue.items,
      index: s.queue.index,
      videoMode: s.videoMode,
      rate: s.rate,
      position: s.currentTime,
    });
  });

  const dispatch = (e: LifecycleEvent): void => {
    const { state: next, effects } = reduce(state.get().lifecycle, e);
    state.set((s) => ({ ...s, lifecycle: next }));
    for (const effect of effects) perform(ctx, effect);
  };
  const session = createSessionCommands(deps, state, dispatch);
  const ctx: EffectContext = { deps, state, dispatch, advance: session.advance };

  return {
    ...createQueueActions(state, session.playIndex, session.load),
    ...createTransportActions(deps, state, session.playIndex, session.load),
    state,
    element: deps.engine.element,
    pause: (): void => dispatch({ type: 'pause' }),
    resume: session.resume,
    stop: session.stop,
    togglePlayPause(): void {
      const kind = state.get().lifecycle.phase.kind;
      if (kind === 'playing' || kind === 'buffering' || kind === 'loading') dispatch({ type: 'pause' });
      else session.resume();
    },
    clearSkipToast: (): void => state.set((s) => ({ ...s, lastSkip: null })),
    bind: (): (() => void) => bindEngine({ deps, state, dispatch, stopForSleep: session.stop }),
  };
}
