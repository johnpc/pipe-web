import { useState, type FormEvent, type ReactNode } from 'react';
import { normalizeInstance } from '../../core/api/endpoints';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { useSettings } from '../../core/settings/useSettings';
import { Button } from '../../core/ui/Button';
import { Icon } from '../../core/ui/Icon';

function Intro(): ReactNode {
  return (
    <>
      <span className="rounded-3xl bg-accent/15 p-5 text-accent">
        <Icon name="pipe" size={40} filled />
      </span>
      <div>
        <h1 className="text-2xl font-bold">Choose a Piped instance</h1>
        <p className="mt-2 text-sm text-muted">
          pipe has no server of its own. Enter the address of the Piped API instance you use — for example one
          you self-host. Nothing is fetched until you do.
        </p>
      </div>
    </>
  );
}

function InstanceForm({ onChoose }: { onChoose: (instance: string) => void }): ReactNode {
  const [value, setValue] = useState('');
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    const instance = normalizeInstance(value);
    if (instance) onChoose(instance);
  };
  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3">
      <input
        type="text"
        inputMode="url"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="https://pipedapi.example.org"
        aria-label="Piped API URL"
        className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-base outline-none focus:border-accent"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <Button type="submit" variant="primary" disabled={normalizeInstance(value) === ''}>
        Use this instance
      </Button>
    </form>
  );
}

/** First-run: pipe ships with no server. Enter a Piped API URL or try the demo library. */
export function InstanceSetupScreen(): ReactNode {
  const { update } = useSettings();
  const choose = (instance: string): void => update({ instance });
  return (
    <div
      className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-6 px-6 py-10 text-center"
      data-testid="instance-setup"
    >
      <Intro />
      <InstanceForm onChoose={choose} />
      <div className="flex w-full items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      <Button variant="secondary" onClick={() => choose(DEMO_INSTANCE)}>
        Try the demo library
      </Button>
      <p className="text-xs text-muted">
        A handful of labelled sample clips on a static host, with no streaming service behind them.
      </p>
    </div>
  );
}
