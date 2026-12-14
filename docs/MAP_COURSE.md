# The map: SHATTER YARD

A new map for Reload Rumble. A 3-way arena for 3 players.

The map is a Blank island plus a course that `rr_arena_device` builds when the match starts. You do not place the arena props by hand.

A UEFN map file (`.umap`) can only be made in the editor. So this folder holds the course as code and as a plan. The code builds it, and the plan shows where every part goes. The whole plan is one table in `Verse/ReloadRumble/rr_arena.verse`. It has one row for each prop, and the builder loops over the rows. This page and the plan picture quote that table.

![Top-down plan of Shatter Yard](../assets/map_course.svg)

## The course

A 51 m octagon yard, cut into 3 equal lanes. One spawn deck per player, 120 degrees apart. One raised reload platform in the middle. Cover on the ring between them.

| Part | Count | Where | Size |
| --- | --- | --- | --- |
| Wall ring | 8 sides x 4 props | 2587 cm from the center, at 0, 45, ... 315 degrees | Side 2143 cm, 4 m high |
| Center platform | 9 plates | Center, Z = +120 cm | 10.5 m across |
| Ramps | 3 | 700 cm out, at 30, 150 and 270 degrees | To the platform lip |
| Spawn decks | 3 plates | 1900 cm out, at 90, 210 and 330 degrees | One per player |
| Cover | 9 props | 1250 cm out, every 40 degrees | Crate size |
| Edge cover | 6 props | 2100 cm out, at the gaps between decks | Crate size |
| Towers | 3 | 1650 cm out, at 30, 150 and 270 degrees | Tall cover |
| Rim cover | 8 props | 2400 cm out, on the corners, inside the wall | Wall props, corner cover |

Those counts are the rows in the `Placements` table. The table has 73 rows in total.

Why this shape:

- The 3 spawn decks are the same distance from the middle, so no player starts closer to the high ground.
- The towers sit between the spawn lanes, 1650 cm out. They block the view from the center out along each lane, so the middle cannot watch the whole outer band for free.
- The center platform is 1.2 m up. Use a ramp: most players cannot jump that high. It rewards the middle without locking the other two players out.
- The deck-to-deck line is open, about 33 m. Spawn protection covers the first 2 s, so a deck is not a free kill. The way to break a player who holds that line is the low route, under it.
- Cover is on a ring, not in the middle, so the platform stays open and the ring stays busy.
- Edge cover gives a second, tighter ring near the wall, so a player who is pushed back still has a place to fight.
- The 8 rim panels sit 2400 cm out, inside the wall. Without them the band between the cover ring and the wall is a wide dead space. With them it is the low route: a place to flank, with corner cover and pockets.

### The placement table

The builder reads one table, `Placements`, in `Verse/ReloadRumble/rr_arena.verse`. One row is one prop:

```verse
placement{Part := arena_part.Wall, X := 2587.0, Y := -1072.0, Yaw := 90.0}
```

| Field | Meaning |
| --- | --- |
| `Part` | `Wall`, `RimWall`, `PlatformPlate`, `Deck`, `Ramp`, `Cover`, `EdgeCover` or `Tower`. It picks the asset, the Z height and the on/off switch. |
| `X`, `Y` | Position in cm from the device |
| `Yaw` | Facing in degrees, counter-clockwise, with 0 on +X |
| `Pitch` | Tilt in degrees. 0 for every row except a flat ramp prop |

The table has 73 rows: 32 wall, 8 rim, 9 platform, 3 deck, 3 ramp, 9 cover, 6 edge and 3 tower. The builder loops over the rows and spawns one prop for each row. The file keeps no second list of X/Y positions. The Z height of each part group is a field in the Details panel.

To change the course, change the table. To move a prop, change its row. To add or remove a prop, add or remove a row. At match start the log quotes the table:

```
RR ARENA: 73/73 props placed. Course ready.
RR ARENA: table: 32 wall, 8 rim, 9 platform, 3 deck.
RR ARENA: table: 3 ramp, 9 cover, 6 edge, 3 tower.
```

If those numbers do not match this page or the plan picture, check the table first.

The table sets the spacing: 700 cm between wall props and 350 cm between platform plates. It does not set the size of a prop. Pick props near those sizes. A much smaller wall prop leaves gaps in the wall ring.

## Three routes

Every player has the same three routes. The 120 degree symmetry is exact, so no lane is better.

| Route | Height | How to use it |
| --- | --- | --- |
| High | +120 cm | Center platform. Best view, open from 3 sides. Take a ramp, get a kill, drop off. |
| Mid | Ground | Cover ring at 1250 cm. Two crates flank each lane mouth. Trade shots and move. |
| Low | Ground | Outer band between cover and wall. Edge cover at 2100 and rim panels at 2400 make it the flank route. |

## Make the map (about 10 minutes)

1. Start UEFN from the Epic Games Launcher. Open the `ReloadRumble` project, or make a Blank project with that name.
2. Save the map as `RR_ShatterYard`.
3. Verse > Verse Explorer > right-click the project > **Add new Verse file to project** > **Verse Device** > name it `rr_arena_device`.
4. Paste `Verse/ReloadRumble/rr_arena.verse`. Go to **Verse > Build Verse Code**.
5. Drag `rr_arena_device` into the level at **0, 0, 0**. It is the center of the arena.
6. Select it and set the 5 prop assets:

| Field | Pick | Note |
| --- | --- | --- |
| `WallAsset` | A wall or barrier prop, about 4 m tall | 32 copies for the octagon and 8 for the rim cover |
| `PlateAsset` | A floor plate, about 4 x 4 m | Center platform and the 3 spawn decks |
| `RampAsset` | A ramp prop | 3 copies |
| `CoverAsset` | A crate or low wall | 15 copies |
| `TowerAsset` | A tall pillar or container | 3 copies, sightline blockers |

Use the search box in the asset picker. Any prop works. The builder does not change the size of a prop, so pick props close to these sizes.

7. Place **6 Player Spawners** on the 3 decks, at these coordinates. Leave Z at the deck height, about 10.

| Deck | Pad 1 (X, Y) | Pad 2 (X, Y) |
| --- | --- | --- |
| East, 90 degrees | -150, 1900 | 150, 1900 |
| South west, 210 degrees | -1570, -1080 | -1720, -820 |
| North west, 330 degrees | 1720, -820 | 1570, -1080 |

The 3 decks are at (0, 1900), (-1645, -950) and (1645, -950). Put a pad on each side of a deck. Turn each pad so the player looks at the center of the yard.

8. Set the island spawn settings: **Spawn Location = Spawn Pads**, **Spawn Pad Selection = Random**, **Respawn Type = Individual**, **Respawn Time = 3 s**, **Spawn Limit = Infinite**.
9. Click **Launch Session**. The Output Log shows `RR ARENA: 73/73 props placed. Course ready.` and two lines that count the table rows. The yard is now around you. (The count changes if you change the table or turn a part off.)

## Builder fields

The `Placements` table sets X, Y, yaw and pitch for each prop. These fields set the assets, the Z height of each part group and the on/off switches.

| Field | Default | Use it to |
| --- | --- | --- |
| `WallAsset` | none | Set the wall prop |
| `PlateAsset` | none | Set the floor plate prop |
| `RampAsset` | none | Set the ramp prop |
| `CoverAsset` | none | Set the cover prop |
| `TowerAsset` | none | Set the tower prop |
| `WallYawOffset` | 0 | Add 90 if your wall prop is wide along its local Y axis |
| `WallCenterZ` | 200 | Z of the wall prop pivot. Set 0 if the pivot is at the base |
| `PlatformCenterZ` | 120 | Raise or lower the center platform |
| `RampCenterZ` | 60 | Lift the ramps |
| `CoverCenterZ` | 50 | Lift the cover |
| `DeckCenterZ` | 10 | Z of the spawn deck plates |
| `TowerCenterZ` | 200 | Z of the tower props |
| `BuildWalls` | true | Turn the wall ring off |
| `BuildCenter` | true | Turn the platform off |
| `BuildRamps` | true | Turn the ramps off |
| `BuildSpawnDecks` | true | Turn the decks off |
| `BuildCover` | true | Turn the ring of cover off |
| `BuildEdgeCover` | true | Turn the edge cover off |
| `BuildTowers` | true | Turn the towers off |
| `BuildRimCover` | true | Turn the rim panels off |

The `Placements` table is the first thing to check. It has 32 wall rows with 700 cm between them and 9 platform rows with 350 cm between them. Pick props near those sizes. If your wall prop is much smaller, the wall ring gets gaps: add wall rows (6 per side at 400 cm), or set `BuildWalls` to false and use your own wall.

The rim panels use `WallYawOffset` too. If you set it to 90, look at the corners in the editor: a deep wall prop can reach the corner props. Keep the rim off (`BuildRimCover` = false) if the corners look tight.

Pivot point: most props pivot where you see their origin in the editor. A wall that pivots at its base sits with `WallCenterZ` at 0. A wall that pivots at its center needs `WallCenterZ` at half its height, for example 200 for a 4 m wall. If the wall floats or sinks, change `WallCenterZ` first. The same rule applies to `PlatformCenterZ`, `RampCenterZ`, `CoverCenterZ` and the towers.

## Check the course in UEFN (5 minutes)

1. Launch with 1 player and the island settings above.
2. Stand on each spawn deck. All 3 decks must show the same view: center platform ahead, one ramp mouth on each side.
3. Walk each lane to the center. You must pass one tower and a pair of cover props.
4. Walk up a ramp. The ramp top must meet the platform lip with no gap to jump. If it does not, change `RampCenterZ` by 20 and test again.
5. Walk the full wall ring, inside. There must be no gap at any corner.
6. Walk the outer band from one spawn deck to the next. The rim panels must not block the path.
7. Look from the center down each lane. The tower must hide the wall behind it.
8. Use the ruler in the editor on the wall ring. The distance from the device to a wall midpoint must be about 2587 cm.

## Good to know

- The props appear when the match starts, not in the editor. This is normal: Verse adds them at runtime.
- The log counts only props that spawned. If a prop asset is missing or the island is over budget, the log prints a warning for each failure.
- The props count toward the island prop budget. The table has 73 props, which is small.
- The table is the plan. If the log says `72/73`, one prop failed to spawn: read the warning above it.
- The builder runs one time in a match. A second run does nothing, so a restarted match does not double the yard.
- If you move the device, the whole course moves with it. The device position is the arena center.
- The `rr_arena_device` prints the number of props it placed, so you can check the build in the log.
