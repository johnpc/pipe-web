// @stateMachine('Sleep timer')
// Off, counting down to a wall-clock deadline, or "stop at end of episode".
export type SleepTimer = { kind: 'off' } | { kind: 'until'; at: number } | { kind: 'end-of-item' };

export const SLEEP_OFF: SleepTimer = { kind: 'off' };

export function startSleep(minutes: number, now = Date.now()): SleepTimer {
  if (minutes === -1) return { kind: 'end-of-item' };
  return minutes > 0 ? { kind: 'until', at: now + minutes * 60_000 } : SLEEP_OFF;
}

/** Should playback stop now? (tick on a timer; the item end asks with `itemEnded`). */
export function sleepFires(t: SleepTimer, now: number, itemEnded = false): boolean {
  if (t.kind === 'until') return now >= t.at;
  if (t.kind === 'end-of-item') return itemEnded;
  return false;
}

export function sleepLabel(t: SleepTimer, now = Date.now()): string {
  if (t.kind === 'off') return 'Off';
  if (t.kind === 'end-of-item') return 'End of episode';
  const mins = Math.max(0, Math.ceil((t.at - now) / 60_000));
  return `${mins} min left`;
}

export const SLEEP_CHOICES: { minutes: number; label: string }[] = [
  { minutes: 0, label: 'Off' },
  { minutes: 15, label: '15 minutes' },
  { minutes: 30, label: '30 minutes' },
  { minutes: 45, label: '45 minutes' },
  { minutes: 60, label: '1 hour' },
  { minutes: -1, label: 'End of episode' },
];
