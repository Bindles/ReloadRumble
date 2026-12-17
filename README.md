# RELOAD RUMBLE

**A 3-player free-for-all for UEFN. Every kill reloads you.**

[Live site](https://reloadrumble.freebuff.site) · [Shatter Yard plan](assets/map_course.svg) · [Design spec](docs/LEVEL_DESIGN_SPEC.md) · [Handoff](HANDOFF.md)

Shatter Yard is a 51-metre octagon that builds itself at match start from one 80-row table in Verse. Five weapon tiers. Three yard events. One winner. A recap and a rematch keep the session moving.

> **Repo 1.1 + Waves 7-10 status: compile pending.** The last live build (2026-12-15) was 74/74. The repo now has 80 props, the 1.1 features, the Wave 7 fun pass, the Wave 8 match-flow fixes, the Wave 9 level look pass and the Wave 10 environment art pass (plan-only dressing layer, site environment strip, environment art spec). A repo-only performance and test pass adds lazy map loading, SVG symbols, animation-frame event batching and conservative five-minute static caching; a fun pass adds Rumble Run sound, a sound toggle, hit effects and an `F` or tap-the-yard fire control. The suite has 36 Bun tests; see [docs/PERFORMANCE.md](docs/PERFORMANCE.md). The 2026-12-17 site (Wave 7-10, performance and fun passes) is deployed to preview and production at https://reloadrumble.freebuff.site with the compile-pending labels. The UEFN MCP is still offline (compile and live smoke retried 2026-12-16; checked again 2026-12-17), so the new game code is not compiled or live yet. The 3-player match is still pending.

![Top-down plan of Shatter Yard](assets/map_course.svg)

## Why it is fun

- **Every kill is a reset.** Full health, full shield and a fresh copy of your current-tier weapon. No healing items, no loot, no downtime.
- **The ladder is the story.** A new gun every three eliminations: pistol, SMG, tactical shotgun, assault rifle, pump. At 12 kills you are one tier from the top.
- **Hot streaks get loud.** At 3 kills in a row the banner says `ON FIRE`; at 5 it says `UNSTOPPABLE`; at 8 it says `ON A RAMPAGE`. End a player's 3+ kill streak and the kill banner starts with `SHUTDOWN` (revenge, first blood and match point keep precedence).
- **Try the loop in your browser.** The live site includes **Rumble Run**, a simulated arcade demo of the reload loop: 45 seconds, two rivals, compressed Yard Events and a rematch. It is not gameplay footage. Open the live site and scroll to the Rumble Run section to play.
- **The yard changes the rules.** Golden Gun gives everyone the top gun for 20 seconds. Double Reload makes every kill count twice for 30 seconds. HOT ZONE makes platform kills count twice for 25 seconds.
- **Three equal lanes, with a path.** Three decks at 1900 cm, exactly 120° apart. A raised center platform with four ramps. Six lane-guide plates paint a red path from the two off-axis decks to the nearest ramp, and a `RAMP AHEAD` banner points to it. Cover on a ring, edge cover near the wall, and three towers that break the sightlines.
- **The match has a second act.** A per-player recap shows the score, best streak, revenges and max tier. With `RematchEnabled`, the same session resets and starts again after 8 seconds.
- **Practice without a lobby.** Solo Lab turns off the timer and events and grants a chosen tier, so one tester can warm up. A lone tester can start immediately; AI targets need a live Guard Spawner.
- **Fast matches.** First to 15 or eight minutes. A tie goes to overtime: the next elimination wins.

## The loop

| Step | What happens |
| --- | --- |
| **Eliminate** | The score moves. First blood, match point and revenge hit the HUD. |
| **Reload** | Full health and shield. The old gun is removed, then a fresh copy of your current-tier weapon is granted. |
| **Climb** | Tier 2 at 3 kills, tier 3 at 6, tier 4 at 9, tier 5 at 12. |
| **Repeat** | The next fight starts with a clean reset. |
| **Recap** | The match ends with a per-player recap: score, best streak, revenges and max tier. |
| **Rematch** | The same session resets scores and the timer after 8 seconds. |

## Mode at a glance

| Rule | Value |
| --- | --- |
| Players | 3, free for all (3 teams of 1) |
| Win condition | First to **15 eliminations** |
| Match cap | **480 seconds** (8:00) |
| Respawn | 3 seconds, random spawn pad |
| Spawn protection | 2 seconds |
| Weapon ladder | 5 tiers |
| Yard Events | 3 (Golden Gun, Double Reload, HOT ZONE), first at 45 s, then 75 s after the last ends |
| Overtime | Tie at time up: next elimination wins; 2 minutes without a score: top score wins; still tied: draw |
| Last standing | If a match with 2+ players drops to 1, the remaining player wins |
| Catch-up | More than 6 kills behind the leader: spawn with the gun for 6 behind; score unchanged |
| Streak callouts | `ON FIRE` at 3, `UNSTOPPABLE` at 5-7, `ON A RAMPAGE` at 8+; `SHUTDOWN` when a 3+ streak ends |
| Solo Lab | `PracticeMode`: no timer, no events, chosen tier; a lone tester starts immediately; AI targets need a live Guard Spawner |
| Rematch | Same session, 8 s after the recap; the island does not reload |
| Career | Session wins, kills and best streak; no persistence |
| Lane guides | 6 plates from the SW/NW decks to the west/east ramps |
| Build / harvest / fall damage | Off |

## Weapon ladder

| Tier | Kills | Weapon | Rarity | Item definition |
| --- | --- | --- | --- | --- |
| 1 | 0 | Pistol | Common | `WID_Pistol_SemiAuto_Athena_C_Ore_T02` |
| 2 | 3 | SMG | Uncommon | `WID_SMG_Compact_Athena_UC` |
| 3 | 6 | Tactical Shotgun | Rare | `WID_Shotgun_SemiAuto_Athena_R_Ore_T03` |
| 4 | 9 | Assault Rifle | Epic | `WID_Assault_Auto_Athena_VR_Ore_T03` |
| 5 | 12 | Pump Shotgun | Legendary | `WID_Shotgun_Heavy_Athena_SR` |

## Yard events

| Event | Length | Effect | Banner |
| --- | --- | --- | --- |
| Golden Gun | 20 s | Everyone gets the top gun | `GOLDEN GUN — EVERYONE GETS THE TOP GUN` |
| Double Reload | 30 s | Every kill counts 2 | `DOUBLE RELOAD — EVERY KILL COUNTS 2` |
| HOT ZONE | 25 s | Kills on the center platform count 2 | `HOT ZONE — PLATFORM KILLS COUNT 2` |

The first event starts at 45 seconds. After an event ends, the next one starts 75 seconds later. One of the three events is chosen at random. A `YARD EVENT INCOMING` warning shows for 3 seconds first, and a `5 SECONDS` warning shows before the event ends. Events can be turned off with `EventsEnabled`. The 1.1 code is compile pending; the last live build had two events.

## Shatter Yard

| Part | Count | Where |
| --- | --- | --- |
| Wall ring | 40 | 8 sides × 5 shipping containers, 2587 cm midpoint radius, 2.93 m tall |
| Center platform | 9 | 3 × 3 solid barn-roof plates, +120 cm, 12.1 m across |
| Ramps | 4 | One on each platform edge, at 0°, 90°, 180° and 270° |
| Spawn decks | 3 | 1900 cm out, at 90°, 210° and 330° |
| Cover ring | 9 | 1250 cm out, with the four ramp mouths open |
| Edge cover | 6 | 2100 cm out, at the deck gaps |
| Towers | 3 | 1650 cm out, 7.7 m tall sightline blockers |
| Lane guides | 6 | 3 plates per off-axis deck, from the SW/NW decks to the west/east ramps |
| **Total** | **80** | One `Placements` table in `rr_arena.verse` |

The wall ring is sealed: five containers per side overlap at every joint. The floor is a 13 × 13 grid of `SM_FORT_Floors_Generic_BasicTile_C` tiles, 512 cm apart, top at Z = 8. The platform top is Z = 128. The six spawn pads sit at Z = 10 and face the center.

The three decks sit at 90°, 210° and 330°; the four ramps sit at 0°, 90°, 180° and 270°. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30° off the west and east ramps, so six lane-guide plates paint a red path from each of those decks to the nearest ramp. The live pad-yaw option is in [docs/ARENA_ALIGNMENT.md](docs/ARENA_ALIGNMENT.md).

## Build status

### Repo 1.1 + Waves 7-10 (2026-12-17, compile pending)

| Item | Value |
| --- | --- |
| Props | 80 (40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide) |
| New features | HOT ZONE, Solo Lab, low-health cue, recap/rematch, session career, onboarding, lane guides |
| Wave 7 fun pass | Rumble Run arcade demo on the live site (deployed 2026-12-17), `SHUTDOWN` / `UNSTOPPABLE` / `ON A RAMPAGE` HUD callouts, `publish/thumbnail.png` export |
| Wave 8 match flow | Late-join reset, generation-guarded event cleanup, guarded streak and leader banners (Verse, compile pending) |
| Wave 9 level look | Illustrated plan SVG, site map frame, palette art notes (deployed 2026-12-17) |
| Wave 10 environment | Plan-only dressing layer (floodlights, hazard paint, drains, puddles, container wear, backdrop), site environment strip, UEFN environment art spec (deployed 2026-12-17) |
| Performance and tests | Lazy map load, 7 SVG symbol groups (173 `<use>`), animation-frame event batching, cached Rumble Run rows, a testable Rumble Run engine, 36 Bun tests including headless Chromium ([docs/PERFORMANCE.md](docs/PERFORMANCE.md)) |
| Fun pass | Arcade sound toggle, synthesized kill, reload and event sounds, hit pop-ups, sparks, screen shake, win confetti, event themes, yard feed and `F` or tap-the-yard fire controls in `site/public/rumble-fx.js` (deployed 2026-12-17) |
| UEFN MCP | Offline; compile and live smoke retried 2026-12-16, checked again 2026-12-17 with no connection |
| Last live build | 74/74 (2026-12-15) |
| 3-player match | Pending |
| GitHub | [Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble) |

### Last live build (2026-12-15, 74 props)

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| Template | UEFN FirstIsland (44.00) |
| Verse build | `BuildAll` returned `[]` |
| Validation | 2 checked, 2 valid, 0 invalid, 1 known warning |
| Session (last live) | `RR ARENA: 74/74 props placed. Course ready.`, the two table lines, `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings |

**Verified live in the last 74-prop build (solo session):** spawn on a deck facing the center with full health and shield; a 10 m walk onto the floor; `YARD EVENT INCOMING`, `DOUBLE RELOAD`, `GOLDEN GUN` and `EVENT OVER`; `ONE MINUTE LEFT`, `30 SECONDS LEFT` and `10 SECONDS LEFT`; `TIME UP DRAW` and the match returning to `CanStart`; a ramp climb from Z 85 to Z 205; a straight walk from the north deck up the north ramp (Z 112.8 → 205.2). The 1.1 and Wave 7 features (80 props, lane guides, HOT ZONE, Solo Lab, low-health cue, recap/rematch, career, onboarding, SHUTDOWN, UNSTOPPABLE, ON A RAMPAGE) and the Wave 8 match-flow fixes are **not** live-verified. The Wave 10 environment layer is plan-only and not in the live map.

**Not yet verified:** a live 3-player match — kills, respawn, loadout swap on kill, catch-up, revenge, streak, overtime, win-vs-draw and late join. There is no second client in this workspace. Run the playtest checklist in [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md) before publishing.

### Known validation warning

UEFN 44.00 logs `Override not permitted by the Verse access specifier (Internal)` once for each `@editable` field that has a value set and no explicit access specifier. This is a reported UEFN 44.00 editor bug, not a map error. The last live session proves the values apply: the arena built 74/74 and the game started with no wiring warnings. The 1.1 code is compile pending. Do not remove the `@editable` overrides.

## Quick start

The live project is already built and wired. The repo 1.1 + Waves 7-8 code is compile pending; the Wave 10 environment art is plan-only. To work on it:

0. Check the repo without UEFN: `bun tools/smoke.js --dry-run` (runs the consistency check and `bun test`). Run `bun test` alone for the map, site and server tests.
1. Open `ReloadRumble_Built` in UEFN from the path above.
2. Read [HANDOFF.md](HANDOFF.md) for the MCP commands. The short version:
   - `bun tools/uefn_mcp.js info` checks the live project.
   - `bun tools/uefn_mcp.js write` copies the repo `Verse/` files into the live project.
   - `bun tools/uefn_mcp.js build` compiles the Verse code and prints diagnostics.
   - `bun tools/uefn_mcp.js validate` validates the map and GameFeatureData.
   - `bun tools/uefn_mcp.js session start` starts a play-test session; `session log` (or `verse`) reads the Verse output; `session stop` ends it.
   - `bun tools/smoke.js` starts a session, checks the `80/80` log, and stops it (live mode; needs the MCP).
3. Click **Launch Session**. The yard builds around you.
4. Playtest with 3 players using [docs/PLAYTEST.md](docs/PLAYTEST.md), then publish with [docs/PUBLISH_PACK.md](docs/PUBLISH_PACK.md). The older checklist in [docs/ARENA_AND_PUBLISH.md](docs/ARENA_AND_PUBLISH.md) is the fallback.

To try the site locally, run `bun site/tools/serve.mjs` and open <http://127.0.0.1:4173/#play>. The Rumble Run demo is simulated, not gameplay footage; production and preview serve the 2026-12-17 site.

To rebuild the map by hand instead, follow the fallback steps in [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md).

## Tuning (Details panel of `RR_Game`)

| Setting | Default | Effect |
| --- | --- | --- |
| `EliminationsToWin` | 15 | Kills needed to win |
| `MatchLengthSeconds` | 480 | Match cap (keep the Timer `duration` at 480) |
| `SpawnProtectionSeconds` | 2.0 | Invulnerable time after spawn |
| `Tier2Kills` | 3 | Kills for tier 2 |
| `Tier3Kills` | 6 | Kills for tier 3 |
| `Tier4Kills` | 9 | Kills for tier 4 |
| `Tier5Kills` | 12 | Kills for tier 5 |
| `CatchUpKills` | 6 | Kills behind the leader that set your spawn gun; 0 = off |
| `EventsEnabled` | true | Yard Events on or off |
| `FirstEventSeconds` | 45 | Time to the first event |
| `EventGapSeconds` | 75 | Time between events |
| `GoldenGunSeconds` | 20 | Length of Golden Gun |
| `DoubleReloadSeconds` | 30 | Length of Double Reload |
| `HotZoneSeconds` | 25 | Length of HOT ZONE |
| `PracticeMode` | false | Solo Lab: no timer, no events, chosen tier |
| `PracticeTier` | 4 | Solo Lab tier, 0-4 (4 = tier 5) |
| `RematchEnabled` | true | Reset the same session after the recap |
| `RematchDelaySeconds` | 8 | Time from the recap to the rematch |

Keep the tier values below `EliminationsToWin`. The 1.1 fields are in the repo; the live device still has the 74-prop build until the next compile.

## Repo map

| Path | What it is |
| --- | --- |
| `Verse/ReloadRumble/reload_rumble.verse` | The game manager (source of truth) |
| `Verse/ReloadRumble/rr_arena.verse` | Builds Shatter Yard at match start; 80-row `Placements` table |
| `site/` | The published website (static HTML/CSS/JS, generated map, worker) |
| `tools/uefn_mcp.js` | Bun MCP client: sync Verse, build, validate, session, setprops, place |
| `tools/smoke.js` | One-command smoke test: `--dry-run` for the repo (checks plus `bun test`), live mode for the session |
| `tests/` | Bun test suite: map data and budgets, site source, Worker headers, local server |
| `publish/` | Publish pack: thumbnail (SVG source + 1920x1080 PNG), island copy, trailer script |
| `docs/LEVEL_DESIGN_SPEC.md` | Full Shatter Yard design spec (12 sections) |
| `docs/ENVIRONMENT_ART.md` | Environment art pass: zones, lighting, decals, container wear and UEFN build plan |
| `docs/PERFORMANCE.md` | Performance pass, measured results, test suite and budgets |
| `docs/BUILD_IN_UEFN.md` | Live-project workflow, device tables, settings, manual fallback |
| `docs/MAP_COURSE.md` | Map layout, props, floor, Z tuning, spawn pads, wiring |
| `docs/ARENA_ALIGNMENT.md` | Deck-to-ramp alignment: lane guides and the live pad-yaw option |
| `docs/PLAYTEST.md` | 3-player acceptance checklist |
| `docs/ONBOARDING.md` | First-spawn rules, accessibility and the first 30 seconds |
| `docs/PUBLISH_PACK.md` | Epic publish checklist and pack links |
| `docs/ARENA_AND_PUBLISH.md` | Older 60 m manual arena plan (fallback) and publishing checklist |
| `assets/map_course.svg` | Top-down plan of Shatter Yard |
| `HANDOFF.md` | Current state, commands, open cards, safety rules |
| `CONTRIBUTING.md` | Card and ownership rules for other agents |
| `TASKS.md` | The task board and live wiring facts |
| `site/README.md` | How to run, rebuild and deploy the website |

## Docs

- [Level design spec](docs/LEVEL_DESIGN_SPEC.md) — the design contract for Shatter Yard.
- [Environment art](docs/ENVIRONMENT_ART.md) — the environment dressing plan and UEFN build steps.
- [Performance and testing](docs/PERFORMANCE.md) — measured optimizations, test suite and budgets.
- [Map course](docs/MAP_COURSE.md) — the layout, placement table, props and Z tuning.
- [Build in UEFN](docs/BUILD_IN_UEFN.md) — the live workflow and the manual fallback.
- [Playtest](docs/PLAYTEST.md) — the 3-player acceptance checklist.
- [Onboarding](docs/ONBOARDING.md) — the first-spawn rules and accessibility notes.
- [Publish pack](docs/PUBLISH_PACK.md) — the Epic publish checklist and pack links.
- [Arena alignment](docs/ARENA_ALIGNMENT.md) — the lane guides and the live pad-yaw option.
- [Arena and publish](docs/ARENA_AND_PUBLISH.md) — the fallback arena note and the older checklist.
- [Handoff](HANDOFF.md) — the current state and commands for the next agent.
- [Task board](TASKS.md) — the card contract and live wiring facts.

## Known limits

- **No live 3-player match test yet.** The boot log, HUD, events, clock, draw and ramp checks passed in a solo session. Kills, respawn, loadout swap, catch-up, revenge, streak, overtime, win-vs-draw and late join have not been observed with players.
- **Repo 1.1 and Waves 7-8 are compile pending.** The last live build was 74/74. The 80-prop table, lane guides, HOT ZONE, Solo Lab, low-health cue, recap/rematch, career, onboarding, the Wave 7 `SHUTDOWN` / `UNSTOPPABLE` / `ON A RAMPAGE` callouts and the Wave 8 match-flow fixes are in the repo but not compiled or live. The UEFN MCP is offline (checked again 2026-12-17).
- **Environment dressing is plan-only.** The Wave 10 layer (floodlights, hazard paint, drains, puddles, container wear, backdrop stacks) is in the generated plan and the site. The 3D UEFN dressing waits for the editor; see [docs/ENVIRONMENT_ART.md](docs/ENVIRONMENT_ART.md). It adds no props and does not change the 80-prop table.
- **Solo Lab has no AI targets.** It is a no-timer, no-events warm-up with a chosen tier; a lone tester can start immediately. AI guard or dummy targets need a live Guard Spawner and are a next step.
- **Career stats are session-only.** Wins, kills and best streak reset when the island session ends. There is no persistence.
- **Game-feel is HUD-only.** Low-health text, leader banner, 5-second warning, ramp hint, kill banner, `SHUTDOWN`, `UNSTOPPABLE` and `ON A RAMPAGE`. A leader crown/aura, HOT ZONE platform glow and a dedicated kill-confirm sound are art/audio tasks; the HUD event sound covers the kill banner.
- **Rumble Run, the Wave 9 plan art and the Wave 10 environment layer are on the live site (deployed 2026-12-17).** Rumble Run is a simulated demo and the plan is a generated design view; neither is gameplay footage. They do not change the compile-pending status.
- **Rematch is same-session.** It resets scores and the timer; it does not reload the island. With `RematchEnabled = false`, the recap shows, holds for 3.5 seconds, then the End Game device fires 3.5 seconds later (about 8.5 seconds after the win banner with the default settings).
- **Lane guides need the next compile.** The six plates are runtime props; the last live build has no lane guides.
- **UEFN 44.00 validation warning.** The `@editable` warning is a known editor bug. The live session proves the values apply.
- **Timer duration is a raw property.** The Timer's classic `Duration` option has no 480 s preset, so 480 is stored on the actor `duration` property. Keep it equal to `MatchLengthSeconds`.
- **Spawn pads and ramps are not all on the same angles.** The north deck lines up with the north ramp; the other two decks are 30° off, so follow the six lane guides to the west or east ramps. The optional pad-yaw change is in [docs/ARENA_ALIGNMENT.md](docs/ARENA_ALIGNMENT.md).
- **Ramp fit.** `RampCenterZ = -72` puts the 208 cm ramp's high edge at Z = 128, flush with the platform. Recheck the join if the ramp asset changes.
- **Headless tools cannot see gameplay.** MCP line traces, logs and validation do not replace walking the arena. A 3-player match still needs real clients.
- **`write` does not compile.** It only copies files. Always follow with `build`.
- **MCP server must be running.** If `info` says MCP unreachable, the editor or its MCP endpoint is down; `info` still prints local project facts.

## Wave 6 follow-ups

All ten follow-ups have repo work or a ready checklist. The UEFN compile, the 3-player match and the Epic publish are still pending; the live work is listed.

| # | Follow-up | Status |
| --- | --- | --- |
| 1 | 3-player acceptance match | Checklist in [docs/PLAYTEST.md](docs/PLAYTEST.md); pending live |
| 2 | Publish pack and island code | Pack in [`publish/`](publish/) and [docs/PUBLISH_PACK.md](docs/PUBLISH_PACK.md); Epic publish pending |
| 3 | Solo Lab | `PracticeMode` / `PracticeTier` in the repo; AI targets need a live Guard Spawner; compile pending |
| 4 | Game-feel pass | Low-health, leader, 5-second and ramp cues in the repo; compile pending |
| 5 | Third Yard Event | HOT ZONE in the repo; compile pending |
| 6 | Recap and instant rematch | In the repo; compile pending |
| 7 | Deck-to-ramp alignment | Six lane guides in the repo; compile pending |
| 8 | Career stats and local leaderboard | Session-only career line in the repo; compile pending |
| 9 | One-command smoke test and generated map | `tools/smoke.js` and both maps; dry-run available |
| 10 | Onboarding and accessibility | [docs/ONBOARDING.md](docs/ONBOARDING.md) and the match-start banner; compile pending |

The full list is on the [1.1 site roadmap](https://reloadrumble.freebuff.site/#roadmap).

## Wave 7 fun and polish

The 2026-12-17 repo pass adds the Rumble Run site demo, the `SHUTDOWN` / `UNSTOPPABLE` / `ON A RAMPAGE` HUD callouts, the 1920x1080 `publish/thumbnail.png` export, refreshed docs, publish copy and checks. It also fixes the `REVENGE` check so the banner shows when you eliminate the player who last eliminated you. The compile, 3-player match and Epic publish are still pending. The updated site is deployed to preview and production (2026-12-17).

## 1.0 readiness

The 2026-12-17 follow-up fixes late-join and returning-player state, generation-guards event cleanup and delayed streak banners, queues the leader banner after the kill banner so it cannot replace it, and corrects the End Game timing notes. The UEFN MCP is still offline, so the compile, live smoke, 3-player match and Epic publish remain pending.

## Level look pass

The 2026-12-17 level look pass rebuilds the generated top-down plan as a lit, poster-style design view: ribbed copper container walls, an amber high platform with a `RELOAD PLATFORM` plaque and `HOT ZONE ×2` tag, hazard-taped ramps, steel-blue cover, violet lattice towers, green spawn decks and pads, glowing teal lane routes, and a compass, scale bar, title block and eight-part legend. The site map card gets a richer frame and a wider map column, and the art notes record the palette. The lane chip and plan show a teal route overlay; in play the lane plates still use the red floor metal. No rules, tunables, devices or props changed (18 tunables, 80 props). The map is a design view, not gameplay footage. The site is deployed (2026-12-17). The UEFN MCP is still offline, so compile, live smoke, 3-player match and Epic publish remain pending.

## Environment pass

The 2026-12-17 environment pass adds a plan-only dressing layer to the generated plan: 8 cool wall floodlights, 4 warm platform beacons, 3 red tower beacons, 3 green deck strips, hazard aprons at the ramp mouths, a wall safety line, a cable trench with junction boxes, 8 drain grates, 4 manholes, 18 puddles, 6 oil stains, 4 tire skid pairs, painted flow and spawn arrows, container door ends, lock rods, vents, rust streaks, stencil IDs, tower guy wires and faint backdrop container stacks. The site adds a Dressing layer chip and an Environment Pass strip. The new [docs/ENVIRONMENT_ART.md](docs/ENVIRONMENT_ART.md) records the zones, lighting, decals, container wear and the UEFN build steps for when the editor is back. The lane plates now sit under the cover containers, with the teal route overlay on top. The east and west ramp labels sit clear of the cover containers, the plan footer has a dressing key, and the map card notes that dressing is plan-only art. No rules, tunables, devices or props changed (18 tunables, 80 props). The site is deployed (2026-12-17). The UEFN MCP is still offline, so compile, live smoke, 3-player match and Epic publish remain pending.

## Website

Production **https://reloadrumble.freebuff.site** (the legacy URL https://reloadrumble-ky4zxb.freebuff.site redirects here) and preview **https://reloadrumble-ky4zxb-preview.freebuff.site** serve the 2026-12-17 site (deployed 2026-12-17): **Rumble Run**, the illustrated plan and map frame, the environment dressing layer and strip, and the performance and fun passes. Both show `UEFN COMPILE PENDING` and `3-PLAYER TEST PENDING`; the last live game build is still 74/74. The site is static, with a generated top-down map, a tier explorer, a simulated HUD, the Rumble Run demo, the live build status and the ranked roadmap. The source is in [`site/`](site/README.md).

- Local preview: `bun site/tools/serve.mjs` → `http://127.0.0.1:4173`
- Rebuild the map from the Verse table: `bun site/tools/build_map.mjs` (writes `site/public/arena-map.svg` and `assets/map_course.svg`)
- Deploy: use the Sites tool with `site/manifest.json` (preview first, then production). The 2026-12-17 site is in production and preview; the game build is still compile pending.
- Performance and tests: `bun test` runs 36 tests (including Rumble Run engine rules and a headless Chromium check when a browser is available); `bun tools/smoke.js --dry-run` runs them with the consistency check. The map is lazy-loaded near the viewport; see [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
- Arcade demo: open the Rumble Run section and press **Eliminate**, press **F**, or tap the yard to play. Use **SOUND ON/OFF** in the demo bar to mute the synthesized sounds; muting also stops sound that is already queued. The arcade layer lives in `site/public/rumble-fx.js` and respects reduced-motion settings.

## Notes

- The repo `Verse/` files are the source of truth. Sync them to the live project with `tools/uefn_mcp.js` before building. The 1.1 code is compile pending.
- The GitHub repo is [Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble).
- The older `ReloadRumble` folder is the first attempt and is not the live project. `ReloadRumble_old` is kept as history. RapidHub is off limits.
- The hero art on the site is AI-generated concept art. The HUD card and Rumble Run demo are clearly labelled as simulations, not gameplay footage.
- ReloadRumble is a UEFN project. It is not affiliated with Epic Games.
