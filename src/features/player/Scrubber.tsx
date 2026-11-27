import { useState, type ReactNode } from 'react';
import { formatTime } from '../../core/format/time';
import type { MediaItem } from '../../core/library/models';
import type { PlayerSnapshot } from '../../core/player/controller/playerState';
import { usePlayer, type PlayerView } from '../../core/player/react/usePlayer';
import { SCRUB_IDLE, dragTo, releaseTarget, shownValue, type Scrub as ScrubState } from './scrub';

interface Scrub {
  /** Shown position: the drag value while dragging, else the playhead. */
  value: number;
  duration: number;
  live: boolean;
  onDrag: (seconds: number) => void;
  /** Pointer up / key up: seek once to where the drag ended. */
  commit: () => void;
}

/** The engine's duration once known, else what the list said about the item. */
function knownDuration(snapshot: PlayerSnapshot, item: MediaItem | null): number {
  return snapshot.duration > 0 ? snapshot.duration : (item?.duration ?? 0);
}

/** What the bar shows: the drag value while dragging, else the playhead. */
function shown({ snapshot, item }: PlayerView, drag: ScrubState): Pick<Scrub, 'value' | 'duration' | 'live'> {
  return {
    value: shownValue(drag, snapshot.currentTime),
    duration: knownDuration(snapshot, item),
    live: item?.isLive === true,
  };
}

/** Seeks once, to where the drag ended (a release without a drag is a no-op). */
function commitDrag(player: PlayerView, drag: ScrubState): void {
  const target = releaseTarget(drag);
  if (target !== null) player.controller.seek(target);
}

/** Drag state over the player: seeks on release so dragging does not spam the engine. */
function useScrub(): Scrub {
  const player = usePlayer();
  const [drag, setDrag] = useState<ScrubState>(SCRUB_IDLE);
  return {
    ...shown(player, drag),
    onDrag: (seconds) => setDrag(dragTo(seconds)),
    commit: () => {
      commitDrag(player, drag);
      setDrag(SCRUB_IDLE);
    },
  };
}

interface SeekRange {
  max: number;
  value: number;
  disabled: boolean;
  pct: string;
}

const percent = (value: number, duration: number): string =>
  `${duration > 0 ? (value / duration) * 100 : 0}%`;

/** Range-input geometry: a 1 s track until the duration is known; live streams cannot seek. */
function seekRange({ value, duration, live }: Scrub): SeekRange {
  const known = duration > 0;
  const max = known ? duration : 1;
  return { max, value: Math.min(value, max), disabled: live || !known, pct: percent(value, duration) };
}

function Times({ scrub }: { scrub: Scrub }): ReactNode {
  const remaining = Math.max(0, scrub.duration - scrub.value);
  return (
    <div className="flex justify-between text-xs text-muted tabular-nums">
      <span data-testid="elapsed">{formatTime(scrub.value)}</span>
      <span>{scrub.live ? 'LIVE' : `-${formatTime(remaining)}`}</span>
    </div>
  );
}

/** Seek bar with elapsed/remaining. */
export function Scrubber(): ReactNode {
  const scrub = useScrub();
  const range = seekRange(scrub);
  return (
    <div className="flex flex-col gap-1">
      <input
        type="range"
        className="scrubber"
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
      <Times scrub={scrub} />
    </div>
  );
}
