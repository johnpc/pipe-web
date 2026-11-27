import { useState, type ReactNode } from 'react';
import { formatTime } from '../../core/format/time';
import { usePlayer } from '../../core/player/react/usePlayer';

/** Seek bar with elapsed/remaining; seeks on release so dragging does not spam the engine. */
export function Scrubber(): ReactNode {
  const { controller, snapshot, item } = usePlayer();
  const [drag, setDrag] = useState<number | null>(null);
  const duration = snapshot.duration > 0 ? snapshot.duration : (item?.duration ?? 0);
  const value = drag ?? snapshot.currentTime;
  const pct = duration > 0 ? (value / duration) * 100 : 0;
  const live = item?.isLive === true;
  return (
    <div className="flex flex-col gap-1">
      <input
        type="range"
        className="scrubber"
        aria-label="Seek"
        min={0}
        max={duration > 0 ? duration : 1}
        step={1}
        value={Math.min(value, duration || 1)}
        disabled={live || duration <= 0}
        style={{ ['--scrub' as string]: `${pct}%` }}
        onChange={(e) => setDrag(Number(e.target.value))}
        onPointerUp={() => {
          if (drag !== null) controller.seek(drag);
          setDrag(null);
        }}
        onKeyUp={() => {
          if (drag !== null) controller.seek(drag);
          setDrag(null);
        }}
      />
      <div className="flex justify-between text-xs text-muted tabular-nums">
        <span data-testid="elapsed">{formatTime(value)}</span>
        <span>{live ? 'LIVE' : `-${formatTime(Math.max(0, duration - value))}`}</span>
      </div>
    </div>
  );
}
