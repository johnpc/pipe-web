// A scriptable engine for unit tests: records calls, lets tests fire events.
import type { PlaybackSource } from '../domain/streamSelection';
import type { EngineEvent, LoadOptions, PlayerEngine } from './PlayerEngine';

export interface FakeEngine extends PlayerEngine {
  loads: { source: PlaybackSource; options: LoadOptions }[];
  calls: string[];
  emit(e: EngineEvent): void;
  time: number;
  length: number;
  frames: number;
}

export function createFakeEngine(): FakeEngine {
  const listeners = new Set<(e: EngineEvent) => void>();
  const fake: FakeEngine = {
    element: document.createElement('video'),
    loads: [],
    calls: [],
    time: 0,
    length: 0,
    frames: 0,
    get currentTime(): number {
      return fake.time;
    },
    get duration(): number {
      return fake.length;
    },
    emit: (e): void => listeners.forEach((l) => l(e)),
    load(source, options): void {
      fake.loads.push({ source, options });
      fake.calls.push('load');
    },
    play: async (): Promise<void> => {
      fake.calls.push('play');
    },
    pause: (): void => {
      fake.calls.push('pause');
    },
    seek(seconds): void {
      fake.time = seconds;
      fake.calls.push(`seek:${seconds}`);
    },
    setRate(rate): void {
      fake.calls.push(`rate:${rate}`);
    },
    setVolume(volume): void {
      fake.calls.push(`volume:${volume}`);
    },
    setMuted(muted): void {
      fake.calls.push(`muted:${muted}`);
    },
    videoFrames: (): number => fake.frames,
    stop: (): void => {
      fake.calls.push('stop');
    },
    subscribe(listener): () => void {
      listeners.add(listener);
      return (): void => {
        listeners.delete(listener);
      };
    },
  };
  return fake;
}
