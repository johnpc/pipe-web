// @stateMachine('Channel pagination')
// Piped's nextpage token as an explicit state: more pages (token in hand),
// loading one, or exhausted (no token, or a page failed — never loop on a bad token).
import type { ChannelTabResponse, RelatedStream } from '../../core/api/types';

export type Pagination =
  { kind: 'more'; next: string } | { kind: 'loading'; next: string } | { kind: 'exhausted' };

export interface Pages {
  items: RelatedStream[];
  page: Pagination;
}

export function initialPages(next: string | null | undefined): Pages {
  return { items: [], page: next ? { kind: 'more', next } : { kind: 'exhausted' } };
}

/** The token to fetch now, or null when nothing should start. */
export function tokenToLoad(p: Pages): string | null {
  return p.page.kind === 'more' ? p.page.next : null;
}

export function startLoading(p: Pages): Pages {
  return p.page.kind === 'more' ? { ...p, page: { kind: 'loading', next: p.page.next } } : p;
}

export function received(p: Pages, page: ChannelTabResponse): Pages {
  return {
    items: [...p.items, ...page.content],
    page: page.nextpage ? { kind: 'more', next: page.nextpage } : { kind: 'exhausted' },
  };
}

export function failed(p: Pages): Pages {
  return { ...p, page: { kind: 'exhausted' } };
}
