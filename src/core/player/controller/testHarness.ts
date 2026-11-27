// Shared fixtures for controller tests: a fake engine, an in-memory library,
// a resolver answering with the fixture stream response.
import { vi } from 'vitest';
import type { SponsorSegment, StreamResponse } from '../../api/types';
import { memoryStorage } from '../../kv/kv';
import { createLibrary } from '../../library/library';
import type { MediaItem } from '../../library/models';
import { DEFAULT_SETTINGS, type Settings } from '../../settings/settings';
import type { CanPlay } from '../domain/streamSelection';
import { createFakeEngine } from '../engine/fakeEngine';
import { createPlayerController, type PlayerController } from './controller';
import type { ControllerDeps } from './deps';

export const item = (id: string, duration = 30): MediaItem => ({
  videoId: id,
  title: `Title ${id}`,
  artist: 'Artist',
  channelId: 'UC1',
  thumbnail: 'thumb',
  duration,
  uploaded: null,
  uploadedDate: null,
  isLive: false,
  isShort: false,
});

export const streams = (over: Partial<StreamResponse> = {}): StreamResponse => ({
  title: 'T',
  uploader: 'U',
  duration: 30,
  hls: 'https://m/master.m3u8',
  audioStreams: [{ url: 'https://m/a.m4a', bitrate: 128, mimeType: 'audio/mp4' }],
  videoStreams: [{ url: 'https://m/v.mp4', quality: '720p', mimeType: 'video/mp4', videoOnly: false }],
  thumbnailUrl: 'th',
  ...over,
});

export interface HarnessOptions {
  settings?: Partial<Settings>;
  segments?: SponsorSegment[];
  storage?: Storage;
  canPlay?: CanPlay;
}

export interface Harness {
  controller: PlayerController;
  engine: ReturnType<typeof createFakeEngine>;
  library: ReturnType<typeof createLibrary>;
  resolve: ReturnType<typeof vi.fn>;
  storage: Storage;
  flush: () => Promise<void>;
}

/** A clock that advances one second per read, so timestamps are distinct and deterministic. */
function fakeClock(): () => number {
  let now = 1_000_000;
  return () => (now += 1000);
}

function fakeDeps(
  over: HarnessOptions,
): Pick<ControllerDeps, 'settings' | 'sponsors' | 'now' | 'canPlay' | 'defer'> {
  return {
    settings: () => ({ ...DEFAULT_SETTINGS, instance: 'https://i', ...over.settings }),
    sponsors: async () => over.segments ?? [],
    now: fakeClock(),
    defer: (fn) => fn(),
    ...(over.canPlay ? { canPlay: over.canPlay } : {}),
  };
}

/** Lets the resolve → load → play chain of microtasks settle. */
const flush = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
};

export function harness(over: HarnessOptions = {}): Harness {
  const storage = over.storage ?? memoryStorage();
  const engine = createFakeEngine();
  const library = createLibrary(storage);
  const resolve = vi.fn(async (): Promise<StreamResponse> => streams());
  const controller = createPlayerController({ engine, library, storage, resolve, ...fakeDeps(over) });
  controller.bind();
  return { controller, engine, library, resolve, storage, flush };
}
