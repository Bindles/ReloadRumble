# Onboarding and accessibility - ReloadRumble: Shatter Yard

What a new player needs in the first 30 seconds, and what the HUD must do for players who cannot rely on color or audio alone.

- Playtest: [PLAYTEST.md](PLAYTEST.md)
- Publish pack: [PUBLISH_PACK.md](PUBLISH_PACK.md)
- Map course: [MAP_COURSE.md](MAP_COURSE.md)
- Site: <https://reloadrumble-ky4zxb.freebuff.site>
- GitHub: <https://github.com/Bindles/ReloadRumble>

## The three rules

Use this card on the loading screen, the island page and the first-spawn banner. Keep the three lines short.

```text
KILL = RELOAD
Every elimination gives full health, full shield, and a fresh copy of your current gun.

FIRST TO 15
The match cap is 8:00. A tie goes to overtime: the next kill wins.

CLIMB THE LADDER
A new gun every 3 kills: pistol, SMG, shotgun, rifle, pump.
```

The in-game match-start banner says `FIRST TO 15 EVERY KILL RELOADS YOU TIER UP EVERY 3 KILLS`. The three-rule card is the longer version for the island page and the loading screen.

## First spawn

- You spawn on one of three decks, facing the center. The deck is at Z = 10; the arena floor is 8 cm below the deck top.
- The raised center platform is ahead. It is 120 cm above the floor and 12.1 m across.
- The north deck walks straight up the north ramp.
- The south-west and north-west decks are 30 degrees off the west and east ramps. A red lane guide of three plates leads from each deck to the nearest ramp. Follow it.
- The `RAMP AHEAD` banner shows about 10 seconds after the match starts. It is a reminder, not a rule.
- The scoreboard is top right. The event banner is center. The timer is the match clock.

## The first 30 seconds

| Time | What to do | Why |
| --- | --- | --- |
| 0-3 s | Look at the board and the center platform. Do not sprint into the open. | Spawn protection is 2 seconds. Use it to read the yard. |
| 3-10 s | Walk the lane guide to a ramp. The north deck is a straight walk; the other two decks follow the red plates. | The high ground is the fastest read on the fight. |
| 10-20 s | Take the platform or the cover ring. Keep one shoulder to a container. | The platform is open from four sides; the cover ring is the safe route. |
| 20-30 s | Take your first fight. A kill reloads you. Use the reset to push or disengage. | The reload is the loop. Do not hunt for health. |

## Controls

- **Keyboard and mouse:** Fortnite defaults. Fire, aim, reload, sprint, jump, crouch/slide. No custom bind.
- **Controller:** Fortnite defaults. No custom bind.
- **Build:** off. You cannot place structures.
- **Harvest:** off. You cannot farm materials.
- **Fall damage:** off. You can drop from the platform without fall damage.
- **Inventory:** no loot, no healing items, no item drop. The only gun is the one the game grants you.
- **Respawn:** about 3 seconds, random deck pad. Spawn protection is 2 seconds.

## Colorblind-safe cues

The HUD must not rely on red versus green. The current cues use text and geometry:

- **Tier:** the kill banner says `TIER 3/5 SHOTGUN`. The tier is a number and a gun name, not a color.
- **Leader:** the leader cue is the text `{PLAYER} TAKES THE LEAD`. The board uses names and numbers.
- **Events:** the event banner names the event: `GOLDEN GUN`, `DOUBLE RELOAD`, `HOT ZONE`. The five-second warning says `5 SECONDS`.
- **Streaks:** the streak cues are text: `ON FIRE` at 3, `UNSTOPPABLE` at 5 and `ON A RAMPAGE` at 8. Ending a player's 3+ streak shows `SHUTDOWN`.
- **Lane guides:** the six guide plates are raised geometry, not a color-only path. They are visible from the deck and lead to the ramp.
- **Score:** the board shows names and numbers. The goal is `TO 15`.
- **Recap:** the recap shows score, best streak, revenges and top tier as text.
- **Player identity:** the in-game HUD uses names, not color-coded teams. The site's tier cards use labels and item names.

Do not add a cue that is only a red/green flash. If a new cue uses color, pair it with a word or a shape.

## Audio

- The HUD event banner uses the `Message - Important` sound. It is on by default; kill banners use the same sound.
- A dedicated kill-confirm sound is **not** implemented. Do not rely on audio for the kill confirmation; the banner and the scoreboard are the confirmation.
- The low-health cue (`LOW HEALTH FIND COVER`) is a text banner. The leader cue is the `TAKES THE LEAD` banner, not a crown or aura. HOT ZONE has no platform glow. The `SHUTDOWN`, `UNSTOPPABLE` and `ON A RAMPAGE` cues are text banners with no extra sound.
- If you play with sound off, the game is still readable: every event and every kill has a text banner.

## Accessibility settings

- **Fortnite colorblind mode:** use the mode that fits. The HUD text does not depend on it, but the world and the weapon icons do.
- **HUD scale:** increase it if the top-right board is hard to read. The board is the persistent score.
- **Subtitles:** turn them on for the platform's audio. The island's own cues are text.
- **Motion:** the site has a reduced-motion path; the island has no forced camera motion.
- **Controller remapping:** use the platform's remap. The island does not override the defaults.
- **Text:** the HUD is English. The island page can be translated; the in-game strings are localized Verse messages where the platform supports it.

## Loading-screen copy

Use one of these lines. Keep the three-rule card nearby.

- **Three players. One yard. Every kill reloads you.**
- **First to 15. Tier up every 3 kills. Follow the lane guide to a ramp.**
- **Golden Gun. Double Reload. Hot Zone. The yard changes the rules.**
- **No build. No loot. No downtime. Kill, reload, climb.**

## Island page copy

**Short:** 3-player free-for-all. Every kill reloads you: full health, full shield, a fresh gun. First to 15 wins.

**Three bullets:**

- Every kill is a reset: full health, full shield and a fresh copy of your current-tier gun.
- The yard changes the rules: Golden Gun, Double Reload and HOT ZONE rotate through the match.
- Three equal lanes, one high ground: three decks at 120 degrees, four ramps and a raised center platform.

## Solo Lab

Solo Lab is the practice mode:

- `PracticeMode = true` on `RR_Game`.
- `PracticeTier` picks the gun tier, 0-4 (tier 1-5).
- No timer, no events, no win condition. The board shows `PRACTICE TIER X/5 NO TIMER`.
- A lone tester can start immediately; there is no lobby wait.
- Use it to warm up movement, the lane guides and the gun feel.
- It has **no AI targets** yet. Add a Guard Spawner manually if you want targets. The mode is a warm-up, not a full practice range.

## Known limits

- **Compile pending.** The 1.1 onboarding banner, the lane guides, the Wave 7 `SHUTDOWN` / `UNSTOPPABLE` / `ON A RAMPAGE` callouts and the Wave 8 match-flow fixes are in the repo, not in a compiled build. The last live build is 1.0.0 at 74/74. The UEFN MCP was checked again on 2026-12-17 and is still unreachable.
- **3-player test pending.** The onboarding has not been read by three new players in a live match.
- **Career is session-only.** The career line resets with a new session.
- **Game-feel is HUD-only.** Low-health text, leader banner, 5-second warning, ramp hint, kill banner, `SHUTDOWN`, `UNSTOPPABLE` and `ON A RAMPAGE`. A leader crown/aura, HOT ZONE platform glow and a dedicated kill-confirm sound are art/audio tasks.
- **The lane guides are new.** Walk them on all three decks before the match test.
- **The three-rule card is copy, not a device.** Put it on the island page and the loading screen; the in-game banner is shorter.
