import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { SearchItem } from '../../core/api/types';
import { channelIdFrom, playlistIdFrom } from '../../core/api/ids';
import { compactCount } from '../../core/format/time';
import { mediaItemFrom } from '../../core/library/models';
import { Thumb } from '../../core/ui/Thumb';
import { VideoList } from '../../core/ui/VideoList';
import { splitResults } from './searchLogic';

export function SearchResults({ items }: { items: SearchItem[] }): ReactNode {
  const { streams, channels, playlists } = splitResults(items);
  return (
    <div data-testid="search-results">
      {channels.length > 0 ? (
        <ul className="flex flex-col gap-1 px-2 pb-2" aria-label="Channels">
          {channels.map((c) => (
            <li key={c.url}>
              <Link
                to={`/channel/${channelIdFrom(c.url) ?? ''}`}
                className="flex items-center gap-3 rounded-row px-2 py-2 hover:bg-surface-2"
                data-testid="channel-row"
              >
                <Thumb src={c.thumbnail} round eager className="w-14" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{c.name}</span>
                  {c.subscribers !== undefined && c.subscribers >= 0 ? (
                    <span className="text-xs text-muted">{compactCount(c.subscribers)} subscribers</span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {playlists.length > 0 ? (
        <ul className="flex flex-col gap-1 px-2 pb-2" aria-label="Playlists">
          {playlists.map((p) => (
            <li key={p.url}>
              <Link
                to={`/playlist?list=${playlistIdFrom(p.url)}`}
                className="flex items-center gap-3 rounded-row px-2 py-2 hover:bg-surface-2"
                data-testid="playlist-row"
              >
                <Thumb src={p.thumbnail} eager className="w-28" />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-medium">{p.name}</span>
                  <span className="text-xs text-muted">
                    Playlist{p.uploaderName ? ` · ${p.uploaderName}` : ''}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <VideoList items={streams.map(mediaItemFrom)} label="Videos" />
    </div>
  );
}
