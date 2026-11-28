import { useState, type ReactNode } from 'react';
import { normalizeInstance } from '../../core/api/endpoints';
import { useUsingFallback } from '../../core/api/useInstanceRoute';
import { useSettings } from '../../core/settings/useSettings';
import { Button } from '../../core/ui/Button';
import { Section } from './SettingsParts';

/** A small, honest status line: which instance requests are going to right now. */
function RouteLine(): ReactNode {
  const usingFallback = useUsingFallback();
  const { fallbackInstance } = useSettings().settings;
  if (fallbackInstance === '') return <p className="text-xs text-muted">No fallback instance.</p>;
  if (!usingFallback) return null;
  return (
    <p className="text-xs text-muted" data-testid="fallback-route">
      Using fallback instance
    </p>
  );
}

interface FallbackDraft {
  draft: string;
  setDraft: (v: string) => void;
  /** The typed URL, normalised; '' when blank. */
  normalized: string;
  saved: string;
  /** Writes `url` to Settings and shows it back in the field. */
  apply: (url: string) => void;
}

function useFallbackDraft(): FallbackDraft {
  const { settings, update } = useSettings();
  const [draft, setDraft] = useState(settings.fallbackInstance);
  const apply = (url: string): void => {
    setDraft(url);
    update({ fallbackInstance: url });
  };
  return { draft, setDraft, normalized: normalizeInstance(draft), saved: settings.fallbackInstance, apply };
}

/** Settings → Fallback instance: an optional second Piped instance for when the first is down. */
export function FallbackInstanceSection(): ReactNode {
  const d = useFallbackDraft();
  return (
    <Section
      title="Fallback instance"
      footer="Optional. If your instance can't be reached, pipe tries this one instead and keeps using it for five minutes before checking yours again. An answer from either instance — even an error — is final; only an unreachable instance hands over."
    >
      <div className="flex flex-col gap-3 px-4 py-3">
        <input
          type="text"
          inputMode="url"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Fallback instance URL"
          data-testid="fallback-instance-input"
          className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          value={d.draft}
          onChange={(e) => d.setDraft(e.target.value)}
          placeholder="https://pipedapi.example.org"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            disabled={d.normalized === '' || d.normalized === d.saved}
            onClick={() => d.apply(d.normalized)}
          >
            Save
          </Button>
          <Button variant="danger" disabled={d.saved === ''} onClick={() => d.apply('')}>
            Clear
          </Button>
        </div>
        <RouteLine />
      </div>
    </Section>
  );
}
