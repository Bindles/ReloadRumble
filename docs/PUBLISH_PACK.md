# Publish pack - ReloadRumble: Shatter Yard

The pack for the Epic Creator Portal. The repo is **1.1.0**; the last live build is **1.0.0** (74/74 props, solo session). The 1.1 code is **not compiled** and the 3-player match is **not run**. Do not publish until the gate below passes.

- Site: <https://reloadrumble.freebuff.site> (the legacy https://reloadrumble-ky4zxb.freebuff.site URL redirects here)
- GitHub: <https://github.com/Bindles/ReloadRumble>
- Island copy: [../publish/island-copy.md](../publish/island-copy.md)
- Thumbnail: [../publish/thumbnail.png](../publish/thumbnail.png) (1920x1080 export) · [../publish/thumbnail.svg](../publish/thumbnail.svg) (source)
- Trailer script: [../publish/trailer-script.md](../publish/trailer-script.md)
- 3-player playtest: [PLAYTEST.md](PLAYTEST.md)
- Onboarding: [ONBOARDING.md](ONBOARDING.md)
- Design spec: [LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md)
- Map course: [MAP_COURSE.md](MAP_COURSE.md)
- Build workflow: [BUILD_IN_UEFN.md](BUILD_IN_UEFN.md)
- Older arena/publish note: [ARENA_AND_PUBLISH.md](ARENA_AND_PUBLISH.md)
- Task board: [../TASKS.md](../TASKS.md)
- Handoff: [../HANDOFF.md](../HANDOFF.md)

## Version

| Item | Value |
| --- | --- |
| Repo version | 1.1.0 |
| Last live build | 1.0.0 (74/74 props, solo session) |
| Target publish | 1.1.0 |
| New arena total | 80 props: 40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide |
| New gameplay | HOT ZONE, Solo Lab, low-health cue, recap, rematch, session career, onboarding, leader and 5-second cues, lane guides; Wave 7 adds SHUTDOWN, UNSTOPPABLE and ON A RAMPAGE callouts |
| Wave 7 repo pass | Rumble Run simulated arcade demo on the live site (deployed 2026-12-17), HUD callouts, `publish/thumbnail.png`, refreshed docs, publish copy and checks |
| Compile | Pending. The UEFN MCP is offline; retried 2026-12-16 and checked again 2026-12-17 with no connection. |
| 3-player test | Pending. No second client in the workspace. |

## Island code

**Placeholder: `XXXX-XXXX-XXXX`**

Epic assigns the island code after the publish flow. Do not invent a code, do not put a placeholder in the live site, and do not share a code until it is tested with three players. When the code is assigned, update:

- [../README.md](../README.md) (live status)
- [../HANDOFF.md](../HANDOFF.md) (current state)
- [../TASKS.md](../TASKS.md) (live facts)
- [../site/public/index.html](../site/public/index.html) (status and code)
- [../publish/island-copy.md](../publish/island-copy.md) (code line)

## Epic Creator Portal checklist

Check the current portal labels and limits; the form changes. The order below is the safe order.

### 1. Compile and validate

- [ ] Start the UEFN editor and the MCP endpoint.
- [ ] `bun tools/uefn_mcp.js write` copies the repo `Verse/` files into the live project.
- [ ] `bun tools/uefn_mcp.js build` is clean. Fix every diagnostic.
- [ ] `bun tools/uefn_mcp.js validate` is 2 checked, 2 valid, 0 invalid, 1 known UEFN 44.00 warning.
- [ ] The warning is the known `Override not permitted by the Verse access specifier (Internal)` editor bug. Do not remove the `@editable` overrides.

### 2. Run the 3-player acceptance match

- [ ] Follow [PLAYTEST.md](PLAYTEST.md) with three real clients.
- [ ] The session log shows `RR ARENA: 80/80 props placed. Course ready.` and `RELOAD RUMBLE started. First to 15 eliminations.`
- [ ] All ten checks pass. Record the build hash, the date and the testers.
- [ ] If a check fails, fix the cause and rerun the whole checklist. Do not publish with a known core-loop failure.

### 3. Set the island page

- [ ] Title: `ReloadRumble: Shatter Yard` (from [../publish/island-copy.md](../publish/island-copy.md)).
- [ ] Short description: the 108-character line.
- [ ] Long description: the full copy.
- [ ] Tags: Free For All, Arena, Shooter, 3 Player, No Build, UEFN (pick the portal's allowed number).
- [ ] Language: English. Add translations only if you have a reviewer.
- [ ] Creator name and support link: the site or GitHub.

### 4. Thumbnail

- [x] Export [../publish/thumbnail.svg](../publish/thumbnail.svg) to PNG at 1920x1080 (done: [../publish/thumbnail.png](../publish/thumbnail.png), 2026-12-17).
- [ ] Check the current portal size. If it asks for a different size, export a second copy and keep the SVG as the source.
- [ ] The thumbnail says `CONCEPT ART · NOT GAMEPLAY FOOTAGE`. Keep that label; do not imply the art is a gameplay capture.
- [ ] Check the text at small size. The title and the tagline must be readable at 320 px wide.

### 5. Trailer

- [ ] Follow [../publish/trailer-script.md](../publish/trailer-script.md).
- [ ] Capture the compiled 1.1 build. Do not show the 74/74 build as the 80/80 build.
- [ ] 30-60 seconds, 1920x1080, 60 fps, H.264 MP4, AAC audio.
- [ ] Original or licensed music. Keep the license file.
- [ ] Burn in the eight captions. Add a subtitle track.
- [ ] Label any concept art or simulated HUD on screen.

### 6. Content rating and safety

- [ ] Complete the Epic content rating questionnaire honestly.
- [ ] Suggested: Teen (fantasy violence, firearms). The portal's rating is authoritative.
- [ ] No blood or gore, no real brands, no gambling, no paid items, no loot boxes.
- [ ] Online interactions: 3-player matchmaking with strangers. The island has no chat or user-generated content of its own.
- [ ] Add `Not affiliated with Epic Games` to the page or the end card.

### 7. Publish and test the code

- [ ] Publish to the creator portal.
- [ ] Copy the assigned island code. Replace `XXXX-XXXX-XXXX` in the docs and the site.
- [ ] Join the code with three players. Run the ten checks again on the published build.
- [ ] Check the join-in-progress path: a late player gets score 0 and the catch-up gun.
- [ ] Check the match end: win banner, recap, rematch, career, no crash.
- [ ] Check the island page on mobile and desktop: title, thumbnail, description, tags, trailer.

### 8. Update the repo and the site

- [ ] Update the live status in [../README.md](../README.md), [../HANDOFF.md](../HANDOFF.md), [../TASKS.md](../TASKS.md) and [../site/public/index.html](../site/public/index.html).
- [ ] Add the island code and the publish date.
- [ ] Replace `compile pending` and `3-player test pending` with the verified result.
- [x] Commit the 1.1 tree to <https://github.com/Bindles/ReloadRumble>.
- [x] Deploy the 2026-12-16 1.1 site preview and check it: <https://reloadrumble-ky4zxb-preview.freebuff.site>.
- [x] Deploy the 2026-12-16 1.1 site to production and check it: <https://reloadrumble-ky4zxb.freebuff.site> (1.1 content, compile pending labels; this legacy URL now redirects to https://reloadrumble.freebuff.site).
- [x] Deploy the 2026-12-17 site (Wave 7-10, performance and fun passes: Rumble Run, illustrated plan, map frame, environment layer, sound and effects) to preview and production: <https://reloadrumble-ky4zxb-preview.freebuff.site> and <https://reloadrumble.freebuff.site> (compile pending labels kept).

## Do not publish until

- [ ] Build clean.
- [ ] Validate 2 valid, 0 invalid, 1 known warning.
- [ ] 80/80 props in the session log.
- [ ] Ten 3-player checks pass.
- [ ] No wiring warnings.
- [ ] Thumbnail and trailer uploaded.
- [ ] Content rating complete.
- [ ] Island code assigned and tested with three players.
- [ ] Site and GitHub updated.

## Known limits

- **Compile pending.** The 1.1 and Waves 7-8 Verse has not been compiled. The last live build is 1.0.0 at 74/74. The UEFN MCP is still offline (retried 2026-12-16; checked again 2026-12-17). The Wave 9 plan art and Wave 10 environment layer are plan-only and do not change the Verse.
- **3-player test pending.** The core loop has not been observed with three players.
- **Career is session-only.** No backend, no persistent leaderboard.
- **Solo Lab has no AI targets.** It is a no-timer, no-events warm-up with a chosen tier. Add a Guard Spawner manually for targets.
- **Game-feel is HUD-only.** Low-health text, leader banner, 5-second warning, ramp hint, kill banner, `SHUTDOWN`, `UNSTOPPABLE` and `ON A RAMPAGE`. A leader crown/aura, HOT ZONE platform glow and a dedicated kill-confirm sound are art/audio tasks; the HUD event sound covers the kill banner.
- **Rumble Run, the Wave 9 plan art and the Wave 10 environment layer are on the live site (deployed 2026-12-17).** Rumble Run is a simulated demo and the plan is a generated design view; neither is gameplay footage. The site still shows the compile-pending labels.
- **Lane guides are new.** They need the 1.1 compile and a live walk check.
- **The thumbnail is concept art.** It is not a gameplay capture.
- **The island code is a placeholder.** Epic assigns the real code.

## Files in the pack

| File | Use |
| --- | --- |
| [../publish/thumbnail.svg](../publish/thumbnail.svg) | Thumbnail source (1920x1080 SVG) |
| [../publish/thumbnail.png](../publish/thumbnail.png) | Thumbnail export at 1920x1080 (concept art) |
| [../publish/island-copy.md](../publish/island-copy.md) | Title, descriptions, tags, bullets, content notes |
| [../publish/trailer-script.md](../publish/trailer-script.md) | 55-second trailer shot list and captions |
| [PLAYTEST.md](PLAYTEST.md) | 3-player acceptance checklist |
| [ONBOARDING.md](ONBOARDING.md) | First-spawn rules, controls, accessibility |
| [LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md) | The design contract |
| [MAP_COURSE.md](MAP_COURSE.md) | The arena layout and props |
| [BUILD_IN_UEFN.md](BUILD_IN_UEFN.md) | The live build workflow |
