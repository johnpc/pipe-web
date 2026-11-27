import { useState, type ReactNode } from 'react';
import { describeError } from '../../core/api/client';
import { useSearch, useSuggestions } from '../../core/api/queries';
import { useLibrary } from '../../core/library/libraryContext';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState, ErrorState, Skeleton } from '../../core/ui/States';
import { RequireInstance } from '../instance/RequireInstance';
import { SearchBox } from './SearchBox';
import { SearchEmpty } from './SearchEmpty';
import { SearchResults } from './SearchResults';
import { recordSearch } from './searchLogic';
import { useDebounced } from './useDebounced';

function SearchBody(): ReactNode {
  const [query, setQuery] = useState('');
  const [committed, setCommitted] = useState(false);
  const settled = useDebounced(query);
  const { searchHistory } = useLibrary();
  const results = useSearch(settled);
  const suggestions = useSuggestions(committed ? '' : query);
  const commit = (q: string): void => {
    setQuery(q);
    setCommitted(true);
    searchHistory.set((h) => recordSearch(h, q));
  };
  return (
    <>
      <PageHeader title="Search" />
      <div className="px-4 pt-3">
        <SearchBox
          value={query}
          onChange={(v) => {
            setQuery(v);
            setCommitted(false);
          }}
          onSubmit={() => commit(query)}
          suggestions={(suggestions.data ?? [])
            .filter((s) => s.toLowerCase() !== query.toLowerCase())
            .slice(0, 6)}
          onPick={commit}
        />
      </div>
      {settled.trim() === '' ? (
        <SearchEmpty onPick={commit} />
      ) : results.isPending ? (
        <Skeleton />
      ) : results.isError ? (
        <ErrorState message={describeError(results.error)} onRetry={() => void results.refetch()} />
      ) : results.data.items.length === 0 ? (
        <EmptyState icon="search" title={`No results for “${settled}”`} />
      ) : (
        <SearchResults items={results.data.items} />
      )}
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
