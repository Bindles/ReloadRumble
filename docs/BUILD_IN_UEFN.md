# Build and run RELOAD RUMBLE in UEFN

The live project is already built and wired. Use the live path first. The manual UEFN steps are kept as a fallback.

## Live project (primary path)

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| GameFeatureData | `/fd151410-25c8-423e-8388-58c1fba598bf/GameFeatureData` |
| Template | UEFN FirstIsland |
| MCP base | `http://127.0.0.1:8000/mcp` |
| Source | [github.com/Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble) |

Current state: the last live build (2026-12-15) compiled with no diagnostics (`BuildAll` returned `[]`), validated 2 checked / 2 valid / 0 invalid / 1 known UEFN 44.00 warning (below), and logged `RR ARENA: 74/74 props placed. Course ready.`, the two table lines and `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings. The repo now has the 1.1 code: 80 props, lane guides, HOT ZONE, Solo Lab, recap/rematch, career and onboarding. The UEFN MCP is offline (retried 2026-12-16: unreachable), so the 1.1 code is **compile pending** and not live. A live 3-player match is not verified yet.

Verified live in a solo session: spawn on a deck facing the center with full health and shield, a 10 m walk, the event banners (`YARD EVENT INCOMING`, `DOUBLE RELOAD`, `GOLDEN GUN`, `EVENT OVER`), the clock warnings (`ONE MINUTE LEFT`, `30 SECONDS LEFT`, `10 SECONDS LEFT`), the draw (`TIME UP DRAW`), a ramp climb from Z 85 to Z 205 on the platform, and a straight walk from the north deck up the north ramp (Z 112.8 → 205.2).

### Sync, build and test with the MCP tool

The repo `Verse/ReloadRumble/*.verse` files are the source of truth. The Bun client [tools/uefn_mcp.js](../tools/uefn_mcp.js) (see [HANDOFF.md](../HANDOFF.md)) copies them to the live project and drives the editor over MCP (`MCP_URL`, default `http://127.0.0.1:8000/mcp`):

```sh
bun tools/uefn_mcp.js info       # live project, content root and map
bun tools/uefn_mcp.js write      # copy repo Verse files into the live project
bun tools/uefn_mcp.js build      # BuildAll + diagnostics
bun tools/uefn_mcp.js validate   # validate GameFeatureData and map
bun tools/uefn_mcp.js session start   # start a session
bun tools/uefn_mcp.js verse           # read the latest-run Verse output (--all for history)
bun tools/smoke.js --dry-run          # repo checks; no UEFN
bun tools/smoke.js                    # live: start, check 80/80, stop (needs the MCP)
```

Other commands (`devices`, `setprops`, `place`) and their arguments are documented in [HANDOFF.md](../HANDOFF.md). Do not create or delete the live UEFN project. RapidHub is off limits.

### One-command smoke test

`bun tools/smoke.js --dry-run` checks the repo counts, docs, site and map without UEFN. `bun tools/smoke.js` starts a session, waits for `RR ARENA: 80/80 props placed. Course ready.` and `RELOAD RUMBLE started. First to 15 eliminations.`, then stops the session. It needs the MCP. If the MCP is down, it prints a clear error and exits non-zero.

### The known validation warning

UEFN 44.00 logs `Override not permitted by the Verse access specifier (Internal)` once for each `@editable` field that has a value set and no explicit access specifier. This is a reported UEFN 44.00 editor bug, not a map error. The last live session proves the values apply (74/74 props, game starts, no wiring warnings). The 1.1 code is compile pending; after the next build expect 80/80. Do not remove the `@editable` overrides or "fix" the map to clear it.

## Live wiring summary

The live map already has these actors (details and option values in the tables below):

- `RR_Arena` at (0, 0, 0), with the 5 PPID prop assets and Z tuning from [docs/MAP_COURSE.md](MAP_COURSE.md).
- `RR_Game` at (0, 0, -500), wired to all 7 device fields.
- `Spawn_1` .. `Spawn_6` at Z = 10 on the 3 decks, `EnabledDuringPhase = Always`, each pad at `radial - 160` degrees; the paired start actor is a child and follows at `radial - 10`.
- `Granter_T1` .. `Granter_T5`, `LoadoutRemover`, `HUD_Board`, `HUD_Event`, `MatchTimer`, `EndGame` at Z = -500.
- `IslandSettings0` with the island settings below.
- `YardFloor_ix_iy` x169 floor tiles (`SM_FORT_Floors_Generic_BasicTile_C`, 512 cm spacing, top at Z = 8). The FirstIsland template mall, shooting range and template devices were removed.
- The six `LaneGuide` plates are runtime props in the repo 1.1 table; the last live build has no lane guides. The 1.1 fields (`HotZoneSeconds`, `PracticeMode`, `PracticeTier`, `RematchEnabled`, `RematchDelaySeconds`) are not set on the live device yet.

## Manual UEFN path (fallback)

Use this only if you rebuild the map from scratch or want to register a new project by hand. Time: about 20 minutes. You need UEFN 44.00 and 3 Fortnite accounts for a full match test.

### 1. Create the project (fallback only)

1. Open UEFN from the Epic Games Launcher.
2. In the Project Browser, click **Island Templates** -> **FirstIsland** (the live project uses FirstIsland). Name it `ReloadRumble_Built`. Use only letters, numbers and `_`. No spaces.
3. Click **Create**. Save the map. The live map is named `ReloadRumble_Built`.
4. Clear the template mall and shooting range inside the arena footprint, or use the live project instead.

The legacy helper `tools/new_project.sh` copies a UEFN project folder layout. It is not the primary path and is kept only as history.

### 2. Add the Verse devices

1. In UEFN, go to **Verse > Verse Explorer**.
2. Right-click the project name -> **Add new Verse file to project**.
3. Pick the **Verse Device** template. Set **Device Name** to `reload_rumble_device`. Click **Create**.
4. Paste `Verse/ReloadRumble/reload_rumble.verse` into the file. Save.
5. Add a second Verse device named `rr_arena_device` and paste `Verse/ReloadRumble/rr_arena.verse`. Save.
6. Go to **Verse > Build Verse Code** and wait for a clean build.

On start, the Output Log shows `RELOAD RUMBLE started. First to 15 eliminations.` and `RR ARENA: 80/80 props placed. Course ready.` (the last live build printed 74/74).

### 3. Place the devices

Drag each device from the Content Drawer (`Fortnite > Devices`) into the level. Put the logic devices under the floor (the live map puts them at Z = -500). The 6 spawners go on the decks.

#### Player Spawners - 6

| Device | Name | Settings |
| --- | --- | --- |
| Player Spawner | `Spawn_1` ... `Spawn_6` | Enabled During Phase = Always. Leave the rest at default. |

Place 2 pads on each of the 3 decks at Z = 10. Coordinates are in [docs/MAP_COURSE.md](MAP_COURSE.md) and [assets/map_course.svg](../assets/map_course.svg). Each pad creates a paired `FortPlayerStartCreative` actor. Set each pad to `radial - 160` degrees. The paired start actor is a child and follows at `radial - 10`; the player spawns at `radial`, facing the center. Do not rotate the start actor separately.

#### Item Granters - 5

Each granter holds **one** weapon in its Pickup Item List. Keep the order. This is the weapon ladder.

| Device | Name | Item (live item definition) |
| --- | --- | --- |
| Item Granter | `Granter_T1` | `WID_Pistol_SemiAuto_Athena_C_Ore_T02` (Common Pistol) |
| Item Granter | `Granter_T2` | `WID_SMG_Compact_Athena_UC` (Uncommon SMG) |
| Item Granter | `Granter_T3` | `WID_Shotgun_SemiAuto_Athena_R_Ore_T03` (Rare Tactical Shotgun) |
| Item Granter | `Granter_T4` | `WID_Assault_Auto_Athena_VR_Ore_T03` (Epic Assault Rifle) |
| Item Granter | `Granter_T5` | `WID_Shotgun_Heavy_Athena_SR` (Legendary Pump Shotgun) |

Live options on each granter: `ItemCount = 1`, `GrantOnCycle = False`, `GrantWhileOffline = False`, `bEquipGrantedItem = True`. `OnGrantAction` stays at the default `Clear Inventory`; `GrantCondition` stays at the default `Always`.

#### Item Remover - 1

| Device | Name | Settings |
| --- | --- | --- |
| Item Remover | `LoadoutRemover` | `AffectedItems = All Items` (the picker label is ALL OBJECTS). Leave the rest at default. |

This clears the old gun before the reload grant. Without it, players collect duplicate guns.

#### HUD Messages - 2

Both devices are global. They use different layers, so both stay on screen.

| Device | Name | Settings |
| --- | --- | --- |
| HUD Message | `HUD_Board` | Recipient = All (default). Show for Duration = Timed. Display Time = 3.0. Placement = Custom. Screen Anchor = Top Right. Layer = 1. Play Sound = None. |
| HUD Message | `HUD_Event` | Recipient = All (default). Show for Duration = Timed. Display Time = 3.0. Placement = Custom. Screen Anchor = Center. Layer = 2. Play Sound = Message - Important (default). |

Verse sets the display time on every call. **The two layers must be different.** Only one message per layer is visible at a time. The board uses 1 and the banner uses 2.

#### Timer - 1

| Option | Live value |
| --- | --- |
| Duration (`duration` actor property) | 480 |
| Timer Name | `MATCH TIME` |
| Timer Running Text | `MATCH TIME` |
| Auto Start (`StartAtGameStart`) | No |
| Can Interact | No |
| Count Down | Yes (`CountDownDirection = Count Down`) |
| Display Time In | Minutes and Seconds |
| Show on HUD | Yes |

Note: the Timer's classic `Duration` option only offers presets (5 minutes, 10 minutes, ...; there is no 480 s preset in UEFN 44). The live map stores 480 on the actor's `duration` property. If it is reset to a preset, set `duration` back to 480. Verse's `MatchLengthSeconds = 480` is the actual match clock; the Timer is the visible clock.

#### End Game - 1

| Device | Name | Settings |
| --- | --- | --- |
| End Game | `EndGame` | Defaults: What To End = End Game, Winning Team = Winning Team, Activating Team = Any, Post Game Type = Classic, Enabled at Game Start = True. |

There is no `No` value for Activating Team in UEFN 44. `Any` is correct because Verse calls `EndGameDevice.Activate(Player)`.

### 4. Place and wire the Verse devices

1. Build the Verse code (step 2).
2. Drag `rr_arena_device` into the level at **0, 0, 0** and rename it `RR_Arena`. Set its prop assets and tuning (see [docs/MAP_COURSE.md](MAP_COURSE.md)).
3. Drag `reload_rumble_device` into the level at **0, 0, -500** and rename it `RR_Game`. In the **Details** panel, fill these fields:

| Field | Value |
| --- | --- |
| Spawners | 6 elements: `Spawn_1` ... `Spawn_6` |
| LoadoutGranters | 5 elements, in order: `Granter_T1` ... `Granter_T5` |
| LoadoutRemover | `LoadoutRemover` |
| BoardHud | `HUD_Board` |
| EventHud | `HUD_Event` |
| MatchTimer | `MatchTimer` |
| EndGameDevice | `EndGame` |

For an array field, click **+** for each element, then pick the device.

### 5. Island Settings

Select **IslandSettings0** in the Outliner. Live values:

#### Mode.Structure

| Option | Value |
| --- | --- |
| Max Players | 3 |
| Teams | 3 (`(TeamType=TeamIndex,TeamIndex=3)`) |
| Team Size | Solos (1) |
| Total Rounds | 1 |

3 teams of 1 means no two players can be teammates. All three are enemies.

#### Mode.GameStart

| Option | Value |
| --- | --- |
| Auto Start | 30.0 seconds |
| Game Start Countdown | 3.0 seconds |
| Force Start at Max Players | On |
| Force Start Delay | 30 seconds |
| Game Start Sound | Off (default) |

#### Mode.MatchmakingSettings

| Option | Value |
| --- | --- |
| Join in Progress Behavior | Spawn Immediately |

#### Mode.Spawning

| Option | Value |
| --- | --- |
| Spawn Location | Spawn Pads |
| Spawn Pad Selection | Random |
| Respawn Type | Individual (`RespawnWaveType = None`) |
| Respawn Time | 3.0 seconds |
| Spawn Immunity Time | 2.0 seconds |
| Override Spawn Immunity Time | On |
| Only Allow Respawn if Spawn Pads Found | On |
| Spawn Limit | blank (no cap / infinite) |

#### Mode.Eliminations

| Option | Value |
| --- | --- |
| Down But Not Out | Off |
| Eliminated Player's Items | Delete (`DropAllItemsOverride = ForceDestroy`) |
| Other elimination options | default |

#### Player.Inventory

| Option | Value |
| --- | --- |
| Allow Item Drop | Off |

#### Mode.Scoring

| Option | Value |
| --- | --- |
| Show Individual Scores | Off |

#### Player.BuildMode and World.Harvesting

| Option | Value |
| --- | --- |
| Allow Building | None (off) |
| Building Can Destroy Environment | Off |
| Harvest Rate Multiplier | 0.0 |
| Disable Harvest Slot | On |
| Fall Damage | Off (default) |

If your build does not show one of these options, skip it. None of them break the Verse code.

### 6. Build the course

The course is code. One table in `rr_arena.verse` holds every placement. The live prop picks are playset prop item definitions under `/CR_Legacy/Playsets/PlaysetProps/`:

| Field | Live asset (PPID) | Source prop | Size (cm) |
| --- | --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | `Apollo_Barn_Roof_Metal_Floor` | 512 x 512 x 16 |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | `SM_FloorBigRampSplit_02` | 512 x 512 x 208 |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | `CP_OilRig_Tower` | 558.5 x 558.5 x 770.7 |

Live tuning: `WallYawOffset = 0`, `WallCenterZ = 0`, `PlatformCenterZ = 120`, `RampCenterZ = -72`, `CoverCenterZ = 0`, `DeckCenterZ = 2`, `TowerCenterZ = 0`. The last live build has seven `Build*` switches true; repo 1.1 adds `BuildLaneGuides`. Every PPID path is `/CR_Legacy/Playsets/PlaysetProps/<name>.<name>`.

The arena floor in the live map is a 13 x 13 grid of `SM_FORT_Floors_Generic_BasicTile_C` actors (`YardFloor_ix_iy`) at 512 cm spacing, Z = 0, top Z = 8, covering the arena. `GridPlane1` .. `GridPlane4` stay under it. The template mall, range and template devices were removed.

Click **Launch Session**. The Output Log shows:

```
RR ARENA: 80/80 props placed. Course ready.
RR ARENA: table: 40 wall, 9 platform, 4 ramp.
RR ARENA: table: 3 deck, 9 cover, 6 edge, 3 tower.
RR ARENA: table: 6 lane guide.
RELOAD RUMBLE started. First to 15 eliminations.
```

The last live build printed `74/74`; the 1.1 table is compile pending.

Full layout, counts, the placement table and tuning: [docs/MAP_COURSE.md](MAP_COURSE.md). Top-down plan: [assets/map_course.svg](../assets/map_course.svg). Spec: [docs/LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md).

If you would rather build the arena by hand, [docs/ARENA_AND_PUBLISH.md](ARENA_AND_PUBLISH.md) keeps the older 60 m plan as a fallback.

### 7. Playtest

The full acceptance checklist is in [docs/PLAYTEST.md](PLAYTEST.md).

1. Click **Launch Session**.
2. Check the first spawn: the board shows `SCORE <name> 0 TO 15` in the top right, the banner shows `FIRST TO 15 EVERY KILL RELOADS YOU TIER UP EVERY 3 KILLS`, and the player holds a pistol.
3. Use a second client (or a friend on a second account) for a kill test:
   - Banner: `<Killer> ELIMINATED <Victim> 1/15 TIER 1/5 PISTOL RELOADED`. The first kill adds `FIRST BLOOD`.
   - Killer: full health and shield, fresh gun.
   - Victim: respawns at a random pad after 3 seconds.
   - Board: both scores update.
   - At 3 kills: the banner shows tier 2, `SMG`, and the player holds an SMG.
   - Kill the player who last killed you: the banner shows `REVENGE ...`.
   - Get 3 kills in a row without dying: `... IS ON FIRE 3 IN A ROW` shows after the kill banner.
4. Set `MatchLengthSeconds` to 60 and the Timer duration to 60 to test the end:
   - Unique leader: winner screen, recap, then the rematch after 8 seconds. With `RematchEnabled = false`, the recap holds for 3.5 seconds and the End Game device fires 3.5 seconds later.
   - Tie: `OVERTIME`, next kill wins. If nobody scores for 2 minutes, the match ends as a draw.
5. Set `MatchLengthSeconds` and the Timer duration back to 480.
6. Catch-up test: play until one player has 9 kills, then join with a new account. The new player should hold the tier 2 SMG, see the catch-up banner, and show 0 on the board. Their score must not change.
7. Event test: set `FirstEventSeconds` to 10 and `EventGapSeconds` to 25, then launch. After 7 seconds the banner shows `YARD EVENT INCOMING`; at 10 seconds the event starts (`GOLDEN GUN ...`, `DOUBLE RELOAD ...` or `HOT ZONE ...`).
   - Golden Gun: every player holds the top gun for 20 seconds, then gets their tier gun back.
   - Double Reload: a kill adds 2 to the score.
   Set `FirstEventSeconds` back to 45 and `EventGapSeconds` back to 75.
8. HOT ZONE: set `FirstEventSeconds = 10`; wait for the HOT ZONE banner. Kill on the platform: score +2. Kill off the platform: score +1. Set `FirstEventSeconds` back to 45.
9. Solo Lab: set `PracticeMode = true` and `PracticeTier = 4`; launch. The board shows a practice banner with tier 5 and `NO TIMER`; no timer or events; the player holds the pump. Set `PracticeMode` back to false.
10. Recap and rematch: finish a match. The recap shows score, best streak, revenges and max tier. After 8 seconds the scores reset and the timer restarts. Set `RematchEnabled = false` to test the End Game path.
11. Career: 6 seconds into the next match, the `CAREER` line shows the session wins, kills and best streak.
12. Lane guides: walk from the south-west and north-west decks. The red path leads to the west and east ramps.
13. Onboarding: the match-start banner includes `TIER UP EVERY 3 KILLS`; the `RAMP AHEAD` banner shows at 10 seconds.
14. Game feel: take damage below 30% health; `LOW HEALTH FIND COVER` shows once per spawn. The leader banner shows when the top score moves.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Player has no gun | `Spawners` or `LoadoutGranters` is empty or out of order. Check the arrays in the Details panel. On each granter, check the Pickup Item List holds the right weapon and `bEquipGrantedItem = True`. |
| HUD is blank | Check both HUD devices are wired, Recipient = All, and `HUD_Board` and `HUD_Event` have different Layers (1 and 2). |
| Board and banner replace each other | Both devices are on the same Layer. Set the board to 1 and the banner to 2. |
| Kills do not count | The spawn event did not fire. Check that the 6 spawners are enabled (Enabled During Phase = Always) and placed. |
| Players stay eliminated | Respawn Time must be 3.0. Check Only Allow Respawn if Spawn Pads Found = On. Verse also force-spawns after 6 seconds as a fallback. |
| Two guns after a kill | `LoadoutRemover` missing, or `AffectedItems` is not All Items. |
| Match does not end | `EndGameDevice` is not wired, or `MatchLengthSeconds` is very large. The Timer device is only the visible clock. |
| Match ends at once | `MatchLengthSeconds` is 0 or very small. |
| Tier never reaches 5 | `Tier5Kills` must be below `EliminationsToWin`. |
| Names show as "Anonymous" | The name is a message value in Verse. It shows correctly in the HUD. Logs always show Anonymous; that is normal. |
| Validation shows `Override not permitted by the Verse access specifier (Internal)` | Known UEFN 44.00 bug for internal `@editable` fields. It did not stop the live session. Leave the overrides in place. |
| `80/80` is not in the log | The 1.1 table is not compiled or a lane guide failed. Check the build diagnostics and the table count. The last live build prints 74/74. |
| Lane guides are missing | The six `LaneGuide` plates are runtime props; compile the 1.1 code and check `BuildLaneGuides = true`. |
| Practice mode still has a timer | `PracticeMode` is false, or the Timer device was started by the island. Set `PracticeMode = true` and check the Timer `StartAtGameStart = False`. |
| Rematch does not start | `RematchEnabled` is false, or the match ended through the End Game device. Set it true and wait `RematchDelaySeconds`. |

## Notes and known limits

- The Verse device draws all logic. You can change the rules in its Details panel without editing code.
- To make the match shorter for events, change `EliminationsToWin` to 10 and `Tier5Kills` to 8. Also change the Timer duration and `MatchLengthSeconds`.
- The Timer device is the visible match clock. The Verse clock (`MatchLengthSeconds`) uses the same length. Keep them equal.
- `HUD_Event` already plays the default `Message - Important` stinger. Keep it short; it plays on every banner.
- Catch-up: a player more than `CatchUpKills` behind the leader spawns with the gun for `CatchUpKills` behind. A short banner shows on spawn. The score does not change. Set `CatchUpKills` to 0 to turn it off.
- Catch-up tuning: use 4 to 6 for a fair boost. A small gap gives the top guns. The floor follows the current leader.
- The container wall ring is sealed: 5 containers per side at 520 cm spacing, with a 595.5 cm container, so every joint overlaps. There are no wall seams to check.
- The 3 decks sit at 90, 210 and 330 degrees; the 4 ramps sit at 0, 90, 180 and 270 degrees. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30 degrees off the west and east ramps; six lane-guide plates paint a red path to the nearest ramp. The ramps are reachable from every lane.
- The 1.1 code is compile pending. The last live build was 74/74; the repo has 80 props and the new features. Do not claim the 1.1 code is live.
- Solo Lab has no AI targets. It is a no-timer, no-events warm-up with a chosen tier. Add a Guard Spawner in UEFN for targets.
- Career stats are session-only. Rematch is same-session; the island does not reload.
- The six lane guides are runtime props; the last live build has no lane guides.
- The full 3-player match (kills, respawn, loadout swap, catch-up, revenge, streak, overtime, win-vs-draw, late join) is still an open playtest item.
- Other agents: read [HANDOFF.md](../HANDOFF.md), [CONTRIBUTING.md](../CONTRIBUTING.md) and [TASKS.md](../TASKS.md) before editing. Do not edit RapidHub. Do not create or delete the live project.
