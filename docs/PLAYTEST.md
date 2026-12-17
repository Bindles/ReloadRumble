# 3-player acceptance match - ReloadRumble: Shatter Yard

The gate to publish. The boot log, HUD, events, clock, draw and ramp checks passed in a solo session. The core loop has **not** been observed with three players. This checklist is the test.

- Publish pack: [PUBLISH_PACK.md](PUBLISH_PACK.md)
- Onboarding: [ONBOARDING.md](ONBOARDING.md)
- Build workflow: [BUILD_IN_UEFN.md](BUILD_IN_UEFN.md)
- Map course: [MAP_COURSE.md](MAP_COURSE.md)
- Task board: [../TASKS.md](../TASKS.md)
- Handoff: [../HANDOFF.md](../HANDOFF.md)
- Site: <https://reloadrumble-ky4zxb.freebuff.site>

## Status

| Item | Value |
| --- | --- |
| Repo version | 1.1.0 |
| Last live build | 1.0.0 (74/74 props, solo session) |
| New arena | 80 props: 40 wall, 9 platform, 4 ramp, 3 deck, 9 cover, 6 edge, 3 tower, 6 lane guide |
| Compile | Pending. The UEFN MCP is offline. |
| 3-player test | Pending. No second client in the workspace. |
| HUD callouts | SHUTDOWN, UNSTOPPABLE and ON A RAMPAGE in repo; compile pending |
| Test build | The 1.1 build after a clean compile and validate |

## Preconditions

- [ ] UEFN is open on `ReloadRumble_Built`; the MCP endpoint is up.
- [ ] `bun tools/uefn_mcp.js write` has copied the repo `Verse/` files.
- [ ] `bun tools/uefn_mcp.js build` is clean.
- [ ] `bun tools/uefn_mcp.js validate` is 2 valid, 0 invalid, 1 known UEFN 44.00 warning.
- [ ] Three real clients are ready: host plus two players. A second client is not available in this workspace; use three machines or three accounts.
- [ ] Voice comms are on. One person reads the log and calls the checks.
- [ ] Screen recording is on for the host. Record the full match.
- [ ] The host can read the UEFN Output Log or run `bun tools/uefn_mcp.js verse` after the session.
- [ ] The testers have read [ONBOARDING.md](ONBOARDING.md).

## Expected log lines

The table is three lines; the lane-guide count is on its own line. The `80/80` line and the lane-guide line are the gate.

```text
RR ARENA: 80/80 props placed. Course ready.
RR ARENA: table: 40 wall, 9 platform, 4 ramp.
RR ARENA: table: 3 deck, 9 cover, 6 edge, 3 tower.
RR ARENA: table: 6 lane guide.
RELOAD RUMBLE started. First to 15 eliminations.
```

Event lines, when they fire:

```text
RELOAD RUMBLE: event GOLDEN GUN for 20s.
RELOAD RUMBLE: event DOUBLE RELOAD for 30s.
RELOAD RUMBLE: event HOT ZONE for 25s.
RELOAD RUMBLE: event over.
RELOAD RUMBLE: match over. Best streak X.
```

If the first line is not `80/80`, stop. Read the warning above it. Do not test gameplay on a partial arena. If the third table line is not `RR ARENA: table: 6 lane guide.`, the lane-guide part is not in the build; stop and fix the table.

## The ten checks

| # | Check | Pass/Fail | Notes |
| --- | --- | --- | --- |
| 1 | Boot and arena |  |  |
| 2 | Spawn protection and respawn |  |  |
| 3 | Kill and reload |  |  |
| 4 | Tier ladder |  |  |
| 5 | Catch-up |  |  |
| 6 | Revenge and streak |  |  |
| 7 | Yard events, including HOT ZONE |  |  |
| 8 | Clock and overtime |  |  |
| 9 | Recap, rematch and career |  |  |
| 10 | Late join and leave |  |  |

A check passes only when every expected result in its section happens. A partial pass is a fail. Record the timecode and the log line for every fail.

## 1. Boot and arena

**Do**

1. Start the session with three players. Let the island auto-start or force-start at three players.
2. Read the log before anyone moves.
3. Each player walks off their deck and looks at the center.
4. Walk the south-west and north-west lane guides to the west and east ramps.

**Expect**

- `RR ARENA: 80/80 props placed. Course ready.`
- `RELOAD RUMBLE started. First to 15 eliminations.`
- No `no spawners wired`, no `wire 5 Item Granters`, no missing-prop warning.
- Three players spawn on three different decks, at Z = 10, facing the center.
- The board shows `SCORE ... TO 15` with all three names.
- The center platform is ahead; the wall ring is sealed; the floor is solid.
- The six lane-guide plates are visible from the south-west and north-west decks and lead to the west and east ramps.
- The `RAMP AHEAD` banner shows about 10 seconds after the start.

**Fail if:** a player spawns off a deck, a prop is missing, the lane guides are absent, or a wiring warning appears.

## 2. Spawn protection and respawn

**Do**

1. Player A shoots player B within 2 seconds of B's spawn.
2. Stop. Let B respawn after an elimination.
3. Time the respawn from the elimination to the new character.

**Expect**

- B takes no damage during the 2-second spawn protection.
- B respawns after about 3 seconds on a random deck pad.
- B has full health and full shield on respawn.
- The spawn protection ends after 2 seconds; B can be damaged then.
- No player is stuck in the floor or under the arena.

**Fail if:** a spawn kill lands inside 2 seconds, the respawn takes more than 5 seconds, or a player spawns outside the yard.

## 3. Kill and reload

**Do**

1. Player A eliminates player B with the tier-1 pistol.
2. A checks health, shield and weapon immediately.
3. A checks the kill banner and the board.
4. A fires the new gun.

**Expect**

- A's score goes from 0 to 1.
- A has full health and full shield.
- The old gun is removed and a fresh tier-1 pistol is equipped.
- The first kill of a match shows `FIRST BLOOD   A ELIMINATED B 1/15   TIER 1/5 PISTOL   RELOADED`; later normal kills show `A ELIMINATED B ...` with the score, tier, gun and reload tag.
- The kill banner stays for its full time; the leader banner (`A TAKES THE LEAD`) follows it, not over it.
- The board updates to `A 1`.
- The new gun fires and reloads normally.

**Fail if:** the score does not move, the health or shield is not full, the old gun stays, or the new gun does not fire.

## 4. Tier ladder

**Do**

1. A reaches 3, 6, 9 and 12 eliminations. Use a private corner or a cooperative B; do not fake the kills in the log.
2. After each threshold, check the equipped gun and the banner.
3. At 12, check the tier-5 pump.

**Expect**

| Kills | Tier | Gun |
| --- | --- | --- |
| 0 | 1 | Common pistol |
| 3 | 2 | Uncommon SMG |
| 6 | 3 | Rare tactical shotgun |
| 9 | 4 | Epic assault rifle |
| 12 | 5 | Legendary pump shotgun |

- The banner shows the correct `TIER X/5` and gun name.
- The gun changes on the kill that reaches the threshold, not one kill later.
- The catch-up rule does not change the score.

**Fail if:** a tier is skipped, the gun does not match the table, or the tier changes at the wrong kill count.

## 5. Catch-up

**Do**

1. A leads by 7 or more eliminations.
2. B respawns.
3. B checks the equipped gun and the score.
4. B checks the `CATCH-UP` banner.

**Expect**

- B's score is unchanged.
- B spawns with the gun for 6 kills behind the leader. If A has 8, B gets the tier for 2 kills (tier 1). If A has 12, B gets the tier for 6 kills (tier 3).
- The `CATCH-UP TIER X/5` banner shows for about 3 seconds.
- The catch-up gun does not persist after B earns a tier naturally; the normal ladder takes over.

**Fail if:** the score changes, the gun is the leader's tier, or the banner is missing.

## 6. Revenge and streak

**Do**

1. A eliminates B.
2. B respawns and eliminates A. Wait for the banner.
3. A respawns and eliminates B three times without dying. Wait for each streak banner.
4. C eliminates A while A has a 3+ kill streak. C must not be the player A last killed, so the kill takes the normal kill-banner path and not the revenge path.
5. A respawns and scores five eliminations without dying. Wait for the streak banner after the fifth kill.
6. Continue with A to eight eliminations without dying. Wait for the streak banner after the eighth kill.
7. Let the match end and read the win banner.

**Expect**

- B's kill on A shows `REVENGE B ELIMINATED A`.
- A's third consecutive kill shows `A IS ON FIRE 3 IN A ROW` after the kill banner.
- A's streak resets to 0 when C eliminates A.
- C's kill on A shows a `SHUTDOWN C ELIMINATED A` kill banner with C's score, tier, gun and reload tag. It replaces the normal kill banner, unless the kill is revenge, first blood or match point.
- A's fifth consecutive kill shows `A IS UNSTOPPABLE 5 IN A ROW` after the kill banner; the streak banner reads `ON FIRE` at 3-4 kills.
- A's eighth consecutive kill shows `A IS ON A RAMPAGE 8 IN A ROW` after the kill banner; the streak banner reads `UNSTOPPABLE` at 5-7 kills.
- The win banner shows the match-best streak.
- The streak banner does not show for a kill that lands after a newer kill (the tick guard).
- When a kill both extends the lead and earns a streak banner, the leader banner follows the streak banner. A newer kill cancels the pending leader banner.

**Fail if:** revenge does not show, the streak counts across deaths, the `ON FIRE`, `UNSTOPPABLE` or `ON A RAMPAGE` milestone is missing or wrong, `SHUTDOWN` is missing when a 3+ streak is ended, or the win banner shows the wrong best streak.

## 7. Yard events, including HOT ZONE

**Do**

1. Wait for the first event at 45 seconds.
2. Play through at least three events across two matches, so all three event types appear. The pool is random; if a type does not appear, run another match.
3. For Golden Gun, check every player's gun and the 20-second length.
4. For Double Reload, check that a kill counts 2 and the 30-second length.
5. For HOT ZONE, check that a platform kill counts 2 and a floor kill counts 1, for 25 seconds.
6. Watch for the `5 SECONDS` warning near the end of each event.
7. Check the event-over banner and the restored gun.

**Expect**

- `YARD EVENT INCOMING` shows for about 3 seconds before the event.
- Golden Gun: every player gets the top gun for 20 seconds; the kill banner tag says `GOLDEN GUN`.
- Double Reload: every kill counts 2 for 30 seconds; the kill banner tag says `DOUBLE RELOAD`; a kill at 14 does not go past 15.
- HOT ZONE: platform kills count 2 for 25 seconds; floor kills count 1; the kill banner tag says `HOT ZONE`; the platform is the 12.1 m center deck.
- The `5 SECONDS` warning shows for each event.
- `EVENT OVER` shows and the normal tier gun returns.
- The next event starts 75 seconds after the previous event ends.

**Fail if:** an event does not start, the effect is wrong, a kill goes past 15, the warning is missing, or the gun does not return.

## 8. Clock and overtime

**Do**

1. Watch the 60, 30 and 10-second warnings.
2. At time up, force a tie. The next elimination should win.
3. In a second match, force a tie and let two minutes pass without a score.
4. In a third match, force a tie and let the overtime clock expire with the tie intact.

**Expect**

- `ONE MINUTE LEFT`, `30 SECONDS LEFT`, `10 SECONDS LEFT`.
- A tie at time up shows `TIME OVERTIME NEXT ELIMINATION WINS`; the next kill ends the match.
- Two minutes without a score: the top score wins.
- A still-tied match: `TIME UP DRAW`; the match ends without a winner.
- The Timer HUD and the Verse clock agree within 1 second.

**Fail if:** a warning is missing, the wrong player wins, or the match does not end.

## 9. Recap, rematch and career

**Do**

1. A reaches 15. Read the win banner and the recap.
2. Wait for the `REMATCH IN 3s` countdown and the rematch at about 8 seconds.
3. At the start of the new match, wait 6 seconds for the career line.
4. Check the scores, the clock and the arena.
5. Play the second match and check the career line again at 6 seconds.
6. Optional end check: set `RematchEnabled = false`, finish a match, and confirm the recap holds, then the End Game device fires 3.5 seconds later (about 8.5 seconds after the win banner). Set `RematchEnabled` back to true.

**Expect**

- The win banner shows the winner, the score and the match-best streak.
- The recap shows each player's score, best streak, revenges and top tier.
- The career line shows 6 seconds into the new match: session wins, kills and best streak.
- The rematch starts after about 8 seconds: scores reset to 0, the clock resets to 8:00, the arena is not duplicated, and the players keep playing.
- If an event was active when the match ended, the new match starts with no event and everyone on their tier gun.
- Career wins, kills and best streak persist across the rematch in the same session.
- A new session starts the career at zero.
- With `RematchEnabled = false`, the End Game device fires after the recap and the 3.5-second end delay.

**Fail if:** the recap is missing, the rematch does not start, an old event carries into the new match, the arena doubles, the clock does not reset, the career resets on rematch, or the End Game device does not fire with rematches off.

## 10. Late join and leave

**Do**

1. Start a match with two players. Let a third join mid-match.
2. Check the late player's score, gun and HUD.
3. Have one player leave mid-match.
4. Check the banner and the last-standing result.
5. Have a player who scored in match 1 leave before the rematch, then rejoin in match 2. Check their score, streak and HUD.

**Expect**

- The late player joins with score 0 and the catch-up gun for the current leader.
- The board updates to three names.
- The late player can spawn, fight and score.
- A returning player starts match 2 at score 0 with a clean streak and revenge state.
- A player-left banner shows.
- If the match drops to one player, that player wins.
- No crash, no stuck HUD, no duplicate arena.

**Fail if:** the late or returning player starts with an old score, the board does not update, or the last-standing win does not fire.

## Sign-off

| Item | Value |
| --- | --- |
| Date |  |
| Build / commit |  |
| Host |  |
| Player 2 |  |
| Player 3 |  |
| Result | Pass / Fail |
| Failed checks |  |
| Log file |  |
| Recording |  |
| Notes |  |

## Known limits

- **No second client in this workspace.** The test needs three real clients. Do not mark it passed from a solo session.
- **The 1.1 code is not compiled.** The last live build is 1.0.0 at 74/74. The 80/80 log line is the first gate.
- **Career is session-only.** There is no persistent leaderboard.
- **Solo Lab has no AI targets.** It is a no-timer, no-events warm-up with a chosen tier; a lone tester can start without a lobby wait. Add a Guard Spawner for targets.
- **Game-feel is HUD-only.** Low-health text, leader banner, 5-second warning, ramp hint, kill banner, SHUTDOWN and streak milestone callouts. A leader crown/aura, HOT ZONE platform glow and a dedicated kill-confirm sound are art/audio tasks; the HUD event sound covers the kill banner.
- **The lane guides are new.** Walk them on all three decks before the match test.
- **The event pool is random.** Three events across two matches is the minimum; a full pass needs at least one of each type.
- **The test is the publish gate.** Do not publish on a partial pass.
