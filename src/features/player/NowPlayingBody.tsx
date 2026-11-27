import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { statusText } from '../../core/player/domain/lifecycle';
import { usePlayer } from '../../core/player/react/usePlayer';
import { Icon } from '../../core/ui/Icon';
import { PlayerOptions } from './PlayerOptions';
import { QueueList } from './QueueList';
import { Scrubber } from './Scrubber';
import { Transport } from './Transport';
import { VideoSurface } from './VideoSurface';

/** The full player's content, shared by the phone sheet and the desktop column. */
export function NowPlayingBody({ onNavigate }: { onNavigate?: () => void }): ReactNode {
  const { item, phase } = usePlayer();
  if (!item)
    return (
      <div
        className="flex flex-col items-center gap-3 p-10 text-center text-muted"
        data-testid="nothing-playing"
      >
        <Icon name="pipe" size={32} filled className="text-accent/60" />
        <p className="text-sm font-medium">Nothing playing</p>
        <p className="text-xs">Pick something from your feed or a search — it will play here.</p>
      </div>
    );
  const status = statusText(phase);
  return (
    <div className="flex flex-col gap-5 p-4" data-testid="now-playing">
      <VideoSurface className="aspect-video w-full" />
      <div className="text-center">
        <h2 className="line-clamp-2 text-lg font-semibold" data-testid="now-playing-title">
          {item.title}
        </h2>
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
        {status ? (
          <p
            className={`mt-1 text-xs ${phase.kind === 'failed' ? 'text-danger' : 'text-muted'}`}
            data-testid="player-status"
          >
            {status}
          </p>
        ) : null}
      </div>
      <Scrubber />
      <Transport />
      <PlayerOptions />
      <Link
        to={`/watch/${item.videoId}`}
        className="text-center text-sm text-accent hover:underline"
        onClick={onNavigate}
      >
        Details, chapters &amp; comments
      </Link>
      <QueueList />
    </div>
  );
}
