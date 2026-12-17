# ReloadRumble — website

The public site for ReloadRumble and Shatter Yard. It is a static site: hand-written HTML, CSS and JavaScript, self-hosted fonts, one generated SVG map, and a small Cloudflare Worker that serves the assets.

Production (2026-12-16 1.1 site; last live game build 74 props): https://reloadrumble-ky4zxb.freebuff.site
Preview (2026-12-16 1.1 site check): https://reloadrumble-ky4zxb-preview.freebuff.site
Source: https://github.com/Bindles/ReloadRumble

## Status

- Repo 1.1 + Waves 7-9: 80 arena props, eight part types, six lane guides, HOT ZONE, Solo Lab, recap/rematch, session career stats and onboarding. Wave 7 adds the Rumble Run arcade demo to the page and the Verse has SHUTDOWN, UNSTOPPABLE and ON A RAMPAGE HUD callouts. Wave 8 hardens the match flow, and Wave 9 rebuilds the generated plan as a lit, poster-style design view and frames the site map card.
- Last live build: 74/74 props, solo session. The UEFN MCP is still offline (retried 2026-12-16; checked again 2026-12-17), so the new Verse is not compiled and the 3-player match is still pending.
- The 2026-12-16 1.1 site is deployed to preview and production. Both say `UEFN COMPILE PENDING` and `3-PLAYER TEST PENDING`. Do not change those labels until the live checks pass. The Wave 7-9 site source adds **Rumble Run**, the illustrated plan and the map frame; it is in the repo and not deployed yet, and production and preview currently show the 2026-12-16 1.1 page.
- The repo pill reads `REPO CHECKS PASS` when `bun site/tools/check.mjs` passes.

## What is here

```
public/index.html        the page, including the Rumble Run section
public/styles.css        the design system, layout and Rumble Run styles
public/app.js            HUD simulation, tier explorer, map layers, reveal, counters
public/rumble-run.js     Rumble Run arcade demo (score, events, rival timers, recap)
public/arena-map.svg     illustrated plan generated from the Verse Placements table (80 rows, 8 part types)
public/fonts.css         self-hosted font faces
public/fonts/            Inter, Space Grotesk, JetBrains Mono (latin subsets)
public/media/hero.jpg    hero art (1392 x 752) and a 900 px version
public/favicon.svg       site mark
worker.js                Cloudflare Worker entry; serves env.ASSETS
manifest.json            deploy manifest for Sites
site.json                site id and URLs
tools/build_map.mjs      rebuilds the illustrated arena-map.svg from rr_arena.verse
tools/fetch_fonts.mjs    downloads the latin variable woff2 files and writes fonts.css
tools/check.mjs          checks repo/site consistency, map art and layers, Wave 7 markers and the thumbnail PNG
tools/serve.mjs          local preview server on 127.0.0.1:4173
```

## Local preview

From the repo root:

```bash
bun site/tools/serve.mjs
# http://127.0.0.1:4173  (Rumble Run: /#play)
```

The server writes its PID to `site/.server.pid`. Stop it with `kill <pid>`.

## Rebuild the map

The map is not hand-drawn. It reads the 80 rows from `Verse/ReloadRumble/rr_arena.verse` and fails if the counts are not 40 / 9 / 4 / 3 / 9 / 6 / 3 / 6.

```bash
bun site/tools/build_map.mjs
```

The generator writes `site/public/arena-map.svg` and the repo copy `assets/map_course.svg`. The plan uses the palette in the art notes: copper walls, an amber platform, steel-blue cover, violet towers, green spawns and teal lanes. The six `LaneGuide` plates are drawn as a separate `layer-lanes` group, with a teal route overlay that is plan-only; in play the plates use the red floor metal.

## Deploy

The site is deployed with the Sites tool from `site/manifest.json`:

- entrypoint `worker.js`
- static assets in `public/`
- no SPA fallback

Deploy to preview first, check the URL, then deploy production and publish it. The 2026-12-16 1.1 site is deployed to preview at <https://reloadrumble-ky4zxb-preview.freebuff.site> and to production at <https://reloadrumble-ky4zxb.freebuff.site>, both with compile-pending labels. The Wave 7-9 site source (Rumble Run, illustrated plan, map frame) is not deployed yet; production and preview currently show the 2026-12-16 1.1 page. The site id is in `site.json`; keep it in the workspace, not in `.freebuff/project-id`.

## Checks

```bash
bun site/tools/check.mjs
bun tools/smoke.js --dry-run
```

`check.mjs` checks the README links, the site anchors and asset paths, the 80-row placement table, the generated map layers, the plan frame and legend, the deploy manifest, the Rumble Run demo markers, the Wave 7 Verse callouts and the exported thumbnail PNG. `smoke.js --dry-run` checks the repo without UEFN; the live mode waits for the UEFN MCP.

## Notes

- The hero image is AI-generated concept art. The top-down map is a generated design plan, not a gameplay screenshot. The HUD card and the Rumble Run arcade demo are clearly labelled as simulations; they are not gameplay footage.
- The site source makes no external requests at runtime. Fonts, images and the map are local. The hosting platform injects its own analytics beacon.
- The site content is based on the last live build (74/74), the repo 1.1 tree, the Wave 7 repo pass, the Wave 8 match-flow fixes and the Wave 9 level look pass. The new Verse is not compiled and the Wave 7-9 site source is not deployed; see `../docs/PLAYTEST.md`, `../docs/PUBLISH_PACK.md`, `../docs/ONBOARDING.md` and `../docs/ARENA_ALIGNMENT.md`.
