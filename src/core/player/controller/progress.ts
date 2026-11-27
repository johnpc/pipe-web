// Time ticks: persist the resume position, apply SponsorBlock skips, fire the
// sleep timer. Pure decisions live in the domain; this applies them.
import { isCompleted } from '../../library/library';
import type { Position } from '../../library/models';
import type { Store } from '../../store/store';
import { skipTarget } from '../domain/sponsorSkip';
import { sleepFires } from '../domain/sleepTimer';
import { nowOf, type ControllerDeps } from './deps';
import { currentItem, type PlayerSnapshot } from './playerState';

const SAVE_EVERY_SECONDS = 5;

const positionOf = (snap: PlayerSnapshot, completed: boolean, updatedAt: number): Position => ({
  seconds: snap.currentTime,
  duration: snap.duration,
  completed: completed || isCompleted(snap.currentTime, snap.duration),
  updatedAt,
});

export function savePosition(deps: ControllerDeps, snap: PlayerSnapshot, completed = false): void {
  const item = currentItem(snap);
  if (!item || item.isLive || snap.duration <= 0) return;
  const position = positionOf(snap, completed, nowOf(deps));
  deps.library.positions.set((all) => ({ ...all, [item.videoId]: position }));
}

export interface TickContext {
  deps: ControllerDeps;
  state: Store<PlayerSnapshot>;
  stopForSleep: () => void;
}

let lastSaved = -Infinity;

/** Jumps over a SponsorBlock segment the playhead just entered (while audibly playing). */
function applySkip({ deps, state }: TickContext, currentTime: number): void {
  const snap = state.get();
  const skip = deps.settings().sponsorBlock ? skipTarget(snap.sponsorSegments, currentTime) : null;
  if (!skip || snap.lifecycle.phase.kind !== 'playing') return;
  deps.engine.seek(skip.to);
  state.set((s) => ({ ...s, currentTime: skip.to, lastSkip: { category: skip.category, at: nowOf(deps) } }));
}

function saveEvery({ deps, state }: TickContext, currentTime: number): void {
  if (Math.abs(currentTime - lastSaved) < SAVE_EVERY_SECONDS) return;
  lastSaved = currentTime;
  savePosition(deps, state.get());
}

export function onTime(ctx: TickContext, currentTime: number, duration: number): void {
  const { deps, state } = ctx;
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : state.get().duration;
  state.set((s) => ({ ...s, currentTime, duration: safeDuration }));
  applySkip(ctx, currentTime);
  saveEvery(ctx, currentTime);
  if (sleepFires(state.get().sleep, nowOf(deps))) ctx.stopForSleep();
}
