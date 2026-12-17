# ReloadRumble — website

The public site for ReloadRumble and Shatter Yard. It is a static site: hand-written HTML, CSS and JavaScript, self-hosted fonts, one generated SVG map, and a small Cloudflare Worker that serves the assets.

Production (2026-12-17 site; last live game build 74 props): https://reloadrumble.freebuff.site (the legacy https://reloadrumble-ky4zxb.freebuff.site URL redirects here)
Preview (2026-12-17 site check): https://reloadrumble-ky4zxb-preview.freebuff.site
Source: https://github.com/Bindles/ReloadRumble

## Status

- Repo 1.1 + Waves 7-10: 80 arena props, eight part types, six lane guides, HOT ZONE, Solo Lab, recap/rematch, session career stats and onboarding. Wave 7 adds the Rumble Run arcade demo to the page and the Verse has SHUTDOWN, UNSTOPPABLE and ON A RAMPAGE HUD callouts. Wave 8 hardens the match flow, Wave 9 rebuilds the generated plan as a lit, poster-style design view and frames the site map card, and Wave 10 adds the plan-only environment dressing layer, the Dressing chip and the Environment Pass strip.
- Last live build: 74/74 props, solo session. The UEFN MCP is still offline (retried 2026-12-16; checked again 2026-12-17), so the new Verse is not compiled and the 3-player match is still pending.
- The 2026-12-17 site is deployed to preview and production. It includes Wave 7-10 (**Rumble Run**, the illustrated plan, the map frame and the environment dressing layer and strip), the performance and test pass (lazy map loading, SVG symbols, animation-frame event batching, conservative five-minute static caching, a 36-test Bun suite) and the fun pass (synthesized sound, a sound toggle, hit effects and `F` or tap-the-yard fire controls for Rumble Run). Both environments say `UEFN COMPILE PENDING` and `3-PLAYER TEST PENDING`; the last live game build is still 74/74. Do not change those labels until the live checks pass. See [docs/PERFORMANCE.md](../docs/PERFORMANCE.md).
- The repo pill reads `REPO CHECKS PASS` when `bun site/tools/check.mjs` passes.

## What is here

```
public/index.html        the page, including the Rumble Run section
public/styles.css        the design system, layout and Rumble Run styles
public/app.js            HUD simulation, tier explorer, map layers, reveal, counters
public/rumble-engine.js  Rumble Run rules (match state, events, rivals, endings); shared with Bun tests
public/rumble-fx.js      Rumble Run sounds and effects (Web Audio, pop-ups, sparks, shake, confetti, yard feed)
public/rumble-run.js     Rumble Run arcade demo UI (score, sound toggle, F key, tap-the-yard fire, events, rival timers, recap)
public/arena-map.svg     illustrated plan generated from the Verse Placements table (80 rows, 8 part types) plus a plan-only environment dressing layer
public/fonts.css         self-hosted font faces
public/fonts/            Inter, Space Grotesk, JetBrains Mono (latin subsets)
public/media/hero.jpg    hero art (1392 x 752) and a 900 px version
public/favicon.svg       site mark
worker.js                Cloudflare Worker entry; serves env.ASSETS
manifest.json            deploy manifest for Sites
site.json                site id and URLs
tools/build_map.mjs      rebuilds the illustrated arena-map.svg from rr_arena.verse
tools/fetch_fonts.mjs    downloads the latin variable woff2 files and writes fonts.css
tools/check.mjs          checks repo/site consistency, map art, symbols, layers and environment dressing, Wave 7 markers and the thumbnail PNG
tools/serve.mjs          local preview server on 127.0.0.1:4173 (supports SITE_PORT and SITE_PID_FILE)
tests/                   Bun tests for map data and budgets, site source, Worker headers and the local server
```

## Local preview

From the repo root:

```bash
bun site/tools/serve.mjs
# http://127.0.0.1:4173  (Rumble Run: /#play)
```

The server writes its PID to `site/.server.pid`. Stop it with `kill <pid>`.

`wrangler dev` does not run under Bun on this machine: Miniflare cannot forward fetch requests without Node.js, and Node is not installed. Use the static server, the Worker header tests in `bun test` and the deployed preview and production checks instead.

## Rebuild the map

The map is not hand-drawn. It reads the 80 rows from `Verse/ReloadRumble/rr_arena.verse` and fails if the counts are not 40 / 9 / 4 / 3 / 9 / 6 / 3 / 6.

```bash
bun site/tools/build_map.mjs
```

The generator writes `site/public/arena-map.svg` and the repo copy `assets/map_course.svg`. The plan uses the palette in the art notes: copper walls, an amber platform, steel-blue cover, violet towers, green spawns and teal lanes. The six `LaneGuide` plates are drawn in `layer-lanes` under the cover containers, with a plan-only teal route overlay in `layer-route`; in play the plates use the red floor metal. The plan-only environment dressing layer adds floodlights, hazard paint, drains, puddles, container wear and backdrop stacks; it is not in the 80-prop table. The full environment plan is in `../docs/ENVIRONMENT_ART.md`. Repeated dressing uses 7 symbols and 173 `<use>` references, and the page loads the map only near the viewport; the numbers and limits are in `../docs/PERFORMANCE.md`.

## Deploy

The site is deployed with the Sites tool from `site/manifest.json`:

- entrypoint `worker.js`
- static assets in `public/`
- no SPA fallback

Deploy to preview first, check the URL, then deploy production and publish it. The 2026-12-17 site (Wave 7-10, performance and fun passes) is deployed to preview at <https://reloadrumble-ky4zxb-preview.freebuff.site> and to production at <https://reloadrumble.freebuff.site>, both with compile-pending labels. The legacy production URL <https://reloadrumble-ky4zxb.freebuff.site> redirects to the canonical production URL. The site id is in `site.json`; keep it in the workspace, not in `.freebuff/project-id`.

## Checks

```bash
bun test
bun site/tools/check.mjs
bun tools/smoke.js --dry-run
```

`check.mjs` checks the local doc links, the site anchors and asset paths, the 80-row placement table, the generated map layers, the plan frame, legend and dressing key, the environment dressing layer and full counts, the reusable symbols, the generator match, the Dressing chip and Environment Pass strip, the hero and lazy-map markers, the environment and performance docs, the deploy manifest, the Rumble Run engine, effects, sound toggle and demo markers, the Wave 7 Verse callouts and the exported thumbnail PNG. `bun test` runs 36 tests in 5 files: the map, site and server suite with size, node and asset budgets, 12 pure Rumble Run engine tests in `tests/rumble-engine.test.mjs`, and a headless Chromium test in `tests/browser.test.mjs` that checks the visible-tab lazy load, chip load, tooltip, sound toggle and mute gain, `F` hotkey, tap-the-yard start, effects, reset cleanup, a win during the first event and the reduced-motion path (it skips when no Chromium, Chrome or Edge is found). `smoke.js --dry-run` runs both without UEFN; the live mode waits for the UEFN MCP.

## Notes

- The hero image is AI-generated concept art. The top-down map is a generated design plan, not a gameplay screenshot. The HUD card and the Rumble Run arcade demo are clearly labelled as simulations; they are not gameplay footage.
- The site source makes no external requests at runtime. Fonts, images and the map are local. The hosting platform injects its own analytics beacon.
- The site content is based on the last live build (74/74), the repo 1.1 tree, the Wave 7 repo pass, the Wave 8 match-flow fixes, the Wave 9 level look pass and the Wave 10 environment art pass. The new Verse is not compiled, while the Wave 7-10 site source and the fun pass are deployed (2026-12-17); see `../docs/PLAYTEST.md`, `../docs/PUBLISH_PACK.md`, `../docs/ONBOARDING.md`, `../docs/ARENA_ALIGNMENT.md` and `../docs/ENVIRONMENT_ART.md`.
