# Shatter Yard - level design spec

Shatter Yard is the arena for **Reload Rumble**, a 3-player free-for-all in UEFN. This spec is the design contract for the live map `ReloadRumble_Built`. It quotes the live project, the Verse source and the task board. The placement table in `Verse/ReloadRumble/rr_arena.verse` is the single source of truth for the 74 props.

Live project: `ReloadRumble_Built` at `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built`. Content root `fd151410-25c8-423e-8388-58c1fba598bf`. Map `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built`. Template: UEFN FirstIsland.

## 1. Overview and pillars

Shatter Yard is a 51 m octagon yard cut into 3 equal lanes. Three players start on three spawn decks 120 degrees apart. A raised reload platform sits in the middle. Cover rings the platform, and a low route runs between the cover and the wall.

The mode is built around one idea: **every kill reloads you**. A kill restores full health and shield and grants a fresh copy of your current-tier weapon. The arena must make that loop fast to read and fair to enter from any lane.

Design pillars:

1. **Three equal starts.** The 3 decks are the same distance from the center, so no player starts closer to the high ground. The 120 degree symmetry is exact.
2. **One readable high ground.** The center platform is 120 cm above the floor. A ramp is the reliable way up. The platform rewards the middle but is open from 4 sides, so it cannot be held for free.
3. **A low route that matters.** The band between the cover ring and the wall is the flank route. Edge cover at 2100 cm gives it corner cover and pockets.
4. **Sightlines with breaks.** Three towers at 1650 cm sit between the spawn lanes and block the view from the center down each lane. The middle cannot watch the whole outer band for free.
5. **No dead space.** Cover sits on a ring, not in the middle, so the platform stays open and the ring stays busy. Edge cover fills the outer band that would otherwise be empty.
6. **One table, one plan.** Every prop is one row in `Placements`. The builder loops over the rows. There is no second list of X/Y positions in the code, so the code and the plan cannot disagree.

The map plan is in [assets/map_course.svg](../assets/map_course.svg). The course walkthrough is in [docs/MAP_COURSE.md](MAP_COURSE.md).

## 2. Mode rules

These rules come from `Verse/ReloadRumble/reload_rumble.verse` and the live `RR_Game` fields. Do not change them in the spec without changing the Verse source.

- **Players:** 3, free for all. Island teams: 3 teams of 1 (Solos).
- **Win condition:** first to **15 eliminations**. `EliminationsToWin = 15`.
- **Match cap:** **480 seconds** (8 minutes). `MatchLengthSeconds = 480`.
- **Reload:** every elimination sets the killer to full health and full shield and grants a fresh weapon at the killer's current tier. The old weapon is removed first by `LoadoutRemover`.
- **Weapon ladder:** 5 tiers. Tier 1 at 0 kills, tier 2 at 3, tier 3 at 6, tier 4 at 9, tier 5 at 12. `Tier2Kills = 3`, `Tier3Kills = 6`, `Tier4Kills = 9`, `Tier5Kills = 12`.
- **Catch-up:** if a player is more than 6 kills behind the leader, they spawn with the gun for 6 kills behind. A short `CATCH-UP` banner shows. The score does not change. `CatchUpKills = 6`.
- **Spawn protection:** 2 seconds of invulnerability after spawn. `SpawnProtectionSeconds = 2`.
- **Respawn:** individual respawn after 3 seconds. The island setting is `RespawnTime = 3.0`, `RespawnWaveType = None` (Individual), `SpawnLimit` blank (no cap).
- **Yard Events:** enabled. The first event starts at 45 seconds, then one every 75 seconds after the previous event ends. `EventsEnabled = true`, `FirstEventSeconds = 45`, `EventGapSeconds = 75`.
  - **Golden Gun:** every player gets the top gun for 20 seconds. `GoldenGunSeconds = 20`.
  - **Double Reload:** every kill counts 2 for 30 seconds. `DoubleReloadSeconds = 30`.
  - A `YARD EVENT INCOMING` banner shows 3 seconds before the event starts.
- **Overtime:** if time expires with a tie, the next elimination wins. If nobody scores for 2 more minutes, the top score wins. A still-tied match is a draw.
- **Last standing:** if a match that had 2 or more players drops to 1 player, that player wins.
- **Callouts:** first blood, match point, revenge, kill streak at 3 or more, 60/30/10 second warnings, player-left banner, win banner with the match-best streak.
- **Respawn safety net:** if the island does not bring a player back, Verse force-spawns them after 6 seconds.

## 3. Map geometry and dimensions

All distances are centimeters from the `RR_Arena` device at (0, 0, 0). Yaw is degrees counter-clockwise, with 0 on +X.

| Element | Dimension / position |
| --- | --- |
| Yard shape | Regular octagon, 8 equal sides |
| Wall midpoint radius | 2587 cm |
| Side length | 2143 cm |
| Inside span | About 51 m across |
| Wall ring | 8 sides x 5 containers = 40 wall rows |
| Wall prop | Shipping container, 595.5 x 242.5 x 293.4 cm, base pivot |
| Center platform | 3 x 3 plates, 350 cm between plate centers, 120 cm above the floor |
| Platform footprint | About 12.1 m across (1212 cm: 700 cm center span + 512 cm plate) |
| Ramps | 4, at 0, 90, 180 and 270 degrees, one on each platform edge |
| Spawn decks | 3 plates at 1900 cm out, at 90, 210 and 330 degrees |
| Cover ring | 9 containers at 1250 cm out, with the 4 ramp mouths open |
| Edge cover | 6 containers at 2100 cm out, at the gaps between decks |
| Towers | 3 at 1650 cm out, at 30, 150 and 270 degrees |

Vertical layout on the live map:

- The yard floor is a 13 x 13 grid of `SM_FORT_Floors_Generic_BasicTile_C` actors named `YardFloor_ix_iy`. Tiles are 512 cm apart, centers from -3072 to 3072 on X and Y, at Z = 0. The top surface is **Z = 8**. The grid covers +/-3328 cm, well past the wall ring at 2587 cm.
- `RR_Arena` sits at Z = 0. Wall container bases sit at Z = 0 (8 cm into the floor; top at Z = 293.4). Cover and tower bases sit at Z = 0. Deck plate tops sit at Z = 10. The center platform top sits at Z = 128. Ramp tops sit at Z = 128. The platform is 120 cm above the floor.
- The 6 spawn pads sit at Z = 10, on the deck plate tops. Each pad has a paired `FortPlayerStartCreative` actor.
- The logic devices (`RR_Game`, the 5 granters, the remover, both HUDs, the timer and the end game) sit at Z = -500, under the floor.

The template FirstIsland mall, shooting range, target dummies, billboards, lights, template spawn pad, template Item Granter, template HUD Controller, template Score Manager, template Audio Player, template Verse device and Barrier were removed (82 actors). `GridPlane1` .. `GridPlane4` are kept under the floor. Only the grid planes, island settings, the 6 paired player starts, the floor grid and the Reload Rumble objects remain.

## 4. Placements table and counts

The builder reads one table, `Placements`, in `Verse/ReloadRumble/rr_arena.verse`. One row is one prop:

```verse
placement{Part := arena_part.Wall, X := 2587.0, Y := -1040.0, Yaw := 90.0}
```

| Field | Meaning |
| --- | --- |
| `Part` | `Wall`, `PlatformPlate`, `Deck`, `Ramp`, `Cover`, `EdgeCover` or `Tower`. It picks the asset, the Z height and the on/off switch. |
| `X`, `Y` | Position in cm from the device |
| `Yaw` | Facing in degrees, counter-clockwise, with 0 on +X |
| `Pitch` | Tilt in degrees. 0 for every row. |

The table has **74 rows** in total:

| Part | Rows |
| --- | --- |
| Wall | 40 |
| PlatformPlate | 9 |
| Deck | 3 |
| Ramp | 4 |
| Cover | 9 |
| EdgeCover | 6 |
| Tower | 3 |
| **Total** | **74** |

The seven part counts sum to 74. The wall ring is 8 sides x 5 containers. The platform is 3 x 3 plates. The cover ring is 9 props on the 1250 cm ring, with the 4 ramp mouths open. The edge cover is 6 props at the deck gaps. There is no separate rim wall; the container ring is the wall.

The table sets spacing, not prop size: 520 cm between wall containers and 350 cm between platform plates. The builder does not scale a prop. The container is 595.5 cm long, so the 520 cm rows overlap by about 75.5 cm at every joint. The ring is sealed; there are no seams to slip through.

At match start the log quotes the table:

```
RR ARENA: 74/74 props placed. Course ready.
RR ARENA: table: 40 wall, 9 platform, 4 ramp.
RR ARENA: table: 3 deck, 9 cover, 6 edge, 3 tower.
```

If the first number is not 74, one prop failed to spawn. Read the warning above it. If the table counts do not match this page, check the table first.

## 5. Spawn pads and decks

There are 3 spawn decks, one per player, 120 degrees apart. Each deck has 2 Player Spawner pads, so a player has a second pad on the same deck. The 6 pads are `Spawn_1` .. `Spawn_6`.

| Deck | Deck centre (X, Y) | Pad 1 (X, Y) | Pad 2 (X, Y) |
| --- | --- | --- | --- |
| East, 90 degrees | (0, 1900) | (-150, 1900) | (150, 1900) |
| South west, 210 degrees | (-1645, -950) | (-1570, -1080) | (-1720, -820) |
| North west, 330 degrees | (1645, -950) | (1720, -820) | (1570, -1080) |

All 6 pads are at Z = 10. Each pad has a paired `FortPlayerStartCreative` actor. The pads use `EnabledDuringPhase = Always`; the other options are default.

Spawn facing:

- Each pad is set to `radial-to-center - 160` degrees. The paired `FortPlayerStartCreative` is a child of the pad and follows at `radial - 10` (relative yaw 150); the player spawns at `radial` (start yaw + 10), facing the arena center. Do not rotate the start actor separately.
- Measured live: pad 5 (1720, -820) spawns the player at yaw 154.5; pad 1 (-150, 1900) spawns at yaw 274.5. Both look straight at the center.
- The pads and start actors are external actor packages. Save them with `unreal.EditorLoadingAndSavingUtils.save_packages(pkgs, False)`; `save_current_level()` alone does not save their transforms.

Deck geometry:

- The deck plate is the `PlateAsset` (512 x 512 x 16 cm). `DeckCenterZ = 2`, so the plate top is Z = 10 and the pads sit on it.
- Each pad is 150 cm from the deck center along the deck's long axis, so both pads sit inside the 512 cm plate.
- The island uses `SpawnLocation = SpawnPads` and `SpawnPadSelection = Random`.
- The deck-to-deck line is open, about 33 m. Spawn protection covers the first 2 seconds, so a deck is not a free kill. The low route under the line is the way to break a player who holds it.
- The 3 decks sit at 90, 210 and 330 degrees; the 4 ramps sit at 0, 90, 180 and 270 degrees. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30 degrees off the west and east ramps, so aim left or right for a ramp. Every lane can reach a ramp in a few steps.

## 6. Prop assets and art direction

All five assets are playset prop item definitions under `/CR_Legacy/Playsets/PlaysetProps/`. Each refPath is `<folder>/<name>.<name>`.

| Field | Asset (PPID) | Source prop | Size (cm, X x Y x Z) |
| --- | --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | `Apollo_Barn_Roof_Metal_Floor` | 512 x 512 x 16 |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | `SM_FloorBigRampSplit_02` | 512 x 512 x 208 |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | `CP_OilRig_Tower` | 558.5 x 558.5 x 770.7 |

Tuning on the live `RR_Arena`:

| Field | Value | Why |
| --- | --- | --- |
| `WallYawOffset` | 0 | The container is long along local X, so the table yaw already turns it along the wall |
| `WallCenterZ` | 0 | The container pivots at its base; the base sits at Z = 0 |
| `PlatformCenterZ` | 120 | The platform top is Z = 128, 120 cm above the floor |
| `RampCenterZ` | -72 | The ramp's high edge top is Z = 128, flush with the platform |
| `CoverCenterZ` | 0 | The container pivots at its base |
| `DeckCenterZ` | 2 | The deck plate top is Z = 10, level with the pads |
| `TowerCenterZ` | 0 | The tower pivots at its base |

All seven `Build*` switches are true: `BuildWalls`, `BuildCenter`, `BuildRamps`, `BuildSpawnDecks`, `BuildCover`, `BuildEdgeCover`, `BuildTowers`.

Art direction: the yard is a hard, industrial yard. The shipping container is the wall, the low cover and the edge cover; it reads as a solid block and gives the ring a single material. The barn roof metal floor is a solid red tile plate, so the platform and decks are visibly walkable. The oil rig tower is the tall sightline blocker. The floor grid uses the same family of Fortnite floor tiles, so the yard reads as one built place rather than props on a blank plane.

Prop notes:

- The wall container is 595.5 cm long with 520 cm between row centers, so adjacent containers overlap by about 75.5 cm. The ring is sealed at every joint and corner. There are no seams.
- The platform plate is 512 x 512 x 16 cm with its origin on its local -Y edge, so the mesh spans local Y 0..512. Centered rows use Y = center - 256.
- The cover container is 293.4 cm tall, so it is low cover you can stand behind, not a wall. The tower is 770.7 cm tall and blocks the lane sightline.
- The ramp is 512 x 512 x 208 cm with its origin on the low edge. Its high edge top is 200 cm above the actor. `RampCenterZ = -72` puts the high edge at Z = 128. The visible ramp starts where the wedge meets the floor at Z = 8 (about 217 cm from its low edge) and rises 120 cm over 295 cm.
- The builder does not scale props. If an asset is replaced, pick one close to the listed size or the spacing will open gaps.

## 7. Device manifest and wiring

All Verse devices are in the live map. The logic devices are at Z = -500, under the floor.

| Device | Class | Count | Placement |
| --- | --- | --- | --- |
| `RR_Arena` | `rr_arena_device` | 1 | (0, 0, 0) |
| `RR_Game` | `reload_rumble_device` | 1 | (0, 0, -500) |
| `Spawn_1` .. `Spawn_6` | Player Spawner | 6 | Deck pads, Z = 10 |
| `Granter_T1` .. `Granter_T5` | Item Granter | 5 | Z = -500 |
| `LoadoutRemover` | Item Remover | 1 | Z = -500 |
| `HUD_Board` | HUD Message | 1 | Z = -500 |
| `HUD_Event` | HUD Message | 1 | Z = -500 |
| `MatchTimer` | Timer | 1 | Z = -500 |
| `EndGame` | End Game | 1 | Z = -500 |

`RR_Game` fields:

| Field | Value |
| --- | --- |
| `Spawners` | `Spawn_1` .. `Spawn_6` (6 refs, in order) |
| `LoadoutGranters` | `Granter_T1` .. `Granter_T5` (5 refs, in order) |
| `LoadoutRemover` | `LoadoutRemover` |
| `BoardHud` | `HUD_Board` |
| `EventHud` | `HUD_Event` |
| `MatchTimer` | `MatchTimer` |
| `EndGameDevice` | `EndGame` |

Rule fields are the Verse defaults: `EliminationsToWin = 15`, `MatchLengthSeconds = 480`, `SpawnProtectionSeconds = 2`, `Tier2Kills = 3`, `Tier3Kills = 6`, `Tier4Kills = 9`, `Tier5Kills = 12`, `CatchUpKills = 6`, `EventsEnabled = true`, `FirstEventSeconds = 45`, `EventGapSeconds = 75`, `GoldenGunSeconds = 20`, `DoubleReloadSeconds = 30`.

Loadout devices:

| Device | Item definition | Options set |
| --- | --- | --- |
| `Granter_T1` | `WID_Pistol_SemiAuto_Athena_C_Ore_T02` (Common Pistol) | `ItemCount = 1`, `GrantOnCycle = False`, `GrantWhileOffline = False`, `bEquipGrantedItem = True` |
| `Granter_T2` | `WID_SMG_Compact_Athena_UC` (Uncommon SMG) | same |
| `Granter_T3` | `WID_Shotgun_SemiAuto_Athena_R_Ore_T03` (Rare Tactical Shotgun) | same |
| `Granter_T4` | `WID_Assault_Auto_Athena_VR_Ore_T03` (Epic Assault Rifle) | same |
| `Granter_T5` | `WID_Shotgun_Heavy_Athena_SR` (Legendary Pump Shotgun) | same |

- `LoadoutRemover`: `AffectedItems = All Items`; other options default. It clears the old gun before the reload grant.
- `HUD_Board`: `Placement = Custom`, `ScreenAnchor = Top Right`, `Layer = 1`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = None`; recipient All (default).
- `HUD_Event`: `Placement = Custom`, `ScreenAnchor = Center`, `Layer = 2`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = Message - Important` (default).
- `MatchTimer`: `duration = 480`, `TimerName = MATCH TIME`, `TimerRunningText = MATCH TIME`, `StartAtGameStart = False`, `CanInteract = No`, `CountDownDirection = Count Down`, `DisplayTimeIn = Minutes:Seconds`, `ShowOnHUD = True`. The Timer's classic `Duration` option only offers presets (no 480 s), so 480 is set on the actor's `duration` property. If it is reset to a preset, set it back to 480.
- `EndGame`: defaults (`WhatToEnd = EndGame`, `WinningTeam = Winning Team`, `ActivatingTeam = Any`, `PostGameType = Classic`, `EnabledAtGameStart = True`). There is no `No` value for Activating Team in UEFN 44; Any is correct because Verse calls `Activate(Player)`.

Wiring rules:

- The 5 granters must be in tier order. `LoadoutGranters[0]` is tier 1 and `LoadoutGranters[4]` is tier 5.
- The 6 spawners must be in `Spawners` or the spawn events are not subscribed. The live log confirms they are wired.
- The two HUD devices must use different layers. The board uses 1 and the banner uses 2. Only one message per layer is visible at a time.
- The Timer is the visible clock. The Verse clock uses `MatchLengthSeconds`. Keep the Timer `duration` equal to `MatchLengthSeconds`.

## 8. Island settings

The live `IslandSettings0` values:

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

Why these values:

- 3 teams of 1 means no two players can be teammates. All three are enemies.
- Spawn Pads plus Random selection uses the 6 deck pads. Individual respawn plus a 3 second time matches the Verse respawn loop.
- 2 seconds of spawn immunity matches `SpawnProtectionSeconds = 2`. The override flag is on so the island value is used.
- No DBNO, delete eliminated items and no item drop keep the reload loop clean: a dead player leaves nothing to pick up, and the killer gets a fresh gun from the granter.
- Building, harvesting and environment destruction are off. Fall damage is off. The yard is a gunfight, not a build fight.
- Individual scores are off; the Verse HUD is the scoreboard.
- `JoinInProgressBehavior = SpawnImmediately` lets a late player join the live match. The Verse catch-up rule handles the gap.
- `AutoStart = 30.0` and `ForceStartDelay = 30` give a short wait before a forced start. `bForceStartAtMaxPlayers = True` starts the match as soon as 3 players are in.

## 9. HUD and feedback

The HUD is two HUD Message devices plus the Timer. The board is persistent; the banner is the event line.

| Device | Role | Placement | Layer |
| --- | --- | --- | --- |
| `HUD_Board` | Live scoreboard | Custom, Top Right | 1 |
| `HUD_Event` | Kill banners, events, warnings, win banner | Custom, Center | 2 |
| `MatchTimer` | Visible match clock | Timer HUD, `MATCH TIME` | - |

Board text, from `reload_rumble.verse`:

- 1 player: `SCORE   {A} {ScoreA}   TO {Goal}`
- 2 players: `SCORE   {A} {ScoreA}  |  {B} {ScoreB}   TO {Goal}`
- 3 players: `SCORE   {A} {ScoreA}  |  {B} {ScoreB}  |  {C} {ScoreC}   TO {Goal}`
- No players: `WAITING FOR PLAYERS   {Count}/3`

The board refreshes on every join, leave, spawn and kill. It shows the goal (`TO 15`).

Banner text:

- Match start: `FIRST TO {Goal}   EVERY KILL RELOADS YOU`
- Kill: `{Killer} ELIMINATED {Victim}   {Score}/{Goal}   TIER {Tier}/5 {Gun}   RELOADED {Tag}`
- First blood: `FIRST BLOOD   {Killer} ELIMINATED {Victim}   {Score}/{Goal}   TIER {Tier}/5 {Gun}   RELOADED {Tag}`
- Match point: `{Killer} IS ONE KILL FROM VICTORY`
- Victim down: `{Victim} IS DOWN   RESPAWNING`
- Revenge: `REVENGE   {Killer} ELIMINATED {Victim}`
- Streak: `{Killer} IS ON FIRE   {Streak} IN A ROW`
- Catch-up: `{Player} CATCH-UP   TIER {Tier}/5`
- Join: `{Player} JOINED THE FIGHT`
- Leave: `{Player} LEFT THE FIGHT`
- 60 seconds: `ONE MINUTE LEFT`
- 30 seconds: `30 SECONDS LEFT`
- 10 seconds: `10 SECONDS LEFT`
- Overtime: `TIME   OVERTIME   NEXT ELIMINATION WINS`
- Draw: `TIME UP   DRAW`
- Win: `WINNER   {Winner}   {Score} ELIMINATIONS   MATCH BEST STREAK {Streak}`
- Event warning: `YARD EVENT INCOMING`
- Golden Gun: `GOLDEN GUN   EVERYONE GETS THE TOP GUN`
- Double Reload: `DOUBLE RELOAD   EVERY KILL COUNTS 2`
- Event over: `EVENT OVER   BACK TO YOUR OWN GUN`

Gun names in the kill banner: tier 1 `PISTOL`, tier 2 `SMG`, tier 3 `SHOTGUN`, tier 4 `RIFLE`, tier 5 `PUMP`. The event tag is `GOLDEN GUN` or `DOUBLE RELOAD`; otherwise it is empty.

Feedback rules:

- The board uses `DisplayTime = 3.0` on the device, but Verse sets the display time on every `Show` call. The board is shown with `DisplayTime := 0.0` so it stays until the next refresh.
- The banner display times from `reload_rumble.verse`: 6.0 for match start; 4.0 for first blood, Golden Gun and Double Reload; 3.5 for revenge; 3.0 for kill and match point, join, leave, catch-up, the 60/30/10 second warnings and event over; 2.5 for inbound event warning, victim down and streak; 5.0 for overtime; and 0.0 for the win/draw banner.
- The board has no sound. The banner uses the default `Message - Important` cue.
- The two devices must stay on different layers. If they share a layer, the board and the banner replace each other.

## 10. Acceptance tests and log lines

Boot test (passed on the live map):

1. Build Verse. `BuildAll` returns `[]` and `GetLastBuildDiagnostics` returns `[]`.
2. Validate `GameFeatureData` and the map. Expected: 2 checked, 2 valid, 0 invalid, 1 warning. The warning is the UEFN 44.00 `Override not permitted by the Verse access specifier (Internal)` bug for `@editable` fields. It is not a map error.
3. Start a session with `bun tools/uefn_mcp.js session start`. Read the output with `bun tools/uefn_mcp.js verse`; it prints the latest run by default (`--all` prints full history). The latest run must show exactly these lines, in this order:

```
RR ARENA: 74/74 props placed. Course ready.
RR ARENA: table: 40 wall, 9 platform, 4 ramp.
RR ARENA: table: 3 deck, 9 cover, 6 edge, 3 tower.
RELOAD RUMBLE started. First to 15 eliminations.
```

4. The latest run must not contain `no spawners wired`, `wire 5 Item Granters` or `a prop did not spawn`.

Live checks already passed (solo session):

- The player spawns on a deck facing the arena center (pad 5 yaw 154.5, pad 1 yaw 274.5), with full health and shield.
- A 2.2 s forward input walks 10 m from the deck onto the floor.
- `YARD EVENT INCOMING`, `DOUBLE RELOAD`, `GOLDEN GUN` and `EVENT OVER` show; the weapon icon changes during Golden Gun.
- `ONE MINUTE LEFT`, `30 SECONDS LEFT` and `10 SECONDS LEFT` show.
- `TIME UP DRAW` shows; the match ends and the session returns to `CanStart`.
- A live walk climbs a ramp from the floor (Z 85) onto the center platform (Z 205). A straight walk from the north deck climbs the north ramp (Z 112.8 → 205.2).

Map checks in UEFN:

1. Stand on each spawn deck. All 3 decks must show the same view: center platform ahead, a ramp mouth within a few steps.
2. Walk each lane to the center. You must pass one tower and a pair of cover props.
3. Walk up a ramp. The ramp top must meet the platform lip with no gap to jump. The live `RampCenterZ = -72` puts the top at Z = 128.
4. Walk the full wall ring, inside. The containers overlap; there must be no gap a player can slip through.
5. Walk the outer band from one spawn deck to the next. The edge cover must not block the path.
6. Look from the center down each lane. The tower must hide the wall behind it.
7. Use the editor ruler on the wall ring. The distance from the device to a wall midpoint must be about 2587 cm.
8. Check the floor. The top surface must be Z = 8 across the whole yard. The 13 x 13 grid covers +/-3328 cm.

Match checks (not yet run with 3 live players):

1. First spawn: the board shows `SCORE <name> 0 TO 15` at top right, the banner shows `FIRST TO 15 EVERY KILL RELOADS YOU`, and the player holds the Common Pistol.
2. First kill: `FIRST BLOOD ...` banner; killer at full health and shield with a fresh pistol; victim respawns at a random pad after 3 seconds; board updates.
3. At 3 kills: tier 2, `SMG`, fresh SMG. At 6: tier 3, `SHOTGUN`. At 9: tier 4, `RIFLE`. At 12: tier 5, `PUMP`.
4. Revenge: kill the player who last killed you; the `REVENGE` banner shows.
5. Streak: 3 kills in a row without dying; `... IS ON FIRE 3 IN A ROW` shows after the kill banner.
6. Catch-up: a player 6 or more kills behind the leader spawns with the gun for 6 kills behind, sees the catch-up banner, and keeps their own score.
7. Events: set `FirstEventSeconds = 10` and `EventGapSeconds = 25` for the test. After 10 seconds the `YARD EVENT INCOMING` banner shows; 3 seconds later Golden Gun or Double Reload starts. Set both values back to 45 and 75.
8. Timer: set `MatchLengthSeconds` and the Timer `duration` to 60 for the test. A unique leader wins at time up; a tie goes to overtime; a still-tied match is a draw. Set both back to 480.
9. Last standing: with 2 or more players joined, have all but one leave. The remaining player wins.
10. Win: the win banner shows the score and the match-best streak, then the End Game device fires after 3.5 seconds.

## 11. Known limits and risks

1. **UEFN 44.00 validation warning.** Every `@editable` field with a value and no explicit access specifier logs `Override not permitted by the Verse access specifier (Internal)` on save and validation. This is a reported 44.00 editor bug. The live session proves the values apply: 74/74 props and no wiring warnings. Do not remove the overrides.
2. **Timer duration.** The Timer's classic `Duration` option only offers presets and has no 480 s entry. The live map sets `duration = 480` on the actor property. If the device is reset to a preset, the visible clock will not match `MatchLengthSeconds`. Set it back to 480.
3. **Spawn pads and ramps are not all on the same angles.** The 3 decks sit at 90, 210 and 330 degrees; the 4 ramps sit at 0, 90, 180 and 270 degrees. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30 degrees off the west and east ramps, so aim left or right for a ramp. This is a layout choice, not a bug; every lane can reach a ramp in a few steps.
4. **Ramp fit.** The ramp is 512 x 512 x 208 cm. `RampCenterZ = -72` aligns its high edge with the platform at Z = 128. A live walk climbed from Z 85 to Z 205 on the platform. If the ramp is replaced, re-check the top and the bottom step.
5. **Prop pivots.** `WallCenterZ`, `CoverCenterZ`, `DeckCenterZ` and `TowerCenterZ` are set for the live assets' base pivots. The platform plate and ramp have edge pivots, which the table rows account for. A different asset with a center pivot will float or sink. Check the pivot before changing an asset.
6. **No live 3-player match test yet.** The boot log, HUD, events, clock, draw and ramp checks passed in a solo session. Kills, respawn, loadout swap on kill, catch-up, revenge, streak, overtime, win-vs-draw and late join have not been run with 3 live players. Run the match checks in section 10 before publishing.
7. **Template cleanup.** The FirstIsland mall, shooting range and template devices were removed (82 actors). The 13 x 13 floor grid replaces the template floor. `GridPlane1` .. `GridPlane4` remain under the floor. Do not delete the grid planes or the floor grid without replacing the ground.
8. **Floor coverage.** The floor grid covers +/-3328 cm. The wall ring is at 2587 cm, so the playable yard is fully covered. Points beyond the grid are outside the arena and are not part of the design.
9. **Prop budget.** The 74 runtime props plus the 169 floor tiles are small for UEFN, but the floor grid is static level geometry. If the island budget changes, check the prop count before adding more.
10. **Device placement.** The logic devices are at Z = -500 under the floor. Do not move them into the play space. The spawn pads are the only devices at play height.

## 12. Handoff links

- [README](../README.md) - the project overview and quick start.
- [docs/MAP_COURSE.md](MAP_COURSE.md) - the course walkthrough, placement table and builder fields.
- [docs/BUILD_IN_UEFN.md](BUILD_IN_UEFN.md) - the build, device and playtest steps.
- [HANDOFF.md](../HANDOFF.md) - the current state, commands, safety rules and card status for the next agent.
- [assets/map_course.svg](../assets/map_course.svg) - the top-down plan of Shatter Yard.
- [TASKS.md](../TASKS.md) - the card board and the live wiring facts.
- [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse) - the placement table and the builder.
- [Verse/ReloadRumble/reload_rumble.verse](../Verse/ReloadRumble/reload_rumble.verse) - the game manager.

This spec is the design contract. If the map and this page disagree, check the live project and `TASKS.md` first, then update this page and the docs in the same change.
