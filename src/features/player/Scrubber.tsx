import type { ReactNode } from 'react';
import { formatTime } from '../../core/format/time';
import { seekRange, useScrub, type Scrub } from './useScrub';

function Times({ scrub }: { scrub: Scrub }): ReactNode {
  const remaining = Math.max(0, scrub.duration - scrub.value);
  return (
    <div className="flex justify-between text-xs text-muted tabular-nums">
      <span data-testid="elapsed">{formatTime(scrub.value)}</span>
      <span>{scrub.live ? 'LIVE' : `-${formatTime(remaining)}`}</span>
    </div>
  );
}

/** The seek bar itself, shared by the player body and the overlay controls. */
export function SeekBar({ scrub, className = '' }: { scrub: Scrub; className?: string }): ReactNode {
  const range = seekRange(scrub);
  return (
    <input
      type="range"
      className={`scrubber ${className}`}
      aria-label="Seek"
      min={0}
      max={range.max}
      step={1}
      value={range.value}
      disabled={range.disabled}
      style={{ ['--scrub' as string]: range.pct }}
      onChange={(e) => scrub.onDrag(Number(e.target.value))}
      onPointerUp={scrub.commit}
      onKeyUp={scrub.commit}
    />
  );
}

/** Seek bar with elapsed/remaining. */
export function Scrubber(): ReactNode {
  const scrub = useScrub();
  return (
    <div className="flex flex-col gap-1">
      <SeekBar scrub={scrub} />
      <Times scrub={scrub} />
    </div>
  );
}
