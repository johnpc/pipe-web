// Time ticks: persist the resume position, apply SponsorBlock skips, fire the
// sleep timer. Pure decisions live in the domain; this applies them.
import { isCompleted } from '../../library/library';
import type { Store } from '../../store/store';
import { skipTarget } from '../domain/sponsorSkip';
import { sleepFires } from '../domain/sleepTimer';
import type { ControllerDeps } from './deps';
import { currentItem, type PlayerSnapshot } from './playerState';

const SAVE_EVERY_SECONDS = 5;

export function savePosition(deps: ControllerDeps, snap: PlayerSnapshot, completed = false): void {
  const item = currentItem(snap);
  if (!item || item.isLive || snap.duration <= 0) return;
  const now = (deps.now ?? Date.now)();
  deps.library.positions.set((all) => ({
    ...all,
    [item.videoId]: {
      seconds: snap.currentTime,
      duration: snap.duration,
      completed: completed || isCompleted(snap.currentTime, snap.duration),
      updatedAt: now,
    },
  }));
}

export interface TickContext {
  deps: ControllerDeps;
  state: Store<PlayerSnapshot>;
  stopForSleep: () => void;
}

let lastSaved = -Infinity;

export function onTime(ctx: TickContext, currentTime: number, duration: number): void {
  const { deps, state } = ctx;
  const prev = state.get();
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : prev.duration;
  state.set((s) => ({ ...s, currentTime, duration: safeDuration }));
  const snap = state.get();
  const skip = deps.settings().sponsorBlock ? skipTarget(snap.sponsorSegments, currentTime) : null;
  if (skip && snap.lifecycle.phase.kind === 'playing') {
    deps.engine.seek(skip.to);
    state.set((s) => ({
      ...s,
      currentTime: skip.to,
      lastSkip: { category: skip.category, at: (deps.now ?? Date.now)() },
    }));
  }
  if (Math.abs(currentTime - lastSaved) >= SAVE_EVERY_SECONDS) {
    lastSaved = currentTime;
    savePosition(deps, state.get());
  }
  if (sleepFires(snap.sleep, (deps.now ?? Date.now)())) ctx.stopForSleep();
}
