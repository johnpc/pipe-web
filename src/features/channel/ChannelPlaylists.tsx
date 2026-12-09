import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { playlistIdFrom } from '../../core/api/ids';
import { useChannelPlaylists } from '../../core/api/queries';
import { EmptyState, Skeleton } from '../../core/ui/States';
import { Thumb } from '../../core/ui/Thumb';

export function ChannelPlaylists({ data }: { data: string | null }): ReactNode {
  const tab = useChannelPlaylists(data);
  if (tab.isPending) return <Skeleton rows={3} />;
  const lists = tab.data?.content ?? [];
  if (lists.length === 0) return <EmptyState icon="queue" title="No playlists" />;
  return (
    <ul
      className="grid grid-cols-2 gap-3 px-4 pb-6 sm:grid-cols-3 lg:grid-cols-4"
      aria-label="Channel playlists"
    >
      {lists.map((p) => (
        <li key={p.url}>
          <Link to={`/playlist?list=${playlistIdFrom(p.url)}`} className="block" data-testid="playlist-card">
            <Thumb src={p.thumbnail} />
            <span className="mt-1 line-clamp-2 text-sm font-medium">{p.name}</span>
            {p.videos !== undefined ? <span className="text-xs text-muted">{p.videos} videos</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
