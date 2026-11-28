import { describe, expect, it } from 'vitest';
import type { AudioStream } from '../../api/types';
import {
  audioLanguages,
  baseLanguage,
  displayName,
  languageCandidates,
  matchesLanguage,
  SETTINGS_LANGUAGE_CHOICES,
  tracksIn,
} from './audioLanguage';

const track = (url: string, locale: string | null, type: string | null = null): AudioStream => ({
  url,
  bitrate: 100,
  mimeType: 'audio/mp4',
  audioTrackLocale: locale,
  audioTrackType: type,
});
const en = track('en', 'en', 'ORIGINAL');
const enUs = track('en-us', 'en-US', 'DUBBED');
const es = track('es', 'es', 'DUBBED');
const hans = track('hans', 'zh-Hans', 'DUBBED');
const hant = track('hant', 'zh-Hant', 'DUBBED');
const described = track('ad', 'en', 'DESCRIPTIVE');
const unlabelled = track('plain', null);

describe('audioLanguage', () => {
  it('matches bare languages across regions and qualified tags exactly', () => {
    expect(matchesLanguage('en-US', 'en')).toBe(true);
    expect(matchesLanguage('EN', 'en')).toBe(true);
    expect(matchesLanguage('zh-Hans', 'zh-Hant')).toBe(false);
    expect(matchesLanguage('zh-Hans', 'zh-Hans')).toBe(true);
    expect(matchesLanguage('en-US', 'en-GB')).toBe(false);
    expect(matchesLanguage(null, 'en')).toBe(false);
    expect(baseLanguage('pt-BR')).toBe('pt');
  });
  it('lists tracks in a language, never audio description implicitly, and originals for "original"', () => {
    const all = [en, enUs, es, described, unlabelled];
    expect(tracksIn(all, 'en').map((t) => t.url)).toEqual(['en', 'en-us']);
    expect(tracksIn(all, 'original').map((t) => t.url)).toEqual(['en', 'plain']);
    expect(tracksIn(all, 'fr')).toEqual([]);
  });
  it('falls back from the preference to English, the original, then anything', () => {
    expect(languageCandidates([en, es], 'es')).toEqual([es]);
    expect(languageCandidates([en, es], 'fr')).toEqual([en]);
    expect(languageCandidates([track('ja', 'ja', 'ORIGINAL'), es], 'fr').map((t) => t.url)).toEqual(['ja']);
    expect(languageCandidates([es, hans], 'fr')).toEqual([es, hans]);
    expect(languageCandidates([unlabelled], 'es')).toEqual([unlabelled]);
  });
  it('offers the distinct spoken locales, original first, only when there is a choice', () => {
    expect(audioLanguages([en, es, hans, described])).toEqual(['original', 'en', 'zh-Hans', 'es']);
    expect(audioLanguages([hant, hans, track('fr', 'fr', 'DUBBED')])).toEqual(['fr', 'zh-Hans', 'zh-Hant']);
    expect(audioLanguages([en, track('en2', 'en', 'ORIGINAL')])).toEqual([]);
    expect(audioLanguages([unlabelled, es])).toEqual([]);
    expect(audioLanguages([])).toEqual([]);
  });
  it('names languages for people and keeps the settings list stable', () => {
    expect(displayName('es')).toBe('Spanish');
    expect(displayName('zh-Hans')).toBe('Simplified Chinese');
    expect(displayName('original')).toBe('Original');
    expect(displayName('not a tag!')).toBe('not a tag!');
    expect(SETTINGS_LANGUAGE_CHOICES.slice(0, 3)).toEqual(['en', 'original', 'ar']);
    expect(SETTINGS_LANGUAGE_CHOICES).toHaveLength(22);
    const names = SETTINGS_LANGUAGE_CHOICES.slice(2).map(displayName);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
