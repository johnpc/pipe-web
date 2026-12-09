import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { useStreams } from '../../core/api/queries';
import { AsyncScreen } from '../../core/ui/AsyncScreen';
import { PageHeader } from '../../core/ui/PageHeader';
import { RichText } from '../../core/ui/RichText';
import { VideoList } from '../../core/ui/VideoList';
import { RequireInstance } from '../instance/RequireInstance';
import { TranscriptSection } from '../transcript/TranscriptSection';
import { WatchStage } from '../watch/WatchStage';
import { parseWatchParams, type WatchParams } from '../watch/watchParams';
import { Chapters } from './Chapters';
import { Comments } from './Comments';
import { detailKind, itemFromStreams, relatedItems, streamMeta } from './detailLogic';
import { WatchActions } from './WatchActions';

const NOTICE: Partial<Record<ReturnType<typeof detailKind>, string>> = {
  premiere: 'This premiere hasn’t aired yet. Save it for later and come back.',
  unavailable: 'This video isn’t available on this instance.',
};

function WatchBody({ params }: { params: WatchParams }): ReactNode {
  const id = params.videoId;
  const streams = useStreams(id);
  return (
    <AsyncScreen query={streams} title="Video">
      {(s, back) => {
        const item = itemFromStreams(id, s);
        const kind = detailKind(s);
        const related = relatedItems(s);
        const meta = streamMeta(s);
        return (
          <div data-testid="watch" data-kind={kind}>
            <PageHeader title={s.title} back={back} />
            <WatchStage item={item} kind={kind} startAt={params.startAt} listId={params.listId} />
            <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-4">
              <div className="flex flex-col gap-3">
                <div>
                  <h2 className="text-xl font-bold">{s.title}</h2>
                  {item.channelId ? (
                    <Link to={`/channel/${item.channelId}`} className="text-sm text-muted hover:text-accent">
                      {s.uploader}
                    </Link>
                  ) : (
                    <p className="text-sm text-muted">{s.uploader}</p>
                  )}
                  {meta ? <p className="pt-1 text-xs text-muted">{meta}</p> : null}
                </div>
                {NOTICE[kind] ? <p className="rounded-xl bg-surface-2 p-3 text-sm">{NOTICE[kind]}</p> : null}
                <WatchActions item={item} kind={kind} />
              </div>
              <Chapters chapters={s.chapters ?? []} item={item} />
              <RichText html={s.description} />
              <Comments videoId={id} />
              <TranscriptSection subtitles={s.subtitles} item={item} />
              {related.length > 0 ? (
                <section aria-label="Related">
                  <h3 className="pb-1 text-sm font-semibold text-muted">Related</h3>
                  <VideoList items={related} />
                </section>
              ) : null}
            </div>
          </div>
        );
      }}
    </AsyncScreen>
  );
}

/** `/watch?v=<id>` — YouTube's own address, so a swapped host just works. */
export function WatchScreen(): ReactNode {
  const params = parseWatchParams(useLocation().search);
  return (
    <RequireInstance>
      <WatchBody key={params.videoId} params={params} />
    </RequireInstance>
  );
}
