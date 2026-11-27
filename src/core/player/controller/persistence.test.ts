import { describe, expect, it } from 'vitest';
import { memoryStorage } from '../../kv/kv';
import { EMPTY_PERSISTED, playerKv } from './persistence';

describe('playerKv', () => {
  it('round-trips and tolerates junk', () => {
    const storage = memoryStorage();
    const kv = playerKv(storage);
    expect(kv.get()).toEqual(EMPTY_PERSISTED);
    kv.set({ ...EMPTY_PERSISTED, index: 2, rate: 1.5, videoMode: true, position: 9 });
    expect(playerKv(storage).get()).toMatchObject({ index: 2, rate: 1.5, videoMode: true, position: 9 });
    storage.setItem('pipe.player', '{"items":[]}');
    expect(playerKv(storage).get()).toEqual(EMPTY_PERSISTED);
    storage.setItem('pipe.player', '{"items":"no"}');
    expect(playerKv(storage).get()).toEqual(EMPTY_PERSISTED);
    storage.setItem('pipe.player', '7');
    expect(playerKv(storage).get()).toEqual(EMPTY_PERSISTED);
  });
});
