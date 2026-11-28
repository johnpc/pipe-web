import type { ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { Button } from '../../core/ui/Button';
import { toasts } from '../../core/ui/toast';
import { diagnosticsText } from './diagnosticsText';
import { Row, Section } from './SettingsParts';

/** pipe's Diagnostics: what the player has been doing, copyable for a bug report. Nothing leaves the browser. */
export function DiagnosticsSection(): ReactNode {
  const { controller, phase, item } = usePlayer();
  const log = controller.engineLog();
  const copy = async (): Promise<void> => {
    await navigator.clipboard.writeText(
      diagnosticsText(__APP_VERSION__, phase.kind, item?.title ?? null, log),
    );
    toasts.show('Diagnostics copied');
  };
  return (
    <Section
      title="Diagnostics"
      footer="The last playback engine events, kept on this device only. Copy them into a bug report when something would not play."
    >
      <Row label={`Player: ${phase.kind}`}>
        <Button onClick={() => void copy()} disabled={typeof navigator.clipboard === 'undefined'}>
          Copy diagnostics
        </Button>
      </Row>
      <pre
        className="max-h-48 overflow-auto px-4 py-3 text-xs leading-relaxed text-muted"
        data-testid="engine-log"
      >
        {log.length > 0 ? log.join('\n') : 'No engine events yet.'}
      </pre>
    </Section>
  );
}
