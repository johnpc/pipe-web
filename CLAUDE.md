# pipe-web — project charter

pipe-web is the web port of [`pipe`](https://github.com/johnpc/pipe) (iOS, SwiftUI): an
**audio-first player for [Piped](https://github.com/TeamPiped/Piped)** that runs in any
browser, on any screen. **Feature parity with the iOS app is the product bar.** No backend
of our own, no accounts, no ads, no tracking: the browser talks to the Piped instance the
user chose, and everything (instance, queue, history, saved, following) lives in that
browser's storage.

## How we work together (read this first)

The person directing you owns the **product** (WHAT). You own the **HOW**: architecture,
code quality, testing, every technical decision below. Never ask them to make a technical
call; translate ideas into Gherkin scenarios and build to those. Only escalate genuine
product questions (behaviour, scope, copy).

## Workflow: specs-first vertical slices

1. **Spec first.** A `.feature` under `e2e/features/` (ported from pipe's
   `pipeUITests/Features/*.feature` where one exists), with a leading `@tag` that is also
   listed in the CI matrix (`.github/workflows/ci.yml`; `scripts/check-feature-coverage.mjs`
   enforces it).
2. **Implement** as a thin vertical slice: `src/features/<slice>/` (screen + logic + tests),
   shared pieces in `src/core/`.
3. **Gate green** (`npm run quality`), **conventional commit, PR, CI green.**

## Stack

- **Vite + React 19 + TypeScript (strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`)**,
  Tailwind v4, react-router v7. No `any`, ever. Explicit return types.
- **TanStack Query** for every server read (`src/core/api/queries.ts`); keys include the
  instance so switching instances never shows another server's cache.
- **Piped API layer**: `src/core/api/` is the only network code — pure URL builders
  (`endpoints.ts`), one `fetchJson` with injectable fetch (`client.ts`), typed calls (`piped.ts`).
- **Player**: `src/core/player/`. The item lifecycle is a pure reducer
  (`domain/lifecycle.ts`), the queue is pure math (`domain/queue.ts`), stream choice is pure
  (`domain/streamSelection.ts`); the `controller/` performs effects over a **`PlayerEngine`
  seam** (`engine/`): native HLS on Safari, hls.js where MSE exists, progressive MP4/M4A
  everywhere. Tests inject `createFakeEngine()`. `isPlaying`/`isBuffering` are derived from
  the phase, never assigned. State machines are catalogued in `docs/state-machines.md`.
- **Persistence**: `src/core/kv` (typed Web Storage) + `src/core/store` (observable store,
  `useStore` = `useSyncExternalStore`). Library stores in `src/core/library` (recents,
  saved, following, playlists, positions, search history). Every store takes a `Storage`
  so tests inject `memoryStorage()`.
- **Layout**: one tree, three layouts (`src/app/AppShell.tsx`): phone = tab bar + mini
  player + full-player sheet; tablet (≥768px) = sidebar; desktop (≥1280px) = sidebar +
  permanent Now Playing column (pipe's iPad layout). Light/dark follow the OS
  (`src/index.css` tokens: coral accent on warm neutrals). Media Session API drives lock
  screen / media keys; Picture-in-Picture via the standard API and Safari's presentation mode.
- **Hosting**: static nginx image `mrorbitman/pipe-web` (Docker Hub), published by
  `.github/workflows/docker.yml` after green CI; `docker/compose.example.yaml` to self-host.

## Quality gates (all must pass; "fix the code, never the gate")

`npm run quality` runs them all; CI and the pre-commit hook run the same script (`--fast`
skips Playwright locally; CI runs every acceptance leg).

| Gate           | Threshold                                                         | Tool                                                                                    |
| -------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Typecheck      | zero errors                                                       | `tsc -b`                                                                                |
| Lint           | zero findings; `no-explicit-any`, explicit return types           | eslint (typescript-eslint strict)                                                       |
| Format         | clean                                                             | prettier                                                                                |
| File length    | every logic file under `src/` ≤ 100 logic lines (tests exempt)    | `scripts/check-file-lines.mjs`                                                          |
| Coverage       | ≥ 80% lines of `src/` (`*Screen.tsx`, `main.tsx`, tests excluded) | vitest + v8                                                                             |
| CRAP           | per-function complexity²·(1−cov)³ + complexity ≤ 15               | `scripts/crap-check.mjs`                                                                |
| Halstead       | per-function difficulty ≤ 20                                      | `scripts/check-halstead.mjs`                                                            |
| Duplication    | threshold 0 (minLines 8, minTokens 70)                            | jscpd                                                                                   |
| e2e mapping    | every `.feature` tag appears in the ci.yml matrix                 | `scripts/check-feature-coverage.mjs`                                                    |
| State machines | `docs/state-machines.md` owners/tests exist, markers match        | `scripts/check-state-machines.mjs`                                                      |
| YouTube-free   | fixture backend and `src/` never mention YouTube hosts            | grep in `scripts/quality.sh`                                                            |
| Build          | green                                                             | `vite build`                                                                            |
| Acceptance     | every scenario passes over the hermetic fake Piped backend        | playwright-bdd (chromium; playback, layouts and full-player also on firefox and webkit) |

**There is no such thing as a flaky test.** `retries: 0`. A scenario that passes sometimes
has a race: wait on a real condition (`expect.poll` over `window.pipe.playerState()`), never
a sleep. Never add retries, skips or `continue-on-error`.

### Honest e2e

Scenarios run the real app in a real browser against **pipe's own fake Piped backend**
(`e2e/fixtures/piped/server.py`, copied from johnpc/pipe `scripts/fake_piped` with two extra
routes: `/suggestions` and a SponsorBlock stand-in `/api/skipSegments` that marks 0:05–0:09
of every clip). It serves the same JSON fixtures the iOS tests assert on plus a synthetic
30-second clip as HLS / MP4 / M4A, so playback is proven end to end: position advances, pause
holds, SponsorBlock skips, the queue advances, a dead stream (`/streams/dead-*`) fails
honestly. The `?e2e=1` query mounts `window.pipe` (`src/app/E2EBridge.tsx`): set the
fixture instance, follow channels, read the player phase, seek. Nothing reachable in tests
or the demo is YouTube (the `YouTube-free` gate).

## Conventions

- **Conventional commits**; PR titles `type(scope): what`.
- Components render only; hooks `use*.ts`; logic in plain `.ts` with a sibling `.test.ts`.
- State is a discriminated union with ONE owner; every machine is a row in
  `docs/state-machines.md` whose owner carries `// @stateMachine('<row>')`.
- One-off scripts go in `/tmp` or the git-ignored `.scratch/`, never in the repo.

## Commands

```sh
npm run dev                  # vite on 127.0.0.1:5173
npm run fixtures:serve       # fake Piped backend on 127.0.0.1:8090 (python3, stdlib only)
npm run quality              # the full gate (what CI runs)
npm test                     # unit tests
npm run e2e                  # all acceptance scenarios (starts both servers)
E2E_TAG=playback npm run e2e # one feature area
E2E_BROWSER=webkit E2E_TAG=playback npm run e2e   # another engine (chromium | firefox | webkit)
```

Try it against the fake backend: run `npm run dev` and `npm run fixtures:serve`, open
http://127.0.0.1:5173/ and enter `http://127.0.0.1:8090` as the instance.

## Decisions log

- **2026-11-27** Repo created as the web port of pipe. Stack and gates mirror
  `telly-web`. Web honesties vs iOS: (1) background audio on iOS Safari depends on the
  page staying alive — a home-screen install (manifest) behaves best; (2) no downloads /
  offline mode yet (would be OPFS); (3) no Chromecast (no Cast SDK on the web); (4) no
  transcript / Apple-Intelligence summary; (5) SponsorBlock talks to sponsor.ajay.app
  directly (CORS-enabled); the host is a hidden setting so tests route it to the fixture
  server. Playback on hosts without AAC decoders (some Linux Chromium builds) depends on
  the instance also offering WebM/Opus streams — `selectSource` takes a `canPlay` filter
  for that.
- **2026-11-27** UI/UX judge pass (screenshots + recordings from the Mac mini in three
  engines) drove: eager hero/row artwork with placeholders, premiere vs live status, phone
  Settings access, desktop volume control, a stable PiP slot, a "Couldn't play — reason"
  toast, codec-aware stream choice via `canPlayType` (the fixture backend offers Opus/VP9
  next to AAC/H.264 so Linux Firefox on CI plays), progressive starts via `#t=` media
  fragments, and `window.pipe.playerState().videoFrames` so a scenario can prove the
  picture decodes — a WebKit screenshot of video is black under Playwright, and the
  fixture HLS master used to list its audio-only variant first, which Safari then kept.
  Playback-related slices keep three gates: the Chromium suite, the Firefox/WebKit legs,
  and the visual tour (`node scripts/ux-tour.mjs`) whose artifacts a judge agent reviews.
- **2026-11-27** Judge rounds 2–3 (PASS WITH NITS → nits closed): the global `:focus-visible`
  ring lives in `@layer base` so a component's `outline-none` wins; cached images skip the
  fade; disabled buttons use a neutral fill in both themes. Not changed on purpose: search
  history records only submitted/picked queries (typing-as-you-go would flood it), and a
  restored session shows the catalogue duration until the media loads. Playwright WebKit on
  the Mac mini cannot reach LAN hosts ("Internet connection appears to be offline"), so the
  deployed-app tour runs on Chromium there; WebKit/Firefox are covered against localhost.
- **2026-11-27** Video mode on real instances. YouTube offers most videos only as separate
  video-only and audio tracks, and its HLS manifest has no CORS, so hls.js cannot use it (Safari
  plays it natively). The engine therefore ranks a **composed** source — a ≤720p video-only
  track in the `<video>` plus the audio track in a hidden `<audio>` sidecar that follows
  play/pause/seek/rate and snaps drift over 0.3 s (`engine/composedSidecar.ts`, the web
  twin of pipe's AVMutableComposition) — right after HLS and before muxed files. The demo
  library's HLS master used to list its audio-only variant first (black video in Safari); fixed
  in johnpc/pipe#82 and redeployed. `scripts/verify-real-video.mjs` proves frames + PiP against a
  real instance in Chromium; Safari is verified by hand (Playwright WebKit has no LAN/network here).
- **2026-11-27** Parity pass from John's review: the full player gained pipe's tabs (Queue,
  Up Next, Chapters, Info, Comments, Transcript) instead of a link to the watch page; the
  transcript ports `TranscriptLogic` (TTML cues via the instance's `subtitles`, best
  human/English track, tap-to-seek, find, copy); audio language (`AudioLanguageLogic`
  port, per-item override, Settings preference); fallback instance with a sticky 5-minute
  route (`instanceRoute.ts`, `failover.ts`; a reached instance's own verdict is final);
  search filter (Piped `filter=`); Share (Web Share API, else copy the page link); Settings →
  Diagnostics (engine log). Not ported: Chromecast (the web sender is Chrome-only, loads
  from Google's CDN, and the default receiver cannot combine YouTube's separate tracks or
  read its CORS-less HLS) — AirPlay via Safari's target picker and audio-only casting are
  the realistic options if asked.
- **2026-12-08** YouTube's URL scheme, the large watch-page player and on-picture controls
  (John's ask: "replace youtube urls with pipe.jpc.io urls directly"). (1) Routes are YouTube's:
  `/watch?v=` (+ `t=`, `list=`), `/playlist?list=`, `/channel/:id` where `:id` may be a `UC…` id,
  an `@handle` or a `c:`/`user:` legacy name (`endpoints.channelLookupPath` → Piped's `/@/`, `/c/`,
  `/user/`); everything else YouTube-shaped goes through the `*` route (`youtubeUrls.ts`), so
  `/shorts/:id`, youtu.be's `/:id`, `/results?search_query=`, `/feed/*`, `/hashtag/`, channel tab
  suffixes and our old `/watch/:id` all redirect. The redirect keeps YouTube's query only — the
  `?e2e=1` seam is therefore read once at load (`E2EBridge`). (2) The watch page hosts the
  picture ("stage", `stage.ts`): one `<video>` exists, so `videoHost` decides sheet → stage →
  column; the body's surface steps aside while the stage has it. Opening a watch page starts the
  video in **video mode** (`playNow(items, index, { videoMode: true, startAt })`), switches an
  already-playing audio item to its picture, and leaves a paused/restored session alone; a
  refused autoplay (no gesture) rests behind the big play glyph — the e2e `ensurePlaying` step
  clicks it, so Firefox/WebKit legs stay honest without sleeps. Rows tapped in lists keep the
  audio-first setting. (3) Overlay controls (`overlay/`): a tested visibility machine (shown with
  a 3 s deadline while playing, pinned on the bar, flipped by a touch tap; mouse click = play/pause,
  double-click = full screen). Captions are our own layer over TTML cues (`captions.ts`, cue `end`
  parsed; `captionsOn` + `captionLanguage` settings), not `<track>`: WebVTT-only tracks would need
  a conversion and would not follow the composed (video-only + audio sidecar) source anyway.
  iPhone Safari's native full screen (`webkitEnterFullscreen`) shows the element alone, so the cues
  are also mirrored into one native `captions` TextTrack on the element (`captions/nativeTrack.ts`):
  `disabled` while captions are off, `hidden` while our overlay draws them (no doubles), `showing`
  only between `webkitbeginfullscreen`/`webkitendfullscreen`. Our controls still do not appear in
  that presenter (iOS draws its own); that is by design.
