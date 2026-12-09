import type { ReactNode } from 'react';
import type { MediaItem } from '../../core/library/models';
import { Icon } from '../../core/ui/Icon';
import { Thumb } from '../../core/ui/Thumb';
import type { DetailKind } from '../detail/detailLogic';
import { useVideoHost } from '../player/useVideoHost';
import { VideoSurface } from '../player/VideoSurface';
import { useWatchPlayback } from './useWatchPlayback';
import { startsPlayback } from './watchQueue';

export interface WatchStageProps {
  item: MediaItem;
  kind: DetailKind;
  startAt: number | null;
  listId: string | null;
}

/** The video's artwork with a play button, until this video is the one playing. */
function Poster({
  item,
  kind,
  onPlay,
}: {
  item: MediaItem;
  kind: DetailKind;
  onPlay: () => void;
}): ReactNode {
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black" data-testid="watch-poster">
      <Thumb src={item.thumbnail} alt="" className="absolute inset-0 h-full w-full !rounded-none" eager />
      {startsPlayback(kind) ? (
        <button
          type="button"
          aria-label={kind === 'live' ? 'Watch live' : 'Play'}
          data-testid="play-button"
          className="absolute inset-0 flex items-center justify-center bg-black/20 text-white hover:bg-black/30"
          onClick={onPlay}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-on-accent shadow-float">
            <Icon name="play" size={40} filled />
          </span>
        </button>
      ) : null}
    </div>
  );
}

/**
 * The watch page's player: the picture at the full width of the content column, capped so it
 * leaves room for the title below (YouTube's theater proportions). Hosts the engine's surface
 * while this video plays; otherwise its poster.
 */
export function WatchStage({ item, kind, startAt, listId }: WatchStageProps): ReactNode {
  const host = useVideoHost();
  const { play } = useWatchPlayback(item, kind, startAt, listId);
  return (
    <div className="bg-black" data-testid="watch-stage" data-host={host}>
      <div className="mx-auto" style={{ width: 'min(100%, calc((100vh - 14rem) * 16 / 9))' }}>
        {host === 'stage' ? (
          <VideoSurface className="aspect-video w-full !rounded-none" controls="always" title={item.title} />
        ) : (
          <Poster item={item} kind={kind} onPlay={play} />
        )}
      </div>
    </div>
  );
}
