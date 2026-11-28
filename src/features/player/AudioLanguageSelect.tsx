import type { ReactNode } from 'react';
import { displayName } from '../../core/player/domain/audioLanguage';
import { usePlayer } from '../../core/player/react/usePlayer';
import { Select } from '../../core/ui/Select';

/** The item's audio tracks by language (pipe's AudioLanguageMenu); only on videos that offer a choice. */
export function AudioLanguageSelect(): ReactNode {
  const { controller, snapshot } = usePlayer();
  if (snapshot.audioLanguages.length < 2) return null;
  return (
    <Select
      aria-label="Audio language"
      value={snapshot.audioLanguage ?? snapshot.audioLanguages[0]}
      onChange={(e) => controller.setAudioLanguage(e.target.value)}
    >
      {snapshot.audioLanguages.map((code) => (
        <option key={code} value={code}>
          {displayName(code)}
        </option>
      ))}
    </Select>
  );
}
