/** The speaker glyph: muted/silent or sounding. */
export function muteIcon(snapshot: { muted: boolean; volume: number }): 'volumeOff' | 'volume' {
  return snapshot.muted || snapshot.volume === 0 ? 'volumeOff' : 'volume';
}
