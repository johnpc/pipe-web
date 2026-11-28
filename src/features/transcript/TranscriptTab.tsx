import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Subtitle } from '../../core/api/types';
import { formatTime } from '../../core/format/time';
import type { MediaItem } from '../../core/library/models';
import { usePlayer } from '../../core/player/react/usePlayer';
import { Button } from '../../core/ui/Button';
import { EmptyState } from '../../core/ui/States';
import { toasts } from '../../core/ui/toast';
import { jumpTo } from '../detail/jumpTo';
import { currentCue, filterCues, plainText, type Cue } from './transcript';
import { useTranscript } from './useTranscript';

/** One line; the one under the playhead is highlighted and scrolled into view as playback follows along. */
function CueRow({ cue, active, onPick }: { cue: Cue; active: boolean; onPick: () => void }): ReactNode {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);
  return (
    <li ref={ref}>
      <button
        type="button"
        aria-current={active ? 'true' : undefined}
        className={`flex w-full gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-surface-2 ${active ? 'bg-surface-2 text-accent' : ''}`}
        onClick={onPick}
      >
        <span className="w-12 shrink-0 pt-px text-xs text-muted tabular-nums">{formatTime(cue.start)}</span>
        <span className="leading-relaxed">{cue.text}</span>
      </button>
    </li>
  );
}

/** Tapping a cue seeks (starting the item first when another one is playing). */
function CueList({ cues, shown, item }: { cues: Cue[]; shown: Cue[]; item: MediaItem }): ReactNode {
  const { controller, snapshot, item: playing } = usePlayer();
  const isCurrent = playing?.videoId === item.videoId;
  const active = isCurrent ? currentCue(cues, snapshot.currentTime) : null;
  if (shown.length === 0) return <p className="py-3 text-center text-sm text-muted">No lines match.</p>;
  return (
    <ol className="flex flex-col" data-testid="transcript-cues">
      {shown.map((cue) => (
        <CueRow
          key={cue.start}
          cue={cue}
          active={active?.start === cue.start}
          onPick={() => jumpTo(controller, item, isCurrent, cue.start)}
        />
      ))}
    </ol>
  );
}

function CopyButton({ cues }: { cues: Cue[] }): ReactNode {
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(plainText(cues));
      toasts.show('Transcript copied');
    } catch {
      toasts.show('Couldn’t copy the transcript');
    }
  };
  return (
    <Button variant="ghost" onClick={() => void copy()} disabled={typeof navigator.clipboard === 'undefined'}>
      Copy transcript
    </Button>
  );
}

/** The transcript of `item`: a find box, the cue list, and a copy button (pipe's TranscriptTab). */
export function TranscriptTab({
  subtitles,
  item,
}: {
  subtitles: Subtitle[] | null | undefined;
  item: MediaItem;
}): ReactNode {
  const state = useTranscript(subtitles);
  const [query, setQuery] = useState('');
  if (state.kind === 'loading')
    return <p className="py-6 text-center text-sm text-muted">Loading transcript…</p>;
  if (state.kind === 'none')
    return (
      <EmptyState icon="comment" title="No transcript" body="No transcript available from this instance." />
    );
  return (
    <div className="flex flex-col gap-2" data-testid="transcript">
      <div className="flex items-center gap-2">
        <input
          type="search"
          aria-label="Find in transcript"
          placeholder="Find in transcript"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded-full border border-line bg-surface px-3 py-1.5 text-sm"
        />
        <CopyButton cues={state.cues} />
      </div>
      <CueList cues={state.cues} shown={filterCues(state.cues, query)} item={item} />
    </div>
  );
}
