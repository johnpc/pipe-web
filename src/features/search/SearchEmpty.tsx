import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTrending } from '../../core/api/queries';
import { useLibrary } from '../../core/library/libraryContext';
import { useStore } from '../../core/store/useStore';
import { EmptyState } from '../../core/ui/States';
import { trendingChips } from './searchLogic';

function Chips({ title, children }: { title: string; children: ReactNode }): ReactNode {
  return (
    <section className="px-4 pt-3">
      <h2 className="pb-2 text-sm font-semibold text-muted">{title}</h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}
const chip = 'rounded-full bg-surface-2 px-3 py-1.5 text-sm hover:bg-line';

/** The empty search screen: recent searches and channels from the instance's trending list. */
export function SearchEmpty({ onPick }: { onPick: (q: string) => void }): ReactNode {
  const { searchHistory } = useLibrary();
  const history = useStore(searchHistory);
  const trending = useTrending();
  const chips = trending.data ? trendingChips(trending.data) : [];
  return (
    <>
      {history.length > 0 ? (
        <Chips title="Recent searches">
          {history.map((h) => (
            <button key={h} type="button" className={chip} onClick={() => onPick(h)}>
              {h}
            </button>
          ))}
          <button
            type="button"
            className="px-2 py-1.5 text-sm text-muted hover:text-danger"
            onClick={() => searchHistory.set([])}
          >
            Clear
          </button>
        </Chips>
      ) : null}
      {chips.length > 0 ? (
        <Chips title="Channels people are watching">
          {chips.map((c) =>
            c.id ? (
              <Link key={c.name} to={`/channel/${c.id}`} className={chip}>
                {c.name}
              </Link>
            ) : (
              <button key={c.name} type="button" className={chip} onClick={() => onPick(c.name)}>
                {c.name}
              </button>
            ),
          )}
        </Chips>
      ) : null}
      {history.length === 0 && chips.length === 0 ? (
        <EmptyState
          icon="search"
          title="Search Piped"
          body="Videos, channels and playlists from the instance you chose."
        />
      ) : null}
    </>
  );
}
