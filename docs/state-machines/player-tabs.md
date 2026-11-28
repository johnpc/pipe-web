# State machines: player tabs and transcript

A fragment of [`docs/state-machines.md`](../state-machines.md), read by
`scripts/check-state-machines.mjs` alongside the main table. Same rules: an
`explicit` owner carries `// @stateMachine('<row>')`; every path cited exists.

| Machine         | States                                                                                                                                                                     | Owner                                                                                               | Status   | Tests                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| Player tab      | queue / upNext / chapters / info / comments / transcript — exactly one selected (Queue by default); a click selects, arrow keys move with wrap, Home/End jump              | `src/features/player/playerTabs.ts`, rendered by `src/features/player/PlayerTabStrip.tsx`           | explicit | `src/features/player/playerTabs.test.ts`, `src/features/player/PlayerTabsView.test.tsx`            |
| Transcript load | none / loading / loaded(cues) — derived from the best caption track (human first, then language) and its fetch; no track, a failed download and an empty document are none | `src/features/transcript/useTranscript.ts`, rendered by `src/features/transcript/TranscriptTab.tsx` | guarded  | `src/features/transcript/useTranscript.test.tsx`, `src/features/transcript/TranscriptTab.test.tsx` |
