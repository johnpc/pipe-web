import type { ReactNode } from 'react';
import { formatTime } from '../format/time';

export interface ThumbProps {
  src: string;
  alt?: string;
  duration?: number;
  isLive?: boolean;
  progress?: number;
  className?: string;
  round?: boolean;
}

/** A 16:9 thumbnail (or round avatar) with duration / LIVE badge and a watched-progress bar. */
export function Thumb({
  src,
  alt = '',
  duration,
  isLive,
  progress,
  className = '',
  round = false,
}: ThumbProps): ReactNode {
  const shape = round ? 'rounded-full aspect-square' : 'rounded-lg aspect-video';
  return (
    <div className={`relative shrink-0 overflow-hidden bg-surface-2 ${shape} ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : null}
      {isLive ? (
        <span className="absolute right-1 bottom-1 rounded bg-live px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
          LIVE
        </span>
      ) : duration !== undefined && duration > 0 ? (
        <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-white tabular-nums">
          {formatTime(duration)}
        </span>
      ) : null}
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
