import type { ReactNode } from 'react';
import { formatTime } from '../format/time';
import { Icon } from './Icon';
import { showsPicture } from './thumbImage';
import { useImageState } from './useImageState';

export interface ThumbProps {
  src: string;
  alt?: string;
  duration?: number;
  isLive?: boolean;
  isPremiere?: boolean;
  /** This item is the one playing: the badge says so instead of the duration. */
  playing?: boolean;
  progress?: number;
  className?: string;
  round?: boolean;
  /** Above-the-fold artwork loads immediately; rows further down stay lazy. */
  eager?: boolean;
}

type BadgeProps = Pick<ThumbProps, 'duration' | 'isLive' | 'isPremiere' | 'playing'>;

const BADGE = 'absolute right-1 bottom-1 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide';

/** Playing › LIVE › PREMIERE › duration; nothing for unknown durations. */
function Badge({ duration, isLive, isPremiere, playing }: BadgeProps): ReactNode {
  if (playing) return <span className={`${BADGE} bg-accent text-on-accent`}>Playing</span>;
  if (isLive) return <span className={`${BADGE} bg-live text-white`}>LIVE</span>;
  if (isPremiere) return <span className={`${BADGE} bg-accent text-on-accent`}>PREMIERE</span>;
  if (duration === undefined || duration <= 0) return null;
  return (
    <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-white tabular-nums">
      {formatTime(duration)}
    </span>
  );
}

const FADE = 'transition-opacity duration-150';

/** A 16:9 thumbnail (or round avatar) with a badge and a watched-progress bar, over a glyph placeholder. */
export function Thumb({
  src,
  alt = '',
  progress,
  className = '',
  round = false,
  eager = false,
  ...badge
}: ThumbProps): ReactNode {
  const { state, onLoad, onError, attach } = useImageState(src);
  const loaded = showsPicture(state);
  const shape = round ? 'rounded-full aspect-square' : 'rounded-lg aspect-video';
  return (
    <div className={`relative shrink-0 overflow-hidden bg-surface-2 ${shape} ${className}`}>
      <span
        aria-hidden="true"
        data-testid="thumb-placeholder"
        className={`absolute inset-0 flex items-center justify-center text-muted/60 ${FADE} ${loaded ? 'opacity-0' : 'opacity-100'}`}
      >
        <Icon name={round ? 'following' : 'video'} size={round ? 20 : 26} />
      </span>
      {src ? (
        <img
          ref={attach}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={onLoad}
          onError={onError}
          className={`relative h-full w-full object-cover ${FADE} ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : null}
      <Badge {...badge} />
      {progress !== undefined && progress > 0 ? (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-black/40">
          <div
            className="h-full bg-accent"
            style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
