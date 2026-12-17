# ReloadRumble handoff

ReloadRumble is a 3-player free-for-all UEFN mode. The map is **Shatter Yard**: a 51 m octagon arena that builds itself at match start from one placement table in Verse. The live UEFN project is `ReloadRumble_Built`. It is built, wired, validated and boots with a clean session log.

The task board is [TASKS.md](TASKS.md). It is the contract for ownership and status. Read it before you change anything. Working rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

> **Repo 1.1 + Waves 7-10 status (2026-12-17): compile pending.** The last live build (2026-12-15) was 74/74. The repo now has 80 props, the 1.1 features, the Wave 7 fun pass (Rumble Run site demo, SHUTDOWN/UNSTOPPABLE/ON A RAMPAGE callouts, thumbnail PNG), the Wave 8 match-flow fixes, the Wave 9 level look pass and the Wave 10 environment art pass (plan-only dressing layer, site environment strip, environment art spec). A repo-only performance and test pass adds lazy map loading, SVG symbols, animation-frame batching and conservative five-minute static caching; a fun pass adds Rumble Run sound, a sound toggle, hit effects and `F` or tap-the-yard fire controls. The suite has 36 Bun tests; see [docs/PERFORMANCE.md](docs/PERFORMANCE.md). The site is deployed to preview and production (2026-12-17) at https://reloadrumble.freebuff.site with the compile-pending labels. The UEFN MCP is offline (checked again 2026-12-17), so the new game code is not compiled or live. The 3-player match is still pending.

## State at a glance (last live build 2026-12-15; repo 1.1 + Waves 7-10 2026-12-17)

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| GameFeatureData | `/fd151410-25c8-423e-8388-58c1fba598bf/GameFeatureData` |
| Template | UEFN FirstIsland (44.00) |
| MCP base | `http://127.0.0.1:8000/mcp` |
| Last MCP attempt (2026-12-17) | Offline: `bun tools/uefn_mcp.js info` could not connect. The 2026-12-16 retry also found port 8000 closed, no UEFN process, and the live smoke test failed at `session start`. |
| Verse build | `BuildAll` returned `[]`, diagnostics empty |
| Validation | 2 checked, 2 valid, 0 invalid, 1 known warning (see Known limits) |
| Session | Last live build: `RR ARENA: 74/74 props placed. Course ready.`, two table count lines, `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings. |
| Arena floor | 169 `YardFloor_ix_iy` tiles, 13 x 13 grid, top surface Z = 8 |
| Template cleanup | Mall, shooting range, target dummies, billboards, lights, template devices and template spawn pad removed (82 actors) |
| Repo 1.1 props | 80 (40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide) |
| Repo 1.1 + Waves 7-10 status | Compile pending; UEFN MCP offline. Wave 7 repo pass (site Rumble Run demo, callouts, thumbnail PNG, docs, checks), Wave 8 match-flow fixes (late-join reset, guarded event cleanup, guarded streak and leader banners), Wave 9 level look pass (illustrated plan SVG, site map frame, art notes), Wave 10 environment art pass (plan-only dressing layer, site environment strip, environment art spec), the performance and test pass (lazy map load, SVG symbols, rAF batching, five-minute static caching, 36 Bun tests) and the fun pass (sound, effects, sound toggle, `F` and tap-the-yard) are in the tree; the site is deployed to preview and production (2026-12-17). |
| GitHub | [Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble) |
| Site | 2026-12-17 site deployed to preview and production with compile pending labels: https://reloadrumble.freebuff.site (legacy https://reloadrumble-ky4zxb.freebuff.site redirects here) and https://reloadrumble-ky4zxb-preview.freebuff.site. It includes Wave 7-10, the performance and test pass and the fun pass. |

The old `ReloadRumble` folder is the first attempt and fails local validation. `ReloadRumble_old` is kept as history. Never use either as the live project. Do not edit RapidHub.

## Repo map

| Path | What it is |
| --- | --- |
| [TASKS.md](TASKS.md) | Card contract, live project table and live wiring facts |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ownership, card rules, source-of-truth and verify rules |
| [README.md](README.md) | Game overview, mode rules and quick start |
| [docs/LEVEL_DESIGN_SPEC.md](docs/LEVEL_DESIGN_SPEC.md) | Full Shatter Yard level design spec (12 sections) |
| [docs/ENVIRONMENT_ART.md](docs/ENVIRONMENT_ART.md) | Environment art pass: zones, lighting, decals, container wear and UEFN build plan |
| [docs/PERFORMANCE.md](docs/PERFORMANCE.md) | Performance pass, measured results, test suite and budgets |
| [docs/MAP_COURSE.md](docs/MAP_COURSE.md) | Map layout, prop picks, spawn pads, builder fields |
| [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md) | Build path for the live project and manual UEFN fallback |
| [docs/ARENA_AND_PUBLISH.md](docs/ARENA_AND_PUBLISH.md) | Old manual 60 m arena note and publishing checklist |
| [docs/ARENA_ALIGNMENT.md](docs/ARENA_ALIGNMENT.md) | Deck-to-ramp alignment: lane guides and the live pad-yaw option |
| [docs/PLAYTEST.md](docs/PLAYTEST.md) | 3-player acceptance checklist |
| [docs/ONBOARDING.md](docs/ONBOARDING.md) | First-spawn rules and accessibility |
| [docs/PUBLISH_PACK.md](docs/PUBLISH_PACK.md) | Epic publish checklist and pack links |
| [publish/](publish/) | Thumbnail (SVG source + 1920x1080 PNG), island copy, trailer script |
| [assets/map_course.svg](assets/map_course.svg) | Top-down plan of Shatter Yard |
| [Verse/ReloadRumble/rr_arena.verse](Verse/ReloadRumble/rr_arena.verse) | Arena builder device, 80-row `Placements` table |
| [Verse/ReloadRumble/reload_rumble.verse](Verse/ReloadRumble/reload_rumble.verse) | Game manager device |
| [tools/uefn_mcp.js](tools/uefn_mcp.js) | Bun MCP client (sync Verse, build, validate, session, setprops, place) |
| [tools/smoke.js](tools/smoke.js) | One-command smoke test (`--dry-run` runs checks and `bun test`; live waits for UEFN) |
| [tests/](tests/) | Bun test suite: map data and budgets, site source, Worker headers, local server |
| [tools/new_project.sh](tools/new_project.sh) | Legacy project-folder script |
| [skills/parallel-delivery/SKILL.md](skills/parallel-delivery/SKILL.md) | Vendored card and wave workflow |

## Commands

Run from the repo root. `bun` is the Bun runtime (in Freebuff Desktop use `"$FREEBUFF_BUN"` if `bun` is not on PATH).

| Command | What it does |
| --- | --- |
| `bun tools/uefn_mcp.js info` | Prints project name, path, content root, map path and live MCP status |
| `bun tools/uefn_mcp.js devices [filter]` | Lists UEFN device assets, optionally filtered by name |
| `bun tools/uefn_mcp.js write` | Copies `Verse/ReloadRumble/*.verse` into `<project>/Content/Verse/ReloadRumble/` (no deletes) |
| `bun tools/uefn_mcp.js build` | Runs `BuildAll`, waits, prints `GetLastBuildDiagnostics` |
| `bun tools/uefn_mcp.js validate` | Validates `GameFeatureData` and the map, prints counts, errors and warnings |
| `bun tools/uefn_mcp.js session status` | Prints the play-test session status |
| `bun tools/uefn_mcp.js session start` | Starts a play-test session (live project) |
| `bun tools/uefn_mcp.js session log [--all]` | Prints the latest-run Verse output (`--all` for full history) |
| `bun tools/uefn_mcp.js session stop` | Stops the play-test session |
| `bun tools/uefn_mcp.js verse [--all]` | Same as `session log` |
| `bun tools/uefn_mcp.js setprops <refPath> <json\|@file>` | Sets properties on an object via `ObjectToolset.SetProperties` |
| `bun tools/uefn_mcp.js place <assetPath> <name> <x> <y> <z> [yaw]` | Places an asset via `LevelToolset.AddToSceneFromAsset` |
| `bun test` | Runs the 36-test map, site, Worker, local-server, Rumble Run engine and headless Chromium suite (the browser test skips when no Chromium, Chrome or Edge is found) |
| `bun tools/smoke.js --dry-run` | Runs `check.mjs` and `bun test`, then checks the repo counts, docs, site and map without UEFN |
| `bun tools/smoke.js` | Starts a session, checks the `80/80` log and stops it (live; needs the MCP) |
| `bun site/tools/build_map.mjs` | Rebuilds `site/public/arena-map.svg` and `assets/map_course.svg` from the 80-row table with shared SVG symbols |
| `bun site/tools/check.mjs` | Checks the site, docs, 80-row counts, map art, symbols, legend and environment dressing, Wave 7 demo markers, callouts and thumbnail PNG |
| `bun site/tools/serve.mjs` | Serves the site locally at `http://127.0.0.1:4173` (try `/#play`; supports `SITE_PORT` and `SITE_PID_FILE`) |

Environment:

- `UEFN_PROJECT_ROOT` overrides the live project folder. Default is the board path above.
- `MCP_URL` overrides the MCP endpoint. Default is `http://127.0.0.1:8000/mcp`.

The tool reads the `.uefnproject` and `.uplugin` files in the project folder for the name and content root, then confirms them live with `ValkyrieProjectManager.GetAllProjects` and `ValkyrieProject.GetInfo`. If the MCP server is down, `info` still prints the local project name and content root.

The source of truth is `Verse/ReloadRumble/` in this repo. Edit it here, then run `write`, `build`, `validate`, and a session check. Do not edit the live Verse files as the primary path.

## Live wiring facts

### Actors

- `RR_Arena` (`rr_arena_device`) at (0, 0, 0).
- `RR_Game` (`reload_rumble_device`) at (0, 0, -500).
- `Spawn_1` .. `Spawn_6` at Z = 10. Pads: (-150, 1900), (150, 1900), (-1570, -1080), (-1720, -820), (1720, -820), (1570, -1080). Each has a paired `FortPlayerStartCreative`. Option `EnabledDuringPhase = Always` on all six.
- Spawn facing: each pad is set to `radial-to-center - 160` degrees. The paired `FortPlayerStartCreative` is a child of the pad and follows at `radial - 10` (relative yaw 150); the player spawns at `radial` (start yaw + 10), facing the arena center. Do not rotate the start actor separately. Measured live: pad 5 spawn yaw 154.5, pad 1 spawn yaw 274.5.
- `Granter_T1` .. `Granter_T5`, `LoadoutRemover`, `HUD_Board`, `HUD_Event`, `MatchTimer`, `EndGame`, all at Z = -500 (under the floor).
- `IslandSettings0` holds the island settings.
- `YardFloor_ix_iy` x169: 13 x 13 grid of `SM_FORT_Floors_Generic_BasicTile_C`, 512 cm apart, centres -3072 to 3072 on X and Y, Z = 0, top surface Z = 8.
- `GridPlane1` .. `GridPlane4` kept under the floor.
- Everything else from the FirstIsland template mall, shooting range and template devices was removed (82 actors).

### RR_Arena fields

All assets are playset prop item definitions under `/CR_Legacy/Playsets/PlaysetProps/`:

| Field | PPID | Source prop | Size (cm, X x Y x Z) |
| --- | --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | `Apollo_Barn_Roof_Metal_Floor` | 512 x 512 x 16 |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | `SM_FloorBigRampSplit_02` | 512 x 512 x 208 |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | `CP_OilRig_Tower` | 558.5 x 558.5 x 770.7 |

Tuning: `WallYawOffset = 0`, `WallCenterZ = 0`, `PlatformCenterZ = 120`, `RampCenterZ = -72`, `CoverCenterZ = 0`, `DeckCenterZ = 2`, `TowerCenterZ = 0`. The last live build has seven `Build*` switches true; repo 1.1 adds `BuildLaneGuides`.

With the floor top at Z = 8 and the device at Z = 0: wall container bases at Z = 0 (top 293.4), cover and tower bases at Z = 0, deck plate top at Z = 10 (pads at Z = 10), center platform top at Z = 128, ramp top at Z = 128, platform 120 cm above the floor.

### RR_Game wiring

- `Spawners` = `Spawn_1` .. `Spawn_6` (6 refs, in order).
- `LoadoutGranters` = `Granter_T1` .. `Granter_T5` (5 refs, in order).
- `LoadoutRemover` = `LoadoutRemover`.
- `BoardHud` = `HUD_Board`; `EventHud` = `HUD_Event`.
- `MatchTimer` = `MatchTimer`; `EndGameDevice` = `EndGame`.
- Rule fields are the Verse defaults: `EliminationsToWin = 15`, `MatchLengthSeconds = 480`, `SpawnProtectionSeconds = 2`, `Tier2Kills = 3`, `Tier3Kills = 6`, `Tier4Kills = 9`, `Tier5Kills = 12`, `CatchUpKills = 6`, `EventsEnabled = true`, `FirstEventSeconds = 45`, `EventGapSeconds = 75`, `GoldenGunSeconds = 20`, `DoubleReloadSeconds = 30`.
- Repo 1.1 adds `HotZoneSeconds = 25`, `PracticeMode = false`, `PracticeTier = 4`, `RematchEnabled = true`, `RematchDelaySeconds = 8`. These are not set on the live device yet. The six `LaneGuide` plates are runtime props in the repo table; the last live build has no lane guides.

### Loadout devices

| Device | Item definition | Options |
| --- | --- | --- |
| `Granter_T1` | `WID_Pistol_SemiAuto_Athena_C_Ore_T02` (Common Pistol) | `ItemCount = 1`, `GrantOnCycle = False`, `GrantWhileOffline = False`, `bEquipGrantedItem = True` |
| `Granter_T2` | `WID_SMG_Compact_Athena_UC` (Uncommon SMG) | same |
| `Granter_T3` | `WID_Shotgun_SemiAuto_Athena_R_Ore_T03` (Rare Tactical Shotgun) | same |
| `Granter_T4` | `WID_Assault_Auto_Athena_VR_Ore_T03` (Epic Assault Rifle) | same |
| `Granter_T5` | `WID_Shotgun_Heavy_Athena_SR` (Legendary Pump Shotgun) | same |

- `LoadoutRemover`: `AffectedItems = All Items`, other options default.
- `HUD_Board`: `Placement = Custom`, `ScreenAnchor = Top Right`, `Layer = 1`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = None`. Recipient = All (default).
- `HUD_Event`: `Placement = Custom`, `ScreenAnchor = Center`, `Layer = 2`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = Message - Important` (default).
- `MatchTimer`: `duration = 480`, `TimerName = MATCH TIME`, `TimerRunningText = MATCH TIME`, `StartAtGameStart = False`, `CanInteract = No`, `CountDownDirection = Count Down`, `DisplayTimeIn = Minutes:Seconds`, `ShowOnHUD = True`.
- `EndGame`: defaults (`WhatToEnd = EndGame`, `WinningTeam = Winning Team`, `ActivatingTeam = Any`, `PostGameType = Classic`, `EnabledAtGameStart = True`). Verse calls `Activate(Player)`; Any is correct.

### Island settings (IslandSettings0)

| Category | Options |
| --- | --- |
| `Mode.Structure` | `MaxPlayers = 3`, `Teams = (TeamType=TeamIndex,TeamIndex=3)`, `TeamSize = Solos`, `TotalRounds = 1` |
| `Mode.GameStart` | `AutoStart = 30.0`, `GameStartCountdown = 3.0`, `bForceStartAtMaxPlayers = True`, `ForceStartDelay = 30`, Game Start Sound off |
| `Mode.MatchmakingSettings` | `JoinInProgressBehavior = SpawnImmediately` |
| `Mode.Spawning` | `SpawnLocation = SpawnPads`, `SpawnPadSelection = Random`, `RespawnWaveType = None` (Individual), `RespawnTime = 3.0`, `SpawnImmunityTime = 2.0`, `bOverrideSpawnImmunityTime = True`, `bOnlyAllowRespawnIfSpawnPadsFound = True`, `SpawnLimit` blank (no cap) |
| `Mode.Eliminations` | `DownButNotOut = Off`, `DropAllItemsOverride = ForceDestroy` (Delete) |
| `Player.Inventory` | `bAllowItemDrop = False` |
| `Mode.Scoring` | `bShowIndividualScores = False` |
| `Player.BuildMode` | `AllowBuilding = None`, `bShouldDestroyOnPlacement = False` |
| `World.Harvesting` | `HarvestRateMutliplier = 0.0`; `Player.Equipment` `bDisableHarvestSlot = True` |
| `Player.Locomotion` | Fall Damage off (default) |

## Cards

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 0 Wiring | Buffy | live UEFN project | done |
| 1 Spec | spec agent | `docs/LEVEL_DESIGN_SPEC.md` | done |
| 2 Docs | docs agent | `README.md`, `docs/BUILD_IN_UEFN.md`, `docs/MAP_COURSE.md`, `docs/ARENA_AND_PUBLISH.md` | done |
| 3 Handoff | handoff agent | `HANDOFF.md`, `CONTRIBUTING.md`, `tools/uefn_mcp.js` | done |
| 4 Integration | Buffy | `TASKS.md`, git history | done |
| 5 Polish pass | Buffy | `Verse/ReloadRumble/*.verse`, live UEFN project, all docs, `assets/map_course.svg` | done |

### Wave 6 (done in repo)

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 6 Gameplay | Buffy | `Verse/ReloadRumble/reload_rumble.verse` | done |
| 7 Arena | arena agent | `Verse/ReloadRumble/rr_arena.verse`, `docs/MAP_COURSE.md`, `docs/ARENA_ALIGNMENT.md` | done |
| 8 Publish | publish agent | `publish/**`, `docs/PUBLISH_PACK.md`, `docs/PLAYTEST.md`, `docs/ONBOARDING.md` | done |
| 9 Tooling | tooling agent | `tools/smoke.js`, `site/tools/build_map.mjs`, `site/tools/check.mjs`, `assets/map_course.svg` | done |
| 10 Docs | docs agent | `README.md`, `TASKS.md`, `HANDOFF.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/BUILD_IN_UEFN.md`, `docs/ARENA_AND_PUBLISH.md` | done |
| 11 Site | site agent | `site/public/index.html`, `site/public/styles.css`, `site/public/app.js`, `site/README.md` | done |
| 12 GitHub | Buffy | GitHub repo, git history | done |

Wave 6 is complete in the repo. The 1.1 delivery commit `d5091a5` is pushed to [Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble); `git status` is clean. The 1.1 site is deployed to production and preview with compile-pending labels. The UEFN compile, the 3-player match and the Epic publish remain pending.

### Wave 7 (2026-12-17, repo pass)

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 13 Site arcade | site agent | `site/public/index.html`, `site/public/app.js`, `site/public/rumble-run.js`, `site/public/rumble-engine.js`, `site/public/rumble-fx.js`, `site/public/styles.css` | done and deployed |
| 14 Gameplay juice | Buffy | `Verse/ReloadRumble/reload_rumble.verse` | done in repo (includes `IsRevenge` fix) |
| 15 Docs polish | docs agent | `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/ONBOARDING.md`, `docs/PUBLISH_PACK.md` | done in repo |
| 16 Publish copy | publish agent | `publish/island-copy.md`, `publish/trailer-script.md`, `docs/PLAYTEST.md` | done in repo |
| 17 Checks | tooling agent | `site/tools/check.mjs`, `tools/smoke.js` | done in repo |
| 18 Publish PNG | Buffy | `publish/thumbnail.png` | done in repo |

Wave 7 is complete in the repo. It adds the simulated **Rumble Run** arcade demo to the site source, the `SHUTDOWN` (end a 3+ streak), `UNSTOPPABLE` (5-7 streak) and `ON A RAMPAGE` (8+ streak) HUD callouts, `publish/thumbnail.png` at 1920x1080, refreshed docs, publish copy and checks. It also fixes `IsRevenge` so REVENGE shows when you eliminate the player who last eliminated you. Rumble Run lives in `site/public/rumble-run.js` with its rules in `site/public/rumble-engine.js`, reads its tier ladder from the arsenal cards, and delays a rival's next point when you eliminate them so both the 45-second clock and a rival reaching 15 can decide the match. It does not change the rules, devices, 18 tunables or 80 props. The UEFN MCP was checked again on 2026-12-17 and is still unreachable. The site is deployed to preview and production (2026-12-17); both carry the compile-pending labels. The compile, live smoke, 3-player match and Epic publish remain pending.

### Wave 8 (2026-12-17, 1.0 readiness)

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 19 Match robustness | Buffy | `Verse/ReloadRumble/reload_rumble.verse` | done in repo |
| 20 Docs and checks | Buffy | `docs/PLAYTEST.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/BUILD_IN_UEFN.md`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/tools/check.mjs` | done in repo |

Wave 8 is complete in the repo. It fixes four match-flow risks before the next compile: late and returning players now start each match with clean state, old event timers cannot clear a new match's event, delayed streak banners only show in the same match and with the same streak, and the leader banner is queued after the kill banner (and after a streak banner when one is due) so it cannot replace a kill, match-point, shutdown or revenge banner. It also corrects the End Game and event timing notes in the playtest and build docs. No rules, tunables, devices or props changed. The UEFN MCP was checked again on 2026-12-17 and is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

### Wave 9 (2026-12-17, level look pass)

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 21 Plan art | Buffy | `site/tools/build_map.mjs`, `site/public/arena-map.svg`, `assets/map_course.svg` | done in repo |
| 22 Site frame and art notes | Buffy | `site/public/styles.css`, `site/public/index.html`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/MAP_COURSE.md`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `site/tools/check.mjs` | done in repo |

Wave 9 is complete in the repo. The generated top-down plan is now a lit, poster-style design view: ribbed copper wall containers, an amber high platform with a `RELOAD PLATFORM` plaque and `HOT ZONE ×2` tag, hazard-taped ramps, steel-blue cover and edge cover, violet lattice towers, green spawn decks and pads, glowing teal lane routes, and a title block, compass, scale bar and eight-part legend. Both SVGs still have exactly 80 placement rows, eight layers and the same hover data. The site map card has a richer frame and a wider map column, the lane chip is teal to match the plan, and the art notes record the palette and the plan-only teal lane overlay. No rules, tunables, devices or props changed (18 tunables, 80 props). The UEFN MCP was checked again on 2026-12-17 and is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

### Wave 10 (2026-12-17, environment art pass)

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 23 Environment plan art | Buffy | `site/tools/build_map.mjs`, `site/public/arena-map.svg`, `assets/map_course.svg` | done in repo |
| 24 Environment site, docs and checks | Buffy | `site/public/index.html`, `site/public/styles.css`, `docs/ENVIRONMENT_ART.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/MAP_COURSE.md`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `site/tools/check.mjs` | done in repo |

Wave 10 is complete in the repo. The generated plan now has a plan-only environment dressing layer: 8 cool wall floodlights, 4 warm platform beacons, 3 red tower beacons, 3 green deck strips, hazard aprons at the ramp mouths, a wall safety line, a cable trench with junction boxes, 8 drain grates, 4 manholes, 18 puddles, 6 oil stains, 4 tire skid pairs, painted flow and spawn arrows, container door ends, lock rods, vents, rust streaks, stencil IDs, tower guy wires and faint backdrop container stacks. The lane plates now sit under the cover containers, with the teal route overlay on top. The east and west ramp labels sit clear of the cover containers, and the map card notes that dressing is plan-only art. The site adds a Dressing layer chip and an Environment Pass strip. The new [docs/ENVIRONMENT_ART.md](docs/ENVIRONMENT_ART.md) records the zones, lighting, decals, container wear and the UEFN build steps. Both SVGs still have 80 placement rows, eight gameplay layers and the same hover data. No rules, tunables, devices or props changed (18 tunables, 80 props). The UEFN MCP was checked again on 2026-12-17 and is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

### Performance and test pass (2026-12-17)

The performance and test pass is complete in the repo. The plan SVG shares 7 symbol groups across 173 `<use>` references and drops from 249,693 to 185,168 bytes (-25.8%) and from 2,432 to 1,995 elements (-18.0%). The site lazy-loads the map near the viewport or on a layer control click, batches scroll, glow, tooltip and spotlight work into animation frames, caches HUD and Rumble Run rows, guards unchanged DOM writes and prioritizes the hero image. Rumble Run rules moved to `site/public/rumble-engine.js` so Bun tests can check them without a DOM. The Worker keeps a five-minute cache for all unversioned static assets (fonts and images stay at 300 s to avoid stale deploys). `tests/` adds tests across 5 files for map data and budgets, generator match, site source, Worker headers, the local server, 12 pure Rumble Run engine tests and a headless Chromium test that checks the visible-tab lazy load, chip load, tooltip, Rumble Run timer, reload, second kill and Reset; the browser test skips when no Chromium, Chrome or Edge is found. `bun tools/smoke.js --dry-run` runs them with `check.mjs`. The full numbers, budgets and browser checks are in [docs/PERFORMANCE.md](docs/PERFORMANCE.md). No Verse, prop, rule, tunable or device changed (18 tunables, 80 props). The site is deployed (2026-12-17). The UEFN MCP is still unreachable; compile, live smoke, 3-player match, Epic publish and in-game performance measurement remain pending.

### Fun pass (2026-12-17)

The Rumble Run demo is now louder and livelier in the repo. `site/public/rumble-fx.js` adds synthesized Web Audio sounds (no audio files), hit rings, sparks, floating score pop-ups, screen shake, win confetti, event tint and glow, and a yard feed. The demo gets a SOUND ON/OFF toggle saved in local storage, score bumps, an urgent clock pulse, streak glow, event themes for GOLDEN GUN, DOUBLE RELOAD and HOT ZONE, and `F` plus tap-the-yard fire controls. Muting gates the master gain so queued sounds stop, the toggle uses a stable SOUND name with `aria-pressed`, and the win screen clears any live event glow. Reduced-motion users keep the banner, feed and sound choice but skip particles, popups, confetti and shake. The rules, 45 s flow, 80 props, 18 tunables and devices are unchanged. `bun test` now runs 36 tests across 5 files; the headless Chromium test also checks the sound toggle and mute gain, `F` key, tap-the-yard start, effects, reset cleanup, a win during the first event and the reduced-motion path. The fun pass is deployed to preview and production with the rest of the 2026-12-17 site. The UEFN MCP is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

[TASKS.md](TASKS.md) is authoritative if this table and the board disagree.

## Safety rules

- **No RapidHub.** Do not read, write or run anything against RapidHub.
- **Do not create or delete the live UEFN project.** Do not open/close/reload projects from a card. Card 0 / the integrator owns the live project.
- **Repo `Verse/` is the source of truth.** Edit `Verse/ReloadRumble/*.verse` here. Sync with `bun tools/uefn_mcp.js write`, then `build`. If a live-only emergency edit is made, copy it back to the repo at once.
- **One owner per path.** Read `TASKS.md`; only write paths in your card's `Owns` row. Do not touch `ReloadRumble` or `ReloadRumble_old`.
- **Do not call mutating MCP tools from docs cards.** `write`, `setprops`, `place`, `session start/stop` and `StartSession` change the live project or session. Read-only `info`, `devices`, `validate`, `verse` and `build` are safe.
- **No secrets in output.** The MCP tool never prints credentials. Keep it that way if you extend it.
- **Do not claim the 1.1 or Waves 7-8 code is live.** It is compile pending. The last live build is 74/74.
- **No destructive commands.** No project reset, no deleting map actors, no `git push` / reset / deploy unless the user asks.

## Known limits

- **UEFN 44.00 validation warning.** Validation logs `Override not permitted by the Verse access specifier (Internal)` once per `@editable` field that has a value set and no explicit access specifier. This is a reported UEFN 44.00 editor bug, not a map error. The last live session proves the values apply (arena builds 74/74, game starts, no wiring warnings). Do not remove the overrides.
- **Timer duration is a raw property.** The Timer device's classic `Duration` option only offers presets (no 480 s), so 480 is set on the actor's `duration` property. If the Timer is reset to a preset, set `duration` back to 480. `MatchLengthSeconds` stays 480 to match.
- **Spawn pads and ramps are not all on the same angles.** The 3 decks sit at 90, 210 and 330 degrees; the 4 ramps sit at 0, 90, 180 and 270 degrees. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30 degrees off the west and east ramps, so follow the six lane guides to the west or east ramps. The optional pad-yaw change is in [docs/ARENA_ALIGNMENT.md](docs/ARENA_ALIGNMENT.md).
- **No live 3-player match test yet.** The session boot log and validation pass, and a solo session runs to the draw. Kills, respawn, loadout swap on kill, catch-up, revenge, streak, overtime, win-vs-draw and late join have not been observed with players. Run the playtest in [docs/PLAYTEST.md](docs/PLAYTEST.md).
- **Repo 1.1 and Waves 7-8 are compile pending.** The last live build was 74/74. The 80-prop table, lane guides, HOT ZONE, Solo Lab, low-health cue, recap/rematch, career, onboarding, the Wave 7 SHUTDOWN / UNSTOPPABLE / ON A RAMPAGE callouts and the Wave 8 match-flow fixes are in the repo but not compiled or live. The UEFN MCP was checked again on 2026-12-17 and is still unreachable.
- **Environment dressing is plan-only.** The Wave 10 layer (floodlights, hazard paint, drains, puddles, container wear, backdrop stacks) is in the generated plan and the site. The 3D UEFN dressing waits for the editor; see [docs/ENVIRONMENT_ART.md](docs/ENVIRONMENT_ART.md). It adds no props and does not change the 80-prop table.
- **Solo Lab has no AI targets.** It is a no-timer, no-events warm-up with a chosen tier; a lone tester can start immediately. AI guard or dummy targets need a live Guard Spawner and are a next step.
- **Career stats are session-only.** Wins, kills and best streak reset when the island session ends.
- **Game-feel is HUD-only.** Low-health text, leader banner, 5-second warning, ramp hint, kill banner, SHUTDOWN, UNSTOPPABLE and ON A RAMPAGE. A leader crown/aura, HOT ZONE platform glow and a dedicated kill-confirm sound are art/audio tasks; the HUD event sound covers the kill banner.
- **Rumble Run, the Wave 9 plan art and the Wave 10 environment layer are on the live site (deployed 2026-12-17).** Rumble Run is a simulated demo and the plan is a generated design view; neither is gameplay footage. The site keeps the compile-pending labels.
- **Rematch is same-session.** It resets scores and the timer; it does not reload the island.
- **Lane guides need the next compile.** The six plates are runtime props; the last live build has no lane guides.
- **Onboarding is in the repo.** The match-start banner adds `TIER UP EVERY 3 KILLS`; the `RAMP AHEAD` banner shows at 10 seconds. Compile pending.
- **Ramp fit.** `RampCenterZ = -72` puts the 208 cm ramp's high edge at Z = 128, flush with the platform top. A live walk climbed from Z 85 to Z 205 on the platform. Recheck the join if the ramp asset changes.
- **Headless tools cannot see gameplay.** MCP line traces, logs and validation do not replace walking the arena. The polish pass captured screenshots and walked the ramp, but a 3-player match still needs real clients.
- **`write` does not compile.** It only copies files. Always follow with `build`.
- **MCP server must be running.** If `info` says MCP unreachable, the editor or its MCP endpoint is down; `info` still prints local project facts.

## Next steps

1. Read [TASKS.md](TASKS.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
2. Run `bun tools/smoke.js --dry-run` to run the consistency check and `bun test` without UEFN.
3. When the UEFN MCP is back: `bun tools/uefn_mcp.js write`, `build`, `validate`, then `bun tools/smoke.js` (live). Expect `RR ARENA: 80/80 props placed. Course ready.` Then place the Wave 10 environment dressing from [docs/ENVIRONMENT_ART.md](docs/ENVIRONMENT_ART.md).
4. The 2026-12-17 site is deployed from `site/manifest.json` to preview and production. Redeploy with the same manifest after future site changes (preview first, then production).
5. Run the 3-player playtest from [docs/PLAYTEST.md](docs/PLAYTEST.md), then use [docs/PUBLISH_PACK.md](docs/PUBLISH_PACK.md) for the Epic publish.
6. Open a new card in [TASKS.md](TASKS.md) for new work. Work only inside its `Owns` paths.
7. Run the card's narrow acceptance check, then report files changed, commands with exit codes, and what you did not verify.
