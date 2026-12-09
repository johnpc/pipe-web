import { useMemo } from 'react';
import { useStreams } from '../../core/api/queries';
import { usePlayer } from '../../core/player/react/usePlayer';
import type { Settings } from '../../core/settings/settings';
import { useSettings } from '../../core/settings/useSettings';
import type { Cue } from '../transcript/transcript';
import { useCues } from '../transcript/useTranscript';
import { activeCue, captionChoices, chosenTrack, type CaptionChoice } from './captions';

export interface Captions {
  choices: CaptionChoice[];
  on: boolean;
  /** The track in use (or the preference, when off). */
  language: string;
  /** The line to draw now; null when off, loading or between lines. */
  cue: Cue | null;
  /** Every line of the chosen track once loaded (mirrored into the native track); null when off or loading. */
  cues: Cue[] | null;
  toggle: () => void;
  /** '' turns captions off; a code turns them on in that language and remembers it. */
  choose: (code: string) => void;
}

/** The tracks the current item offers, and the one the viewer's settings pick (null when off). */
function useCaptionTrack(settings: Settings): { choices: CaptionChoice[]; track: CaptionChoice | null } {
  const { item } = usePlayer();
  const subtitles = useStreams(item?.videoId ?? null).data?.subtitles;
  const choices = useMemo(() => captionChoices(subtitles), [subtitles]);
  return { choices, track: settings.captionsOn ? chosenTrack(choices, settings.captionLanguage) : null };
}

/** Closed captions for the current item: the tracks it offers, the viewer's pick, the live cue. */
export function useCaptions(): Captions {
  const { snapshot } = usePlayer();
  const { settings, update } = useSettings();
  const { choices, track } = useCaptionTrack(settings);
  const loaded = useCues(track?.url ?? null).data;
  const cues = track && loaded ? loaded : null;
  return {
    choices,
    on: settings.captionsOn,
    language: track?.code ?? settings.captionLanguage,
    cue: cues ? activeCue(cues, snapshot.currentTime) : null,
    cues,
    toggle: () => update({ captionsOn: !settings.captionsOn }),
    choose: (code) =>
      update(code === '' ? { captionsOn: false } : { captionsOn: true, captionLanguage: code }),
  };
}
