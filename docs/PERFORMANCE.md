# Performance and testing

This note records the 2026-12-17 repo-only performance pass and the test suite. The UEFN MCP was offline, so no Verse code changed and no in-game performance was measured. The 3D environment dressing in [docs/ENVIRONMENT_ART.md](ENVIRONMENT_ART.md) still waits for the editor.

## Optimizations

| Area | Change | Measured result |
| --- | --- | --- |
| Plan SVG size and nodes | 173 `<use>` references share 7 symbols in `<defs>`: ribs, door, vent, rust, drain, manhole and backdrop. Container counts, labels and hover data are unchanged. | 249,693 to 185,168 bytes (-25.8%); gzip 13,924 to 13,431 bytes (-3.5%); SVG elements 2,432 to 1,995 (-18.0%). |
| Plan load timing | `app.js` loads `/arena-map.svg` only when `#arenaMap` is within 500 px of the viewport, when a layer chip or **Show all** is used, or immediately when `IntersectionObserver` is missing. | At the page top the map is not requested and adds no DOM nodes. Before this pass the map loaded at the top (`249,993` bytes local transfer). When loaded, it adds `185,468` bytes local transfer and `1,994` elements, not `2,431`. |
| Scroll and pointer work | Header, progress bar and hero parallax share one `requestAnimationFrame`; the cursor glow uses one frame and `translate3d`; the map tooltip processes pointer movement in one frame; spotlight cards update in one frame. Unchanged progress widths, header states and tooltip text are skipped. | Less layout and style work per scroll and pointer event. No wall-clock frame benchmark was run. |
| HUD and Rumble Run | HUD rows, Rumble Run rows and the vitals element are cached. Text, bars, attributes and reload width are written only when the value changes. Rumble Run no longer queries `.rr-row` every tick. | Fewer DOM reads and writes on each 100 ms tick. The demo rules and 45 s flow are unchanged. |
| Hero and fonts | The hero image has `fetchpriority="high"` and `decoding="async"` with its 900w/1392w `srcset`. Inter and Space Grotesk stay preloaded; all three fonts use `font-display:swap`. | The LCP image starts early and text does not wait for fonts. |
| Worker cache headers | Fonts and images use `public, max-age=86400`; SVG, CSS and JS use `public, max-age=300`; HTML still revalidates with `max-age=0, must-revalidate`. Security headers and CSP are unchanged. | Repeat visits skip font and image requests for up to a day and revalidate small assets every five minutes. |
| Local server | `serve.mjs` accepts `SITE_PID_FILE` so tests can start a private server on port 0 without touching `site/.server.pid`. | The integration test does not disturb the preview server. |

Notes on the numbers:

- Raw bytes are file sizes. Gzip sizes use `zlib.gzipSync(..., { level: 9 })`. The local preview server sends files uncompressed, so browser `transferSize` values above are raw bytes. Production Cloudflare may compress responses.
- The gzip reduction is small because the old repeated markup compressed well. The main wins are fewer raw bytes and about 18% fewer SVG elements to parse and paint.
- The critical page budget covers `index.html`, `styles.css`, `fonts.css`, `app.js`, `rumble-run.js`, `hero-900.jpg`, Inter and Space Grotesk: `264,364` bytes raw, under the `320,000` byte test ceiling. The map is excluded because it loads near the viewport.

## Test suite

Run from the repo root:

```bash
bun test
bun site/tools/check.mjs
bun tools/smoke.js --dry-run
```

`bun test` runs 22 tests in 3 files:

- `tests/map.test.mjs`: parses the 80-row placement table, checks the 1200 px coordinate map and deterministic octagon, arc and seed helpers, compares both committed SVGs with the generator output, enforces the SVG size and element budgets, checks symbol references and unique IDs, checks the dressing counts and layer order, and confirms the SVG has no scripts or external links.
- `tests/site.test.mjs`: parses `app.js` and `rumble-run.js`, checks the hero hints, lazy map markers, Rumble Run row cache and guarded writes, font loading, local asset paths, CSS hide and reduced-motion rules, the critical asset budget, the deploy manifest, and the Worker CSP, security and cache headers.
- `tests/server.test.mjs`: starts `serve.mjs` on a private port, checks the page, map and font responses and content types, checks `no-store` on local files, and checks the 404 and 400 paths.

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

- Desktop 1920x1080: at the page top there is no map request; clicking a layer chip loads the map (`1,994` elements, `173` `<use>`), the Dressing chip hides and shows the dressing layer, **Show all** restores it, and a wall tooltip shows on pointer down.
- Mobile 390x844: no page overflow, the map is `317 x 737`, the Environment Pass strip is one column, and the map loads on demand.
- Rumble Run: a first elimination updates score, tier, banner and reload state; Reset restores `00`, `0:45` and the ready banner. The preview tab reports itself hidden, so its timers and `requestAnimationFrame` callbacks are paused; live scroll, hover and timer smoothness still need a visible browser check.
- Console: no errors during these checks.

## Not checked

- Lighthouse, Core Web Vitals field data, real network latency and CDN compression.
- A sustained scroll or animation FPS measurement on low-end phones.
- UEFN compile, live game performance, 3D environment dressing and the 3-player match. The UEFN MCP is offline; see [HANDOFF.md](../HANDOFF.md).
