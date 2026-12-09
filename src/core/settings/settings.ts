// The settings schema and its persistence. One object, one key, one owner
// (SettingsProvider). Defaults mirror pipe on iOS: no instance until the user
// chooses one, SponsorBlock on, audio-first.
export const DEMO_INSTANCE = 'https://d2554qyjuoitlv.cloudfront.net';
export const SPONSORBLOCK_DEFAULT = 'https://sponsor.ajay.app';

export interface Settings {
  /** Piped API base URL; '' = not configured (setup screen). */
  instance: string;
  sponsorBlock: boolean;
  sponsorBlockBase: string;
  /** Start items as video (true) or audio-only (false). */
  videoMode: boolean;
  playbackRate: number;
  hideWatched: boolean;
  trendingRegion: string;
  /** Sleep timer preference in minutes; 0 = off, -1 = end of episode. */
  sleepMinutes: number;
  /** Preferred audio track on dubbed videos: a BCP 47 tag, or 'original' for the uploader's own track. */
  audioLanguage: string;
  /** Optional second Piped instance tried when the first is unreachable; '' = none. */
  fallbackInstance: string;
  /** Captions drawn over the picture (the CC button); the language is remembered separately. */
  captionsOn: boolean;
  /** Preferred caption track: a language code such as 'en'. */
  captionLanguage: string;
}

export const DEFAULT_SETTINGS: Settings = {
  instance: '',
  sponsorBlock: true,
  sponsorBlockBase: SPONSORBLOCK_DEFAULT,
  videoMode: false,
  playbackRate: 1,
  hideWatched: false,
  trendingRegion: 'US',
  sleepMinutes: 0,
  audioLanguage: 'en',
  fallbackInstance: '',
  captionsOn: false,
  captionLanguage: 'en',
};

export const SETTINGS_KEY = 'pipe.settings';

const isObject = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null;
const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[];

/** A stored value is kept only when it has the type of its default. */
function accept(stored: Record<string, unknown>, key: keyof Settings): unknown {
  const fallback = DEFAULT_SETTINGS[key];
  return typeof stored[key] === typeof fallback ? stored[key] : fallback;
}

/** Merges a stored (possibly partial or stale) object over the defaults. */
export function parseSettings(raw: unknown): Settings | null {
  if (!isObject(raw)) return null;
  const entries = SETTING_KEYS.map((key) => [key, accept(raw, key)]);
  return Object.fromEntries(entries) as unknown as Settings;
}

export function isConfigured(s: Pick<Settings, 'instance'>): boolean {
  return s.instance !== '';
}

export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];
