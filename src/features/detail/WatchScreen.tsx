import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { useStreams } from '../../core/api/queries';
import { AsyncScreen } from '../../core/ui/AsyncScreen';
import { PageHeader } from '../../core/ui/PageHeader';
import { RichText } from '../../core/ui/RichText';
import { Thumb } from '../../core/ui/Thumb';
import { VideoList } from '../../core/ui/VideoList';
import { RequireInstance } from '../instance/RequireInstance';
import { TranscriptSection } from '../transcript/TranscriptSection';
import { Chapters } from './Chapters';
import { Comments } from './Comments';
import { detailKind, itemFromStreams, relatedItems } from './detailLogic';
import { WatchActions } from './WatchActions';

const NOTICE: Partial<Record<ReturnType<typeof detailKind>, string>> = {
  premiere: 'This premiere hasn’t aired yet. Save it for later and come back.',
  unavailable: 'This video isn’t available on this instance.',
};

function WatchBody({ id }: { id: string }): ReactNode {
  const streams = useStreams(id);
  return (
    <AsyncScreen query={streams} title="Video">
      {(s, back) => {
        const item = itemFromStreams(id, s);
        const kind = detailKind(s);
        const related = relatedItems(s);
        return (
          <div data-testid="watch" data-kind={kind}>
            <PageHeader title={s.title} back={back} />
            <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-4 lg:max-w-5xl">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
                <Thumb
                  src={s.thumbnailUrl}
                  isLive={kind === 'live'}
                  isPremiere={kind === 'premiere'}
                  duration={s.duration}
                  className="w-full lg:w-[420px]"
                  eager
                />
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                  <div>
                    <h2 className="text-xl font-bold">{s.title}</h2>
                    {item.channelId ? (
                      <Link
                        to={`/channel/${item.channelId}`}
                        className="text-sm text-muted hover:text-accent"
                      >
                        {s.uploader}
                      </Link>
                    ) : (
                      <p className="text-sm text-muted">{s.uploader}</p>
                    )}
                  </div>
                  {NOTICE[kind] ? (
                    <p className="rounded-xl bg-surface-2 p-3 text-sm">{NOTICE[kind]}</p>
                  ) : null}
                  <WatchActions item={item} kind={kind} />
                </div>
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

export function WatchScreen(): ReactNode {
  const { id = '' } = useParams();
  return (
    <RequireInstance>
      <WatchBody key={id} id={id} />
    </RequireInstance>
  );
}
