import { describe, expect, it } from 'vitest';
import { SLEEP_OFF, sleepFires, sleepLabel, startSleep } from './sleepTimer';

describe('sleepTimer', () => {
  it('starts, fires and labels', () => {
    const t = startSleep(15, 0);
    expect(t).toEqual({ kind: 'until', at: 900_000 });
    expect(sleepFires(t, 899_999)).toBe(false);
    expect(sleepFires(t, 900_000)).toBe(true);
    expect(sleepLabel(t, 60_000)).toBe('14 min left');
    expect(startSleep(0)).toBe(SLEEP_OFF);
    expect(sleepLabel(SLEEP_OFF)).toBe('Off');
  });
  it('end of episode waits for the item to end', () => {
    const t = startSleep(-1);
    expect(sleepFires(t, 1)).toBe(false);
    expect(sleepFires(t, 1, true)).toBe(true);
    expect(sleepLabel(t)).toBe('End of episode');
    expect(sleepFires(SLEEP_OFF, 1, true)).toBe(false);
  });
});
