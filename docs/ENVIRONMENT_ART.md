# Shatter Yard - environment art pass

This is the environment dressing plan for **Shatter Yard**, the arena for Reload Rumble. It covers the look of the yard beyond the 80 gameplay props: floor paint, drains, puddles, container wear, floodlights, beacons and the night-depot backdrop.

> **Status (2026-12-17): plan art done, UEFN dressing pending.** The generated top-down plan in [assets/map_course.svg](../assets/map_course.svg) and the site map card show the full dressing layer. The UEFN MCP is offline, so the 3D dressing is not placed in the live map yet. No Verse, rules, tunables, devices or prop counts changed: the gameplay table is still 80 rows and 18 tunables.

## 1. Art pillars

1. **One warm mass.** The center platform is the only warm amber light in the yard. Everything else is cool: blue floodlight, steel-blue cover, violet towers, green spawns and teal route paint. The eye goes to the high ground first.
2. **A working yard, not a showroom.** Containers have door ends, lock rods, vents, stencil IDs and rust. The floor has hazard paint, drains, manholes, cable trenches, oil, puddles and skid marks. The place looks used.
3. **Readable play space.** Dressing stays out of the lanes and off the ramps. It adds texture and depth without adding cover, blocking sightlines or hiding the route.
4. **Night depot.** Cool haze in the outer band, warm core glow, red tower beacons and faint container stacks beyond the wall. The yard feels like one lit pad inside a larger container depot.
5. **Plan and play agree.** The plan shows the target look. The plan-only layer is labelled as art, not as extra props. The 80-prop table stays the single source of truth for gameplay.

## 2. Color and material script

| Element | Color | Material / light |
| --- | --- | --- |
| Wall ring | Copper red `#ff6a3d` to `#250b07` | Ribbed shipping container steel, warm edge highlight, rust streaks |
| Center platform | Amber `#ffc857` to `#2b1708` | Solid barn-roof metal plate, warm beacons, hazard corners |
| Ramps | Amber `#ffe4aa` to `#2c1908` | Slatted steel wedge, hazard strip at the low edge, rail posts |
| Cover ring | Steel blue `#9db8dc` to `#0d1828` | Container steel, cool floodlight wash, door ends and lock rods |
| Edge cover | Muted steel `#7d93b3` to `#0a1220` | Same container, lower light, outer band |
| Towers | Violet `#b06bff` to `#130e2b` | Lattice oil-rig tower, guy wires, red beacon |
| Spawn decks | Green `#39e58c` to `#082016` | Deck plate, green edge strip, spawn arrow, pad glow |
| Lane route | Teal `#5eead4` / `#38e8ff` | Plan-only route overlay; in play the plates are red floor metal |
| Floor | Deep blue `#111e31` to `#060b13` | Fortnite floor tile grid, cool flood pools, dark puddles |
| Hazard paint | Yellow `#ffc857` and black | Ramp aprons, platform corners, tower base ring |
| Backdrop | Dark blue `#0a1424` | Faint container stacks beyond the wall, red marker lights |

## 3. Plan-only layer and in-game status

| Dressing | Plan art | UEFN live map | Notes |
| --- | --- | --- | --- |
| Floor paint, hazard aprons, wall safety line | Done | Pending | Decals or material paint; no collision |
| Cable trench and junction boxes | Done | Pending | Decal or thin static mesh; flush with floor |
| Drain grates and manholes | Done | Pending | Flush decal or low mesh; keep floor top at Z = 8 |
| Puddles, oil stains, skid marks | Done | Pending | Decals; no collision |
| Container doors, lock rods, vents, stencils, rust | Done | Pending | Material detail or decals on the existing containers |
| Wall floodlights and light cones | Done | Pending | 8 static lights; no dynamic shadows |
| Platform beacons and tower beacons | Done | Pending | Small emissive props plus glow; no gameplay effect |
| Backdrop container stacks | Done | Pending | Outside the wall; no collision in play |
| Lane route overlay | Done | Plan only | In play the lane plates are the red floor asset |

The plan layer is toggled by the **Dressing** chip on the site. The SVG labels it `DRESSING LAYER · PLAN-ONLY ART`. The 80-prop table in [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse) does not include any of these items.

## 4. Zone-by-zone dressing

### Center platform

- **Plan:** 3 x 3 amber plates with a drop shadow, four corner hazard blocks, four dark floor grates at +/-430 cm, four warm corner beacons, a `RELOAD PLATFORM` plaque and a `HOT ZONE ×2` tag.
- **UEFN:** keep the 9 platform plates and the 120 cm height. Add four small warm point lights at the platform corners (about +/-530 cm, Z = 150 cm) with a short radius. Add four hazard decals at the corners and four grate decals at +/-430 cm. Do not add collision on the platform surface.

### Ramps

- **Plan:** four amber slatted ramps with a hazard strip at the low edge, a hazard strip at the top, an extra low chevron and six rail posts per ramp. The east and west ramp labels sit in the clear gap between the cover containers.
- **UEFN:** keep the four ramp rows and `RampCenterZ = -72`. Add hazard decals at the low edge on the floor (512 x 64 cm, centered at +/-1158 cm on the axes). Add thin rail posts or side strips only if they do not narrow the 512 cm ramp mouth. Keep the ramp top flush at Z = 128.

### Cover ring and edge cover

- **Plan:** 9 cover containers and 6 edge containers with door ends, two lock rods, hinges, handles, vents on every third container, rust streaks on every second container and stencil IDs `C-1` .. `C-9` and `E-1` .. `E-6`.
- **UEFN:** keep the 15 container rows and their positions. Apply the door, lock-rod, vent and rust detail as material or decal work on the existing container asset. Do not add new cover props in the lanes or on the ramp mouths.

### Outer band and wall ring

- **Plan:** 40 wall containers with door ends, lock rods, vents, rust and stencil IDs `W-01` .. `W-40`. A dashed yellow safety line at 2420 cm, a cable trench at 2440 cm with 8 junction boxes, 8 drain grates at 2320 cm and 8 wall floodlights at the side midpoints.
- **UEFN:** keep the sealed 40-container ring. Add a dashed safety line decal or painted strip inside the wall at about 2420 cm. Add drain grates at the 8 corner angles (22.5, 67.5, ... 337.5 degrees) at 2320 cm. Add a cable trench decal at 2440 cm with junction boxes at the 8 corners. Mount 8 cool floodlights on the inner wall face at the side midpoints (0, 45, ... 315 degrees) at about 2460 cm, aimed at the center.

### Spawn decks

- **Plan:** 3 green deck plates with 6 pads, a green edge strip at 2156 cm, a spawn arrow at 1700 cm and deck pills.
- **UEFN:** keep the 3 deck rows and 6 spawn pads. Add a thin green light strip along the outer deck edge and a painted arrow on the deck floor pointing to the center. Keep the pads at Z = 10 and the deck top at Z = 10.

### Towers

- **Plan:** 3 violet lattice towers with a base plate, a dashed hazard ring at 0.78 x tower size, four guy wires with anchors and a red beacon.
- **UEFN:** keep the 3 tower rows at 1650 cm. Add a red beacon at the top (Z about 770 cm) and a dashed hazard ring decal at the base. Guy wires are optional; if added, keep them outside the walkable lane and above head height.

### Backdrop

- **Plan:** 4 faint container stacks in the dark corners beyond the wall, with small red marker lights.
- **UEFN:** optional. If the prop budget allows, place stacked containers outside the wall at about 3280 cm from the center at the 8 corner angles, or 4 stacks at the corners. They must sit outside the wall and outside the playable floor edge. Do not add collision inside the yard.

## 5. Floor markings and decals

| Item | Count | Position | Size / note |
| --- | --- | --- | --- |
| Hazard ramp aprons | 4 | +/-1158 cm on the X and Y axes | 512 x 64 cm, hazard stripes |
| Platform corner blocks | 4 | Platform corners, about +/-649 cm | 76 x 76 cm hazard squares |
| Wall safety line | 1 | Octagon at 2420 cm | Dashed yellow line, 12 / 7 dash |
| Cable trench | 1 | Octagon at 2440 cm | Dark trench, 8 junction boxes at corners |
| Drain grates | 8 | 2320 cm, angles 22.5 + 45k | About 184 x 81 cm, slatted |
| Manhole covers | 4 | 1750 cm, angles 45, 135, 225, 315 | About 162 cm across |
| Puddles | 18 | Outer band and mid ring | 10 to 30 px on the plan; dark blue with a cool highlight |
| Oil stains | 6 | 1450 cm, angles 0, 40, 100, 180, 280, 320 | Dark brown-black, low opacity |
| Tire skid pairs | 4 | 2258 and 2290 cm, angles 45, 135, 225, 315 | Two arcs per pair, +/-7 and +/-6 degrees |
| Flow arrows | 4 | 2180 cm, angles 45, 135, 225, 315 | Small yellow chevrons, clockwise |
| Spawn arrows | 3 | 1700 cm, deck angles 90, 210, 330 | Green chevrons pointing to the center |
| Deck edge strips | 3 | 2156 cm, deck angles 90, 210, 330 | Green light strip, 92 px long on the plan |

## 6. Container dressing

- **Door end:** a slightly lighter band at the right end of each container, with two vertical lock rods, top and bottom hinges and a small handle.
- **Vents:** a dark vent with three slats on every third container.
- **Rust:** two short vertical streaks near the bottom edge on every second container.
- **Stencils:** `W-01` .. `W-40` on the wall ring, `C-1` .. `C-9` on the cover ring, `E-1` .. `E-6` on the edge cover. Small mono text, low opacity.
- **Corner castings:** the four small corner blocks stay on every container.

In UEFN, apply these as material detail or decals on the existing container asset. Do not replace the container asset or change its size; the 520 cm wall spacing and the 1250 / 2100 cm rings depend on the 595.5 x 242.5 x 293.4 cm size.

## 7. Lighting plan

| Light | Count | Position | Color | Note |
| --- | --- | --- | --- | --- |
| Wall floods | 8 | Inner wall face, side midpoints, about 2460 cm | Cool blue `#b8e4ff` to `#5b9dff` | Aim at the center, 560 cm reach, no dynamic shadows |
| Platform beacons | 4 | Platform corners, about +/-530 cm, Z = 150 cm | Warm amber `#ffe4ae` / `#ffc857` | Small radius, the only warm mass |
| Tower beacons | 3 | Tower tops, Z about 770 cm | Red `#ff5a4d` | Small glow, no gameplay effect |
| Spawn deck strips | 3 | Outer deck edge, 2156 cm | Green `#39e58c` | Thin emissive strip |
| Haze | 3 | Outer band and center | Cool blue and warm amber | Low-opacity fog or post-process, no gameplay effect |

Keep the sky and fog cool. Do not add a second warm key light in the outer band; the platform must stay the first read. Use static lights and no dynamic shadows for the dressing lights.

## 8. UEFN build plan (when the MCP is back)

1. **Check the editor.** Run `bun tools/uefn_mcp.js info`. If the MCP is unreachable, stop; do not guess asset paths.
2. **Search the asset registry.** Find and record PPID paths for: a cool floodlight or spotlight prop, a warm point light or beacon, a red beacon, hazard stripe decal, drain grate, manhole cover, puddle decal, oil stain decal, skid mark decal, cable or conduit, container vent, warning sign, and a container stack for the backdrop. Use the editor asset search or `ListDeviceAssets`; record each path in this doc before placing.
3. **Place floor dressing first.** Decals and flush meshes only. Keep the floor top at Z = 8. Do not add collision in the lanes, on the ramps or on the platform.
4. **Place container detail.** Apply door, lock-rod, vent, rust and stencil detail to the existing 40 wall, 9 cover and 6 edge containers. Do not move or resize the containers.
5. **Place lights.** 8 wall floods, 4 platform beacons, 3 tower beacons, 3 deck strips. Use static lights, no dynamic shadows, and check the view from each spawn deck.
6. **Place the backdrop.** Optional container stacks outside the wall. Keep them outside the playable floor edge and outside the wall ring.
7. **Validate and compile.** Run `bun tools/uefn_mcp.js validate`, then `build`. Expect the same 2 valid, 0 invalid, 1 known UEFN 44.00 warning.
8. **Run a session.** `bun tools/uefn_mcp.js session start`, then `verse`. The log must still show `RR ARENA: 80/80 props placed. Course ready.` and the four table lines. Dressing must not change the prop count or the table lines.
9. **Walk the checks.** Stand on each deck; walk each lane; climb each ramp; walk the outer band; check the tower sightlines; check the floor top at Z = 8; check the lights from all three decks.
10. **Update the docs and plan.** Record the new asset paths and any placement changes in this doc, [docs/LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md) and [docs/MAP_COURSE.md](MAP_COURSE.md). If the plan changes, run `bun site/tools/build_map.mjs` and `bun site/tools/check.mjs`.

## 9. Performance and collision rules

- **Gameplay table stays 80 rows.** Dressing is separate. Do not add rows to `Placements` for art.
- **No new collision in play.** Floor decals, puddles, skid marks, hazard paint and stencils are visual only. Drain grates and manholes must be flush or low enough to walk over.
- **Keep the lanes clear.** No crates, barrels, signs or lights in the three lanes, at the ramp mouths or on the spawn decks.
- **Keep the sightlines.** Do not add tall dressing between the center and the wall that blocks the tower sightline breaks.
- **Light budget.** 8 wall floods, 4 platform beacons, 3 tower beacons and 3 deck strips. Use static lights and no dynamic shadows.
- **Prop budget.** Check the island prop count before adding backdrop stacks. The 80 gameplay props and 169 floor tiles are the baseline.
- **No gameplay change.** Dressing must not change health, damage, spawn, scoring, events, timers or the 3-player match flow.
- **Plan performance.** Repeated plan dressing uses 7 shared symbols and 173 `<use>` references; the site loads the plan only near the viewport. See [docs/PERFORMANCE.md](PERFORMANCE.md) for the size and element budgets.

## 10. Acceptance checks

- [ ] The plan SVG has 86 `map-part` nodes, 8 gameplay layers, 2 `layer-dressing` groups, the dressing key and the same 80-row counts.
- [ ] The committed SVGs match `bun site/tools/build_map.mjs --check`.
- [ ] The site Dressing chip hides and shows the dressing layer; Show all restores it.
- [ ] The plan labels the dressing layer as plan-only art and hides decorative dressing from screen readers.
- [ ] The UEFN log still shows `RR ARENA: 80/80 props placed. Course ready.` and the four table lines.
- [ ] The floor top is Z = 8 across the yard; the platform top is Z = 128; the deck top is Z = 10.
- [ ] No dressing blocks a lane, ramp mouth, spawn pad or tower sightline.
- [ ] The view from each spawn deck reads the same: center platform ahead, a ramp mouth within a few steps, cool outer band and one warm core.
- [ ] The 3-player match checks in [docs/PLAYTEST.md](PLAYTEST.md) still pass.

## 11. Handoff links

- [docs/LEVEL_DESIGN_SPEC.md](LEVEL_DESIGN_SPEC.md) - the full level design contract.
- [docs/MAP_COURSE.md](MAP_COURSE.md) - the course walkthrough and placement table.
- [docs/BUILD_IN_UEFN.md](BUILD_IN_UEFN.md) - the build and device steps.
- [assets/map_course.svg](../assets/map_course.svg) - the generated plan with the dressing layer.
- [site/tools/build_map.mjs](../site/tools/build_map.mjs) - the plan generator.
- [Verse/ReloadRumble/rr_arena.verse](../Verse/ReloadRumble/rr_arena.verse) - the 80-row gameplay table.
- [TASKS.md](../TASKS.md) - the card board and live wiring facts.
- [HANDOFF.md](../HANDOFF.md) - current state, commands and safety rules.
