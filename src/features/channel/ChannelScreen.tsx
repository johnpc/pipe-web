import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { useChannel } from '../../core/api/queries';
import { mediaItemFrom } from '../../core/library/models';
import { usePlayerController } from '../../core/player/react/playerContext';
import { AsyncScreen } from '../../core/ui/AsyncScreen';
import { Button } from '../../core/ui/Button';
import { PageHeader } from '../../core/ui/PageHeader';
import { RequireInstance } from '../instance/RequireInstance';
import { ChannelHeader } from './ChannelHeader';
import { ChannelPlaylists } from './ChannelPlaylists';
import { ChannelVideos } from './ChannelVideos';
import { sections, type ChannelSection } from './channelLogic';

function ChannelBody({ id }: { id: string }): ReactNode {
  const channel = useChannel(id);
  const controller = usePlayerController();
  const [section, setSection] = useState<ChannelSection>('videos');
  return (
    <AsyncScreen query={channel} title="Channel">
      {(c, back) => {
        const tabs = sections(c.tabs);
        const active = tabs.find((t) => t.id === section) ?? tabs[0];
        return (
          <div data-testid="channel">
            <PageHeader title={c.name} back={back} />
            <ChannelHeader channel={c} />
            <div className="flex items-center gap-2 px-4 pb-2">
              <div role="tablist" className="flex gap-1 rounded-full bg-surface-2 p-1">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    type="button"
                    aria-selected={t.id === active?.id}
                    className={`rounded-full px-3 py-1 text-sm ${t.id === active?.id ? 'bg-surface font-medium shadow' : 'text-muted'}`}
                    onClick={() => setSection(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="flex-1" />
              {c.relatedStreams.length > 0 ? (
                <Button icon="play" onClick={() => controller.playNow(c.relatedStreams.map(mediaItemFrom))}>
                  Play all
                </Button>
              ) : null}
            </div>
            {active?.id === 'playlists' ? (
              <ChannelPlaylists data={active.data} />
            ) : (
              <ChannelVideos channel={c} tabData={active?.data ?? null} />
            )}
          </div>
        );
      }}
    </AsyncScreen>
  );
}

export function ChannelScreen(): ReactNode {
  const { id = '' } = useParams();
  return (
    <RequireInstance>
      <ChannelBody key={id} id={id} />
    </RequireInstance>
  );
}
