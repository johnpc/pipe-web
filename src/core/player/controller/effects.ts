// Performs lifecycle effects: resolve streams, load the engine, play, pause.
// Nothing here decides; it only does what the reducer asked for.
import type { Store } from '../../store/store';
import { describeError } from '../../api/client';
import { resumeSeconds } from '../../library/library';
import type { LifecycleEffect, LifecycleEvent } from '../domain/lifecycle';
import { selectSource } from '../domain/streamSelection';
import type { ControllerDeps } from './deps';
import type { PlayerSnapshot } from './playerState';

export interface EffectContext {
  deps: ControllerDeps;
  state: Store<PlayerSnapshot>;
  dispatch: (e: LifecycleEvent) => void;
  advance: () => void;
}

export async function resolveAndLoad(
  ctx: EffectContext,
  effect: Extract<LifecycleEffect, { type: 'resolve' }>,
): Promise<void> {
  const { deps, state } = ctx;
  try {
    const [streams, segments] = await Promise.all([
      deps.resolve(effect.item.videoId),
      deps.settings().sponsorBlock ? deps.sponsors(effect.item.videoId) : Promise.resolve([]),
    ]);
    if (state.get().lifecycle.generation !== effect.generation) return;
    const snap = state.get();
    const source = selectSource({
      streams,
      videoMode: snap.videoMode,
      ...(deps.canPlay ? { canPlay: deps.canPlay } : {}),
    });
    if (!source) {
      ctx.dispatch({
        type: 'resolveFailed',
        generation: effect.generation,
        message: 'This video has no playable stream',
      });
      return;
    }
    const startAt =
      snap.lifecycle.startAt || resumeSeconds(deps.library.positions.get(), effect.item.videoId);
    state.set((s) => ({
      ...s,
      sponsorSegments: segments,
      duration: streams.duration,
      currentTime: startAt,
      error: null,
    }));
    deps.engine.load(source, { startAt, rate: snap.rate, autoplay: true });
    ctx.dispatch({ type: 'resolved', generation: effect.generation });
    ctx.dispatch({ type: 'playerStarted' });
  } catch (e) {
    if (state.get().lifecycle.generation !== effect.generation) return;
    ctx.dispatch({ type: 'resolveFailed', generation: effect.generation, message: describeError(e) });
  }
}

export function perform(ctx: EffectContext, effect: LifecycleEffect): void {
  switch (effect.type) {
    case 'resolve':
      void resolveAndLoad(ctx, effect);
      return;
    case 'play':
      // Autoplay policies may refuse: the element stays paused and says so.
      void ctx.deps.engine.play().catch(() => ctx.dispatch({ type: 'status', status: 'paused' }));
      return;
    case 'pause':
      ctx.deps.engine.pause();
      return;
    case 'advance':
      ctx.advance();
      return;
    case 'surfaceError':
      ctx.state.set((s) => ({ ...s, error: effect.message }));
  }
}
