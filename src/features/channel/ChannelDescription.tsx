import { useState, type ReactNode } from 'react';
import { htmlToText } from '../../core/format/safeHtml';
import { RichText } from '../../core/ui/RichText';
import { needsToggle, toggleDescription, type Description } from './description';

/** Three clamped lines of plain text (so the clamp never cuts a glyph) with More / Less to the full rich text. */
export function ChannelDescription({ text }: { text: string }): ReactNode {
  const [state, setState] = useState<Description>('collapsed');
  const plain = htmlToText(text);
  const expanded = state === 'expanded';
  return (
    <div className="px-4 pb-3">
      {expanded ? (
        <RichText text={text} className="text-muted" />
      ) : (
        <p className="line-clamp-3 text-sm leading-relaxed break-words whitespace-pre-line text-muted">
          {plain}
        </p>
      )}
      {needsToggle(plain) ? (
        <button
          type="button"
          aria-expanded={expanded}
          className="mt-1 min-h-9 text-sm font-medium text-accent"
          onClick={() => setState(toggleDescription)}
        >
          {expanded ? 'Less' : 'More'}
        </button>
      ) : null}
    </div>
  );
}
