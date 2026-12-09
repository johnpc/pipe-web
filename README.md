# pipe for the web

An **audio-first player for [Piped](https://github.com/TeamPiped/Piped)** (a privacy-friendly
YouTube frontend) that runs in any browser, on any screen — the web port of the iOS app
[johnpc/pipe](https://github.com/johnpc/pipe). pipe treats YouTube like a podcast and
music library: a queue, a mini player, followed channels, a chronological feed, watch
history and save-for-later, with full video and picture-in-picture when you want them.

No account. No ads. No tracking. No server of ours — you bring the Piped instance.

## Features

- **YouTube's own addresses.** Swap `youtube.com` (or `youtu.be`) for your pipe host and the
  link just works: `/watch?v=…` (with `t=` and `list=`), `/shorts/…`, `/embed/…`, `/live/…`,
  youtu.be's bare `/<id>`, `/@handle`, `/c/…`, `/user/…`, `/channel/…` (with YouTube's tab
  suffixes), `/playlist?list=…`, `/results?search_query=…`, `/hashtag/…` and the `/feed/*`
  pages. Share links come out in the same shape, so they swap back too.
- **A large player on the watch page.** Opening a video's page starts it in video mode at the
  full width of the page (YouTube's theater proportions); the Now Playing column keeps the
  queue and tabs beside it. Audio-first stays the rule for rows tapped in lists.
- **Controls on the picture**, like YouTube's: seek bar, play/pause, next, volume, clock,
  captions (CC, with a language picker that is remembered; mirrored into a native track so
  iPhone Safari's own full screen shows them too), speed, picture-in-picture and full screen. They retire while playing and come back on hover or a tap. Keyboard: space/k,
  j/l, ←/→, n/p, m (mute), c (captions), f (full screen).
- **Audio-first playback** with an audio/video toggle per item; HLS (native on Safari,
  hls.js elsewhere) or progressive MP4/M4A.
- **Mini player + full player**: artwork, scrubber, ±10 s, previous/next, speed
  (0.75–3×), sleep timer (minutes or end of episode), picture-in-picture, full screen, and
  the iOS app's player tabs: Queue, Up Next, Chapters, Info, Comments, Transcript.
- **Transcript** from the instance's caption tracks: read along with the playhead, tap a
  line to jump, find in transcript, copy it. Also on the video page.
- **Audio language** for dubbed videos: pick the track in the player, set a preferred
  language in Settings (original, English, or any of YouTube's dub languages).
- **Fallback instance**: when your primary Piped instance is unreachable, requests go to a
  second one for a while and come back by themselves.
- **Queue**: play next, add to queue, reorder, remove; the queue and position survive a
  reload.
- **Lock screen / media keys** through the Media Session API.
- **SponsorBlock** auto-skips sponsors, self-promo, intros and outros (on by default, with a toast).
- **Resume where you left off**: positions remembered per video; watched items marked.
- **Search** as you type, with suggestions, recent searches, channel chips drawn from the
  instance's trending uploaders, and a filter for videos, channels or playlists (or all).
- **Feed** of followed channels (newest first, sort, hide watched) with a live & upcoming
  section, a continue-listening shelf and Trending.
- **Channel pages** (videos, shorts, live, playlists, load more), **playlists** (play all,
  save), **video detail** (description, chapters that seek, comments, transcript, related,
  share link).
- **Diagnostics** in Settings: the player's recent engine events, copyable for a bug report;
  nothing leaves the browser.
- **Three layouts from one app**: phone (tab bar + mini player sheet), tablet (sidebar),
  desktop (sidebar + permanent Now Playing column). Light and dark follow the OS.
  Installable as a PWA.

## Run it

Docker (static site behind nginx, ~10 MB image, amd64 + arm64):

```sh
docker run -d --name pipe-web -p 127.0.0.1:8003:80 mrorbitman/pipe-web:latest
# or: cp docker/compose.example.yaml compose.yaml && docker compose up -d
```

Open http://localhost:8003/, enter the URL of your Piped API instance (for example a
self-hosted one), or try the demo library — a handful of labelled sample clips on a static
host with no streaming service behind them. Put a TLS reverse proxy in front for anything
beyond localhost; the instance you enter must allow CORS from the page's origin (Piped
does by default).

Development:

```sh
npm install
npm run fixtures:serve   # fake Piped backend on 127.0.0.1:8090 (python3, stdlib only)
npm run dev              # http://127.0.0.1:5173 — use http://127.0.0.1:8090 as the instance
npm run quality          # every gate CI runs (see CLAUDE.md)
```

## Testing philosophy

- **The acceptance suite never touches YouTube or a real Piped server.** CI runs the app
  against pipe's own fake Piped backend (`e2e/fixtures/piped/`): the same JSON fixtures
  the iOS tests use plus a synthetic 30-second clip served as HLS, MP4 and M4A. Real media
  plays, positions advance, SponsorBlock skips, dead streams fail honestly — all without
  the maintainer's instance or any copyrighted content.
- **There is no such thing as a flaky test.** Every scenario runs exactly once, with
  `retries: 0`. A test that passes sometimes has a race (wait on a real condition, never a
  sleep) or a real bug; either gets fixed. Never add retries, skips, quarantine lists or
  `continue-on-error` to make CI green.
- Every gate (typecheck, lint, format, 100-line files, ≥80% coverage, CRAP ≤ 15, Halstead
  ≤ 20, zero duplication, state-machine catalog, YouTube-free fixtures, build, acceptance on
  chromium plus playback/layout legs on firefox and webkit) runs from one script,
  `scripts/quality.sh`, locally and in CI. Fix the code, never the gate.

## How it is built

React 19 + TypeScript (strict) + Vite + Tailwind v4, TanStack Query for every server read,
hls.js behind a `PlayerEngine` seam, an explicit playback lifecycle state machine, and
Gherkin acceptance tests (Playwright) that play real synthetic media against pipe's own fake
Piped backend — no YouTube anywhere in tests or the demo. `CLAUDE.md` is the project
charter: architecture, quality gates, decisions.

## License

MIT
