import type { ReactNode } from 'react';
import { statusText } from '../../core/player/domain/lifecycle';
import { usePlayer } from '../../core/player/react/usePlayer';
import { useStore } from '../../core/store/useStore';
import { IconButton } from '../../core/ui/Button';
import { Thumb } from '../../core/ui/Thumb';
import { useIsWide } from '../../core/ui/useMediaQuery';
import { formatTime } from '../../core/format/time';
import { playerSheet } from './playerUi';

/** The persistent bar above the tabs; tap to expand. Hidden until something is queued. */
export function MiniPlayerBar(): ReactNode {
  const { controller, snapshot, item, phase, isPlaying, isBuffering } = usePlayer();
  const wide = useIsWide();
  useStore(playerSheet);
  if (!item) return null;
  const status = statusText(phase);
  const pct = snapshot.duration > 0 ? (snapshot.currentTime / snapshot.duration) * 100 : 0;
  return (
    <div className="border-t border-line bg-surface" data-testid="mini-player">
      <div className="h-0.5 w-full bg-line">
        <div className="h-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center gap-2 px-2 py-1.5">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          onClick={() => playerSheet.set('expanded')}
          aria-label="Open player"
        >
          <Thumb src={item.thumbnail} className="w-14" eager />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" data-testid="mini-title">
              {item.title}
            </p>
            <p
              className={`truncate text-xs ${phase.kind === 'failed' ? 'text-danger' : 'text-muted'}`}
              data-testid="mini-status"
            >
              {status ?? item.artist}
            </p>
          </div>
          {wide ? (
            <span className="pl-4 text-xs text-muted tabular-nums">
              {formatTime(snapshot.currentTime)} / {formatTime(snapshot.duration)}
            </span>
          ) : null}
        </button>
        {wide ? (
          <IconButton icon="back10" label="Back 10 seconds" onClick={() => controller.skip(-10)} />
        ) : null}
        <IconButton
          icon={isPlaying ? 'pause' : 'play'}
          label={isPlaying ? 'Pause' : 'Play'}
          filled
          data-testid="mini-play-pause"
          className={isBuffering ? 'opacity-50' : ''}
          onClick={() => controller.togglePlayPause()}
        />
        {wide ? (
          <IconButton icon="forward10" label="Forward 10 seconds" onClick={() => controller.skip(10)} />
        ) : null}
        <IconButton
          icon="next"
          label="Next"
          filled
          onClick={() => controller.next()}
          disabled={snapshot.queue.index >= snapshot.queue.items.length - 1}
        />
      </div>
    </div>
  );
}
