// The media engine seam. UI and the provider talk to this interface only, so
// tests inject a FakeEngine and never touch hls.js or a real <video>.
import type { PlaybackSource } from '../domain/streamSelection';

export type EngineEvent =
  | { type: 'playing' }
  | { type: 'pause' }
  | { type: 'waiting' }
  | { type: 'ended' }
  | { type: 'error'; message: string }
  | { type: 'time'; currentTime: number; duration: number };

export interface LoadOptions {
  startAt: number;
  rate: number;
  autoplay: boolean;
}

export interface PlayerEngine {
  /** The element the engine drives; the player view mounts it. */
  readonly element: HTMLMediaElement;
  load(source: PlaybackSource, options: LoadOptions): void;
  play(): Promise<void>;
  pause(): void;
  seek(seconds: number): void;
  setRate(rate: number): void;
  /** 0–1; persisted by the controller. */
  setVolume(volume: number): void;
  setMuted(muted: boolean): void;
  /** Decoded video frames so far (−1 when the browser cannot say) — proves pictures are rendering. */
  videoFrames(): number;
  stop(): void;
  subscribe(listener: (e: EngineEvent) => void): () => void;
  readonly currentTime: number;
  readonly duration: number;
}
