import { describe, expect, it } from 'vitest';
import { failed, initialPages, received, startLoading, tokenToLoad } from './pagination';

const row = { url: '/watch?v=a', title: 'a', thumbnail: '', duration: 1 };
describe('pagination', () => {
  it('starts exhausted without a token, otherwise ready', () => {
    expect(initialPages(null).page).toEqual({ kind: 'exhausted' });
    expect(initialPages('t').page).toEqual({ kind: 'more', next: 't' });
    expect(tokenToLoad(initialPages('t'))).toBe('t');
    expect(tokenToLoad(initialPages(null))).toBeNull();
  });
  it('loads, appends and ends', () => {
    const loading = startLoading(initialPages('t'));
    expect(loading.page).toEqual({ kind: 'loading', next: 't' });
    expect(tokenToLoad(loading)).toBeNull();
    expect(startLoading(loading)).toBe(loading);
    const more = received(loading, { content: [row], nextpage: 'u' });
    expect(more.items).toHaveLength(1);
    expect(more.page).toEqual({ kind: 'more', next: 'u' });
    expect(received(more, { content: [row], nextpage: null }).page).toEqual({ kind: 'exhausted' });
    expect(failed(more).page).toEqual({ kind: 'exhausted' });
  });
});
