import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { StreamResponse } from '../../core/api/types';
import type { MediaItem } from '../../core/library/models';
import { RichText } from '../../core/ui/RichText';
import { streamMeta } from '../detail/detailLogic';

/** Title, channel, upload date and description of the now-playing video, plus the way to its full page. */
export function PlayerInfoTab({
  item,
  stream,
  onNavigate,
}: {
  item: MediaItem;
  stream: StreamResponse | undefined;
  onNavigate?: (() => void) | undefined;
}): ReactNode {
  const meta = streamMeta(stream);
  return (
    <section aria-label="Info" className="flex flex-col gap-3" data-testid="player-info">
      <div>
        <h3 className="text-base font-semibold">{item.title}</h3>
        {item.channelId ? (
          <Link
            to={`/channel/${item.channelId}`}
            className="text-sm text-muted hover:text-accent"
            onClick={onNavigate}
          >
            {item.artist}
          </Link>
        ) : (
          <p className="text-sm text-muted">{item.artist}</p>
        )}
        {meta ? <p className="pt-1 text-xs text-muted">{meta}</p> : null}
      </div>
      {stream?.description ? (
        <RichText html={stream.description} />
      ) : (
        <p className="text-sm text-muted">No description.</p>
      )}
      <Link
        to={`/watch?v=${item.videoId}`}
        className="text-sm text-accent hover:underline"
        onClick={onNavigate}
      >
        Open details page
      </Link>
    </section>
  );
}
