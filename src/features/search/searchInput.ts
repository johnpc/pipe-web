// @stateMachine('Search input')
// What the search box is doing: typing (suggestions wanted) or committed (a
// query was submitted/picked; no suggestions until the user types again).
export type SearchInput = { kind: 'typing'; query: string } | { kind: 'committed'; query: string };

export const EMPTY_INPUT: SearchInput = { kind: 'typing', query: '' };

export function typed(query: string): SearchInput {
  return { kind: 'typing', query };
}

export function committed(query: string): SearchInput {
  return { kind: 'committed', query };
}

/** Suggestions are fetched only while typing something non-trivial. */
export function suggestionQuery(s: SearchInput): string {
  return s.kind === 'typing' && s.query.trim().length > 1 ? s.query : '';
}
