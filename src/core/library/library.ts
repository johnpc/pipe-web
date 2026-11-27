// The library stores: watch history, save-for-later, followed channels, saved
// playlists, resume positions and search history. Each is a Store over a Kv
// so every screen reads the same object and tests inject a Storage.
import { createKv } from '../kv/kv';
import { createStore, type Store } from '../store/store';
import type { FollowedChannel, MediaItem, Position, RecentItem, SavedPlaylist } from './models';

export interface Library {
  recents: Store<RecentItem[]>;
  saved: Store<MediaItem[]>;
  following: Store<FollowedChannel[]>;
  playlists: Store<SavedPlaylist[]>;
  positions: Store<Record<string, Position>>;
  searchHistory: Store<string[]>;
}

const isArray = <T>(raw: unknown): T[] | null => (Array.isArray(raw) ? (raw as T[]) : null);
const isRecord = <T>(raw: unknown): Record<string, T> | null =>
  typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? (raw as Record<string, T>) : null;

export function createLibrary(storage?: Storage): Library {
  const list = <T>(key: string): Store<T[]> =>
    createStore(createKv<T[]>({ key, fallback: [], parse: isArray, ...(storage ? { storage } : {}) }));
  return {
    recents: list<RecentItem>('pipe.recents'),
    saved: list<MediaItem>('pipe.saved'),
    following: list<FollowedChannel>('pipe.following'),
    playlists: list<SavedPlaylist>('pipe.playlists'),
    positions: createStore(
      createKv<Record<string, Position>>({
        key: 'pipe.positions',
        fallback: {},
        parse: isRecord,
        ...(storage ? { storage } : {}),
      }),
    ),
    searchHistory: list<string>('pipe.searchHistory'),
  };
}

/** A video counts as watched when it reached 95% (or 20 s short of the end). */
export function isCompleted(seconds: number, duration: number): boolean {
  if (duration <= 0) return false;
  return seconds >= duration * 0.95 || duration - seconds <= 20;
}

export function positionFor(positions: Record<string, Position>, videoId: string): Position | null {
  return positions[videoId] ?? null;
}

/** Where to resume: the saved position unless it is finished (then from the start). */
export function resumeSeconds(positions: Record<string, Position>, videoId: string): number {
  const p = positionFor(positions, videoId);
  return p && !p.completed && p.seconds > 5 ? p.seconds : 0;
}
