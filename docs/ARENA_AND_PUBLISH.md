# Arena plan and publish checklist

> **Historical / fallback note.** This page keeps the older 60 m hand-placed arena plan. The live map is **Shatter Yard** in `ReloadRumble_Built` at `C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built`; its course is built from the `Placements` table in `rr_arena.verse`. Use the live design in [docs/LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md) and [docs/MAP_COURSE.md](MAP_COURSE.md) first. Use the 60 m recipe below only if you choose to build a hand-placed arena instead of the live course.
>
> **Repo 1.1 status (2026-12-16): compile pending.** The last live build (2026-12-15) was 74/74. The repo now has 80 props, six lane guides, HOT ZONE, Solo Lab, recap/rematch, career and onboarding. The UEFN MCP is offline. Use [docs/PLAYTEST.md](PLAYTEST.md) for the 3-player acceptance and [docs/PUBLISH_PACK.md](PUBLISH_PACK.md) for the publish pack.

Arena file: [assets/arena_layout.svg](../assets/arena_layout.svg) (open it in a browser or an image viewer).

Top-down plan. Blue = spawn A, orange = spawn B, magenta = spawn C.
Center high ground is 2.5 m up and reachable from all three lanes.
Positions below are in meters from the arena center. X is right. Y is toward the bottom of the diagram.

## Design rules

- Every fight is close. Keep sightlines under 25 m.
- No spawn can see another spawn. Cover sits between them.
- The center platform is strong but exposed. Three ramps means three attack paths.
- All three lanes are the same length. No player gets a shorter run to the middle.
- The arena is closed. No fall deaths, no ring-out.

## Build recipe (fallback)

Floor and walls are 60 m x 60 m. Use the grid snap at 1 m.

### 1. Floor

- 60 m x 60 m floor at Z = 0.
- Use a modular floor from the **Factory**, **Industrial**, or **Neon** galleries.
- Keep the surface dark. Bright trim only on the edges.

### 2. Outer wall

- 4 walls, 6 m high, 0.5 m thick, around the edge.
- Add a bright 0.2 m trim strip at the bottom of each wall in the lane color.
- Add a roof? No. Open sky keeps it bright and cheap to render.

### 3. Center platform

- 12 m x 12 m square at the center, top at 2.5 m.
- 3 ramps, 4 m wide, 7 m long. That is about a 20 degree slope for the 2.5 m rise. One ramp points to each spawn.
- Keep the top of the platform open. The ramps are the cover.
- Optional: a 1 m lip around the platform so players can crouch behind it.

### 4. Cover

Place these at the exact spots in the SVG. All are 1 player tall (about 2 m) unless noted.

| Type | Size | Positions (X, Y in meters, center = 0,0) |
| --- | --- | --- |
| Crate | 2 x 2 x 2 | (14, -7), (-14, -7), (13, 10), (-13, 10), (0, -17), (-7, 3), (7, 3), (0, 18), (19, 0) |
| Half wall | 4 x 0.8 x 1.2 | (10, -12) facing north, (-10, -12) facing north, (16, 5) facing west, (-16, 5) facing east, (5, 20) facing north, (-5, 20) facing north |

Do not add more cover. Nine crates and six half walls already break every long sightline.

### 5. Spawn pads

Place 6 Player Spawners, 2 per zone:

| Zone | Center (X, Y) | Pad 1 | Pad 2 |
| --- | --- | --- | --- |
| A | (0, -24) | (-2, -24) | (2, -24) |
| B | (20.8, 12) | (20, 10) | (22, 14) |
| C | (-20.8, 12) | (-22, 14) | (-20, 10) |

Face each pad toward the center. Spawn pads must sit on the floor, not inside cover.

### 6. Art and light

- Three accent colors: cyan (A), orange (B), magenta (C). Use them only on spawn trim and lane lights.
- One strong key light plus a soft sky light. Night setting with neon trim reads best.
- Add light fog at 0.02 to 0.04 density for depth.
- Signage at each spawn: `KILL = RELOAD`, `FIRST TO 15`, `NEW GUN EVERY 3 KILLS`, `CATCH UP IF BEHIND`.
- Optional: 3 bouncer pads at the ramp entrances for a fast entry. Test them for fairness first.

### 7. Memory check

- Use modular set pieces, not hundreds of single props.
- Keep the arena under 20k actors. A 60 m box with 15 cover pieces is far under that.
- Test on the lowest target device you plan to support (mobile, Switch).

## Balance pass

Play 10 matches. Then tune one thing at a time.

| Problem | Fix |
| --- | --- |
| Matches end too fast | Raise `EliminationsToWin` to 20, or slow the ladder |
| Matches drag | Lower `EliminationsToWin` to 12 and `Tier5Kills` to 9 |
| One player snowballs | Keep the tier 5 shotgun; it needs close range. Or move `Tier5Kills` to 14 |
| Late joiners get stomped | Lower `CatchUpKills` to give more help, or set it to 0 to turn catch-up off |
| Spawn camping | Add 1 more spawn pad per zone, and keep `SpawnProtectionSeconds` at 2.0 |
| Center is too strong | Add a half wall at the top of each ramp |

## Publish checklist

### Before you publish

1. Run `bun tools/smoke.js --dry-run`; when the MCP is back, `bun tools/smoke.js` and the 3-player checklist in [docs/PLAYTEST.md](PLAYTEST.md).
2. Playtest with 3 real players. Play at least 10 matches.
3. Test a player leaving mid-match and a player joining mid-match.
4. Test the timer, overtime, the draw, and the winner screen.
5. Test HOT ZONE, Solo Lab, recap/rematch and the career line.
6. Set the island name to `RELOAD RUMBLE: 1v1v1`.
7. Set Max Players to 3 and teams to 3 x 1.
8. Use the pack in [publish/](../publish/) and [docs/PUBLISH_PACK.md](PUBLISH_PACK.md): thumbnail, island copy, trailer script.
9. Set the age rating and region settings in Creator Portal.
10. Publish as **Private** first, play one match with the private code, then switch to Public.

### Creator Portal steps

1. Open **Creator Portal** -> **Projects** -> your project.
2. Select the island -> **Publish**.
3. Fill in title, description, tags, and thumbnail.
4. Set the maximum players to 3.
5. Submit for moderation. Wait for approval before you share the code.

### Moderation notes

- Use original art, names, and audio. Do not use copyrighted music or logos.
- No links, ads, or real-money offers in the island.
- No chat or voice features that need extra moderation.
- Do not use the word "Reload" alone as the island name if it looks like the official mode. `RELOAD RUMBLE` is distinct; keep the subtitle `1v1v1 arena`.

## Repo 1.1 checklist (compile pending)

- [ ] `bun tools/smoke.js --dry-run` passes
- [ ] `bun tools/uefn_mcp.js write`, `build`, `validate` (expect 2 valid, 0 invalid, 1 known warning)
- [ ] Session log: `RR ARENA: 80/80 props placed. Course ready.` and `RELOAD RUMBLE started. First to 15 eliminations.`
- [ ] Six lane guides visible from the SW/NW decks to the west/east ramps
- [ ] HOT ZONE: platform kill +2, floor kill +1
- [ ] Solo Lab: `PracticeMode = true`, `PracticeTier = 4`, no timer/events, tier 5
- [ ] Recap and rematch: recap shows, 8 s later scores reset and the timer restarts
- [ ] Career line keeps session wins/kills/best streak
- [ ] Onboarding: `TIER UP EVERY 3 KILLS` and `RAMP AHEAD`
- [ ] 3-player acceptance from [docs/PLAYTEST.md](PLAYTEST.md)
- [ ] Publish pack from [docs/PUBLISH_PACK.md](PUBLISH_PACK.md)

## Launch checklist (last live build 2026-12-15, 74 props)

These checks are the last live build (74/74). The 1.1 code is compile pending; use the checklist above after the next build.

- [x] Verse builds with no diagnostics (`BuildAll` returned `[]`)
- [x] Validation: 2 checked, 2 valid, 0 invalid, 1 known UEFN 44.00 internal `@editable` warning (not a map error)
- [x] Session booted: `RR ARENA: 74/74 props placed. Course ready.` and `RELOAD RUMBLE started. First to 15 eliminations.`; no wiring warnings
- [x] 6 spawners wired and placed (`Spawn_1` .. `Spawn_6`, Enabled During Phase = Always)
- [x] Spawn facing: pads at `radial - 160` degrees (the paired start actor is a child and follows at `radial - 10`), so the player spawns at `radial`, facing the arena center (measured yaw 154.5 on pad 5, 274.5 on pad 1)
- [x] Spawn loadout: full health and shield on spawn
- [x] 5 granters in tier order with the live item definitions
- [x] Item Remover set to All Items
- [x] 2 HUD devices wired, layers 1 (board, top right) and 2 (event, center)
- [x] Timer duration 480 (actor `duration` property) and started by Verse
- [x] End Game device wired (defaults; Activating Team = Any)
- [x] 3 teams of 1, max 3 players
- [x] Respawn 3 seconds, no spawn cap, 2 second spawn immunity
- [x] Building, harvesting, environment destruction and fall damage off
- [x] Arena floor grid (13 x 13 tiles, top Z = 8) and template mall/range removed
- [x] Solid center platform and 4 ramps; a live walk climbed from Z 85 to Z 205 on the platform, and a straight walk from the north deck climbed the north ramp (Z 112.8 → 205.2)
- [x] Events: `YARD EVENT INCOMING`, `DOUBLE RELOAD`, `GOLDEN GUN` (weapon icon changed), `EVENT OVER`
- [x] Clock warnings: `ONE MINUTE LEFT`, `30 SECONDS LEFT`, `10 SECONDS LEFT`
- [x] Draw: `TIME UP DRAW`, match ended and the session returned to `CanStart`
- [ ] Live 3-player match: kills, respawn, loadout swap on kill, catch-up, revenge, streak, overtime, win-vs-draw, late join
- [ ] 10 test matches done
- [ ] Overtime and win-vs-draw tested
- [ ] Catch-up tested with a late join
- [ ] Private code test done
- [ ] Thumbnail and description done

## Publish pack

The 1.1 pack is in [publish/](../publish/) and [docs/PUBLISH_PACK.md](PUBLISH_PACK.md):

- `publish/thumbnail.svg` - the 16:9 thumbnail.
- `publish/island-copy.md` - title, description, tags and feature bullets.
- `publish/trailer-script.md` - a 30-60 second shot list.
- `docs/PUBLISH_PACK.md` - the Epic creator portal checklist and the island code placeholder.

The GitHub repo is [Bindles/ReloadRumble](https://github.com/Bindles/ReloadRumble).

For the live workflow and commands, read [HANDOFF.md](../HANDOFF.md), [CONTRIBUTING.md](../CONTRIBUTING.md) and [TASKS.md](../TASKS.md).
