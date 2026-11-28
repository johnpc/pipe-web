// Starting, advancing, stopping and resuming items — the commands that touch
// both the lifecycle and the queue.
import { upsertFront } from '../../library/listOps';
import type { MediaItem } from '../../library/models';
import type { Store } from '../../store/store';
import type { LifecycleEvent } from '../domain/lifecycle';
import * as Q from '../domain/queue';
import { SLEEP_OFF } from '../domain/sleepTimer';
import { nowOf, type ControllerDeps } from './deps';
import { currentItem, type PlayerSnapshot } from './playerState';
import { savePosition } from './progress';

export interface SessionCommands {
  load(item: MediaItem, startAt?: number): void;
  playIndex(index: number): void;
  advance(): void;
  stop(): void;
  resume(): void;
}

interface SessionCtx {
  deps: ControllerDeps;
  state: Store<PlayerSnapshot>;
  dispatch: (e: LifecycleEvent) => void;
}

function recordRecent(deps: ControllerDeps, item: MediaItem): void {
  deps.library.recents.set((list) =>
    upsertFront(list, { ...item, watchedAt: nowOf(deps) }, (r) => r.videoId),
  );
}

function load(ctx: SessionCtx, item: MediaItem, startAt = 0): void {
  recordRecent(ctx.deps, item);
  ctx.state.set((s) => ({
    ...s,
    currentTime: startAt,
    duration: item.duration,
    sponsorSegments: [],
    error: null,
    audioLanguages: [],
    audioLanguage: null,
  }));
  ctx.dispatch({ type: 'load', item, startAt });
}

function playIndex(ctx: SessionCtx, index: number): void {
  ctx.state.set((s) => ({ ...s, queue: Q.jump(s.queue, index) }));
  const item = currentItem(ctx.state.get());
  if (item) load(ctx, item);
}

function stop(ctx: SessionCtx): void {
  savePosition(ctx.deps, ctx.state.get());
  ctx.deps.engine.stop();
  ctx.dispatch({ type: 'stop' });
  ctx.state.set((s) => ({
    ...s,
    queue: Q.EMPTY_QUEUE,
    currentTime: 0,
    duration: 0,
    sponsorSegments: [],
    sleep: SLEEP_OFF,
    audioLanguages: [],
    audioLanguage: null,
  }));
}

/** The item finished: honour an end-of-item sleep, else play the next or rest at the end. */
function advance(ctx: SessionCtx): void {
  const s = ctx.state.get();
  savePosition(ctx.deps, s, true);
  if (s.sleep.kind === 'end-of-item') stop(ctx);
  else if (Q.hasNext(s.queue)) playIndex(ctx, s.queue.index + 1);
  else ctx.dispatch({ type: 'pause' });
}

/** A failed item, or one restored from a previous session (generation 0), needs a fresh URL. */
function needsFreshUrl(s: PlayerSnapshot): boolean {
  const kind = s.lifecycle.phase.kind;
  return kind === 'failed' || kind === 'idle' || s.lifecycle.generation === 0;
}

function resume(ctx: SessionCtx): void {
  const s = ctx.state.get();
  const item = currentItem(s);
  if (!item) return;
  if (needsFreshUrl(s)) load(ctx, item, s.currentTime);
  else ctx.dispatch({ type: 'resume' });
}

export function createSessionCommands(
  deps: ControllerDeps,
  state: Store<PlayerSnapshot>,
  dispatch: (e: LifecycleEvent) => void,
): SessionCommands {
  const ctx: SessionCtx = { deps, state, dispatch };
  return {
    load: (item, startAt) => load(ctx, item, startAt),
    playIndex: (index) => playIndex(ctx, index),
    advance: () => advance(ctx),
    stop: () => stop(ctx),
    resume: () => resume(ctx),
  };
}
