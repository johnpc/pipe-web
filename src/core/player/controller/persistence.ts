// What survives a reload: the queue + index and the mode/rate, in one key.
import { createKv, type Kv } from '../../kv/kv';
import type { MediaItem } from '../../library/models';

export interface PersistedPlayer {
  items: MediaItem[];
  index: number;
  videoMode: boolean;
  rate: number;
  position: number;
  volume: number;
  muted: boolean;
}

export const PLAYER_KEY = 'pipe.player';

const numberOr = (v: unknown, fallback: number): number => (typeof v === 'number' ? v : fallback);
const positiveOr = (v: unknown, fallback: number): number => (typeof v === 'number' && v > 0 ? v : fallback);

const asRecord = (raw: unknown): Partial<PersistedPlayer> | null =>
  typeof raw === 'object' && raw !== null ? (raw as Partial<PersistedPlayer>) : null;

function parsePersisted(raw: unknown): PersistedPlayer | null {
  const r = asRecord(raw);
  if (!r || !Array.isArray(r.items)) return null;
  return {
    items: r.items,
    index: numberOr(r.index, -1),
    videoMode: r.videoMode === true,
    rate: positiveOr(r.rate, 1),
    position: numberOr(r.position, 0),
    volume: Math.min(1, Math.max(0, numberOr(r.volume, 1))),
    muted: r.muted === true,
  };
}

export const EMPTY_PERSISTED: PersistedPlayer = {
  items: [],
  index: -1,
  videoMode: false,
  rate: 1,
  position: 0,
  volume: 1,
  muted: false,
};

export function playerKv(storage?: Storage): Kv<PersistedPlayer> {
  return createKv<PersistedPlayer>({
    key: PLAYER_KEY,
    fallback: EMPTY_PERSISTED,
    parse: parsePersisted,
    ...(storage ? { storage } : {}),
  });
}
