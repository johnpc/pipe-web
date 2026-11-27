import type { ReactNode } from 'react';
import { useLibrary } from '../../core/library/libraryContext';
import { useStore } from '../../core/store/useStore';
import { Button } from '../../core/ui/Button';
import { Row, Section } from './SettingsParts';

export function HistorySections(): ReactNode {
  const lib = useLibrary();
  const recents = useStore(lib.recents);
  const history = useStore(lib.searchHistory);
  return (
    <>
      <Section title="Search history">
        <Row label={history.length === 0 ? 'No recent searches' : `${history.length} recent searches`}>
          <Button variant="danger" disabled={history.length === 0} onClick={() => lib.searchHistory.set([])}>
            Clear
          </Button>
        </Row>
      </Section>
      <Section title="Watch history">
        <Row label={recents.length === 0 ? 'No watch history' : `${recents.length} watched`}>
          <Button variant="danger" disabled={recents.length === 0} onClick={() => lib.recents.set([])}>
            Clear
          </Button>
        </Row>
        <Row label="Resume positions">
          <Button variant="danger" onClick={() => lib.positions.set({})}>
            Reset
          </Button>
        </Row>
      </Section>
    </>
  );
}
