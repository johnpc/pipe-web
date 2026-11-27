import { useState, type ReactNode } from 'react';
import { normalizeInstance } from '../../core/api/endpoints';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { useSettings } from '../../core/settings/useSettings';
import { Button } from '../../core/ui/Button';
import { Section } from './SettingsParts';

interface InstanceDraft {
  draft: string;
  current: string;
  canSave: boolean;
  setDraft: (v: string) => void;
  save: () => void;
  useDemo: () => void;
  clear: () => void;
}

/** The typed URL against the saved one; every action writes both (Save shows the normalised URL back). */
function useInstanceDraft(): InstanceDraft {
  const { settings, update } = useSettings();
  const current = settings.instance;
  const [draft, setDraft] = useState(current);
  const normalized = normalizeInstance(draft);
  const choose = (instance: string): void => {
    setDraft(instance);
    update({ instance });
  };
  return {
    draft,
    current,
    canSave: normalized !== '' && normalized !== current,
    setDraft,
    save: () => choose(normalized),
    useDemo: () => choose(DEMO_INSTANCE),
    clear: () => choose(''),
  };
}

/** Settings → Piped Instance: change, use the demo library, or clear (back to setup). */
export function InstanceSection(): ReactNode {
  const d = useInstanceDraft();
  return (
    <Section
      title="Piped instance"
      footer="pipe has no server of its own. Enter the URL of the Piped API instance you use. The demo library is a safe set of labelled sample clips for trying the app. Clear removes the instance and shows the setup screen again."
    >
      <div className="flex flex-col gap-3 px-4 py-3">
        <input
          type="text"
          inputMode="url"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Piped API URL"
          data-testid="instance-input"
          className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          value={d.draft}
          onChange={(e) => d.setDraft(e.target.value)}
          placeholder="https://pipedapi.example.org"
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={!d.canSave} onClick={d.save}>
            Save
          </Button>
          <Button variant="secondary" onClick={d.useDemo}>
            Use demo library
          </Button>
          <Button variant="danger" disabled={d.current === ''} onClick={d.clear}>
            Clear
          </Button>
        </div>
        {d.current === '' ? (
          <p className="text-xs text-muted">No instance chosen.</p>
        ) : d.draft !== d.current ? (
          <p className="text-xs text-muted">Current: {d.current}</p>
        ) : null}
      </div>
    </Section>
  );
}
