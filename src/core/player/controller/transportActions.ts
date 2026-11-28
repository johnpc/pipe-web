// Seek / skip / next / previous / rate / mode / sleep. Each is a thin command
// over the engine and the snapshot; queue math stays in the domain.
import type { MediaItem } from '../../library/models';
import type { Store } from '../../store/store';
import * as Q from '../domain/queue';
import { startSleep } from '../domain/sleepTimer';
import { nowOf, type ControllerDeps } from './deps';
import { currentItem, type PlayerSnapshot } from './playerState';

export interface TransportActions {
  seek(seconds: number): void;
  skip(deltaSeconds: number): void;
  next(): void;
  previous(): void;
  setRate(rate: number): void;
  setVideoMode(video: boolean): void;
  /** Plays the current item in `language` from the same position; remembered for that item. */
  setAudioLanguage(language: string): void;
  setSleep(minutes: number): void;
  setVolume(volume: number): void;
  setMuted(muted: boolean): void;
}

interface TransportCtx {
  deps: ControllerDeps;
  state: Store<PlayerSnapshot>;
  playIndex: (index: number) => void;
  load: (item: MediaItem, startAt: number) => void;
}

function seek(ctx: TransportCtx, seconds: number): void {
  const t = Math.min(Math.max(0, seconds), ctx.state.get().duration || Infinity);
  ctx.deps.engine.seek(t);
  ctx.state.set((s) => ({ ...s, currentTime: t }));
}

function next(ctx: TransportCtx): void {
  const q = ctx.state.get().queue;
  if (Q.hasNext(q)) ctx.playIndex(q.index + 1);
}

/** Past 5 s in (or on the first item) "previous" restarts the item, like every music player. */
function previous(ctx: TransportCtx): void {
  const s = ctx.state.get();
  if (s.currentTime > 5 || !Q.hasPrevious(s.queue)) seek(ctx, 0);
  else ctx.playIndex(s.queue.index - 1);
}

function setRate(ctx: TransportCtx, rate: number): void {
  ctx.deps.engine.setRate(rate);
  ctx.state.set((s) => ({ ...s, rate }));
}

/**
 * Reloads the current item in place at the same position — after the UI has committed, so the
 * <video> is already in its visible surface when Safari's native HLS picks a variant (a hidden
 * element made it keep an audio-only rendition: black picture, no PiP).
 */
function reloadInPlace(ctx: TransportCtx, s: PlayerSnapshot): void {
  const item = currentItem(s);
  if (!item || s.lifecycle.phase.kind === 'idle') return;
  const defer = ctx.deps.defer ?? ((fn: () => void): void => void window.setTimeout(fn, 0));
  defer(() => ctx.load(item, s.currentTime));
}

function setVideoMode(ctx: TransportCtx, video: boolean): void {
  const s = ctx.state.get();
  ctx.state.set((p) => ({ ...p, videoMode: video }));
  reloadInPlace(ctx, s);
}

/** The pick is stored per item (pipe keeps it on the queue item), so a later reload re-resolves it. */
function setAudioLanguage(ctx: TransportCtx, language: string): void {
  const s = ctx.state.get();
  const item = currentItem(s);
  if (!item) return;
  ctx.state.set((p) => ({ ...p, audioOverrides: { ...p.audioOverrides, [item.videoId]: language } }));
  reloadInPlace(ctx, s);
}

function setVolume(ctx: TransportCtx, volume: number): void {
  const v = Math.min(1, Math.max(0, volume));
  ctx.deps.engine.setVolume(v);
  ctx.state.set((s) => ({ ...s, volume: v }));
}

function setMuted(ctx: TransportCtx, muted: boolean): void {
  ctx.deps.engine.setMuted(muted);
  ctx.state.set((s) => ({ ...s, muted }));
}

function setSleep(ctx: TransportCtx, minutes: number): void {
  ctx.state.set((s) => ({ ...s, sleep: startSleep(minutes, nowOf(ctx.deps)) }));
}

export function createTransportActions(
  deps: ControllerDeps,
  state: Store<PlayerSnapshot>,
  playIndex: (index: number) => void,
  load: (item: MediaItem, startAt: number) => void,
): TransportActions {
  const ctx: TransportCtx = { deps, state, playIndex, load };
  return {
    seek: (seconds) => seek(ctx, seconds),
    skip: (delta) => seek(ctx, state.get().currentTime + delta),
    next: () => next(ctx),
    previous: () => previous(ctx),
    setRate: (rate) => setRate(ctx, rate),
    setVideoMode: (video) => setVideoMode(ctx, video),
    setAudioLanguage: (language) => setAudioLanguage(ctx, language),
    setSleep: (minutes) => setSleep(ctx, minutes),
    setVolume: (volume) => setVolume(ctx, volume),
    setMuted: (muted) => setMuted(ctx, muted),
  };
}
