import type { SponsorSegment, StreamResponse } from '../../api/types';
import type { Library } from '../../library/library';
import type { Settings } from '../../settings/settings';
import type { PlayerEngine } from '../engine/PlayerEngine';

/** Everything the controller needs from the outside, so tests fake all of it. */
export interface ControllerDeps {
  engine: PlayerEngine;
  library: Library;
  settings: () => Settings;
  resolve: (videoId: string) => Promise<StreamResponse>;
  sponsors: (videoId: string) => Promise<SponsorSegment[]>;
  now?: () => number;
  storage?: Storage;
  /** Progressive codec filter (defaults to the engine element's canPlayType). */
  canPlay?: (mimeType: string) => boolean;
}
