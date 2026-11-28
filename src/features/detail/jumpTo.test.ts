import { describe, expect, it, vi } from 'vitest';
import type { PlayerController } from '../../core/player/controller/controller';
import { mediaItem } from '../../test/items';
import { jumpTo } from './jumpTo';

const fakeController = (): Pick<PlayerController, 'seek' | 'playNow'> => ({
  seek: vi.fn(),
  playNow: vi.fn(),
});

describe('jumpTo', () => {
  it('seeks in place when the item is already playing', () => {
    const c = fakeController();
    jumpTo(c as PlayerController, mediaItem('a'), true, 42);
    expect(c.seek).toHaveBeenCalledWith(42);
    expect(c.playNow).not.toHaveBeenCalled();
  });
  it('starts the item first, then seeks on the next tick', () => {
    vi.useFakeTimers();
    const c = fakeController();
    const item = mediaItem('b');
    jumpTo(c as PlayerController, item, false, 7);
    expect(c.playNow).toHaveBeenCalledWith([item]);
    expect(c.seek).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(c.seek).toHaveBeenCalledWith(7);
  });
});
