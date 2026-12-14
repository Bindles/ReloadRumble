# Build RELOAD RUMBLE in UEFN

You asked for a new map for this game, not a change to your other project. Two ways to get it:

- **With a model folder (what I did).** UEFN can only make a project in its own window. So I took the file layout from a project UEFN made for you, copied it, and put this game's Verse file in it. The script is `tools/new_project.sh`. Open the new folder from the UEFN project browser.
- **By hand.** Better if you want UEFN to fully register the project on your account. Use the steps below: Island Templates -> Blank -> `ReloadRumble`.

Time: about 20 minutes. The course builds itself; you place 6 spawn pads and wire 16 devices.
You need: UEFN (43.00 or newer), and 3 Fortnite accounts to test the full match.

Device menu names can move between UEFN versions. The names below match UEFN 44.00.

## 1. Create the project

You must make the project in the UEFN window. There is no command to make a new project from the command line.

1. Open UEFN. If the News window shows, click **Let's get started!**.
2. In the Project Browser, click **Island Templates** -> **Blank**.
3. At the bottom of the window, name it `ReloadRumble`. Use only letters, numbers and `_`. No spaces.
4. Click **Create**. A new map opens. Press **Ctrl+S** and save the map as `RR_ShatterYard`. The project stays `ReloadRumble`.

If the project shows only a **Sync** button and no **Open** button, click **Sync** and wait. Then open the folder it made.

## 2. Add the Verse device

1. In the menu bar, go to **Verse > Verse Explorer**.
2. Right-click the project name -> **Add new Verse file to project**.
3. In the Create Verse Script window, pick the **Verse Device** template.
4. Set **Device Name** to `reload_rumble_device`. Click **Create**.
5. Double-click the new file in Verse Explorer. It opens in VS Code. Select all, delete, and paste the full contents of `Verse/ReloadRumble/reload_rumble.verse`.
6. Save, then go to **Verse > Build Verse Code**. Wait for "Build succeeded".
7. Add a second Verse device named `rr_arena_device` and paste `Verse/ReloadRumble/rr_arena.verse`. This is the course builder. Build Verse Code again.

If you see errors, check for pasted tabs or missing lines. The file uses 4 spaces for indentation.

On start, the Output Log shows `RELOAD RUMBLE started`. Use that line to confirm the device is live.

## 3. Place the devices

Drag each device from the Content Drawer (`Fortnite > Devices`) into the level.
Hide the logic devices under the floor. The 6 spawners are the exception: they go on the floor in the 3 spawn zones.

### Player Spawners - 6

| Device | Name | Settings |
| --- | --- | --- |
| Player Spawner | `Spawn_1` ... `Spawn_6` | Enabled During Phase = Gameplay. Leave the rest at default. |

Place 2 pads on each of the 3 decks. The coordinates are in `docs/MAP_COURSE.md` and `assets/map_course.svg`.

### Item Granters - 5

Each granter holds **one** weapon. Keep the order. This is the weapon ladder.

| Device | Name | Item |
| --- | --- | --- |
| Item Granter | `Granter_T1` | Common Pistol |
| Item Granter | `Granter_T2` | Uncommon SMG |
| Item Granter | `Granter_T3` | Rare Tactical Shotgun |
| Item Granter | `Granter_T4` | Epic Assault Rifle |
| Item Granter | `Granter_T5` | Legendary Pump Shotgun |

Settings: Number to Grant = 1. Grant on Cycle = No. Grant While Offline = No.

### Item Remover - 1

| Device | Name | Settings |
| --- | --- | --- |
| Item Remover | `LoadoutRemover` | Affected Items = **All** |

This clears the old gun before the reload grant. Without it, players collect duplicate guns.

### HUD Messages - 2

Both devices are global. They use different layers, so both stay on screen.

| Device | Name | Settings |
| --- | --- | --- |
| HUD Message | `HUD_Board` | Message Recipient = **All**. Show for Duration = Timed. Display Time = 3. Placement = Custom. Screen Anchor = **Top Right**. Layer = **1**. |
| HUD Message | `HUD_Event` | Message Recipient = **All**. Show for Duration = Timed. Display Time = 3. Placement = Custom. Screen Anchor = **Center**. Layer = **2**. Play Sound = a short stinger (optional). |

Verse sets the display time on every call. **The two layers must be different.** Only one message per layer is visible at a time. Layer 0 is the front layer. The board uses 1 and the banner uses 2.

### Timer - 1

| Option | Value |
| --- | --- |
| Duration | 480.0 (must match `MatchLengthSeconds`) |
| Auto Start | No (Verse starts it) |
| Count Down | Yes |
| Display Time In | Minutes and Seconds |
| Timer Running Text | `MATCH TIME` |
| Visible During Game | Yes |

### End Game - 1

| Device | Name | Settings |
| --- | --- | --- |
| End Game | `EndGame` | Activating Team = **No** |

## 4. Place and wire the Verse device

1. Compile the Verse code, if you have not already.
2. In the Content Drawer, open the **CreativeDevices** folder. Find `reload_rumble_device` and drag it into the level. Hide it under the floor.
3. Select it. In the **Details** panel, fill these fields:

| Field | Value |
| --- | --- |
| Spawners | Add 6 elements: `Spawn_1` ... `Spawn_6` |
| LoadoutGranters | Add 5 elements, in order: `Granter_T1` ... `Granter_T5` |
| LoadoutRemover | `LoadoutRemover` |
| BoardHud | `HUD_Board` |
| EventHud | `HUD_Event` |
| MatchTimer | Timer device |
| EndGameDevice | `EndGame` |

For an array field, click **+** to add each element, then pick the device.

## 5. Island Settings

Select **IslandSettings** in the Outliner and use these values.

### Game

| Option | Value |
| --- | --- |
| Max Players | 3 |
| Teams | 3 teams, team size 1 |
| Auto Start | On |
| Game Start Countdown | 3 seconds |
| Force Start at Max Players | On |
| Force Start Delay | 30 seconds |
| Join In Progress | On |

3 teams of 1 means no two players can be teammates. All three are enemies.

### Spawning

| Option | Value |
| --- | --- |
| Spawn Location | Spawn Pads |
| Spawn Pad Selection | Random |
| Respawn Type | Individual |
| Respawn Time | 3 seconds |
| Only Allow Respawn If Spawn Pads Found | On |
| Spawn Limit | Infinite |
| Spawn Immunity Time | 2 seconds |
| Override Spawn Immunity Time | On |

### Eliminations

| Option | Value |
| --- | --- |
| Down But Not Out | Off |
| Eliminated Player's Items | Delete |
| Allow Item Drop | Off |

### Rules and scoring

| Option | Value |
| --- | --- |
| Allow Building | Off |
| Harvesting | Off |
| Environment Destruction | Off |
| Fall Damage | Off |
| Show Individual Scores | Off |

If your build does not show one of these options, skip it. None of them break the Verse code.

## 6. Build the course

The course is code. You do not place arena props. One table in `rr_arena.verse` holds every placement.

1. Drag `rr_arena_device` from the CreativeDevices folder into the level at **0, 0, 0**. It is the arena center.
2. Select it. In the Details panel, set the 5 prop assets: `WallAsset`, `PlateAsset`, `RampAsset`, `CoverAsset`, `TowerAsset`.
3. You do not set the X/Y layout. The `Placements` table in `rr_arena.verse` holds all 73 props. The Details panel sets the Z height of each part group.
4. Place the 6 Player Spawners at the coordinates in `docs/MAP_COURSE.md`.
5. Click **Launch Session**. The Output Log shows `RR ARENA: 73/73 props placed. Course ready.`

Full layout, the placement table and the tuning fields: `docs/MAP_COURSE.md`.
Top-down plan: `assets/map_course.svg`.

If you would rather build the arena by hand, `docs/ARENA_AND_PUBLISH.md` has the older 60 m plan.

## 7. Playtest

1. Click **Launch Session**.
2. Check the first spawn: the board shows `SCORE <name> 0 TO 15` in the top right, the banner shows `FIRST TO 15 EVERY KILL RELOADS YOU`, and the player holds a pistol.
3. Use a second client (or a friend on a second account) for a kill test:
   - Banner: `<Killer> ELIMINATED <Victim> 1/15 TIER 1/5 PISTOL RELOADED`. The first kill adds `FIRST BLOOD`.
   - Killer: full health and shield, fresh gun.
   - Victim: respawns at a random pad after 3 seconds.
   - Board: both scores update.
   - At 3 kills: the banner shows tier 2, `SMG`, and the player holds an SMG.
   - Kill the player who last killed you: the banner shows `REVENGE ...`.
   - Get 3 kills in a row without dying: `... IS ON FIRE 3 IN A ROW` shows after the kill banner.
4. Set `MatchLengthSeconds` to 60 and the Timer Duration to 60 to test the end:
   - Unique leader: winner screen, then game end after 3.5 seconds.
   - Tie: `OVERTIME`, next kill wins. If nobody scores for 2 minutes, the match ends as a draw.
5. Set both values back to 480.
6. Catch-up test: play until one player has 9 kills, then join with a new account. The new player should hold the tier 2 SMG, see the catch-up banner, and show 0 on the board. Their score must not change.
7. Event test: set `FirstEventSeconds` to 10 and `EventGapSeconds` to 25, then launch. After 10 seconds the banner shows `YARD EVENT INCOMING`; three seconds later the event starts (`GOLDEN GUN ...` or `DOUBLE RELOAD ...`).
   - Golden Gun: every player holds the top gun for 20 seconds, then gets their tier gun back.
   - Double Reload: a kill adds 2 to the score.
   Set both values back to 90 and 75.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Player has no gun | `Spawners` or `LoadoutGranters` is empty or out of order. Check the arrays in the Details panel. |
| HUD is blank | Check both HUD devices are wired, Message Recipient = All, and `HUD_Board` and `HUD_Event` have different Layers. |
| Board and banner replace each other | Both devices are on the same Layer. Set the board to 1 and the banner to 2. |
| Kills do not count | The spawn event did not fire. Check that the 6 spawners are enabled and placed. |
| Players stay eliminated | Respawn Time must be set. Check Spawn Limit = Infinite and Only Allow Respawn If Spawn Pads Found = On. Verse also force-spawns after 6 seconds as a fallback. |
| Two guns after a kill | `LoadoutRemover` missing, or Affected Items is not All. |
| Match does not end | `EndGameDevice` is not wired, or `MatchLengthSeconds` is very large. The Timer device is only the visible clock. |
| Match ends at once | `MatchLengthSeconds` is 0 or very small. |
| Tier never reaches 5 | `Tier5Kills` must be below `EliminationsToWin`. |
| Names show as "Anonymous" | The name is a message value in Verse. It shows correctly in the HUD. Logs always show Anonymous; that is normal. |

## Notes

- The Verse device draws all logic. You can change the rules in its Details panel without editing code.
- To make the match shorter for events, change `EliminationsToWin` to 10 and `Tier5Kills` to 8. Also change the Timer duration.
- The Timer device is the visible match clock. The Verse clock uses the same length. Keep them equal.
- Add a short stinger to `HUD_Event` (Play Sound) for free kill and win audio. Do not use a long clip; it plays on every banner.
- Catch-up: a player more than `CatchUpKills` behind the leader spawns with the gun for `CatchUpKills` behind. A short banner shows on spawn. The score does not change. Set `CatchUpKills` to 0 to turn it off.
- Catch-up tuning: use 4 to 6 for a fair boost. A small gap gives the top guns. The floor follows the current leader.
