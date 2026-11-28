// Which audio track to play on a multi-language (dubbed) video — a port of pipe's
// AudioLanguageLogic. Without it dubs, which share near-equal bitrates, would start
// a video in any language.
import type { AudioStream } from '../../api/types';

/** Pseudo-language meaning "the uploader's own track, whatever it is". */
export const ORIGINAL_LANGUAGE = 'original';
/** Default preference, and the fallback when a video lacks the preference. */
export const ENGLISH = 'en';

const DUBS = [
  'ar',
  'bn',
  'de',
  'es',
  'fr',
  'hi',
  'id',
  'it',
  'ja',
  'ko',
  'pl',
  'pt',
  'ru',
  'ta',
  'te',
  'th',
  'tr',
  'vi',
  'zh-Hans',
  'zh-Hant',
];

const names = new Intl.DisplayNames('en', { type: 'language' });

/** Human-readable name ("Spanish", "Simplified Chinese"); 'original' → "Original". */
export function displayName(code: string): string {
  if (code === ORIGINAL_LANGUAGE) return 'Original';
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

const byName = (a: string, b: string): number => displayName(a).localeCompare(displayName(b));

/** Settings choices: English and Original first, then the languages YouTube auto-dubs into, by name. */
export const SETTINGS_LANGUAGE_CHOICES: readonly string[] = [
  ENGLISH,
  ORIGINAL_LANGUAGE,
  ...[...DUBS].sort(byName),
];

export const baseLanguage = (tag: string): string => tag.split('-')[0] ?? '';

/**
 * Whether a track tagged `locale` satisfies `language`: a bare language ("en") matches any
 * regional variant ("en-US"); a qualified one ("zh-Hans") must match exactly, so Simplified
 * never stands in for Traditional.
 */
export function matchesLanguage(locale: string | null | undefined, language: string): boolean {
  if (!locale) return false;
  const tag = locale.toLowerCase();
  const wanted = language.toLowerCase();
  return tag === wanted || (!wanted.includes('-') && baseLanguage(tag) === wanted);
}

/** An unlabelled track is treated as the original (instances that do not tag tracks). */
export const isOriginalTrack = (a: AudioStream): boolean =>
  !a.audioTrackType || a.audioTrackType === 'ORIGINAL';
export const isSpoken = (a: AudioStream): boolean => a.audioTrackType !== 'DESCRIPTIVE';

/** Tracks in `language` (or the original track for 'original'). Audio description is never chosen implicitly. */
export function tracksIn(all: AudioStream[], language: string): AudioStream[] {
  if (language === ORIGINAL_LANGUAGE) return all.filter(isOriginalTrack);
  return all.filter((a) => isSpoken(a) && matchesLanguage(a.audioTrackLocale, language));
}

/** The preferred language's tracks, else English, else the original, else everything. */
export function languageCandidates(all: AudioStream[], preferred: string): AudioStream[] {
  for (const language of [preferred, ENGLISH, ORIGINAL_LANGUAGE]) {
    const match = tracksIn(all, language);
    if (match.length > 0) return match;
  }
  return all;
}

const originalFirst =
  (originals: Set<string>) =>
  (a: string, b: string): number =>
    Number(originals.has(b)) - Number(originals.has(a)) || byName(a, b);

/**
 * What a listener can choose between: the distinct spoken locales a video offers (original
 * first, then by name), led by 'original' when a track is labelled as such. Empty when there
 * are fewer than two locales — nothing to choose between.
 */
export function audioLanguages(all: AudioStream[]): string[] {
  const spoken = all.filter(isSpoken);
  const locales = [...new Set(spoken.flatMap((a) => (a.audioTrackLocale ? [a.audioTrackLocale] : [])))];
  if (locales.length < 2) return [];
  const originals = new Set(
    spoken.filter(isOriginalTrack).flatMap((a) => (a.audioTrackLocale ? [a.audioTrackLocale] : [])),
  );
  const lead = originals.size > 0 ? [ORIGINAL_LANGUAGE] : [];
  return [...lead, ...locales.sort(originalFirst(originals))];
}
