// Engine events → lifecycle events. The engine knows nothing about items; this
// is where "the element paused" becomes a phase change.
import type { EngineEvent } from '../engine/PlayerEngine';
import type { LifecycleEvent } from '../domain/lifecycle';
import type { PlaybackPhase } from '../domain/phase';
import { onTime, type TickContext } from './progress';

export interface BridgeContext extends TickContext {
  dispatch: (e: LifecycleEvent) => void;
}

type Status = Extract<LifecycleEvent, { type: 'status' }>['status'];
type ActiveEvent = Extract<EngineEvent, { type: 'ended' | 'error' | 'time' }>;

const status = (ctx: BridgeContext, status: Status): void => ctx.dispatch({ type: 'status', status });

/** The element pauses when we stop() or when it ends; only a pause mid-flight is news. */
function onPause(ctx: BridgeContext, phase: PlaybackPhase['kind']): void {
  if (phase === 'playing' || phase === 'buffering') status(ctx, 'paused');
}

function onEnded(ctx: BridgeContext): void {
  const s = ctx.state.get();
  ctx.dispatch({ type: 'ended', reached: s.currentTime, expected: s.duration });
}

/** Events that only mean something while an item is loaded. */
function whileActive(ctx: BridgeContext, e: ActiveEvent): void {
  if (e.type === 'ended') onEnded(ctx);
  else if (e.type === 'error') ctx.dispatch({ type: 'loadFailed', message: e.message });
  else onTime(ctx, e.currentTime, e.duration);
}

export function translate(ctx: BridgeContext, e: EngineEvent): void {
  const phase = ctx.state.get().lifecycle.phase.kind;
  if (e.type === 'playing' || e.type === 'waiting') status(ctx, e.type);
  else if (e.type === 'pause') onPause(ctx, phase);
  else if (phase !== 'idle') whileActive(ctx, e);
}

export function bindEngine(ctx: BridgeContext): () => void {
  return ctx.deps.engine.subscribe((e) => translate(ctx, e));
}
