// Engine events → lifecycle events. The engine knows nothing about items; this
// is where "the element paused" becomes a phase change.
import type { EngineEvent } from '../engine/PlayerEngine';
import type { LifecycleEvent } from '../domain/lifecycle';
import { onTime, type TickContext } from './progress';

export interface BridgeContext extends TickContext {
  dispatch: (e: LifecycleEvent) => void;
}

export function translate(ctx: BridgeContext, e: EngineEvent): void {
  const phase = ctx.state.get().lifecycle.phase.kind;
  switch (e.type) {
    case 'playing':
      return ctx.dispatch({ type: 'status', status: 'playing' });
    case 'pause':
      // The element pauses when we stop() or when it ends; only a pause mid-flight is news.
      if (phase === 'playing' || phase === 'buffering') ctx.dispatch({ type: 'status', status: 'paused' });
      return;
    case 'waiting':
      return ctx.dispatch({ type: 'status', status: 'waiting' });
    case 'ended': {
      const s = ctx.state.get();
      if (phase !== 'idle') ctx.dispatch({ type: 'ended', reached: s.currentTime, expected: s.duration });
      return;
    }
    case 'error':
      if (phase !== 'idle') ctx.dispatch({ type: 'loadFailed', message: e.message });
      return;
    case 'time':
      if (phase !== 'idle') onTime(ctx, e.currentTime, e.duration);
  }
}

export function bindEngine(ctx: BridgeContext): () => void {
  return ctx.deps.engine.subscribe((e) => translate(ctx, e));
}
