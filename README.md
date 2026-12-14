# RELOAD RUMBLE - 1v1v1 (UEFN)

A complete 1v1v1 game kit for Fortnite with UEFN: full Verse game logic, a map course that builds itself, exact device setup, and a publish checklist.

The map is **Shatter Yard**: a 51 m octagon yard cut into 3 equal lanes. The device `rr_arena_device` builds it when the match starts, so you place no arena props by hand. The map file itself is a Blank island you make in UEFN in one minute. A UEFN map file cannot be made outside the editor; everything else is in this folder.

## The mode

- 3 players. Free for all.
- Every elimination **reloads** you: full health, full shield, fresh ammo.
- 5-step weapon ladder. A new weapon every 3 eliminations.
- Catch-up: if you are more than 6 kills behind the leader, you spawn with the gun for 6 kills behind. A short message shows on spawn. Your score does not change.
- **Yard Events**: one random event at 45 seconds, then one 75 seconds after the last one ends (about 100 seconds apart). A short `YARD EVENT INCOMING` warning shows first.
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
- A respawn safety net: if the island fails to bring a player back, Verse forces a spawn.

## The map

- 51 m octagon yard with a 4 m wall ring.
- One spawn deck per player, 120 degrees apart.
- A raised center platform with 3 ramps.
- 9 cover props on a ring, 6 more near the wall, and 3 towers that block the view down each lane.
- 8 rim panels on the corners at 2400 cm, inside the wall. They give the low route real corner cover.
- One table in `rr_arena.verse` holds all 73 placements. The builder loops over the table.

`rr_arena_device` places the 73 props from the `Placements` table at match start. You pick 5 prop assets and place 6 spawn pads. Details: [docs/MAP_COURSE.md](docs/MAP_COURSE.md). Plan: [assets/map_course.svg](assets/map_course.svg).

## What is in this folder

```
Verse/ReloadRumble/reload_rumble.verse   the game manager (copy into UEFN)
Verse/ReloadRumble/rr_arena.verse        builds the Shatter Yard course at match start
tools/new_project.sh                     makes a new UEFN project folder for this game
docs/BUILD_IN_UEFN.md                    step-by-step build, devices, settings, playtest
docs/MAP_COURSE.md                       the map: layout, prop picks, spawn pads, tuning
docs/ARENA_AND_PUBLISH.md                manual arena recipe and publishing checklist
assets/map_course.svg                    top-down plan of Shatter Yard
assets/arena_layout.svg                  older 60 m arena plan (manual option)
```

## Quick start

1. In UEFN, create a new **Blank** project called `ReloadRumble`. Or run `tools/new_project.sh` with an existing UEFN project folder and the name `ReloadRumble` (see `docs/BUILD_IN_UEFN.md`).
2. Open **Verse Explorer** and add two Verse devices: `reload_rumble_device` and `rr_arena_device`. Paste `reload_rumble.verse` into the first and `rr_arena.verse` into the second.
3. Compile. Place both devices at the arena center, 0, 0, 0. On `rr_arena_device`, set the 5 prop assets.
4. Place 6 Player Spawners, 5 Item Granters, 1 Item Remover, 2 HUD Message devices, 1 Timer, and 1 End Game device. Wire the 7 fields on `reload_rumble_device`.
5. Set the island settings from the table in `docs/BUILD_IN_UEFN.md`. Put the 6 spawn pads on the 3 decks.
6. Click **Launch Session**. The yard builds around you.
7. Playtest with 3 players, then publish.

Full details: [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md)

## Tuning (Details panel)

| Setting | Default | Effect |
| --- | --- | --- |
| EliminationsToWin | 15 | Kills needed to win |
| MatchLengthSeconds | 480 | Match cap (also set the Timer device duration) |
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

- The Verse code was written against the UEFN 44.00 Verse API (December 2026). It was not compiled in this workspace: there is no UEFN compiler here. Compile it once in UEFN and send any error line; it is a quick fix.
- A UEFN map file cannot be made outside the editor. You make the Blank island; the course is code.
- You must place and wire the devices. `docs/BUILD_IN_UEFN.md` has the exact tables.
