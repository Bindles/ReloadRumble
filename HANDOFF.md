# ReloadRumble handoff

ReloadRumble is a 3-player free-for-all UEFN mode. The map is **Shatter Yard**: a 51 m octagon arena that builds itself at match start from one placement table in Verse. The live UEFN project is `ReloadRumble_Built`. It is built, wired, validated and boots with a clean session log.

The task board is [TASKS.md](TASKS.md). It is the contract for ownership and status. Read it before you change anything. Working rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## State at a glance (checked 2026-12-15)

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| GameFeatureData | `/fd151410-25c8-423e-8388-58c1fba598bf/GameFeatureData` |
| Template | UEFN FirstIsland (44.00) |
| MCP base | `http://127.0.0.1:8000/mcp` |
| Verse build | `BuildAll` returned `[]`, diagnostics empty |
| Validation | 2 checked, 2 valid, 0 invalid, 1 known warning (see Known limits) |
| Session | `RR ARENA: 74/74 props placed. Course ready.`, two table count lines, `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings. |
| Arena floor | 169 `YardFloor_ix_iy` tiles, 13 x 13 grid, top surface Z = 8 |
| Template cleanup | Mall, shooting range, target dummies, billboards, lights, template devices and template spawn pad removed (82 actors) |

The old `ReloadRumble` folder is the first attempt and fails local validation. `ReloadRumble_old` is kept as history. Never use either as the live project. Do not edit RapidHub.

## Repo map

| Path | What it is |
| --- | --- |
| [TASKS.md](TASKS.md) | Card contract, live project table and live wiring facts |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ownership, card rules, source-of-truth and verify rules |
| [README.md](README.md) | Game overview, mode rules and quick start |
| [docs/LEVEL_DESIGN_SPEC.md](docs/LEVEL_DESIGN_SPEC.md) | Full Shatter Yard level design spec (12 sections) |
| [docs/MAP_COURSE.md](docs/MAP_COURSE.md) | Map layout, prop picks, spawn pads, builder fields |
| [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md) | Build path for the live project and manual UEFN fallback |
| [docs/ARENA_AND_PUBLISH.md](docs/ARENA_AND_PUBLISH.md) | Old manual 60 m arena note and publishing checklist |
| [assets/map_course.svg](assets/map_course.svg) | Top-down plan of Shatter Yard |
| [Verse/ReloadRumble/rr_arena.verse](Verse/ReloadRumble/rr_arena.verse) | Arena builder device, 74-row `Placements` table |
| [Verse/ReloadRumble/reload_rumble.verse](Verse/ReloadRumble/reload_rumble.verse) | Game manager device |
| [tools/uefn_mcp.js](tools/uefn_mcp.js) | Bun MCP client (sync Verse, build, validate, session, setprops, place) |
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

Tuning: `WallYawOffset = 0`, `WallCenterZ = 0`, `PlatformCenterZ = 120`, `RampCenterZ = -72`, `CoverCenterZ = 0`, `DeckCenterZ = 2`, `TowerCenterZ = 0`. All seven `Build*` switches are true.

With the floor top at Z = 8 and the device at Z = 0: wall container bases at Z = 0 (top 293.4), cover and tower bases at Z = 0, deck plate top at Z = 10 (pads at Z = 10), center platform top at Z = 128, ramp top at Z = 128, platform 120 cm above the floor.

### RR_Game wiring

- `Spawners` = `Spawn_1` .. `Spawn_6` (6 refs, in order).
- `LoadoutGranters` = `Granter_T1` .. `Granter_T5` (5 refs, in order).
- `LoadoutRemover` = `LoadoutRemover`.
- `BoardHud` = `HUD_Board`; `EventHud` = `HUD_Event`.
- `MatchTimer` = `MatchTimer`; `EndGameDevice` = `EndGame`.
- Rule fields are the Verse defaults: `EliminationsToWin = 15`, `MatchLengthSeconds = 480`, `SpawnProtectionSeconds = 2`, `Tier2Kills = 3`, `Tier3Kills = 6`, `Tier4Kills = 9`, `Tier5Kills = 12`, `CatchUpKills = 6`, `EventsEnabled = true`, `FirstEventSeconds = 45`, `EventGapSeconds = 75`, `GoldenGunSeconds = 20`, `DoubleReloadSeconds = 30`.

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

[TASKS.md](TASKS.md) is authoritative if this table and the board disagree.

## Safety rules

- **No RapidHub.** Do not read, write or run anything against RapidHub.
- **Do not create or delete the live UEFN project.** Do not open/close/reload projects from a card. Card 0 / the integrator owns the live project.
- **Repo `Verse/` is the source of truth.** Edit `Verse/ReloadRumble/*.verse` here. Sync with `bun tools/uefn_mcp.js write`, then `build`. If a live-only emergency edit is made, copy it back to the repo at once.
- **One owner per path.** Read `TASKS.md`; only write paths in your card's `Owns` row. Do not touch `ReloadRumble` or `ReloadRumble_old`.
- **Do not call mutating MCP tools from docs cards.** `write`, `setprops`, `place`, `session start/stop` and `StartSession` change the live project or session. Read-only `info`, `devices`, `validate`, `verse` and `build` are safe.
- **No secrets in output.** The MCP tool never prints credentials. Keep it that way if you extend it.
- **No destructive commands.** No project reset, no deleting map actors, no `git push` / reset / deploy unless the user asks.

## Known limits

- **UEFN 44.00 validation warning.** Validation logs `Override not permitted by the Verse access specifier (Internal)` once per `@editable` field that has a value set and no explicit access specifier. This is a reported UEFN 44.00 editor bug, not a map error. The live session proves the values apply (arena builds 74/74, game starts, no wiring warnings). Do not remove the overrides.
- **Timer duration is a raw property.** The Timer device's classic `Duration` option only offers presets (no 480 s), so 480 is set on the actor's `duration` property. If the Timer is reset to a preset, set `duration` back to 480. `MatchLengthSeconds` stays 480 to match.
- **Spawn pads and ramps are not all on the same angles.** The 3 decks sit at 90, 210 and 330 degrees; the 4 ramps sit at 0, 90, 180 and 270 degrees. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30 degrees off the west and east ramps, so aim left or right for a ramp. This is a layout choice, not a bug; every lane can reach a ramp in a few steps.
- **No live 3-player match test yet.** The session boot log and validation pass, and a solo session runs to the draw. Kills, respawn, loadout swap on kill, catch-up, revenge, streak, overtime, win-vs-draw and late join have not been observed with players. Run the playtest in [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md).
- **Ramp fit.** `RampCenterZ = -72` puts the 208 cm ramp's high edge at Z = 128, flush with the platform top. A live walk climbed from Z 85 to Z 205 on the platform. Recheck the join if the ramp asset changes.
- **Headless tools cannot see gameplay.** MCP line traces, logs and validation do not replace walking the arena. The polish pass captured screenshots and walked the ramp, but a 3-player match still needs real clients.
- **`write` does not compile.** It only copies files. Always follow with `build`.
- **MCP server must be running.** If `info` says MCP unreachable, the editor or its MCP endpoint is down; `info` still prints local project facts.

## Next steps

1. Read [TASKS.md](TASKS.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
2. Open a new card in [TASKS.md](TASKS.md) for new work. Work only inside its `Owns` paths.
3. Run the card's narrow acceptance check, then report files changed, commands with exit codes, and what you did not verify.
4. Run the 3-player playtest from [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md) when a card or the user asks for live verification.
