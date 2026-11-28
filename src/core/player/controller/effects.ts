// Performs lifecycle effects: resolve streams, load the engine, play, pause.
// Nothing here decides; it only does what the reducer asked for.
import type { Store } from '../../store/store';
import { describeError } from '../../api/client';
import type { SponsorSegment, StreamResponse } from '../../api/types';
import { resumeSeconds } from '../../library/library';
import type { LifecycleEffect, LifecycleEvent } from '../domain/lifecycle';
import { audioLanguages } from '../domain/audioLanguage';
import { activeAudioLanguage, rankSources, type PlaybackSource } from '../domain/streamSelection';
import type { ControllerDeps } from './deps';
import type { PlayerSnapshot } from './playerState';

export interface EffectContext {
  deps: ControllerDeps;
  state: Store<PlayerSnapshot>;
  dispatch: (e: LifecycleEvent) => void;
  advance: () => void;
}

type ResolveEffect = Extract<LifecycleEffect, { type: 'resolve' }>;

function fetchStreams(deps: ControllerDeps, videoId: string): Promise<[StreamResponse, SponsorSegment[]]> {
  const segments = deps.settings().sponsorBlock ? deps.sponsors(videoId) : Promise.resolve([]);
  return Promise.all([deps.resolve(videoId), segments]);
}

/** A newer load superseded this one; its result must be dropped. */
const stale = (ctx: EffectContext, generation: number): boolean =>
  ctx.state.get().lifecycle.generation !== generation;

const fail = (ctx: EffectContext, generation: number, message: string): void =>
  ctx.dispatch({ type: 'resolveFailed', generation, message });

/** The item's own pick in the player wins over the Settings preference. */
const languageFor = (deps: ControllerDeps, snap: PlayerSnapshot, videoId: string): string =>
  snap.audioOverrides[videoId] ?? deps.settings().audioLanguage;

function sourcesFor(
  deps: ControllerDeps,
  snap: PlayerSnapshot,
  streams: StreamResponse,
  audioLanguage: string,
): PlaybackSource[] {
  return rankSources({
    streams,
    videoMode: snap.videoMode,
    audioLanguage,
    ...(deps.canPlay ? { canPlay: deps.canPlay } : {}),
  });
}

/** An explicit start (seek, mode switch) wins; otherwise the library's resume position. */
function startAtFor(deps: ControllerDeps, snap: PlayerSnapshot, videoId: string): number {
  return snap.lifecycle.startAt || resumeSeconds(deps.library.positions.get(), videoId);
}

function begin(
  ctx: EffectContext,
  effect: ResolveEffect,
  streams: StreamResponse,
  segments: SponsorSegment[],
): void {
  const { deps, state } = ctx;
  const snap = state.get();
  const language = languageFor(deps, snap, effect.item.videoId);
  const [source, ...fallbacks] = sourcesFor(deps, snap, streams, language);
  if (!source) return fail(ctx, effect.generation, 'This video has no playable stream');
  const startAt = startAtFor(deps, snap, effect.item.videoId);
  state.set((s) => ({
    ...s,
    sponsorSegments: segments,
    fallbacks,
    duration: streams.duration,
    currentTime: startAt,
    error: null,
    audioLanguages: audioLanguages(streams.audioStreams),
    audioLanguage: activeAudioLanguage(streams, language, deps.canPlay),
  }));
  deps.engine.load(source, { startAt, rate: snap.rate, autoplay: true });
  ctx.dispatch({ type: 'resolved', generation: effect.generation });
  ctx.dispatch({ type: 'playerStarted' });
}

export async function resolveAndLoad(ctx: EffectContext, effect: ResolveEffect): Promise<void> {
  try {
    const [streams, segments] = await fetchStreams(ctx.deps, effect.item.videoId);
    if (!stale(ctx, effect.generation)) begin(ctx, effect, streams, segments);
  } catch (e) {
    if (!stale(ctx, effect.generation)) fail(ctx, effect.generation, describeError(e));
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
