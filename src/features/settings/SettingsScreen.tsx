import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { IconButton } from '../../core/ui/Button';
import { PageHeader } from '../../core/ui/PageHeader';
import { useLayout } from '../../core/ui/useMediaQuery';
import { AudioLanguageSection } from './AudioLanguageSection';
import { DiagnosticsSection } from './DiagnosticsSection';
import { FallbackInstanceSection } from './FallbackInstanceSection';
import { HistorySections } from './HistorySections';
import { InstanceSection } from './InstanceSection';
import { PlaybackSection } from './PlaybackSection';
import { Row, Section } from './SettingsParts';

export function SettingsScreen(): ReactNode {
  const navigate = useNavigate();
  const phone = useLayout() === 'phone';
  return (
    <>
      <PageHeader
        title="Settings"
        back={phone ? <IconButton icon="chevronLeft" label="Back" onClick={() => void navigate(-1)} /> : null}
      />
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-4" data-testid="settings">
        <InstanceSection />
        <FallbackInstanceSection />
        <AudioLanguageSection />
        <PlaybackSection />
        <HistorySections />
        <DiagnosticsSection />
        <Section
          title="About"
          footer={`pipe for the web · ${__APP_VERSION__}. Everything you see here lives in this browser; nothing is uploaded anywhere. Demo library: ${DEMO_INSTANCE}`}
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
