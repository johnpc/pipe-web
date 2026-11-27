// Engine events → lifecycle events. The engine knows nothing about items; this
// is where "the element paused" becomes a phase change.
import type { EngineEvent } from '../engine/PlayerEngine';
import type { LifecycleEvent } from '../domain/lifecycle';
import { isActive, type PlaybackPhase } from '../domain/phase';
import type { PlaybackSource } from '../domain/streamSelection';
import { onTime, type TickContext } from './progress';

export interface BridgeContext extends TickContext {
  dispatch: (e: LifecycleEvent) => void;
  /** Recent engine events (newest last) for diagnostics; `time` ticks are not kept. */
  log?: string[];
}

export const LOG_SIZE = 24;

/** "playing", "error: decode error (audio.webm)" … with the loaded source's file name. */
export function describeEvent(e: EngineEvent, src: string): string {
  const file = src.split('?')[0]?.split('/').pop() ?? '';
  const detail = e.type === 'error' ? `: ${e.message}` : '';
  return `${e.type}${detail}${file ? ` [${file}]` : ''}`;
}

function remember(ctx: BridgeContext, e: EngineEvent): void {
  if (!ctx.log || e.type === 'time') return;
  ctx.log.push(describeEvent(e, ctx.deps.engine.element.currentSrc));
  if (ctx.log.length > LOG_SIZE) ctx.log.shift();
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

/** Loads the next candidate at the current position and keeps the rest. */
function loadFallback(ctx: BridgeContext, next: PlaybackSource, rest: PlaybackSource[]): void {
  const s = ctx.state.get();
  const wantsPlay = isActive(s.lifecycle.phase);
  ctx.state.set((p) => ({ ...p, fallbacks: rest }));
  ctx.deps.engine.load(next, { startAt: s.currentTime, rate: s.rate, autoplay: wantsPlay });
  if (wantsPlay) void ctx.deps.engine.play().catch(() => undefined);
}

/** A decode/network error on one source: try the next container family before giving up. */
function onError(ctx: BridgeContext, message: string): void {
  const [next, ...rest] = ctx.state.get().fallbacks;
  if (next) loadFallback(ctx, next, rest);
  else ctx.dispatch({ type: 'loadFailed', message });
}

/** Events that only mean something while an item is loaded. */
function whileActive(ctx: BridgeContext, e: ActiveEvent): void {
  if (e.type === 'ended') onEnded(ctx);
  else if (e.type === 'error') onError(ctx, e.message);
  else onTime(ctx, e.currentTime, e.duration);
}

export function translate(ctx: BridgeContext, e: EngineEvent): void {
  remember(ctx, e);
  const phase = ctx.state.get().lifecycle.phase.kind;
  if (e.type === 'playing' || e.type === 'waiting') status(ctx, e.type);
  else if (e.type === 'pause') onPause(ctx, phase);
  else if (phase !== 'idle') whileActive(ctx, e);
}

export function bindEngine(ctx: BridgeContext): () => void {
  return ctx.deps.engine.subscribe((e) => translate(ctx, e));
}
