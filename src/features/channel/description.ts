// @stateMachine('Channel description')
// The channel description is three clamped lines of plain text until the
// reader asks for more; expanded, it is the full rich text (links, breaks).
export type Description = 'collapsed' | 'expanded';

export function toggleDescription(state: Description): Description {
  return state === 'collapsed' ? 'expanded' : 'collapsed';
}

const SHORT_CHARS = 140;
const CLAMP_LINES = 3;

/** Short, few-line descriptions fit the clamp already and need no More / Less control. */
export function needsToggle(text: string): boolean {
  return text.length > SHORT_CHARS || text.split('\n').length > CLAMP_LINES;
}
