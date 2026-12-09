import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import type { UseQueryResult } from '@tanstack/react-query';
import { describeError } from '../../core/api/client';
import { useSearch, useSuggestions } from '../../core/api/queries';
import type { SearchResponse } from '../../core/api/types';
import { useLibrary } from '../../core/library/libraryContext';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState, ErrorState, Skeleton } from '../../core/ui/States';
import { RequireInstance } from '../instance/RequireInstance';
import { SearchBox } from './SearchBox';
import { SearchEmpty } from './SearchEmpty';
import { SearchFilters } from './SearchFilters';
import { DEFAULT_FILTER, emptyTitle, type SearchFilter } from './searchFilter';
import { SearchResults } from './SearchResults';
import { EMPTY_INPUT, committed, suggestionQuery, typed, type SearchInput } from './searchInput';
import { recordSearch } from './searchLogic';
import { useDebounced } from './useDebounced';

function Outcome({
  query,
  filter,
  results,
}: {
  query: string;
  filter: SearchFilter;
  results: UseQueryResult<SearchResponse>;
}): ReactNode {
  if (results.isPending) return <Skeleton />;
  if (results.isError)
    return <ErrorState message={describeError(results.error)} onRetry={() => void results.refetch()} />;
  if (results.data.items.length === 0) return <EmptyState icon="search" title={emptyTitle(query, filter)} />;
  return <SearchResults items={results.data.items} />;
}

/** Suggestions other than what is already typed, at most six. */
function pickSuggestions(all: string[] | undefined, query: string): string[] {
  return (all ?? []).filter((s) => s.toLowerCase() !== query.toLowerCase()).slice(0, 6);
}

interface SearchState {
  query: string;
  /** The query once typing has paused — what is actually searched. */
  settled: string;
  suggestions: string[];
  /** Submit / pick: search this now and remember it. */
  commit: (q: string) => void;
  type: (v: string) => void;
}

/** `/search?q=…` (and YouTube's `/results?search_query=…` via the redirect) opens with the query committed. */
function useSearchState(): SearchState {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState<SearchInput>(() => {
    const q = params.get('q');
    return q ? committed(q) : EMPTY_INPUT;
  });
  const { searchHistory } = useLibrary();
  const suggestions = useSuggestions(suggestionQuery(input));
  return {
    query: input.query,
    settled: useDebounced(input.query),
    suggestions: pickSuggestions(suggestions.data, input.query),
    commit: (q) => {
      setInput(committed(q));
      setParams(q ? { q } : {}, { replace: true });
      searchHistory.set((h) => recordSearch(h, q));
    },
    type: (v) => setInput(typed(v)),
  };
}

/** The narrowing control plus the results under it. */
function Results({ query }: { query: string }): ReactNode {
  const [filter, setFilter] = useState<SearchFilter>(DEFAULT_FILTER);
  const results = useSearch(query, filter);
  return (
    <>
      <div className="px-4 pt-3">
        <SearchFilters value={filter} onChange={setFilter} />
      </div>
      <Outcome query={query} filter={filter} results={results} />
    </>
  );
}

function SearchBody(): ReactNode {
  const s = useSearchState();
  return (
    <>
      <PageHeader title="Search" top />
      <div className="px-4 pt-3">
        <SearchBox
          value={s.query}
          onChange={s.type}
          onSubmit={() => s.commit(s.query)}
          suggestions={s.suggestions}
          onPick={s.commit}
        />
      </div>
      {s.settled.trim() === '' ? <SearchEmpty onPick={s.commit} /> : <Results query={s.settled} />}
    </>
  );
}

export function SearchScreen(): ReactNode {
  return (
    <RequireInstance>
      <SearchBody />
    </RequireInstance>
  );
}
