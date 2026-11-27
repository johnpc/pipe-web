// SponsorBlock: given the segments for the current item and the playhead,
// decide whether (and where) to jump. Pure; the provider applies the seek.
import type { SponsorSegment } from '../../api/types';

export interface SkipDecision {
  to: number;
  category: string;
}

/** The segment the playhead is inside, if any. Segments under 1 s are noise. */
export function skipTarget(segments: SponsorSegment[], time: number): SkipDecision | null {
  for (const seg of segments) {
    const [start, end] = seg.segment;
    if (end - start < 1) continue;
    if (time >= start && time < end - 0.25) return { to: end, category: seg.category };
  }
  return null;
}

export function describeCategory(category: string): string {
  const names: Record<string, string> = {
    sponsor: 'sponsor',
    selfpromo: 'self-promotion',
    intro: 'intro',
    outro: 'outro',
    interaction: 'reminder',
    preview: 'recap',
  };
  return names[category] ?? category;
}
