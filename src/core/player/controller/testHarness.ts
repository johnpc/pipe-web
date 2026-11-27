// Shared fixtures for controller tests: a fake engine, an in-memory library,
// a resolver answering with the fixture stream response.
import { vi } from 'vitest';
import type { SponsorSegment, StreamResponse } from '../../api/types';
import { memoryStorage } from '../../kv/kv';
import { createLibrary } from '../../library/library';
import type { MediaItem } from '../../library/models';
import { DEFAULT_SETTINGS, type Settings } from '../../settings/settings';
import { createFakeEngine } from '../engine/fakeEngine';
import { createPlayerController, type PlayerController } from './controller';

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

export function harness(
  over: { settings?: Partial<Settings>; segments?: SponsorSegment[]; storage?: Storage } = {},
): {
  controller: PlayerController;
  engine: ReturnType<typeof createFakeEngine>;
  library: ReturnType<typeof createLibrary>;
  resolve: ReturnType<typeof vi.fn>;
  storage: Storage;
  flush: () => Promise<void>;
} {
  const storage = over.storage ?? memoryStorage();
  const engine = createFakeEngine();
  const library = createLibrary(storage);
  const resolve = vi.fn(async (): Promise<StreamResponse> => streams());
  let now = 1_000_000;
  const controller = createPlayerController({
    engine,
    library,
    storage,
    settings: () => ({ ...DEFAULT_SETTINGS, instance: 'https://i', ...over.settings }),
    resolve,
    sponsors: async () => over.segments ?? [],
    now: () => (now += 1000),
  });
  controller.bind();
  const flush = async (): Promise<void> => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  };
  return { controller, engine, library, resolve, storage, flush };
}
