import type { ReactNode } from 'react';
import { useSettings } from '../../core/settings/useSettings';
import { Button } from '../../core/ui/Button';
import { Select } from '../../core/ui/Select';
import { FEED_SORTS, type FeedSort } from './feedLogic';

/** Sort order + "Hide watched" — the feed header's controls. */
export function FeedControls({ sort, onSort }: { sort: FeedSort; onSort: (s: FeedSort) => void }): ReactNode {
  const { settings, update } = useSettings();
  return (
    <>
      <Select aria-label="Sort feed" value={sort} onChange={(e) => onSort(e.target.value as FeedSort)}>
        {FEED_SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </Select>
      <Button
        variant={settings.hideWatched ? 'primary' : 'secondary'}
        aria-pressed={settings.hideWatched}
        onClick={() => update({ hideWatched: !settings.hideWatched })}
      >
        Hide watched
      </Button>
    </>
  );
}
