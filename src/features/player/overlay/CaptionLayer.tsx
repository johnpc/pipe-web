import type { ReactNode } from 'react';
import type { Cue } from '../../transcript/transcript';

/** The caption line over the picture; lifts above the control bar while it shows. */
export function CaptionLayer({ cue, raised }: { cue: Cue | null; raised: boolean }): ReactNode {
  if (!cue) return null;
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 transition-[bottom] duration-200 ${raised ? 'bottom-[4.5rem]' : 'bottom-4'}`}
      data-testid="caption-cue"
    >
      <span className="caption-text max-w-[92%] rounded bg-black/75 px-2 py-0.5 text-center leading-snug text-white">
        {cue.text}
      </span>
    </div>
  );
}
