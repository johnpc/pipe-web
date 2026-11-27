import { useState, type ReactNode } from 'react';
import { normalizeInstance } from '../../core/api/endpoints';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { useSettings } from '../../core/settings/useSettings';
import { Button } from '../../core/ui/Button';
import { Section } from './SettingsParts';

/** Settings → Piped Instance: change, use the demo library, or clear (back to setup). */
export function InstanceSection(): ReactNode {
  const { settings, update } = useSettings();
  const [draft, setDraft] = useState(settings.instance);
  const normalized = normalizeInstance(draft);
  return (
    <Section
      title="Piped instance"
      footer="pipe has no server of its own. Enter the URL of the Piped API instance you use. The demo library is a safe set of labelled sample clips for trying the app. Clear removes the instance and shows the setup screen again."
    >
      <div className="flex flex-col gap-3 px-4 py-3">
        <input
          type="url"
          inputMode="url"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Piped API URL"
          data-testid="instance-input"
          className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="https://pipedapi.example.org"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            disabled={normalized === '' || normalized === settings.instance}
            onClick={() => update({ instance: normalized })}
          >
            Save
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setDraft(DEMO_INSTANCE);
              update({ instance: DEMO_INSTANCE });
            }}
          >
            Use demo library
          </Button>
          <Button
            variant="danger"
            disabled={settings.instance === ''}
            onClick={() => {
              setDraft('');
              update({ instance: '' });
            }}
          >
            Clear
          </Button>
        </div>
        {settings.instance ? (
          <p className="text-xs text-muted">Current: {settings.instance}</p>
        ) : (
          <p className="text-xs text-muted">No instance chosen.</p>
        )}
      </div>
    </Section>
  );
}
