import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { usePlaylist } from '../../core/api/queries';
import type { PlaylistResponse } from '../../core/api/types';
import { mediaItemFrom, type MediaItem } from '../../core/library/models';
import { AsyncScreen } from '../../core/ui/AsyncScreen';
import { PageHeader } from '../../core/ui/PageHeader';
import { Thumb } from '../../core/ui/Thumb';
import { VideoList } from '../../core/ui/VideoList';
import { RequireInstance } from '../instance/RequireInstance';
import { PlaylistActions } from './PlaylistActions';

export function playlistItems(p: PlaylistResponse): MediaItem[] {
  return p.relatedStreams.filter((r) => typeof r.title === 'string').map(mediaItemFrom);
}

function PlaylistBody({ id }: { id: string }): ReactNode {
  const playlist = usePlaylist(id);
  return (
    <AsyncScreen query={playlist} title="Playlist">
      {(p, back) => {
        const items = playlistItems(p);
        const art = p.thumbnailUrl ?? items[0]?.thumbnail ?? '';
        return (
          <div data-testid="playlist">
            <PageHeader title={p.name} back={back} />
            <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-end">
              <Thumb src={art} className="w-full sm:w-64" />
              <div className="flex-1">
                <h2 className="text-xl font-bold">{p.name}</h2>
                <p className="text-sm text-muted">
                  {[p.uploader, `${items.length} videos`].filter(Boolean).join(' · ')}
                </p>
                <PlaylistActions id={id} playlist={p} items={items} art={art} />
              </div>
            </div>
            <VideoList items={items} label="Playlist videos" />
          </div>
        );
      }}
    </AsyncScreen>
  );
}

export function PlaylistScreen(): ReactNode {
  const { id = '' } = useParams();
  return (
    <RequireInstance>
      <PlaylistBody key={id} id={id} />
    </RequireInstance>
  );
}
