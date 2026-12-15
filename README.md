# RELOAD RUMBLE - 1v1v1 (UEFN)

A complete 1v1v1 game kit for Fortnite with UEFN: full Verse game logic, a map course that builds itself, exact device setup and a publish checklist.

The map is **Shatter Yard**: a 51 m octagon yard cut into 3 equal lanes. The device `rr_arena_device` builds it when the match starts, so you place no arena props by hand. The live map is already built and wired (see below).

## Live project (current state)

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| GameFeatureData | `/fd151410-25c8-423e-8388-58c1fba598bf/GameFeatureData` |
| Template | UEFN FirstIsland |
| MCP base | `http://127.0.0.1:8000/mcp` |
| Verse build | `BuildAll` returned no diagnostics |
| Validation | 2 checked, 2 valid, 0 invalid, 1 known warning (see below) |
| Session | Ran; log shows `RR ARENA: 74/74 props placed. Course ready.`, the two table counts and `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings. |

The repo `Verse/` files are the source of truth. [tools/uefn_mcp.js](tools/uefn_mcp.js) syncs them to the live project; see [HANDOFF.md](HANDOFF.md) for the commands. [docs/LEVEL_DESIGN_SPEC.md](docs/LEVEL_DESIGN_SPEC.md) is the full design spec for Shatter Yard.

**Verified live (solo session):** the player spawns on a deck facing the arena center, with full health and shield. A 2.2 s forward input walks 10 m onto the floor. The `YARD EVENT INCOMING`, `DOUBLE RELOAD` and `GOLDEN GUN` banners fire, the weapon icon changes during Golden Gun, the `ONE MINUTE LEFT` and `30 SECONDS LEFT` warnings show, the match ends with `TIME UP DRAW`, and the player can walk up a ramp from the floor (Z 85) onto the center platform (Z 205). A straight walk from the north deck climbs the north ramp (Z 112.8 → 205.2).

**Not yet verified:** a live 3-player match (kills, respawn, loadout swap on kill, catch-up, revenge, streak, overtime, win-vs-draw, late join). The boot, HUD, event, clock, draw and ramp checks above passed.

The older `ReloadRumble` folder is the first attempt and is not the live project. `ReloadRumble_old` is kept as history. RapidHub is off limits.

### Known validation warning (not a map error)

UEFN 44.00 logs `Override not permitted by the Verse access specifier (Internal)` once for each `@editable` field that has a value set and no explicit access specifier. This is a reported UEFN 44.00 editor bug. The live session proves the values apply: the arena builds 74/74 and the game starts with no wiring warnings. Do not remove the `@editable` overrides.

## The mode

- 3 players. Free for all.
- Every elimination **reloads** you: full health, full shield, fresh copy of your current-tier weapon.
- 5-step weapon ladder. A new weapon every 3 eliminations:
  - Tier 1: Common Pistol
  - Tier 2: Uncommon SMG
  - Tier 3: Rare Tactical Shotgun
  - Tier 4: Epic Assault Rifle
  - Tier 5: Legendary Pump Shotgun
- Catch-up: if you are more than 6 kills behind the leader, you spawn with the gun for 6 kills behind. A short message shows on spawn. Your score does not change.
- **Yard Events**: one random event at 45 seconds, then one 75 seconds after the last one ends. A short `YARD EVENT INCOMING` warning shows first.
  - **GOLDEN GUN**: all players get the top gun for 20 seconds.
  - **DOUBLE RELOAD**: every kill counts 2 for 30 seconds.
- First to **15 eliminations** wins.
- 8 minute cap. A tie goes to **overtime**: the next elimination wins. If nobody scores for 2 minutes, the top score wins. A still-tied match is a draw.
- 3 second respawn, 2 second spawn protection, random spawns.
- Shared live scoreboard with the goal, kill banner with the new gun, first blood, match point.
- **REVENGE** callout when you kill the player who last killed you.
- Kill streak banner at 3 or more kills in a row.
- Banner at 60, 30 and 10 seconds left.
- Player-left banner. If only one player is left, that player wins.
- Win banner with the best streak of the match.
- A respawn safety net: if the island fails to bring a player back, Verse forces a spawn after 6 seconds.

## The map

- 51 m octagon yard with a 4 m container wall ring.
- One spawn deck per player, 120 degrees apart.
- A raised center platform with 4 ramps, one on each edge.
- 9 cover containers on a ring, 6 more near the wall, and 3 towers that block the view down each lane.
- One table in `rr_arena.verse` holds all 74 placements. The builder loops over the table.
- The arena floor is a 13 x 13 grid of `YardFloor_ix_iy` floor tiles (`SM_FORT_Floors_Generic_BasicTile_C`), 512 cm apart, top at Z = 8. The FirstIsland template mall, shooting range and template devices were removed so the arena is clear.

Live prop picks (playset prop item definitions under `/CR_Legacy/Playsets/PlaysetProps/`):

| Field | Prop asset (PPID) | Size (cm, X x Y x Z) |
| --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | 512 x 512 x 16 |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | 512 x 512 x 208 |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | 558.5 x 558.5 x 770.7 |

`rr_arena_device` places the 74 props from the `Placements` table at match start. Layout, the placement table, props, Z tuning, devices and island settings: [docs/MAP_COURSE.md](docs/MAP_COURSE.md). Plan: [assets/map_course.svg](assets/map_course.svg). Full design spec: [docs/LEVEL_DESIGN_SPEC.md](docs/LEVEL_DESIGN_SPEC.md).

## What is in this folder

```
Verse/ReloadRumble/reload_rumble.verse   the game manager (source of truth)
Verse/ReloadRumble/rr_arena.verse        builds the Shatter Yard course at match start
tools/uefn_mcp.js                        Bun MCP client: sync Verse, build, validate, session, place
docs/LEVEL_DESIGN_SPEC.md                detailed Shatter Yard design spec
docs/BUILD_IN_UEFN.md                    live-project workflow, device tables, settings, manual fallback
docs/MAP_COURSE.md                       the map: layout, props, floor, Z tuning, spawn pads, wiring
docs/ARENA_AND_PUBLISH.md                older 60 m manual arena plan (fallback) and publishing checklist
assets/map_course.svg                    top-down plan of Shatter Yard
assets/arena_layout.svg                  older 60 m arena plan (fallback option)
HANDOFF.md                               current state, commands, open cards, safety rules
CONTRIBUTING.md                          card and ownership rules for other agents
TASKS.md                                 the task board and live wiring facts
skills/parallel-delivery/SKILL.md        vendored workflow skill for parallel cards
tools/new_project.sh                     legacy helper that copies a UEFN project folder layout
```

## Quick start

The live project is already built and wired. To work on it:

1. Open `ReloadRumble_Built` in UEFN from the path above. The map is `ReloadRumble_Built`.
2. Read [HANDOFF.md](HANDOFF.md) for the MCP commands. The short version:
   - `bun tools/uefn_mcp.js info` checks the live project.
   - `bun tools/uefn_mcp.js write` copies the repo `Verse/` files into the live project.
   - `bun tools/uefn_mcp.js build` compiles the Verse code and prints diagnostics.
   - `bun tools/uefn_mcp.js validate` validates the map and GameFeatureData.
   - `bun tools/uefn_mcp.js session start` starts a play-test session; `session log` (or `verse`) reads the Verse output; `session stop` ends it.
3. The devices are already placed and wired on `RR_Game`, and the arena props are set on `RR_Arena`. The full tables are in [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md).
4. Click **Launch Session** (or run the MCP `session start` command). The yard builds around you.
5. Playtest with 3 players, then publish. See [docs/ARENA_AND_PUBLISH.md](docs/ARENA_AND_PUBLISH.md).

To rebuild the map by hand instead, follow the fallback steps in [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md).

## Tuning (Details panel of `RR_Game`)

| Setting | Default | Effect |
| --- | --- | --- |
| EliminationsToWin | 15 | Kills needed to win |
| MatchLengthSeconds | 480 | Match cap (also keep the Timer duration at 480) |
| SpawnProtectionSeconds | 2.0 | Invulnerable time after spawn |
| Tier2Kills | 3 | Kills for tier 2 |
| Tier3Kills | 6 | Kills for tier 3 |
| Tier4Kills | 9 | Kills for tier 4 |
| Tier5Kills | 12 | Kills for tier 5 |
| CatchUpKills | 6 | Kills behind the leader that set your spawn gun. 0 = off |
| EventsEnabled | true | Turn Yard Events on or off |
| FirstEventSeconds | 45 | Time to the first event |
| EventGapSeconds | 75 | Time between events |
| GoldenGunSeconds | 20 | Length of Golden Gun |
| DoubleReloadSeconds | 30 | Length of Double Reload |

Keep the tier values below `EliminationsToWin`.

## Important

- The live project is compiled and validated. `BuildAll` returns no diagnostics; validation is 2 checked, 2 valid, 0 invalid, 1 known UEFN 44.00 internal `@editable` warning (above) that does not stop the session.
- The repo `Verse/` files are the source of truth. Sync them to the live project with `tools/uefn_mcp.js` before building.
- A UEFN map file (`.umap`) can only be made in the editor. The live map exists; the course is code.
- The live session booted with the arena at 74/74 and no wiring warnings. A full 3-player match has not been run yet.
- Known limits: the north deck lines up with the north ramp; the south-west and north-west decks are 30 degrees off the west and east ramps, so aim left or right for a ramp. The wall ring is sealed by overlapping containers. The Timer's classic duration option only offers presets, so 480 is stored on the actor `duration` property. See [docs/LEVEL_DESIGN_SPEC.md](docs/LEVEL_DESIGN_SPEC.md) and [TASKS.md](TASKS.md) for the full list.
- Rules for other agents: [CONTRIBUTING.md](CONTRIBUTING.md). Do not touch RapidHub. Do not create or delete the live UEFN project.
