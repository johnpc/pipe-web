import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { relativeDate } from '../format/time';
import { useLibrary } from '../library/libraryContext';
import type { MediaItem, Position } from '../library/models';
import { useStore } from '../store/useStore';
import { RowMenu } from './RowMenu';
import { Thumb } from './Thumb';
import { useRowActions } from './useRowActions';

export interface VideoRowProps {
  item: MediaItem;
  /** Tapping the row plays it (lists) instead of opening the detail page. */
  playOnTap?: boolean;
  showArtist?: boolean;
  trailing?: ReactNode;
}

/** 0..1 of the item watched; a completed item shows a full bar. */
function rowProgress(pos: Position | undefined, duration: number): number {
  if (!pos || duration <= 0) return 0;
  return pos.completed ? 1 : pos.seconds / duration;
}

function RowBody({
  item,
  showArtist,
  pos,
}: {
  item: MediaItem;
  showArtist: boolean;
  pos?: Position;
}): ReactNode {
  const meta = [showArtist ? item.artist : '', relativeDate(item.uploaded, item.uploadedDate)]
    .filter(Boolean)
    .join(' · ');
  return (
    <>
      <Thumb
        src={item.thumbnail}
        duration={item.duration}
        isLive={item.isLive}
        progress={rowProgress(pos, item.duration)}
        className="w-36 sm:w-44"
      />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="line-clamp-2 text-sm leading-snug font-medium" data-testid="row-title">
          {item.title}
        </h3>
        {meta ? <p className="mt-1 truncate text-xs text-muted">{meta}</p> : null}
        {pos?.completed ? <p className="mt-0.5 text-xs text-muted">Watched</p> : null}
      </div>
    </>
  );
}

const TAP = 'flex min-w-0 flex-1 items-start gap-3 py-2 text-left';

/** The media row used by feed, search, channel, playlist, history and saved. */
export function VideoRow({ item, playOnTap = false, showArtist = true, trailing }: VideoRowProps): ReactNode {
  const positions = useStore(useLibrary().positions);
  const actions = useRowActions();
  const pos = positions[item.videoId];
  const body = <RowBody item={item} showArtist={showArtist} {...(pos ? { pos } : {})} />;
  return (
    <li
      className="flex items-center gap-1 rounded-row px-2 hover:bg-surface-2"
      data-testid="video-row"
      data-video-id={item.videoId}
    >
      {playOnTap ? (
        <button type="button" className={TAP} onClick={() => actions.play(item)}>
          {body}
        </button>
      ) : (
        <Link to={`/watch/${item.videoId}`} className={TAP}>
          {body}
        </Link>
      )}
      {trailing}
      <RowMenu item={item} />
    </li>
  );
}
