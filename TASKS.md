# ReloadRumble - task board

This board is the contract for the work. Every card has one owner and one file set. Two cards never write the same file.

## Last live project (checked 2026-12-15)

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| GameFeatureData | `/fd151410-25c8-423e-8388-58c1fba598bf/GameFeatureData` |
| Template | UEFN FirstIsland |
| MCP base | `http://127.0.0.1:8000/mcp` |
| Verse build | `BuildAll` returned `[]` |
| Validation | GameFeatureData and map: 2 valid, 0 invalid, 1 warning (UEFN 44.00 bug, see below) |
| Session | Ran; 4 lines: `RR ARENA: 74/74 props placed. Course ready.`, the two table counts, `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings. |

The old `ReloadRumble` folder is the first attempt and fails local validation. The `ReloadRumble_old` folder is kept. Do not use either as the live project. RapidHub is off limits.

## Repo 1.1 + Waves 7-10 status (2026-12-17, compile pending)

| Item | Value |
| --- | --- |
| Props | 80 (40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide) |
| New features | HOT ZONE, Solo Lab, recap/rematch, session career, onboarding, lane guides; Wave 7 adds SHUTDOWN, UNSTOPPABLE, ON A RAMPAGE and the Rumble Run site demo; Wave 8 adds late-join reset, guarded event cleanup, and guarded streak and leader banners; Wave 9 adds the illustrated plan art and site map frame; Wave 10 adds the plan-only environment dressing layer, site environment strip and UEFN environment art spec |
| UEFN MCP | Offline; compile and live smoke retried 2026-12-16; checked again 2026-12-17, no connection |
| Last live build | 74/74 (2026-12-15) |
| 3-player match | Pending |
| GitHub | https://github.com/Bindles/ReloadRumble |
| Site | 2026-12-17 site deployed to preview and production (compile pending labels): https://reloadrumble.freebuff.site (legacy https://reloadrumble-ky4zxb.freebuff.site redirects here) and https://reloadrumble-ky4zxb-preview.freebuff.site. Includes Wave 7-10, the performance and test pass and the fun pass. |

### Validation warning (known, not a failure)

UEFN 44.00 logs `Override not permitted by the Verse access specifier (Internal)` once for each `@editable` field that has a value set and no explicit access specifier. This is a reported 44.00 editor bug, not a map error. The live session proves the values apply: the arena builds 74/74 and the game starts with no wiring warnings. Do not remove the `@editable` overrides.

## Live wiring facts (from the UEFN project, after the polish pass)

### Actors in the map

- `RR_Arena` (`rr_arena_device`) at (0, 0, 0). Builds the course on match start.
- `RR_Game` (`reload_rumble_device`) at (0, 0, -500).
- `Spawn_1` .. `Spawn_6` (Player Spawners) at Z = 10. Pads: (-150, 1900), (150, 1900), (-1570, -1080), (-1720, -820), (1720, -820), (1570, -1080). Each has a paired `FortPlayerStartCreative` actor. Option `EnabledDuringPhase = Always` on all six, so a spawn works in every phase.
- Spawn facing: each pad is set to `radial-to-center - 160` degrees. The paired `FortPlayerStartCreative` is a child of the pad and follows at `radial - 10` (relative yaw 150); the player spawns at `radial` (start yaw + 10), facing the arena center. Do not rotate the start actor separately. Measured live: pad 5 spawn yaw 154.5, pad 1 spawn yaw 274.5.
- `Granter_T1` .. `Granter_T5` (Item Granters), `LoadoutRemover` (Item Remover), `HUD_Board` and `HUD_Event` (HUD Message), `MatchTimer` (Timer), `EndGame` (End Game). All logic devices sit at Z = -500 (under the floor).
- `IslandSettings0` holds the island settings below.
- `YardFloor_ix_iy` x169: a 13 x 13 grid of `SM_FORT_Floors_Generic_BasicTile_C` floor tiles, 512 cm apart, centres from -3072 to 3072 on X and Y, Z = 0. Top surface is Z = 8. Covers the full arena and more.
- `GridPlane1` .. `GridPlane4` kept under the floor.
- The FirstIsland template mall, shooting range, target dummies, billboards, lights, template spawn pad, template Item Granter, template HUD Controller, template Score Manager, template Audio Player, template Verse device and Barrier were removed (82 actors). Only the grid planes, settings, the 6 paired player starts and the objects above remain.

### RR_Arena fields (set on the live device)

All five assets are playset prop item definitions under `/CR_Legacy/Playsets/PlaysetProps/`:

| Field | Asset (PPID) | Source prop | Size (cm, X x Y x Z) |
| --- | --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | `Apollo_Barn_Roof_Metal_Floor` | 512 x 512 x 16 |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | `SM_FloorBigRampSplit_02` | 512 x 512 x 208 |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | `CP_OilRig_Tower` | 558.5 x 558.5 x 770.7 |

Tuning: `WallYawOffset = 0`, `WallCenterZ = 0`, `PlatformCenterZ = 120`, `RampCenterZ = -72`, `CoverCenterZ = 0`, `DeckCenterZ = 2`, `TowerCenterZ = 0`. The last live build has seven `Build*` switches true (`BuildWalls`, `BuildCenter`, `BuildRamps`, `BuildSpawnDecks`, `BuildCover`, `BuildEdgeCover`, `BuildTowers`); repo 1.1 adds `BuildLaneGuides`. Every PPID path is `/CR_Legacy/Playsets/PlaysetProps/<name>.<name>`.

With the floor top at Z = 8 and the device at Z = 0: wall container bases sit at Z = 0 (top 293.4), cover and tower bases at Z = 0, deck plate top at Z = 10 (pads are at Z = 10), center platform top at Z = 128, ramp top at Z = 128, and the platform is 120 cm above the floor.

### RR_Game wiring

- `Spawners` = `Spawn_1` .. `Spawn_6` (6 refs, in order).
- `LoadoutGranters` = `Granter_T1` .. `Granter_T5` (5 refs, in order).
- `LoadoutRemover` = `LoadoutRemover`.
- `BoardHud` = `HUD_Board`; `EventHud` = `HUD_Event`.
- `MatchTimer` = `MatchTimer`; `EndGameDevice` = `EndGame`.
- Rule fields are the Verse defaults: `EliminationsToWin = 15`, `MatchLengthSeconds = 480`, `SpawnProtectionSeconds = 2`, `Tier2Kills = 3`, `Tier3Kills = 6`, `Tier4Kills = 9`, `Tier5Kills = 12`, `CatchUpKills = 6`, `EventsEnabled = true`, `FirstEventSeconds = 45`, `EventGapSeconds = 75`, `GoldenGunSeconds = 20`, `DoubleReloadSeconds = 30`.
- Repo 1.1 adds `HotZoneSeconds = 25`, `PracticeMode = false`, `PracticeTier = 4`, `RematchEnabled = true`, `RematchDelaySeconds = 8`. These are not set on the live device yet. The six `LaneGuide` plates are runtime props in the repo table; the last live build has no lane guides.
- Wave 7 adds no fields or devices: `SHUTDOWN`, `UNSTOPPABLE` and `ON A RAMPAGE` use the existing `HUD_Event` device.

### Loadout devices

| Device | Item definition | Options set |
| --- | --- | --- |
| `Granter_T1` | `WID_Pistol_SemiAuto_Athena_C_Ore_T02` (Common Pistol) | `ItemCount = 1`, `GrantOnCycle = False`, `GrantWhileOffline = False`, `bEquipGrantedItem = True` |
| `Granter_T2` | `WID_SMG_Compact_Athena_UC` (Uncommon SMG) | same |
| `Granter_T3` | `WID_Shotgun_SemiAuto_Athena_R_Ore_T03` (Rare Tactical Shotgun) | same |
| `Granter_T4` | `WID_Assault_Auto_Athena_VR_Ore_T03` (Epic Assault Rifle) | same |
| `Granter_T5` | `WID_Shotgun_Heavy_Athena_SR` (Legendary Pump Shotgun) | same |

- `LoadoutRemover`: `AffectedItems = All Items`, other options default.
- `HUD_Board`: `Placement = Custom`, `ScreenAnchor = Top Right`, `Layer = 1`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = None`. Recipient = All (default).
- `HUD_Event`: `Placement = Custom`, `ScreenAnchor = Center`, `Layer = 2`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = Message - Important` (default).
- `MatchTimer`: `duration = 480`, `TimerName = MATCH TIME`, `TimerRunningText = MATCH TIME`, `StartAtGameStart = False`, `CanInteract = No`, `CountDownDirection = Count Down`, `DisplayTimeIn = Minutes:Seconds`, `ShowOnHUD = True`. The Timer's classic `Duration` option only offers presets (no 480 s), so 480 is set on the actor's `duration` property. If it is reset to a preset, set it back to 480.
- `EndGame`: defaults (`WhatToEnd = EndGame`, `WinningTeam = Winning Team`, `ActivatingTeam = Any`, `PostGameType = Classic`, `EnabledAtGameStart = True`). There is no `No` value for Activating Team in UEFN 44; Any is correct because Verse calls `Activate(Player)`.

### Island settings (IslandSettings0)

| Category | Options |
| --- | --- |
| `Mode.Structure` | `MaxPlayers = 3`, `Teams = (TeamType=TeamIndex,TeamIndex=3)` (3 teams), `TeamSize = Solos`, `TotalRounds = 1` |
| `Mode.GameStart` | `AutoStart = 30.0`, `GameStartCountdown = 3.0`, `bForceStartAtMaxPlayers = True`, `ForceStartDelay = 30`, Game Start Sound off |
| `Mode.MatchmakingSettings` | `JoinInProgressBehavior = SpawnImmediately` |
| `Mode.Spawning` | `SpawnLocation = SpawnPads`, `SpawnPadSelection = Random`, `RespawnWaveType = None` (Individual), `RespawnTime = 3.0`, `SpawnImmunityTime = 2.0`, `bOverrideSpawnImmunityTime = True`, `bOnlyAllowRespawnIfSpawnPadsFound = True`, `SpawnLimit` blank (no cap) |
| `Mode.Eliminations` | `DownButNotOut = Off`, `DropAllItemsOverride = ForceDestroy` (Delete), other options default |
| `Player.Inventory` | `bAllowItemDrop = False` |
| `Mode.Scoring` | `bShowIndividualScores = False` |
| `Player.BuildMode` | `AllowBuilding = None`, `bShouldDestroyOnPlacement = False` |
| `World.Harvesting` | `HarvestRateMutliplier = 0.0`; `Player.Equipment` `bDisableHarvestSlot = True` |
| `Player.Locomotion` | Fall Damage off (default) |

## Card table

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 0 Wiring | Buffy | the live UEFN project only | done |
| 1 Spec | spec agent | `docs/LEVEL_DESIGN_SPEC.md` | done |
| 2 Docs | docs agent | `README.md`, `docs/BUILD_IN_UEFN.md`, `docs/MAP_COURSE.md`, `docs/ARENA_AND_PUBLISH.md` | done |
| 3 Handoff | handoff agent | `HANDOFF.md`, `CONTRIBUTING.md`, `tools/uefn_mcp.js` | done |
| 4 Integration | Buffy | `TASKS.md`, git history | done |
| 5 Polish pass | Buffy | `Verse/ReloadRumble/*.verse`, the live UEFN project, all docs, `assets/map_course.svg` | done |

> Cards 0-5 are the historical 74-prop build. The current repo 1.1 has 80 props; the last live build was 74/74. See Wave 6 for the current work.

## Card 0 - Wiring (Buffy) - DONE

- Acceptance met: `GetVerseOutput` shows `RR ARENA: 74/74 props placed. Course ready.`, the two table lines and `RELOAD RUMBLE started. First to 15 eliminations.` No `no spawners wired`, no `wire 5 Item Granters` line.
- Map validation: 2 checked, 2 valid, 0 invalid, 1 warning (the UEFN 44.00 internal `@editable` warning above).
- Not verified: a live 3-player match (kills, respawn, loadout swap, HUD, events, match end). State this limit in the docs and handoff.

## Card 1 - Level design spec (spec agent)

- Owns (may write): `docs/LEVEL_DESIGN_SPEC.md`
- Reads (never writes): `TASKS.md`, `README.md`, `docs/MAP_COURSE.md`, `docs/BUILD_IN_UEFN.md`, `assets/map_course.svg`, `Verse/ReloadRumble/rr_arena.verse`, `Verse/ReloadRumble/reload_rumble.verse`
- Deliverable: one detailed spec for Shatter Yard with these 12 sections, in this order:
  1. Overview and pillars
  2. Mode rules
  3. Map geometry and dimensions
  4. Placements table and counts
  5. Spawn pads and decks
  6. Prop assets and art direction
  7. Device manifest and wiring
  8. Island settings
  9. HUD and feedback
  10. Acceptance tests and log lines
  11. Known limits and risks
  12. Handoff links
- Historical card (the 1.1 spec now has 80 rows): 74 rows, 40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower.
- Must use the six spawn coordinates and the 3 deck centres from `docs/MAP_COURSE.md`.
- Must quote the live facts from this board (prop PPIDs, tuning values, device names/options, item definitions, island settings, floor grid, template cleanup, the 44.00 validation warning, the timer duration note, and the not-verified 3-player match limit). Do not invent a different layout, count, weapon tier or rule.
- Acceptance: a shell check finds the 12 headings in order; the part counts sum to 80 in the 1.1 spec; `git status --porcelain` shows only `docs/LEVEL_DESIGN_SPEC.md` changed.
- Do not touch: `README.md`, `docs/BUILD_IN_UEFN.md`, `docs/MAP_COURSE.md`, `docs/ARENA_AND_PUBLISH.md`, `TASKS.md`, `HANDOFF.md`, `CONTRIBUTING.md`, `tools/`, `skills/`, `Verse/`, `assets/`.
- Work alone: you cannot spawn subagents.
- If blocked: report the blocker; do not invent a decision.
- Report: files changed; commands run with exit codes; what you did not verify.

## Card 2 - Docs refresh (docs agent)

- Owns (may write): `README.md`, `docs/BUILD_IN_UEFN.md`, `docs/MAP_COURSE.md`, `docs/ARENA_AND_PUBLISH.md`
- Reads (never writes): `TASKS.md`, `docs/LEVEL_DESIGN_SPEC.md` (may be written at the same time by card 1; link to it, do not depend on its final text), `Verse/ReloadRumble/rr_arena.verse`, `Verse/ReloadRumble/reload_rumble.verse`, `assets/map_course.svg`
- Deliverable: the four docs match the live project and the repo system:
  - Project `ReloadRumble_Built` at the path in the table above; map `ReloadRumble_Built`; made from the UEFN FirstIsland template.
  - Verse is compiled and validated: 2 valid, 0 invalid, 1 known UEFN 44.00 warning (explain it, do not call the map invalid). The session ran and printed `RR ARENA: 74/74 props placed. Course ready.` and `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings.
  - The repo `Verse/` files are the source of truth. `tools/uefn_mcp.js` syncs them to the live project. Card 3 owns that file; link to it, do not write it.
  - Update `docs/MAP_COURSE.md` to the live facts: actual prop PPIDs and sizes, the Z tuning, the floor grid and top Z = 8, the template cleanup, the island settings, and the device wiring. Keep the placement table, counts, six spawn coordinates and three deck centres unchanged.
  - Update `docs/BUILD_IN_UEFN.md` to put the live-project path and `tools/uefn_mcp.js` first. Keep the manual UEFN path as a fallback. Update the device settings tables to the live values on this board (for example the Timer duration 480 note, End Game defaults, item definitions, island settings).
  - Update `docs/ARENA_AND_PUBLISH.md` so the old manual 60 m plan is clearly a fallback/historical note and does not conflict with the live Shatter Yard spec.
  - Do not say the code is uncompiled, that the build cannot be run, or that a new Blank project is the primary path.
  - Keep all real facts, counts and safety rules. Do not invent wiring results beyond this board.
- Acceptance: `grep -R "not compiled"` and `grep -R "cannot run that build"` find nothing in the four files; the project name and path appear; every Markdown link to a repo file resolves.
- Do not touch: `docs/LEVEL_DESIGN_SPEC.md`, `TASKS.md`, `HANDOFF.md`, `CONTRIBUTING.md`, `tools/`, `skills/`, `Verse/`, `assets/`.
- Work alone: you cannot spawn subagents.
- If blocked: report the blocker; do not invent a decision.
- Report: files changed; commands run with exit codes; what you did not verify.

## Card 3 - Handoff and MCP tool (handoff agent)

- Owns (may write): `HANDOFF.md`, `CONTRIBUTING.md`, `tools/uefn_mcp.js`
- Reads (never writes): `TASKS.md`, `README.md`, `docs/`, `skills/parallel-delivery/SKILL.md`, the `/tmp/mcp_*.js` helper scripts, and the live MCP.
- Deliverable:
  - `HANDOFF.md`: current state, live project path and content root, map path, MCP base, the commands, the live wiring facts, the open cards, the safety rules (no RapidHub, do not create/delete the live project, repo Verse is source of truth), and the known limits (44.00 warning, timer duration property, spawn-pad/ramp angle, no 3-player match test yet).
  - `CONTRIBUTING.md`: the parallel-delivery card rules, file ownership, one wave at a time, the no-RapidHub rule, the source-of-truth rule, the commit and verify rules.
  - `tools/uefn_mcp.js`: a Bun MCP client with commands `info`, `devices`, `write`, `build`, `validate`, `session`, `verse`, `setprops` and `place`. It reads `UEFN_PROJECT_ROOT` or the default path from the board, finds the content root with `GetInfo`, and reads the MCP base from `MCP_URL` (default `http://127.0.0.1:8000/mcp`). It must not print secrets. It must speak MCP JSON-RPC over HTTP: initialize, read `Mcp-Session-Id`, send `notifications/initialized`, then `tools/call` with `{toolset_name, tool_name, arguments}` (top-level `call_tool`). Key tools: `ValkyrieEditor.ValkyrieProject.GetInfo`, `SolarisEditor.VerseSourceEditorSubsystem.BuildAll` and `GetLastBuildDiagnostics`, `EditorToolset.AssetToolset.ValidateAssets`, `ValkyrieFortniteToolset.SessionToolset.StartSession/GetSessionStatus/GetVerseOutput/StopSession`, `CreativeDeviceTools.CreativeDeviceSubsystem.ListDeviceAssets/ListClassicDeviceOptions/SetClassicDeviceOption`, `EditorToolset.LevelToolset.AddToSceneFromAsset`, `EditorToolset.ObjectToolset.GetProperties/SetProperties`, `editor_toolset.toolsets.python_scripting.PythonScriptingTools.execute_python`. `write` copies the repo `Verse/ReloadRumble/*.verse` into the live project. `setprops` sets a property JSON on an object refPath. `place` places an asset at X Y Z Yaw with a name.
- Acceptance: `bun tools/uefn_mcp.js info` prints `ReloadRumble_Built` and `fd151410-25c8-423e-8388-58c1fba598bf`; `bun build tools/uefn_mcp.js --target=node --outfile /tmp/uefn_mcp_check.js` exits 0; the links in `HANDOFF.md` and `CONTRIBUTING.md` resolve.
- Do not touch: `README.md`, `docs/`, `TASKS.md`, `Verse/`, `skills/`, `assets/`, the live UEFN project (do not call SetProperties/SetClassicDeviceOption/AddToSceneFromAsset/StartSession on the live project; read-only `info`, `devices` is fine; `write` only if you dry-run to a temp copy — do not overwrite the live Verse files).
- Work alone: you cannot spawn subagents.
- If blocked: report the blocker; do not invent a decision.
- Report: files changed; commands run with exit codes; what you did not verify.

## Card 4 - Integration (Buffy) - DONE

- Owns (may write): `TASKS.md`, the git history.
- Job: verify each card's claims against the tree; fix seams; run the final checks; commit.
- Acceptance: the spec, docs, handoff and MCP tool agree on the project name, path, counts and commands; `git status` is clean after the final commit.
- Seams fixed in integration and audit: `docs/BUILD_IN_UEFN.md` PPID path typo (`/CR_Legacy/Playsets/PlaysetProps/`); `session start` command wording in README, `docs/BUILD_IN_UEFN.md` and `docs/MAP_COURSE.md`; spec HUD display times matched to `reload_rumble.verse`; platform footprint corrected to 12.1 m in spec, MAP_COURSE and the `rr_arena.verse` header comment; `CONTRIBUTING.md` ownership row; `tools/uefn_mcp.js` rejects unknown session verbs and prints the latest run by default (`--all` for history).
- Final checks: 12 spec headings in order; part counts sum to 74; all Markdown links resolve; MCP tool bundles; `info` shows `ReloadRumble_Built`; `validate` 2 valid, 0 invalid, 1 known warning; `verse` shows the clean latest run; repo and live Verse files match; `git status` clean after commit.
- Not verified: a live 3-player match (kills, respawn, loadout swap, HUD, events, match end). State this limit in the docs and handoff.

## Card 5 - Polish pass (Buffy) - DONE

- Owns (may write): `Verse/ReloadRumble/*.verse`, the live UEFN project, all docs, `assets/map_course.svg`, the git history.
- Job: make the arena fully playable and fun to test. Rebuild the course with solid, aligned props; fix spawn facing; fix gameplay edge cases; verify live; update the docs and the artifact; audit; commit.
- What changed:
  - `rr_arena.verse`: 74-row table. 40 shipping containers form a sealed 8-side wall ring (5 per side, R = 2587, spacing 520, tangent yaw). 3 x 3 solid barn-roof metal floor plates at +120 cm. 4 ramps at the platform edges, `RampCenterZ = -72`, top at Z = 128. 3 decks, 9 cover containers, 6 edge cover containers, 3 oil-rig towers. `RimWall` and `BuildRimCover` removed.
  - `reload_rumble.verse`: late-join `SetupFighter`, `RefreshLoadouts` uses `EffectiveScore`, `CheckLastStanding` no longer requires a positive top score, event start/end logs, full health and shield on spawn.
  - Live: `PlateAsset` swapped to `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` (solid top). All six spawners set to `EnabledDuringPhase = Always`. Each pad set to `radial - 160` degrees; the paired `FortPlayerStartCreative` is a child and follows at `radial - 10` (relative yaw 150). The pad packages were saved as external actor packages.
- Live checks passed: spawn on a deck facing center (pad 5 yaw 154.5, pad 1 yaw 274.5), full health and shield, 10 m walk, `YARD EVENT INCOMING`, `DOUBLE RELOAD`, `GOLDEN GUN` (weapon icon changed), `ONE MINUTE LEFT`, `30 SECONDS LEFT`, `TIME UP DRAW`, match ended `CanStart`, ramp climb from Z 85 to Z 205 on the platform, and a straight walk from the north deck up the north ramp (Z 112.8 → 205.2).
- Not verified: a live 3-player match (kills, respawn, loadout swap, catch-up, revenge, streak, overtime, win-vs-draw, late join). No second client is available.

## Wave 6 - follow-up delivery (parallel, done in repo)

The user asked to implement all ten follow-ups. The UEFN MCP is offline, so the repo is implemented and statically checked; the live compile and the 3-player match are pending. Do not claim the new code is live.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 6 Gameplay | Buffy | `Verse/ReloadRumble/reload_rumble.verse` | done |
| 7 Arena | arena agent | `Verse/ReloadRumble/rr_arena.verse`, `docs/MAP_COURSE.md`, `docs/ARENA_ALIGNMENT.md` | done |
| 8 Publish | publish agent | `publish/**`, `docs/PUBLISH_PACK.md`, `docs/PLAYTEST.md`, `docs/ONBOARDING.md` | done |
| 9 Tooling | tooling agent | `tools/smoke.js`, `site/tools/build_map.mjs`, `site/tools/check.mjs`, `assets/map_course.svg` | done |
| 10 Docs | docs agent | `README.md`, `TASKS.md`, `HANDOFF.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/BUILD_IN_UEFN.md`, `docs/ARENA_AND_PUBLISH.md` | done |
| 11 Site | site agent | `site/public/index.html`, `site/public/styles.css`, `site/public/app.js`, `site/README.md` | done |
| 12 GitHub | Buffy | GitHub repo, git history | done |

### Wave 6 contract

- New arena part: `LaneGuide` (6 plates, `PlateAsset`, `LaneCenterZ = 0`, `BuildLaneGuides = true`). Total props 80: 40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide.
- Lane guide rows (plate origin is the -Y edge, so row Y = center - 256):
  - `X := -1513.0, Y := -968.0`
  - `X := -1381.0, Y := -731.0`
  - `X := -1250.0, Y := -493.0`
  - `X := 1513.0, Y := -968.0`
  - `X := 1381.0, Y := -731.0`
  - `X := 1250.0, Y := -493.0`
- New gameplay names: `HOT ZONE` (platform kills count 2 for 25 s), `PracticeMode` / `PracticeTier` (Solo Lab), `MATCH RECAP`, `REMATCH`, `CAREER`, `RAMP AHEAD`, `LEADER`, `5 SECONDS`.
- New tuning fields: `HotZoneSeconds = 25`, `PracticeMode = false`, `PracticeTier = 4`, `RematchEnabled = true`, `RematchDelaySeconds = 8`.
- Status rule: the new repo code is not compiled. The last live build was 74/74; the repo now has 80 props. The site and docs must say "compile pending" and "3-player test pending". The production and preview sites serve the 1.1 page with those labels.
- GitHub: `https://github.com/Bindles/ReloadRumble`.

### Card 6 - Gameplay (Buffy)

- Owns: `Verse/ReloadRumble/reload_rumble.verse`.
- Deliverable: HOT ZONE event; match recap and same-session rematch; Solo Lab practice mode; session career stats; onboarding banner; leader and event 5-second cues; ramp hint.
- Acceptance: the new message names and fields are present; no UEFN compile is available (MCP offline).
- Do not touch: every other path.

### Card 7 - Arena (arena agent)

- Owns: `Verse/ReloadRumble/rr_arena.verse`, `docs/MAP_COURSE.md`, `docs/ARENA_ALIGNMENT.md`.
- Deliverable: add the `LaneGuide` part and six rows from the contract; update the header comment and the map course; write the alignment note with the live pad-yaw option and the test steps.
- Acceptance: `grep -c "placement{" Verse/ReloadRumble/rr_arena.verse` = 80; the part counts are 40/9/4/3/9/6/3/6; the docs name the lane guides.
- Do not touch: `reload_rumble.verse`, `assets/map_course.svg`, `site/`, other docs.

### Card 8 - Publish (publish agent)

- Owns: `publish/**`, `docs/PUBLISH_PACK.md`, `docs/PLAYTEST.md`, `docs/ONBOARDING.md`.
- Deliverable: a thumbnail SVG, island copy, a 30-60 second trailer script, the Epic publish checklist, the 3-player acceptance checklist, and the onboarding/accessibility copy.
- Acceptance: all files exist; the thumbnail is valid SVG; the playtest checklist has the ten match checks; the onboarding copy has the three rules.
- Do not touch: every other path.

### Card 9 - Tooling (tooling agent)

- Owns: `tools/smoke.js`, `site/tools/build_map.mjs`, `site/tools/check.mjs`, `assets/map_course.svg`.
- Deliverable: the map generator reads 80 rows and draws the six lane guides; it writes both `site/public/arena-map.svg` and `assets/map_course.svg`; the check script expects 80 and the new layer; `tools/smoke.js` has a safe `--dry-run` and a live mode that starts a session, checks the 80/80 log and stops.
- Acceptance: `bun site/tools/build_map.mjs` writes both maps; `bun site/tools/check.mjs` passes; `bun tools/smoke.js --dry-run` exits 0.
- Do not touch: `rr_arena.verse`, `reload_rumble.verse`, `site/public/index.html`, `site/public/styles.css`, `site/public/app.js`, other docs.

### Card 10 - Docs (docs agent)

- Owns: `README.md`, `TASKS.md`, `HANDOFF.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/BUILD_IN_UEFN.md`, `docs/ARENA_AND_PUBLISH.md`.
- Deliverable: update the docs for 80 props, the lane guides, HOT ZONE, Solo Lab, recap/rematch, career stats, onboarding, the smoke test, the publish pack, GitHub and the compile-pending status. Preserve the Wave 6 card section and mark cards 6-11 as in progress.
- Acceptance: every local Markdown link resolves; the counts sum to 80; the new features appear; no stale "74 props" claim except the historical last live build, labelled as such.
- Do not touch: `docs/MAP_COURSE.md`, `docs/ARENA_ALIGNMENT.md`, `docs/PUBLISH_PACK.md`, `docs/PLAYTEST.md`, `docs/ONBOARDING.md`, `Verse/`, `site/`, `publish/`, `tools/`.

### Card 11 - Site (site agent)

- Owns: `site/public/index.html`, `site/public/styles.css`, `site/public/app.js`, `site/README.md`.
- Deliverable: update the site for 80 props, the lane-guide layer, HOT ZONE, Solo Lab, recap/rematch, career stats, onboarding and the compile-pending status. Mark the ten roadmap items as delivered in the repo or pending live. Do not claim the new code is compiled or live.
- Acceptance: `bun site/tools/check.mjs` passes; the HTML has the new counts and features; the JS parses; no broken anchors.
- Do not touch: `site/tools/`, `site/public/arena-map.svg`, `site/public/media/`, `site/public/fonts/`, `site/worker.js`, `site/manifest.json`, other docs.

### Card 12 - GitHub (Buffy)

- Owns: the GitHub repo and the git history.
- Deliverable: `https://github.com/Bindles/ReloadRumble` with the final tree.
- Acceptance: the repo exists; the final commit contains the new code, docs, site and publish pack.
- Delivered: [Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble) main; the 1.1 delivery commit is `d5091a5` (38 files) and the working tree is clean.
- Site delivery: production https://reloadrumble.freebuff.site and preview https://reloadrumble-ky4zxb-preview.freebuff.site serve the 2026-12-17 site with compile-pending labels; the 2026-12-16 1.1 site was the first live deploy.

## Wave 7 - fun and polish (repo pass, live gates still pending)

The 2026-12-17 request: finish and polish ReloadRumble, then use the vendored parallel-delivery skill for a fun pass. The UEFN MCP is still unreachable, so this wave changes the repo only. Keep every compile-pending and 3-player-pending label. Do not claim the 1.1 code is live. Do not push, deploy or publish without a new request.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 13 Site arcade | site agent | `site/public/index.html`, `site/public/app.js`, `site/public/rumble-run.js`, `site/public/styles.css` | done in repo |
| 14 Gameplay juice | Buffy | `Verse/ReloadRumble/reload_rumble.verse` | done in repo (includes `IsRevenge` fix) |
| 15 Docs polish | docs agent | `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/ONBOARDING.md`, `docs/PUBLISH_PACK.md` | done in repo |
| 16 Publish copy | publish agent | `publish/island-copy.md`, `publish/trailer-script.md`, `docs/PLAYTEST.md` | done in repo |
| 17 Checks | tooling agent | `site/tools/check.mjs`, `tools/smoke.js` | done in repo |
| 18 Publish PNG | Buffy | `publish/thumbnail.png` | done in repo |

### Wave 7 contract

- **Site arcade (Card 13):** Add a `#play` section with a working, labelled arcade demo called `Rumble Run`. Exact anchors and IDs: section `id="play"`, root `id="rumbleRun"`, action `id="rrKill"`, reset/rematch `id="rrReset"`, banner `id="rrBanner"`, score `id="rrScore"`, tier `id="rrTier"`; keep `id="play"` in the nav and link it from the hero. Use only local assets and existing CSS tokens. The demo is simulated, not gameplay footage.
  - Demo rules: 45 s match; three players YOU, VANTA, KILO; first to 15; rivals score on staggered timers; elimination has a short reload cooldown that visibly resets health and shield; tier ladder 3/6/9/12 matches the real weapon names; streak callouts at 3 (ON FIRE), 5 (UNSTOPPABLE) and 8 (ON A RAMPAGE); first random Yard Event (Golden Gun, Double Reload or HOT ZONE) at 10 s with a 3 s inbound warning, then 14 s after the previous ends; Double Reload counts 2; HOT ZONE counts 2 only when the platform/floor control is on Platform; Golden Gun shows the top gun. End at 15 kills, rival 15, or 45 s: show win/loss/draw banner and a recap. Eliminating a rival pushes that rival's next score back by one interval, so a rival can reach 15 before the clock. Rematch resets the match and keeps session career wins, kills and best streak across rematches.
  - Keyboard and screen-reader friendly; no color-only cues; reduced-motion safe; no external requests; keep all existing sections, anchors, labels and the compile-pending wording. Label it `SIMULATED ARCADE DEMO · NOT GAMEPLAY FOOTAGE`.
- **Gameplay juice (Card 14):** Add HUD-only callouts in `reload_rumble.verse`: `UnstoppableText` at streak 5-7, `RampageText` at streak 8+, and `ShutdownKillText` when the victim had a streak of 3 or more before the kill. Keep FirstBlood and MatchPoint precedence. Do not change rules, tunables, devices, prop counts or the 80-row arena. No new Verse APIs beyond patterns already in the file.
- **Publish PNG (Card 18):** Export `publish/thumbnail.svg` to `publish/thumbnail.png` at 1920x1080, keeping the source SVG and the concept-art label.
- **Docs (Cards 15-16):** Document the Rumble Run demo, the new callouts, the PNG export and the Wave 7 cards. Keep 80 props, 18 tunables, `last live 74/74`, `compile pending`, `3-player test pending` and `Epic publish pending` accurate. Do not say the updated site is deployed.
- **Checks (Card 17):** `site/tools/check.mjs` must check the site demo markers (`#play`, `#rumbleRun`, `#rrKill`, `#rrReset`, `rumble-run.js` hooks), the new Verse callout names, and the PNG export. `tools/smoke.js` must keep `--dry-run` offline-safe and add a Wave 7 repo check. Do not change live session behavior.

### Wave 7 closeout

Wave 7 is complete in the repo (2026-12-17). The six cards above are done in repo: the site source has the simulated Rumble Run demo, the Verse has the SHUTDOWN / UNSTOPPABLE / ON A RAMPAGE callouts, `publish/thumbnail.png` is exported at 1920x1080, and the docs, publish copy and checks are refreshed. The integrator also fixed `IsRevenge`: it now checks `LastKiller[Killer] = Victim`, so REVENGE shows when you eliminate the player who last eliminated you. The cleanup pass moved the demo to `site/public/rumble-run.js`, reads the tier ladder from the arsenal cards, shows the health/shield reload dip with reduced motion, and delays a rival's next point after an elimination so rival-15 and 45-second endings are both reachable. No rules, tunables, devices or props changed (18 tunables, 80 props). The UEFN MCP was checked again on 2026-12-17 and is still unreachable. The site is deployed to preview and production (2026-12-17); both carry the 2026-12-17 page and compile-pending labels. The compile, live smoke, 3-player match and Epic publish remain pending, and all compile-pending and 3-player-pending labels stay.

## Wave 8 - 1.0 readiness (repo pass, live gates still pending)

The 2026-12-17 follow-up asks to keep improving toward a 1.0 release. The UEFN MCP is still unreachable, so this wave changes the repo only. Keep every compile-pending, 3-player-pending and Epic-publish-pending label. Do not push, deploy or publish without a new request.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 19 Match robustness | Buffy | `Verse/ReloadRumble/reload_rumble.verse` | done in repo |
| 20 Docs and checks | Buffy | `docs/PLAYTEST.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/BUILD_IN_UEFN.md`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/tools/check.mjs` | done in repo |

### Wave 8 contract

- **Match robustness (Card 19):** Late joiners and returning players start each match clean: score 0, streak 0, last killer self, best streak 0, revenges 0 and max tier 0. Career stats are kept. Event cleanup checks the match generation so an old event timer cannot clear a new match's event. The delayed streak banner checks the match generation and that the player still has that streak. The leader banner waits for the kill banner (and any streak banner for the same kill), then checks the match generation and kill tick before it shows. No rule, device, tunable or prop changes.
- **Docs and checks (Card 20):** Correct the End Game timing, the event test timing and the late-join test. Add static checks for the three Verse guards.

### Wave 8 closeout

Wave 8 is complete in the repo (2026-12-17). `ResetPlayerMatchState` now initializes all per-match player state on join, so a late or returning player starts at score 0 with clean streak and revenge state. `RunRandomEvent` clears its own event only when the match generation is unchanged, and `ShowStreak` checks the generation and the current streak. `QueueLeader` and `ShowLeaderBanner` defer the leader banner until after the kill banner and any streak banner, and skip it when the match ends or a newer kill lands. The test docs now match the Verse timing. No rules, tunables, devices or props changed (18 tunables, 80 props). The UEFN MCP was checked again on 2026-12-17 and is still unreachable. The site is deployed (2026-12-17). The compile, live smoke, 3-player match and Epic publish remain pending.

## Wave 9 - Level look pass (repo pass, live gates still pending)

The 2026-12-17 follow-up asks to make the level look much better. The UEFN MCP is still offline, so this wave changes the generated plan, the site framing and the art notes only. No arena prop, rule, tunable or device changes.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 21 Plan art | Buffy | `site/tools/build_map.mjs`, `site/public/arena-map.svg`, `assets/map_course.svg` | done in repo |
| 22 Site frame and art notes | Buffy | `site/public/styles.css`, `site/public/index.html`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/MAP_COURSE.md`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `site/tools/check.mjs` | done in repo |

### Wave 9 contract

- **Plan art (Card 21):** Rebuild both map SVGs from the 80-row table with a strong visual hierarchy: ribbed copper walls, an amber high platform with a readable plaque and HOT ZONE marker, hazard-taped ramps, steel-blue cover, violet lattice towers, green spawn decks and pads, teal lane routes, and a framed title, compass, scale and eight-part legend. Keep all eight layers, all 80 `map-part` rows and the tooltip data-tips exact. Do not change the placements table.
- **Site frame and notes (Card 22):** Give the site map card a richer frame, fix the lane swatch to teal and add the plan palette and plan-only overlay to the art notes. Add checks for the plan frame and legend. Keep compile, 3-player and publish labels accurate; the site is deployed (2026-12-17).

### Wave 9 closeout

Wave 9 is complete in the repo (2026-12-17). `build_map.mjs` now draws a lit, poster-style top-down plan: copper container walls with roof ribs, an amber platform with a `RELOAD PLATFORM` plaque and `HOT ZONE ×2` tag, hazard-taped ramps, steel-blue cover, violet lattice towers, green decks and pads, glowing teal lane paths and a full frame (title, compass, scale, legend). Both SVGs still contain 80 placement rows, eight layers and the same hover data. The site map card has a new frame, gradient top edge, vignette and wider map column; the lane swatch matches the teal plan. The art notes now describe the palette and say the teal route is a plan overlay. No rules, tunables, devices or props changed (18 tunables, 80 props). The UEFN MCP is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

## Wave 10 - Environment art pass (repo pass, live gates still pending)

The 2026-12-17 follow-up asks for a lot of detailed environment work. The UEFN MCP is still offline, so this wave changes the generated plan, the site, the docs and the checks only. No arena prop, rule, tunable or device changes.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 23 Environment plan art | Buffy | `site/tools/build_map.mjs`, `site/public/arena-map.svg`, `assets/map_course.svg` | done in repo |
| 24 Environment site, docs and checks | Buffy | `site/public/index.html`, `site/public/styles.css`, `docs/ENVIRONMENT_ART.md`, `docs/LEVEL_DESIGN_SPEC.md`, `docs/MAP_COURSE.md`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `site/tools/check.mjs` | done in repo |

### Wave 10 contract

- **Environment plan art (Card 23):** Add a plan-only environment dressing layer to both generated SVGs: floor paint, hazard aprons, wall safety line, cable trench, drain grates, manholes, puddles, oil stains, skid marks, flow and spawn arrows, container door ends, lock rods, vents, rust, stencil IDs, platform grates and hazard corners, ramp hazard strips and rail posts, tower base rings and guy wires, 8 wall floodlights, 4 platform beacons, 3 tower beacons, 3 deck strips and backdrop container stacks. Keep all 80 `map-part` rows, eight gameplay layers, exact tooltip data and the eight-part legend. Put the lane plates under the cover containers and keep the teal route overlay on top. Label the dressing layer as plan-only art.
- **Environment site, docs and checks (Card 24):** Add a Dressing layer chip and an Environment Pass strip to the site. Write `docs/ENVIRONMENT_ART.md` with the zones, lighting, decals, container wear, UEFN build steps, performance rules and acceptance checks. Update the spec, course doc, README, handoff, board and site README. Add checks for the dressing layer, counts, site chip and strip, and the environment doc. Keep compile, 3-player and publish labels accurate; the site is deployed (2026-12-17).

### Wave 10 closeout

Wave 10 is complete in the repo (2026-12-17). The generated plan now has a plan-only environment dressing layer with 8 cool wall floodlights, 4 warm platform beacons, 3 red tower beacons, 3 green deck strips, hazard aprons, a wall safety line, a cable trench, 8 drain grates, 4 manholes, 18 puddles, 6 oil stains, 4 tire skid pairs, painted arrows, container doors, lock rods, vents, rust, stencil IDs, tower guy wires and backdrop stacks. The lane plates sit under the cover containers, with the teal route overlay on top. The east and west ramp labels sit clear of the cover containers, and the map card notes that dressing is plan-only art. The site adds a Dressing chip and an Environment Pass strip. `docs/ENVIRONMENT_ART.md` records the full UEFN build plan. Both SVGs still have 80 placement rows, eight gameplay layers and the same hover data. No rules, tunables, devices or props changed (18 tunables, 80 props). The UEFN MCP is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

## Performance and test pass (repo pass, live gates still pending)

The 2026-12-17 follow-up asks for performance optimizations and testing. The UEFN MCP is still offline, so this pass changes the site, the map builder, the tests and the docs only. No Verse, prop, rule, tunable or device changes.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 25 Performance pass | Buffy | `site/tools/build_map.mjs`, `site/public/arena-map.svg`, `assets/map_course.svg`, `site/public/app.js`, `site/public/rumble-engine.js`, `site/public/rumble-run.js`, `site/public/index.html`, `site/public/styles.css`, `site/worker.js`, `site/tools/serve.mjs` | done in repo |
| 26 Tests, docs and checks | Buffy | `tests/**`, `docs/PERFORMANCE.md`, `tools/smoke.js`, `site/tools/check.mjs`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md` | done in repo |

### Performance and test pass closeout

The performance pass is complete in the repo (2026-12-17). The plan SVG now shares 7 symbol groups across 173 `<use>` references: 249,693 to 185,168 bytes (-25.8%), 2,432 to 1,995 elements (-18.0%), with the same 80 rows, layers, labels and dressing counts. The site loads the map only near the viewport or on a layer control click, batches scroll, glow, tooltip and spotlight work into animation frames, caches HUD and Rumble Run rows, guards unchanged DOM writes and prioritizes the hero image. Rumble Run rules moved to `site/public/rumble-engine.js` so they can be tested without a DOM. The Worker keeps five-minute caching for all unversioned static assets; the first pass's one-day font and image cache was reverted because unversioned filenames could stay stale after a deploy. The post-audit fix pass added tests across 5 files: map data and budgets, generator match, site source, Worker headers, the local server, 12 pure Rumble Run engine tests in `tests/rumble-engine.test.mjs`, and a headless Chromium CDP test in `tests/browser.test.mjs` for the visible-tab lazy load, chip load, tooltip, Rumble Run timer, reload, second kill and Reset. The browser test skips when no Chromium, Chrome or Edge is found. `tools/smoke.js --dry-run` runs the suite with `check.mjs`. The measured numbers, budgets and browser checks are in `docs/PERFORMANCE.md`. The site is deployed (2026-12-17). The UEFN MCP is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending, and in-game performance is not measured.

## Fun pass (repo pass, live gates still pending)

The 2026-12-17 fun pass upgrades the site's Rumble Run arcade demo only. No Verse, prop, rule, tunable or device changes.

| Card | Owner | Owns (write) | Status |
| --- | --- | --- | --- |
| 27 Fun pass | Buffy | `site/public/index.html`, `site/public/styles.css`, `site/public/rumble-fx.js`, `site/public/rumble-run.js`, `site/tools/check.mjs`, `tests/site.test.mjs`, `tests/browser.test.mjs`, `README.md`, `HANDOFF.md`, `TASKS.md`, `site/README.md`, `docs/PERFORMANCE.md` | done in repo |

### Fun pass closeout

The fun pass is complete in the repo (2026-12-17). `site/public/rumble-fx.js` adds synthesized Web Audio sounds with no audio files, hit rings, sparks, floating score pop-ups, screen shake, win confetti, event tint and glow, and a yard feed. The demo adds a SOUND ON/OFF toggle saved in local storage, score bumps, an urgent clock pulse, streak glow, event themes for GOLDEN GUN, DOUBLE RELOAD and HOT ZONE, and `F` plus tap-the-yard fire controls. Muting gates the master gain so queued sounds stop, the toggle uses a stable SOUND name with `aria-pressed`, and the win screen clears any live event glow. Reduced-motion users keep the banner, feed and sound choice but skip particles, popups, confetti and shake. The rules, 45 s flow, 80 props, 18 tunables and devices are unchanged. `bun test` now runs 36 tests across 5 files; `tests/browser.test.mjs` also checks the sound toggle and mute gain, `F` key, tap-the-yard start, effects, reset cleanup, a win during the first event and the reduced-motion path. The critical page total is 295,419 bytes, under the 320,000 byte ceiling. The fun pass is deployed to preview and production with the rest of the 2026-12-17 site. The UEFN MCP is still unreachable; compile, live smoke, 3-player match and Epic publish remain pending.

## Site deploy (2026-12-17)

The 2026-12-17 site source is deployed to preview and production with the Sites tool from `site/manifest.json`. Preview: https://reloadrumble-ky4zxb-preview.freebuff.site. Production: https://reloadrumble.freebuff.site; the legacy https://reloadrumble-ky4zxb.freebuff.site URL redirects to the canonical production URL. Both environments are published and keep `UEFN COMPILE PENDING` and `3-PLAYER TEST PENDING`. The deploy includes Wave 7-10, the performance and test pass and the fun pass. No Verse, prop, rule, tunable or device changed. The preview and production pages, map, hero images, fonts and scripts match the local site source, and the live page, map and Rumble Run screenshots were captured and inspected in headless Chromium with no console errors. The UEFN MCP is still offline; compile, live smoke, 3-player match and Epic publish remain pending.

## Rules for every card

- One owner per path. Do not write outside `Owns`.
- Read the board first. The board is the contract.
- Do not run the full build or the session inside a docs card.
- Do not edit RapidHub.
- Do not create or delete the live UEFN project.
- If a fact is not in the board or the repo, report it; do not guess.
- Other agents will read the repo. Leave it clean and current.
