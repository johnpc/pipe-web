import type { ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { hasNext, hasPrevious } from '../../core/player/domain/queue';
import { IconButton } from '../../core/ui/Button';

/** Previous · −10 s · play/pause · +10 s · next. Same control on every surface. */
export function Transport({ size = 'lg' }: { size?: 'sm' | 'lg' }): ReactNode {
  const { controller, snapshot, isPlaying, isBuffering, phase } = usePlayer();
  const big = size === 'lg';
  return (
    <div className="flex items-center justify-center gap-1" data-testid="transport">
      <IconButton
        icon="previous"
        label="Previous"
        filled
        onClick={() => controller.previous()}
        disabled={!hasPrevious(snapshot.queue) && snapshot.currentTime <= 5}
      />
      <IconButton icon="back10" label="Back 10 seconds" onClick={() => controller.skip(-10)} />
      <button
        type="button"
        aria-label={isPlaying ? 'Pause' : 'Play'}
        data-testid="play-pause"
        data-phase={phase.kind}
        className={`relative mx-1 flex items-center justify-center rounded-full bg-accent text-on-accent hover:bg-accent-strong ${big ? 'h-16 w-16' : 'h-11 w-11'}`}
        onClick={() => controller.togglePlayPause()}
      >
        <span className={isBuffering ? 'opacity-40' : ''}>
          <svg
            width={big ? 30 : 22}
            height={big ? 30 : 22}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={isPlaying ? 'M7 4h4v16H7zM13 4h4v16h-4z' : 'M7 4l12 8-12 8z'} />
          </svg>
        </span>
        {isBuffering ? (
          <span
            className="absolute inset-0 animate-spin rounded-full border-2 border-on-accent/30 border-t-on-accent"
            data-testid="buffering"
          />
        ) : null}
      </button>
      <IconButton icon="forward10" label="Forward 10 seconds" onClick={() => controller.skip(10)} />
      <IconButton
        icon="next"
        label="Next"
        filled
        onClick={() => controller.next()}
        disabled={!hasNext(snapshot.queue)}
      />
    </div>
  );
}
