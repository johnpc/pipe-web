import type { ReactNode } from 'react';
import { displayName, SETTINGS_LANGUAGE_CHOICES } from '../../core/player/domain/audioLanguage';
import { useSettings } from '../../core/settings/useSettings';
import { Select } from '../../core/ui/Select';
import { Row, Section } from './SettingsParts';

/** Settings → Audio language: the default track on dubbed videos (pipe's AudioLanguageSection). */
export function AudioLanguageSection(): ReactNode {
  const { settings, update } = useSettings();
  return (
    <Section
      title="Audio language"
      footer="For videos dubbed into several languages. If yours isn't offered, English plays, then the original audio. Any video can be switched to another of its tracks in the player."
    >
      <Row label="Preferred language">
        <Select
          aria-label="Preferred audio language"
          value={settings.audioLanguage}
          onChange={(e) => update({ audioLanguage: e.target.value })}
        >
          {SETTINGS_LANGUAGE_CHOICES.map((code) => (
            <option key={code} value={code}>
              {displayName(code)}
            </option>
          ))}
        </Select>
      </Row>
    </Section>
  );
}
