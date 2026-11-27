// What survives a reload: the queue + index and the mode/rate, in one key.
import { createKv, type Kv } from '../../kv/kv';
import type { MediaItem } from '../../library/models';

export interface PersistedPlayer {
  items: MediaItem[];
  index: number;
  videoMode: boolean;
  rate: number;
  position: number;
}

export const PLAYER_KEY = 'pipe.player';

function parsePersisted(raw: unknown): PersistedPlayer | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Partial<PersistedPlayer>;
  if (!Array.isArray(r.items)) return null;
  return {
    items: r.items,
    index: typeof r.index === 'number' ? r.index : -1,
    videoMode: r.videoMode === true,
    rate: typeof r.rate === 'number' && r.rate > 0 ? r.rate : 1,
    position: typeof r.position === 'number' ? r.position : 0,
  };
}

export const EMPTY_PERSISTED: PersistedPlayer = {
  items: [],
  index: -1,
  videoMode: false,
  rate: 1,
  position: 0,
};

export function playerKv(storage?: Storage): Kv<PersistedPlayer> {
  return createKv<PersistedPlayer>({
    key: PLAYER_KEY,
    fallback: EMPTY_PERSISTED,
    parse: parsePersisted,
    ...(storage ? { storage } : {}),
  });
}
