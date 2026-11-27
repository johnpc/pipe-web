import type { SponsorSegment, StreamResponse } from '../../api/types';
import type { Library } from '../../library/library';
import type { Settings } from '../../settings/settings';
import type { CanPlay } from '../domain/streamSelection';
import type { PlayerEngine } from '../engine/PlayerEngine';

/** Everything the controller needs from the outside, so tests fake all of it. */
export interface ControllerDeps {
  engine: PlayerEngine;
  library: Library;
  settings: () => Settings;
  resolve: (videoId: string) => Promise<StreamResponse>;
  sponsors: (videoId: string) => Promise<SponsorSegment[]>;
  now?: () => number;
  /** Runs work after the UI has committed (default: a macrotask). Tests pass an immediate runner. */
  defer?: (fn: () => void) => void;
  storage?: Storage;
  /** Progressive codec filter (defaults to the engine element's canPlayType). */
  canPlay?: CanPlay;
}

/** The current time from the injected clock (tests) or the wall clock. */
export const nowOf = (deps: Pick<ControllerDeps, 'now'>): number => (deps.now ?? Date.now)();
