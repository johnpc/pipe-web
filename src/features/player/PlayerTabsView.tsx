import { useState, type ReactNode } from 'react';
import { useStreams } from '../../core/api/queries';
import type { Chapter, StreamResponse } from '../../core/api/types';
import type { MediaItem } from '../../core/library/models';
import { EmptyState } from '../../core/ui/States';
import { VideoList } from '../../core/ui/VideoList';
import { Chapters } from '../detail/Chapters';
import { Comments } from '../detail/Comments';
import { relatedItems } from '../detail/detailLogic';
import { TranscriptTab } from '../transcript/TranscriptTab';
import { PlayerInfoTab } from './PlayerInfoTab';
import { PlayerTabStrip } from './PlayerTabStrip';
import { DEFAULT_TAB, type PlayerTab } from './playerTabs';
import { QueueList } from './QueueList';

function UpNextTab({ related }: { related: MediaItem[] }): ReactNode {
  if (related.length === 0) return <EmptyState icon="next" title="Nothing up next" />;
  return <VideoList items={related} playOnTap label="Up next" />;
}

function ChaptersTab({ chapters, item }: { chapters: Chapter[]; item: MediaItem }): ReactNode {
  if (chapters.length === 0) return <EmptyState icon="feed" title="No chapters" />;
  return <Chapters chapters={chapters} item={item} />;
}

interface PanelProps {
  tab: PlayerTab;
  item: MediaItem;
  stream: StreamResponse | undefined;
  onNavigate?: (() => void) | undefined;
}

/** The selected section's content; everything but the queue comes from the item's stream details. */
function TabPanel({ tab, item, stream, onNavigate }: PanelProps): ReactNode {
  switch (tab) {
    case 'queue':
      return <QueueList />;
    case 'upNext':
      return <UpNextTab related={relatedItems(stream)} />;
    case 'chapters':
      return <ChaptersTab chapters={stream?.chapters ?? []} item={item} />;
    case 'info':
      return <PlayerInfoTab item={item} stream={stream} onNavigate={onNavigate} />;
    case 'comments':
      return <Comments videoId={item.videoId} autoOpen />;
    case 'transcript':
      return <TranscriptTab subtitles={stream?.subtitles ?? []} item={item} />;
  }
}

/** Queue · Up Next · Chapters · Info · Comments · Transcript under the transport (pipe's PlayerTabsView). */
export function PlayerTabs({
  item,
  onNavigate,
}: {
  item: MediaItem;
  onNavigate?: (() => void) | undefined;
}): ReactNode {
  const [tab, setTab] = useState<PlayerTab>(DEFAULT_TAB);
  const streams = useStreams(item.videoId);
  const waiting = tab !== 'queue' && streams.isPending;
  return (
    <div className="flex flex-col gap-3">
      <PlayerTabStrip value={tab} onChange={setTab} />
      <div
        role="tabpanel"
        id="player-tabpanel"
        aria-labelledby={`player-tab-${tab}`}
        data-testid="player-tabpanel"
      >
        {waiting ? (
          <p className="py-6 text-center text-sm text-muted">Loading…</p>
        ) : (
          <TabPanel tab={tab} item={item} stream={streams.data} onNavigate={onNavigate} />
        )}
      </div>
    </div>
  );
}
