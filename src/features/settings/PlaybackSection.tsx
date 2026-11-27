import type { ReactNode } from 'react';
import { PLAYBACK_RATES } from '../../core/settings/settings';
import { useSettings } from '../../core/settings/useSettings';
import { Select } from '../../core/ui/Select';
import { Row, Section, Toggle } from './SettingsParts';

function ModeRow(): ReactNode {
  const { settings, update } = useSettings();
  return (
    <Row label="Start items as">
      <Select
        aria-label="Default playback mode"
        value={settings.videoMode ? 'video' : 'audio'}
        onChange={(e) => update({ videoMode: e.target.value === 'video' })}
      >
        <option value="audio">Audio</option>
        <option value="video">Video</option>
      </Select>
    </Row>
  );
}

function SpeedRow(): ReactNode {
  const { settings, update } = useSettings();
  return (
    <Row label="Default speed">
      <Select
        aria-label="Default playback speed"
        value={settings.playbackRate}
        onChange={(e) => update({ playbackRate: Number(e.target.value) })}
      >
        {PLAYBACK_RATES.map((r) => (
          <option key={r} value={r}>
            {r}×
          </option>
        ))}
      </Select>
    </Row>
  );
}

function SponsorAndRegion(): ReactNode {
  const { settings, update } = useSettings();
  return (
    <>
      <Toggle
        label="SponsorBlock"
        hint="Skip sponsors, self-promotion, intros and outros automatically."
        checked={settings.sponsorBlock}
        onChange={(v) => update({ sponsorBlock: v })}
      />
      <Row label="Trending region">
        <input
          aria-label="Trending region"
          className="w-16 rounded-lg border border-line bg-surface px-2 py-1 text-center text-sm uppercase"
          maxLength={2}
          value={settings.trendingRegion}
          onChange={(e) => update({ trendingRegion: e.target.value.toUpperCase() })}
        />
      </Row>
    </>
  );
}

export function PlaybackSection(): ReactNode {
  return (
    <Section
      title="Playback"
      footer="Audio-only saves data and keeps playing in the background; Video shows the picture. Either can be switched per item in the player."
    >
      <ModeRow />
      <SpeedRow />
      <SponsorAndRegion />
    </Section>
  );
}
