import type { ReactNode } from 'react';
import type { Subtitle } from '../../core/api/types';
import type { MediaItem } from '../../core/library/models';
import { Disclosure } from '../detail/Disclosure';
import { TranscriptTab } from './TranscriptTab';

/** The detail page's transcript, collapsed behind "Show" like the comments. */
export function TranscriptSection({
  subtitles,
  item,
}: {
  subtitles: Subtitle[] | null | undefined;
  item: MediaItem;
}): ReactNode {
  return (
    <Disclosure title="Transcript" testId="transcript-section">
      <TranscriptTab subtitles={subtitles} item={item} />
    </Disclosure>
  );
}
