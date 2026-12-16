# Deck-to-ramp alignment

Status: repo change done; UEFN compile and live session pending (the UEFN MCP is offline). The last live build was the 74-prop build. The repo table now has 80 rows.

## The problem

Shatter Yard has 3 spawn decks and 4 ramps:

| Element | Angles |
| --- | --- |
| Spawn decks | 90, 210 and 330 degrees |
| Ramps | 0, 90, 180 and 270 degrees |

The north deck (90 degrees) lines up with the north ramp (90 degrees): a player who spawns facing the center and walks forward climbs it. The other two decks are 30 degrees off a ramp:

- The south-west deck (210 degrees) is 30 degrees off the west ramp (180 degrees).
- The north-west deck (330 degrees) is 30 degrees off the east ramp (0 degrees).

A player who spawns facing the center and walks straight reaches the platform edge, not the ramp mouth. They must turn 30 degrees. That is a small but repeated friction on two of the three starts.

## The fix: 6 lane guide plates

The repo adds a `LaneGuide` part to `rr_arena.verse`. It uses the same `PlateAsset` as the platform and the decks, and six rows:

| Path | Row X | Row Y | Plate center (X, Y) |
| --- | --- | --- | --- |
| SW deck to west ramp | -1513.0 | -968.0 | (-1513, -712) |
| SW deck to west ramp | -1381.0 | -731.0 | (-1381, -475) |
| SW deck to west ramp | -1250.0 | -493.0 | (-1250, -237) |
| NW deck to east ramp | 1513.0 | -968.0 | (1513, -712) |
| NW deck to east ramp | 1381.0 | -731.0 | (1381, -475) |
| NW deck to east ramp | 1250.0 | -493.0 | (1250, -237) |

The plate origin is on its local -Y edge, so the row Y is the plate center minus 256. The three plates on each side overlap into a 512 cm wide walkway from the deck edge to the ramp mouth. The plates are flush with the floor:

- `LaneCenterZ = 0` puts the plate top at Z = 8, the same as the floor top.
- The deck top is Z = 10, so the path is a 2 cm step down from the deck.
- The ramp low edge is at Z = 8, so the path meets it without a jump.

The north deck needs no guide. It already lines up with the north ramp.

The path passes between the pair of cover containers that flank each ramp mouth. The cover ring stays open at the ramp mouths; the path is a floor plate, not a new wall. The plates are solid and walkable.

The 120 degree deck symmetry is unchanged. The decks stay at 90, 210 and 330 degrees, the same distance from the center. The lane guides add a visual path; they do not move a spawn or change the fairness of the three starts.

## Why not rotate the decks

The deck plate is a 512 x 512 cm square, and the pads are live actors at fixed positions along the deck's long axis. Rotating the plate 30 degrees would turn it into a diamond and leave the pads pointing along the old axis; it would not rotate the pads. Moving or rotating the pads is a live-project edit, not a repo edit. The lane guides are a repo-only change and keep the pads where they are.

The optional pad-yaw change below is the live-only alternative. It changes the facing, not the position.

## Optional live pad yaw

The default spawn facing is the center. If you want the player to face the nearest ramp instead, turn the two off-axis pads by 30 degrees:

| Deck | Current pad yaw | Optional pad yaw | Player turn |
| --- | --- | --- | --- |
| South west, 210 degrees | `radial - 160` | `radial - 130` | +30 degrees toward the west ramp |
| North west, 330 degrees | `radial - 160` | `radial - 190` | -30 degrees toward the east ramp |

`radial` is the direction from the deck to the center, as used in [docs/MAP_COURSE.md](MAP_COURSE.md). The paired `FortPlayerStartCreative` is a child of the pad and follows at `radial - 10` (relative yaw 150); the player spawns at `radial` (start yaw + 10). Do not rotate the start actor separately.

The pads are external actor packages. Save them with `unreal.EditorLoadingAndSavingUtils.save_packages(pkgs, False)`; `save_current_level()` alone does not save their transforms.

Test one pad first. The measured spawn yaw should change by 30 degrees toward the ramp. If the player now faces the ramp but the pad's paired start actor is out of line, undo the pad yaw and keep the lane guides.

The lane guides are the default because they keep the center-facing spawn and still show the route. The pad-yaw option is for a stronger, facing-level fix.

## UEFN steps

1. Sync the repo Verse files to the live project:

   ```bash
   bun tools/uefn_mcp.js write
   ```

2. Build and validate:

   ```bash
   bun tools/uefn_mcp.js build
   bun tools/uefn_mcp.js validate
   ```

3. Start a session and read the latest run:

   ```bash
   bun tools/uefn_mcp.js session start
   bun tools/uefn_mcp.js verse
   ```

4. The log must show:

   ```text
   RR ARENA: 80/80 props placed. Course ready.
   RR ARENA: table: 40 wall, 9 platform, 4 ramp.
   RR ARENA: table: 3 deck, 9 cover, 6 edge, 3 tower.
   RR ARENA: table: 6 lane guide.
   RELOAD RUMBLE started. First to 15 eliminations.
   ```

   The last live build logged 74/74. The 80/80 line is the expected result after this build; it is not observed yet.

5. Stand on the south-west deck. Walk the red metal path to the west ramp. The path must meet the ramp mouth with no gap and no jump. Repeat from the north-west deck to the east ramp.

6. Stand on the north deck. It has no guide; it must still line up with the north ramp.

7. Check the path does not block the cover ring or the low route. The plates are flush with the floor; a player must be able to walk over them and around the cover pair.

8. If a plate floats or sinks, set `LaneCenterZ = 0`. If the path is offset, check the row Y: it must be the plate center minus 256.

9. Optional: change the south-west and north-west pad yaw as in the table above. Test one pad, then save the pad packages.

10. If the lane guides are too strong visually, set `BuildLaneGuides = false` and use the pad-yaw option. The north deck still works.

## Test checklist

Static checks (run in the repo):

- [ ] `grep -c "placement{" Verse/ReloadRumble/rr_arena.verse` returns 80.
- [ ] The part counts are 40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide.
- [ ] The six lane guide rows use the X/Y values in the table above.
- [ ] `docs/MAP_COURSE.md` has the lane guide row, the 80 counts and the `LaneCenterZ` / `BuildLaneGuides` fields.
- [ ] The map generator (Card 9) draws the 6 lane guides in `assets/map_course.svg`.
- [ ] The site map (Card 11) has a lane guide layer and the 80-prop count.

Live checks (pending, UEFN MCP offline):

- [ ] The session logs `RR ARENA: 80/80 props placed. Course ready.` and `RR ARENA: table: 6 lane guide.`
- [ ] The south-west path meets the west ramp mouth; no gap, no jump.
- [ ] The north-west path meets the east ramp mouth; no gap, no jump.
- [ ] The north deck still lines up with the north ramp.
- [ ] The path is flush with the floor and does not block the cover ring or the low route.
- [ ] A 3-player match still starts and the spawns are on the decks.

## Known limits

- The new code is not compiled. The UEFN MCP is offline, so the 80/80 log and the path are not observed in a live session.
- The lane guides are a visual path, not a collision change. They are solid plates, so they are walkable, but they do not force a player to follow them.
- The path is 512 cm wide. It may read as a red carpet. Turn `BuildLaneGuides` off if it is too strong.
- The optional pad yaw is a live-only change. It is not applied in the repo, and the pads are external actor packages.
- The 3-player acceptance match is still pending. Card 8 adds the 3-player acceptance checklist.

## Rollback

- To remove the path, set `BuildLaneGuides = false` in the `RR_Arena` Details panel. The 6 rows stay in the table but do not spawn.
- To remove the rows, delete the six `LaneGuide` rows and the `LaneGuide` enum value. The table returns to 74 rows; update the docs and the map generator counts.
- To undo the optional pad yaw, set the south-west and north-west pads back to `radial - 160` and save the pad packages.
