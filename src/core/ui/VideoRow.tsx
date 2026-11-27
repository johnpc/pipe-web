import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../library/libraryContext';
import { premiereOf, type MediaItem, type Position } from '../library/models';
import { rowProgress, whenLabel } from './rowMeta';
import { useStore } from '../store/useStore';
import { RowMenu, type RowMenuEntry } from './RowMenu';
import { Thumb } from './Thumb';
import { useNowPlayingId } from './useNowPlaying';
import { useRowActions } from './useRowActions';

export interface VideoRowProps {
  item: MediaItem;
  /** Tapping the row plays it (lists) instead of opening the detail page. */
  playOnTap?: boolean;
  showArtist?: boolean;
  trailing?: ReactNode;
  /** Extra entries at the end of the row's "…" menu (e.g. remove from history). */
  menu?: RowMenuEntry[];
  /** Above the fold: load the thumbnail at once. */
  eager?: boolean;
}

function RowBody({
  item,
  showArtist,
  playing,
  eager,
  pos,
}: {
  item: MediaItem;
  showArtist: boolean;
  playing: boolean;
  eager: boolean;
  pos?: Position;
}): ReactNode {
  const premiere = premiereOf(item) !== null;
  const meta = [showArtist ? item.artist : '', premiere ? '' : whenLabel(item)].filter(Boolean).join(' · ');
  return (
    <>
      <Thumb
        src={item.thumbnail}
        duration={item.duration}
        isLive={item.isLive}
        isPremiere={premiere}
        playing={playing}
        eager={eager}
        progress={rowProgress(pos, item.duration)}
        className="w-36 sm:w-44"
      />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="line-clamp-2 text-sm leading-snug font-medium" data-testid="row-title">
          {item.title}
        </h3>
        {meta ? <p className="mt-1 truncate text-xs text-muted">{meta}</p> : null}
        {premiere ? (
          <p className="mt-0.5 truncate text-xs font-medium text-accent">{whenLabel(item)}</p>
        ) : null}
        {pos?.completed ? <p className="mt-0.5 text-xs text-muted">Watched</p> : null}
      </div>
    </>
  );
}

const TAP = 'flex min-w-0 flex-1 items-start gap-3 py-2 text-left';

/** The media row used by feed, search, channel, playlist, history and saved. */
export function VideoRow({
  item,
  playOnTap = false,
  showArtist = true,
  trailing,
  menu,
  eager = false,
}: VideoRowProps): ReactNode {
  const positions = useStore(useLibrary().positions);
  const actions = useRowActions();
  const playing = useNowPlayingId() === item.videoId;
  const pos = positions[item.videoId];
  const body = (
    <RowBody item={item} showArtist={showArtist} playing={playing} eager={eager} {...(pos ? { pos } : {})} />
  );
  return (
    <li
      className={`flex items-center gap-1 rounded-row px-2 hover:bg-surface-2 ${playing ? 'bg-accent/10' : ''}`}
      data-testid="video-row"
      data-video-id={item.videoId}
      aria-current={playing ? 'true' : undefined}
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
      <RowMenu item={item} {...(menu ? { extra: menu } : {})} />
    </li>
  );
}
