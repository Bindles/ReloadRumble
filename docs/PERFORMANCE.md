# Performance and testing

This note records the 2026-12-17 repo-only performance pass, its post-audit fixes and the test suite. The UEFN MCP was offline, so no Verse code changed and no in-game performance was measured. The 3D environment dressing in [docs/ENVIRONMENT_ART.md](ENVIRONMENT_ART.md) still waits for the editor.

## Optimizations and review decisions

| Area | Change | Measured result |
| --- | --- | --- |
| Plan SVG size and nodes | 173 `<use>` references share 7 symbol groups (`<g id="…Sym">` in `<defs>`): ribs, door, vent, rust, drain, manhole and backdrop. Container counts, labels and hover data are unchanged. | 249,693 to 185,168 bytes (-25.8%); gzip 13,924 to 13,431 bytes (-3.5%); SVG elements 2,432 to 1,995 (-18.0%). |
| Plan load timing | `app.js` loads `/arena-map.svg` only when `#arenaMap` is within 500 px of the viewport, when a layer chip or **Show all** is used, or immediately when `IntersectionObserver` is missing. | At the page top the map is not requested and adds no DOM nodes. Before this pass the map loaded at the top (`249,993` bytes local transfer). When loaded, it adds `185,468` bytes local transfer and `1,994` elements, not `2,431`. |
| Scroll and pointer work | Header, progress bar and hero parallax share one `requestAnimationFrame`; the cursor glow uses one frame and `translate3d`; the map tooltip processes pointer movement in one frame; spotlight cards update in one frame. Unchanged progress widths, header states and tooltip text are skipped. | Less layout and style work per scroll and pointer event. No wall-clock frame benchmark was run. |
| HUD and Rumble Run | Rumble Run rules now live in `site/public/rumble-engine.js` (no DOM; used by the browser and by Bun tests). The UI caches `.rr-row` and `.rr-vitals`, writes text, bars, attributes and reload width only when values change, and no longer queries `.rr-row` on each tick. | Each 100 ms tick does fewer DOM reads and writes. The rules, 45 s flow and labels are unchanged. |
| Hero and fonts | The hero image has `fetchpriority="high"` and `decoding="async"` with its 900w/1392w `srcset`. Inter and Space Grotesk stay preloaded; all three fonts use `font-display:swap`. | The LCP image starts early and text does not wait for fonts. |
| Worker cache headers (reviewed) | Fonts, images, SVG, CSS and JS all keep `public, max-age=300`; HTML still revalidates with `max-age=0, must-revalidate`. The first pass set fonts and images to `max-age=86400`, then reverted it: the filenames are not content-hashed, so a deploy could stay stale in a browser for a day. | No stale-risk change shipped. Security headers and CSP are unchanged. |
| Local server | `serve.mjs` accepts `SITE_PID_FILE` so tests can start a private server on port 0 without touching `site/.server.pid`. | The integration and browser tests do not disturb the preview server. |

Notes on the numbers:

- Raw bytes are file sizes. Gzip sizes use `zlib.gzipSync(..., { level: 9 })`. The local preview server sends files uncompressed, so browser `transferSize` values above are raw bytes. Production Cloudflare may compress responses.
- The gzip reduction is small because the old repeated markup compressed well. The main wins are fewer raw bytes and about 18% fewer SVG elements to parse and paint.
- The critical page budget covers `index.html`, `styles.css`, `fonts.css`, `app.js`, `rumble-engine.js`, `rumble-fx.js`, `rumble-run.js`, `hero-900.jpg`, Inter and Space Grotesk: `295,419` bytes raw, under the `320,000` byte test ceiling. The map is excluded because it loads near the viewport.

## Fun pass (2026-12-17)

`site/public/rumble-fx.js` adds the arcade layer for Rumble Run: synthesized Web Audio sounds with a SOUND ON/OFF toggle saved in local storage, hit rings, sparks, score pop-ups, screen shake, event themes, a yard feed, win confetti and `F` plus tap-the-yard fire controls. The toggle has a stable SOUND name with `aria-pressed`, and muting gates the master gain so sounds that are already queued stop at once. A win clears any live event glow before the result banner shows. All motion uses transform and opacity, and the effects layer skips pop-ups, sparks, confetti and shake when the user prefers reduced motion. The rules and the 45 s engine are unchanged. The new effects file adds `15,306` bytes to the critical page budget; the total is `295,419` bytes, under the `320,000` byte ceiling.

## Test suite

Run from the repo root:

```bash
bun test
bun site/tools/check.mjs
bun tools/smoke.js --dry-run
```

`bun test` runs 36 tests in 5 files. `tests/browser.test.mjs` uses Playwright's Chromium cache or a system Chrome, Chromium or Edge binary; set `RR_CHROME_PATH` to pick one, or the test skips when no browser is found. It ran and passed against Playwright's Chromium on this machine. Raw headless Chromium reports reduced motion by default, so the test emulates no-preference for the effects checks and then reduce for the reduced-motion check.

- `tests/map.test.mjs` (9 tests): parses the 80-row placement table, checks the 1200 px coordinate map and deterministic octagon, arc and seed helpers, compares both committed SVGs with the generator output, enforces the SVG size and element budgets, checks symbol references and unique IDs, checks the dressing counts and layer order, and confirms the SVG has no scripts or external links.
- `tests/site.test.mjs` (13 tests): parses `app.js`, `rumble-engine.js`, `rumble-fx.js` and `rumble-run.js`, checks the engine and effects script order and wiring, the hero hints, lazy map markers, Rumble Run row cache and guarded writes, the sound toggle, effects layer and feed markup, the effects CSS, font loading, local asset paths, CSS hide and reduced-motion rules, the critical asset budget, the deploy manifest, and the Worker CSP, security and cache headers. All unversioned static assets share the five-minute cache.
- `tests/server.test.mjs` (1 test): starts `serve.mjs` on a private port, checks the page, map and font responses and content types, checks `no-store` on local files, and checks the 404 and 400 paths.
- `tests/rumble-engine.test.mjs` (12 tests): pure Rumble Run rules with deterministic ticks: timings and text helpers, the tier ladder and GOLDEN GUN display tier, start/pause/reset/position, reload and kill alternation, streak kickers, rival clocks and kill pushback, VANTA and KILO wins, event warning/start/countdown/end/repeat, DOUBLE RELOAD, HOT ZONE floor and platform scoring, the 15-point win and score cap, career and rematch, and time-up win/loss/draw.
- `tests/browser.test.mjs` (1 test): starts a private preview server and drives a real visible headless Chromium over CDP. It checks that the page top makes no map request; a Dressing chip click loads the map (`1,994` elements, `173` `<use>`) and hides dressing; Show all restores it; a real mouse move shows a wall tooltip and pointer leave hides it; a fresh load uses `IntersectionObserver` (no map at top, map after scroll); Rumble Run runs its timer, reload, Reset, sound toggle and saved choice, mute master gain, `F` hotkey, hit pop-ups, sparks, rings, shake, yard feed and reset cleanup; tap-the-yard starts a full 15-point run that wins during the first event, clears the event theme, shows confetti and reports `YOU WIN`; a reduced-motion load skips the effects while keeping the banner and feed; and the console has no errors.

`tools/smoke.js --dry-run` runs `site/tools/check.mjs` and `bun test`, then the existing offline map and Verse checks. The live mode still waits for the UEFN MCP.

## Budgets to keep

| Budget | Limit | Where |
| --- | --- | --- |
| Plan SVG bytes | 200,000 | `tests/map.test.mjs` |
| Plan SVG gzip bytes | 16,000 | `tests/map.test.mjs` |
| Plan SVG elements | 2,100 | `tests/map.test.mjs` |
| Critical page assets raw bytes | 320,000 | `tests/site.test.mjs` |
| Committed maps match generator | exact | `build_map.mjs --check` and tests |

When adding plan detail, add it through `build_map.mjs` (never hand-edit the SVGs), reuse an existing symbol where the shape repeats, and run `bun site/tools/build_map.mjs` followed by `bun test`.

## Browser checks done locally

- Headless Chromium (`tests/browser.test.mjs`, visible target, 1280x900): the `IntersectionObserver` path loads the map only after scroll; a chip click loads it at the page top; Show all restores Dressing; a real mouse move shows the wall tooltip; Rumble Run runs its timer, reload, sound toggle and mute gain, `F` hotkey, tap-the-yard fire, effects, reset cleanup, a win during the first event and the reduced-motion path; the console is clean.
- Desktop preview (1920x1080): at the page top there is no map request; clicking a layer chip loads the map (`1,994` elements, `173` `<use>`), the Dressing chip hides and shows the dressing layer, **Show all** restores it, and a wall tooltip shows on pointer down.
- Mobile preview (390x844): no page overflow, the map is `317 x 737`, the Environment Pass strip is one column, and the map loads on demand.
- Preview tab: a background preview tab reports itself hidden, so its `requestAnimationFrame` callbacks and timers pause; the headless Chromium test covers the visible-tab behavior. Sustained animation smoothness was not timed.

## Not checked

- Lighthouse, Core Web Vitals field data, real network latency and CDN compression.
- A sustained scroll or animation FPS measurement on low-end phones or in headless Chromium.
- Audio tone balance and the sound mix by ear. The browser test checks the gain gate and toggle state, but headless Chromium has no audio output.
- UEFN compile, live game performance, 3D environment dressing and the 3-player match. The UEFN MCP is offline; see [HANDOFF.md](../HANDOFF.md).
