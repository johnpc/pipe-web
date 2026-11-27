import { describe, expect, it } from 'vitest';
import { EMPTY_INPUT, committed, suggestionQuery, typed } from './searchInput';

describe('searchInput', () => {
  it('moves between typing and committed', () => {
    expect(EMPTY_INPUT).toEqual({ kind: 'typing', query: '' });
    expect(typed('ab')).toEqual({ kind: 'typing', query: 'ab' });
    expect(committed('ab')).toEqual({ kind: 'committed', query: 'ab' });
  });
  it('asks for suggestions only while typing', () => {
    expect(suggestionQuery(typed('ab'))).toBe('ab');
    expect(suggestionQuery(typed('a'))).toBe('');
    expect(suggestionQuery(committed('ab'))).toBe('');
  });
});
