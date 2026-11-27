import type { ReactNode } from 'react';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { PageHeader } from '../../core/ui/PageHeader';
import { HistorySections } from './HistorySections';
import { InstanceSection } from './InstanceSection';
import { PlaybackSection } from './PlaybackSection';
import { Row, Section } from './SettingsParts';

export function SettingsScreen(): ReactNode {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-4" data-testid="settings">
        <InstanceSection />
        <PlaybackSection />
        <HistorySections />
        <Section
          title="About"
          footer={`pipe for the web · ${import.meta.env.VITE_APP_VERSION ?? 'dev'}. Everything you see here lives in this browser; nothing is uploaded anywhere. Demo library: ${DEMO_INSTANCE}`}
        >
          <Row label="Source">
            <a
              className="text-sm text-accent underline"
              href="https://github.com/johnpc/pipe-web"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/johnpc/pipe-web
            </a>
          </Row>
        </Section>
      </div>
    </>
  );
}
