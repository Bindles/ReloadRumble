# The map: SHATTER YARD

A 3-way arena for Reload Rumble, for 3 players.

The live map is `ReloadRumble_Built` in the project `ReloadRumble_Built` (UEFN FirstIsland template). Map path: `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built`. The course is built by `rr_arena_device` when the match starts, so you do not place the arena props by hand.

The whole plan is one table in [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse). It has one row for each prop, and the builder loops over the rows. This page and the plan picture quote that table. The full design spec is [docs/LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md).

![Top-down plan of Shatter Yard](../assets/map_course.svg)

The plan also shows a plan-only environment dressing layer: floodlights, hazard paint, drains, puddles, container wear and backdrop stacks. It is not part of the 80-row table and adds no props. The full environment plan and UEFN build steps are in [docs/ENVIRONMENT_ART.md](ENVIRONMENT_ART.md).

## Live map facts

| Item | Value |
| --- | --- |
| Project | `ReloadRumble_Built` |
| Project path | `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built` |
| Content root | `fd151410-25c8-423e-8388-58c1fba598bf` |
| Map | `/fd151410-25c8-423e-8388-58c1fba598bf/ReloadRumble_Built` |
| Template | UEFN FirstIsland |
| Arena device | `RR_Arena` at (0, 0, 0) |
| Game device | `RR_Game` at (0, 0, -500) |
| Floor | 13 x 13 `YardFloor_ix_iy` tiles, 512 cm apart, top at Z = 8 |
| Session log | Last live 74-prop build: `RR ARENA: 74/74 props placed. Course ready.` and `RELOAD RUMBLE started. First to 15 eliminations.` No wiring warnings. The repo table now has 80 rows; the next build should log `RR ARENA: 80/80 props placed. Course ready.` |

The FirstIsland template mall, shooting range, target dummies, billboards, lights, template spawn pad, template Item Granter, template HUD Controller, template Score Manager, template Audio Player, template Verse device and Barrier were removed (82 actors). `GridPlane1` .. `GridPlane4` stay under the new floor. The 6 paired `FortPlayerStartCreative` actors at the spawn pads stay.

## The course

A 51 m octagon yard, cut into 3 equal lanes. One spawn deck per player, 120 degrees apart. One raised reload platform in the middle. Cover on the ring between them.

| Part | Count | Where | Size |
| --- | --- | --- | --- |
| Wall ring | 8 sides x 5 containers | 2587 cm from the center, at 0, 45, ... 315 degrees | Side 2143 cm, 2.93 m tall |
| Center platform | 9 plates | Center, Z = +120 cm | 12.1 m across |
| Ramps | 4 | One on each platform edge, at 0, 90, 180 and 270 degrees | To the platform lip |
| Spawn decks | 3 plates | 1900 cm out, at 90, 210 and 330 degrees | One per player |
| Lane guides | 6 plates | 3 from the SW deck to the west ramp, 3 from the NW deck to the east ramp | 512 x 512 x 16 cm, flush with the floor (teal route overlay on the plan; red plate in play) |
| Cover | 9 containers | 1250 cm out, with the 4 ramp mouths open | Container size |
| Edge cover | 6 containers | 2100 cm out, at the gaps between decks | Container size |
| Towers | 3 | 1650 cm out, at 30, 150 and 270 degrees | Tall cover |

Those counts are the rows in the `Placements` table. The table has 80 rows in total.

Why this shape:

- The 3 spawn decks are the same distance from the middle, so no player starts closer to the high ground.
- The towers sit between the spawn lanes, 1650 cm out. They block the view from the center out along each lane, so the middle cannot watch the whole outer band for free.
- The center platform is 1.2 m up. Use a ramp: most players cannot jump that high. It rewards the middle without locking the other two players out.
- The deck-to-deck line is open, about 33 m. Spawn protection covers the first 2 s, so a deck is not a free kill. The way to break a player who holds that line is the low route, under it.
- Cover is on a ring, not in the middle, so the platform stays open and the ring stays busy.
- Edge cover gives a second, tighter ring near the wall, so a player who is pushed back still has a place to fight.
- The container wall is a sealed ring. The 5 containers per side overlap at every joint, so there are no seams to slip through and no rim panels to add.

### The placement table

The builder reads one table, `Placements`, in [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse). One row is one prop:

```verse
placement{Part := arena_part.Wall, X := 2587.0, Y := -1040.0, Yaw := 90.0}
```

| Field | Meaning |
| --- | --- |
| `Part` | `Wall`, `PlatformPlate`, `Deck`, `LaneGuide`, `Ramp`, `Cover`, `EdgeCover` or `Tower`. It picks the asset, the Z height and the on/off switch. |
| `X`, `Y` | Position in cm from the device |
| `Yaw` | Facing in degrees, counter-clockwise, with 0 on +X |
| `Pitch` | Tilt in degrees. 0 for every row. |

The table has 80 rows: 40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower and 6 lane guide. The builder loops over the rows and spawns one prop for each row. The file keeps no second list of X/Y positions. The Z height of each part group is a field in the Details panel.

To change the course, change the table. To move a prop, change its row. To add or remove a prop, add or remove a row. At match start the log quotes the table:

```
RR ARENA: 80/80 props placed. Course ready.
RR ARENA: table: 40 wall, 9 platform, 4 ramp.
RR ARENA: table: 3 deck, 9 cover, 6 edge, 3 tower.
RR ARENA: table: 6 lane guide.
```

If those numbers do not match this page or the plan picture, check the table first.

The table sets the spacing: 520 cm between wall containers and 350 cm between platform plates. It does not set the size of a prop. The live container is 595.5 cm long, so the 520 cm rows overlap by about 75.5 cm at every joint. The ring is sealed. The platform plates are 512 cm wide on 350 cm centers, so they overlap by 162 cm and form a solid 12.1 m deck.

## Live prop assets

All five are playset prop item definitions under `/CR_Legacy/Playsets/PlaysetProps/`. The live `RR_Arena` device has these values:

| Field | Asset (PPID) | Source prop | Size (cm, X x Y x Z) | Used by |
| --- | --- | --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 | 40 wall rows |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | `Apollo_Barn_Roof_Metal_Floor` | 512 x 512 x 16 | 9 platform plates + 3 decks + 6 lane guides |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | `SM_FloorBigRampSplit_02` | 512 x 512 x 208 | 4 ramp rows |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | `CP_Prop_ShippingContainer_01_Closed` | 595.5 x 242.5 x 293.4 | 9 cover rows + 6 edge rows |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | `CP_OilRig_Tower` | 558.5 x 558.5 x 770.7 | 3 tower rows |

Every PPID path is `/CR_Legacy/Playsets/PlaysetProps/<name>.<name>`. The builder does not change the size of a prop. The plan's environment dressing layer is plan-only and does not add rows to the table.

The plate is a solid barn roof metal floor, not the open catwalk frame. The catwalk asset has no solid top and cannot be walked on; do not swap it back. The plate pivot is on its local -Y edge, so the mesh spans local Y 0..512 and the centered rows use Y = center - 256.

## Z tuning (live values)

The `Placements` table sets X, Y, yaw and pitch. These fields set the assets, the Z height of each part group and the on/off switches.

| Field | Live value | Verse default | Use it to |
| --- | --- | --- | --- |
| `WallYawOffset` | 0 | 0 | Add 90 if your wall prop is wide along its local Y axis |
| `WallCenterZ` | 0 | 0 | Z of the wall container base. 0 sits it on the floor |
| `PlatformCenterZ` | 120 | 120 | Raise or lower the center platform |
| `RampCenterZ` | -72 | -72 | Align the ramp high edge with the platform lip |
| `CoverCenterZ` | 0 | 0 | Z of the cover container base |
| `DeckCenterZ` | 2 | 2 | Z of the spawn deck plates |
| `LaneCenterZ` | 0 | 0 | Z of the lane guide plates; 0 puts the top at Z = 8, flush with the floor |
| `TowerCenterZ` | 0 | 0 | Z of the tower base |
| `BuildWalls` | true | true | Turn the wall ring off |
| `BuildCenter` | true | true | Turn the platform off |
| `BuildRamps` | true | true | Turn the ramps off |
| `BuildSpawnDecks` | true | true | Turn the decks off |
| `BuildLaneGuides` | true | true | Turn the lane guides off |
| `BuildCover` | true | true | Turn the ring of cover off |
| `BuildEdgeCover` | true | true | Turn the edge cover off |
| `BuildTowers` | true | true | Turn the towers off |

With the floor top at Z = 8 and `RR_Arena` at Z = 0:

- Wall container bases sit at Z = 0 (8 cm into the floor); the tops are at Z = 293.4.
- Cover and tower bases sit at Z = 0 (8 cm into the floor).
- Deck plate top is Z = 10; the 6 spawn pads are at Z = 10.
- Lane guide plate tops are Z = 8, flush with the floor. The path is a 2 cm step down from the deck and meets the ramp low edge.
- Center platform top is Z = 128; the ramp top is Z = 128.
- The platform is 120 cm above the floor.

If a prop floats or sinks, change its `*CenterZ` field first. The live values above match the live prop pivots.

## Floor and template cleanup

The live arena floor is a 13 x 13 grid of `SM_FORT_Floors_Generic_BasicTile_C` actors named `YardFloor_ix_iy`, with `ix` and `iy` from -6 to 6. Each tile is 512 x 512 cm, centres are 512 cm apart (from -3072 to 3072 on X and Y), the actor Z is 0 and the top surface is Z = 8. The grid covers the full arena and more.

`GridPlane1` .. `GridPlane4` stay under the floor. The FirstIsland template mall, shooting range and template devices were removed so the arena is clear. The 6 paired `FortPlayerStartCreative` actors at the spawn pads stay.

## Spawn pads and decks

Place 6 Player Spawners, 2 per deck, at Z = 10. Live names: `Spawn_1` .. `Spawn_6`. Live option: `EnabledDuringPhase = Always`. Each pad has a paired `FortPlayerStartCreative` actor.

| Deck | Pad 1 (X, Y) | Pad 2 (X, Y) |
| --- | --- | --- |
| East, 90 degrees | -150, 1900 | 150, 1900 |
| South west, 210 degrees | -1570, -1080 | -1720, -820 |
| North west, 330 degrees | 1720, -820 | 1570, -1080 |

The 3 decks are at (0, 1900), (-1645, -950) and (1645, -950). Put a pad on each side of a deck.

Spawn facing: set each pad to `radial-to-center - 160` degrees. The paired `FortPlayerStartCreative` is a child of the pad and follows at `radial - 10` (relative yaw 150); the player spawns at `radial` (start yaw + 10), facing the center. Do not rotate the start actor separately. Measured live: pad 5 spawns at yaw 154.5, pad 1 at yaw 274.5. The pads are external actor packages; save them with `unreal.EditorLoadingAndSavingUtils.save_packages(pkgs, False)`, because `save_current_level()` alone does not save their transforms.

Deck-to-ramp alignment: the north deck (90 degrees) lines up with the north ramp (90 degrees). The south-west deck (210 degrees) is 30 degrees off the west ramp (180 degrees), and the north-west deck (330 degrees) is 30 degrees off the east ramp (0 degrees). The 6 lane guide plates form a 512 cm wide red metal walkway from each off-axis deck to its ramp mouth. The plates are flush with the floor (top Z = 8), so the path is a 2 cm step down from the deck (top Z = 10) and meets the ramp low edge. The north deck needs no guide.

Optional pad yaw: if you want the player to face the ramp instead of the center, change the south-west pad yaw from `radial - 160` to `radial - 130` and the north-west pad yaw from `radial - 160` to `radial - 190` (a 30 degree turn toward the ramp). The paired `FortPlayerStartCreative` follows; do not rotate it separately. Test one pad first and save the pad packages. The lane guides are the default because they keep the center-facing spawn and still show the route.

## Devices and wiring

The live logic devices sit at Z = -500 (under the floor). `RR_Game` is wired like this:

| Field | Live value |
| --- | --- |
| `Spawners` | `Spawn_1` .. `Spawn_6` (6 refs, in order) |
| `LoadoutGranters` | `Granter_T1` .. `Granter_T5` (5 refs, in order) |
| `LoadoutRemover` | `LoadoutRemover` |
| `BoardHud` | `HUD_Board` |
| `EventHud` | `HUD_Event` |
| `MatchTimer` | `MatchTimer` |
| `EndGameDevice` | `EndGame` |

Loadout devices:

| Device | Item definition | Options set |
| --- | --- | --- |
| `Granter_T1` | `WID_Pistol_SemiAuto_Athena_C_Ore_T02` (Common Pistol) | `ItemCount = 1`, `GrantOnCycle = False`, `GrantWhileOffline = False`, `bEquipGrantedItem = True` |
| `Granter_T2` | `WID_SMG_Compact_Athena_UC` (Uncommon SMG) | same |
| `Granter_T3` | `WID_Shotgun_SemiAuto_Athena_R_Ore_T03` (Rare Tactical Shotgun) | same |
| `Granter_T4` | `WID_Assault_Auto_Athena_VR_Ore_T03` (Epic Assault Rifle) | same |
| `Granter_T5` | `WID_Shotgun_Heavy_Athena_SR` (Legendary Pump Shotgun) | same |

- `LoadoutRemover`: `AffectedItems = All Items` (the picker label is ALL OBJECTS).
- `HUD_Board`: `Placement = Custom`, `ScreenAnchor = Top Right`, `Layer = 1`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = None`.
- `HUD_Event`: `Placement = Custom`, `ScreenAnchor = Center`, `Layer = 2`, `DisplayTime = 3.0`, `ShowForDuration = Timed`, `PlaySound = Message - Important`.
- `MatchTimer`: `duration = 480`, `TimerName = MATCH TIME`, `TimerRunningText = MATCH TIME`, `StartAtGameStart = False`, `CanInteract = No`, `CountDownDirection = Count Down`, `DisplayTimeIn = Minutes:Seconds`, `ShowOnHUD = True`. The classic `Duration` option only offers presets (no 480 s), so 480 is stored on the actor `duration` property.
- `EndGame`: defaults (`WhatToEnd = EndGame`, `WinningTeam = Winning Team`, `ActivatingTeam = Any`, `PostGameType = Classic`, `EnabledAtGameStart = True`). There is no `No` value for Activating Team in UEFN 44; `Any` is correct because Verse calls `Activate(Player)`.

## Island settings

Live values on `IslandSettings0`:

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

## Three routes

Every player has the same three routes. The 120 degree symmetry is exact, so no lane is better.

| Route | Height | How to use it |
| --- | --- | --- |
| High | +120 cm | Center platform. Best view, open from 4 sides. Take a ramp, get a kill, drop off. |
| Mid | Ground | Cover ring at 1250 cm. Two containers flank each lane mouth. Trade shots and move. |
| Low | Ground | Outer band between cover and wall. Edge cover at 2100 cm makes it the flank route. |

The lane guides are a visual path from the south-west and north-west decks to the nearest ramp. They do not add a fourth route; they make the existing route readable.

## Make the map

### Live path (primary)

The live map already exists. To change the course:

1. Edit the `Placements` table in [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse), or the `RR_Arena` fields in the live project.
2. Sync the repo Verse files to the live project with `bun tools/uefn_mcp.js write` (see [tools/uefn_mcp.js](../tools/uefn_mcp.js) and [HANDOFF.md](../HANDOFF.md)).
3. Build with `bun tools/uefn_mcp.js build`, validate with `bun tools/uefn_mcp.js validate`, then start a session with `bun tools/uefn_mcp.js session start` and read the latest-run log with `bun tools/uefn_mcp.js verse` (add `--all` for full history).
4. The log must show `RR ARENA: 80/80 props placed. Course ready.` and the three table lines, including `RR ARENA: table: 6 lane guide.`

### Manual fallback (about 10 minutes)

1. Open UEFN. Open the live `ReloadRumble_Built` project, or make a FirstIsland project with that name.
2. Save the map as `ReloadRumble_Built`.
3. Verse > Verse Explorer > right-click the project > **Add new Verse file to project** > **Verse Device** > name it `rr_arena_device`.
4. Paste [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse). Go to **Verse > Build Verse Code**.
5. Drag `rr_arena_device` into the level at **0, 0, 0** and rename it `RR_Arena`. It is the center of the arena.
6. Select it and set the 5 prop assets from the live prop table above. The live picks are:

| Field | Live pick | Note |
| --- | --- | --- |
| `WallAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | 40 copies for the sealed octagon |
| `PlateAsset` | `PPID_CR_Legacy_Apollo_Barn_Roof_Metal_Floor` | Center platform, the 3 spawn decks and the 6 lane guides; solid top |
| `RampAsset` | `PPID_CR_Legacy_SM_FloorBigRampSplit_02` | 4 copies |
| `CoverAsset` | `PPID_CR_Legacy_CP_Prop_ShippingContainer_01_Closed` | 15 copies |
| `TowerAsset` | `PPID_CR_Legacy_CP_OilRig_Tower` | 3 copies, sightline blockers |

7. Set the Z tuning from the table above (`WallCenterZ = 0`, `PlatformCenterZ = 120`, `RampCenterZ = -72`, `CoverCenterZ = 0`, `DeckCenterZ = 2`, `LaneCenterZ = 0`, `TowerCenterZ = 0`). Leave `BuildLaneGuides = true`.
8. Build the floor: 13 x 13 `SM_FORT_Floors_Generic_BasicTile_C` tiles at 512 cm spacing, Z = 0, top Z = 8. Remove the template mall and shooting range inside the arena.
9. Place **6 Player Spawners** on the 3 decks at the coordinates above, Z = 10, Enabled During Phase = Always. Set each pad to `radial - 160` degrees. The paired start actor is a child and follows at `radial - 10`; do not rotate it separately.
10. Set the island settings from the table above.
11. Click **Launch Session**. The Output Log shows `RR ARENA: 80/80 props placed. Course ready.` and three lines that count the table rows. The yard is now around you. (The count changes if you change the table or turn a part off.)

## Check the course in UEFN (5 minutes)

1. Launch with 1 player and the island settings above.
2. Stand on each spawn deck. All 3 decks must show the same view: center platform ahead, a ramp mouth within a few steps.
3. Walk each lane to the center. You must pass one tower and a pair of cover props.
4. Walk up a ramp. The ramp top must meet the platform lip with no gap to jump. If it does not, change `RampCenterZ` by 20 and test again.
5. Walk the full wall ring, inside. The containers overlap; there must be no gap a player can slip through.
6. Walk the outer band from one spawn deck to the next. The edge cover must not block the path.
7. Look from the center down each lane. The tower must hide the wall behind it.
8. Use the ruler in the editor on the wall ring. The distance from the device to a wall midpoint must be about 2587 cm.
9. Stand on the south-west and north-west decks. A 512 cm wide red metal path of 3 plates must lead from each deck to the nearest ramp mouth. Walk it: no gap, no jump. The north deck has no guide because it already lines up with the north ramp.

## Good to know

- The props appear when the match starts, not in the editor. This is normal: Verse adds them at runtime.
- The log counts only props that spawned. If a prop asset is missing or the island is over budget, the log prints a warning for each failure.
- The props count toward the island prop budget. The table has 80 props, which is small.
- The table is the plan. If the log says `79/80`, one prop failed to spawn: read the warning above it.
- The builder runs one time in a match. A second run does nothing, so a restarted match does not double the yard.
- If you move the device, the whole course moves with it. The device position is the arena center.
- The `rr_arena_device` prints the number of props it placed, so you can check the build in the log.
- UEFN 44.00 logs `Override not permitted by the Verse access specifier (Internal)` for internal `@editable` fields with values. This is a known editor bug; the last live session built 74/74 and started with no wiring warnings. The repo table now has 80 rows, so the next build should log 80/80. The new code is not compiled yet (the UEFN MCP is offline). Do not remove the overrides.
- The Timer's classic duration option has no 480 s preset. The live map stores 480 on the actor `duration` property; keep `MatchLengthSeconds` and the Timer duration equal.
- The 3 decks sit at 90, 210 and 330 degrees; the 4 ramps sit at 0, 90, 180 and 270 degrees. The north deck lines up with the north ramp (a straight walk climbs it). The south-west and north-west decks are 30 degrees off the west and east ramps; the 6 lane guide plates show the path in the repo table. The optional pad-yaw change makes the player face the ramp instead of the center.
- A live 3-player match (kills, respawn, loadout swap, catch-up, revenge, streak, overtime, win-vs-draw, late join) is still an open playtest item.
- Other agents: read [HANDOFF.md](../HANDOFF.md), [CONTRIBUTING.md](../CONTRIBUTING.md) and [TASKS.md](../TASKS.md) before editing. Do not edit RapidHub. Do not create or delete the live project.
