# Contributing to ReloadRumble

ReloadRumble lives in two places: this git repo is the source of truth for code, spec, docs and tooling; the live UEFN project `ReloadRumble_Built` is the running island. [TASKS.md](TASKS.md) is the contract for who writes what. Read it first.

Current state, live wiring facts, commands and known limits are in [HANDOFF.md](HANDOFF.md).

## Parallel-delivery card rules

This repo follows [skills/parallel-delivery/SKILL.md](skills/parallel-delivery/SKILL.md):

- **One card = one deliverable + one file set + one acceptance check.** A card names its owner, `Owns`, `Reads`, `Deliverable`, `Acceptance`, `Do not touch` and `Report`.
- **File ownership is disjoint.** No path may appear in two `Owns` rows; glob overlap counts as overlap. If two pieces of work need the same file, they are one card (or serial).
- **One wave at a time.** Cards in a wave run in parallel and write into the same working tree. Dispatch the next wave only after the integrator has reviewed the current wave's diff and re-run acceptance on the combined tree.
- **Contracts before fan-out.** Types, names, commands, device names and file layout are fixed in `TASKS.md` before cards start. Decisions go in the contract, not in a brief.
- **Integrate yourself (Card 4).** The integrator snapshots `git status --porcelain`, takes the wave delta, checks every changed path against the card reports, fixes seams, and runs the full check once on the combined tree.
- **Narrow checks per card.** A card runs only the check that proves its own work. Full build, full session and broad test runs belong to the integrator / Card 0. Cards do not own build output or caches.
- **Verify claims, don't relay them.** A report is a claim. Check it against the diff, the command output and the exit code. "Compiles" does not mean "runs", and "runs" does not mean "observed working".
- **Cards cannot spawn cards.** Subagents are flat; depth comes from waves and integration, not nesting.

## File ownership (current board)

| Card | Owner | Owns (write) | Must not touch (examples) |
| --- | --- | --- | --- |
| 0 Wiring | Buffy | the live UEFN project only | repo docs owned by cards 1-3 |
| 1 Spec | spec agent | `docs/LEVEL_DESIGN_SPEC.md` | `TASKS.md`, `README.md`, other `docs/`, `tools/`, `skills/`, `Verse/`, `assets/` |
| 2 Docs | docs agent | `README.md`, `docs/BUILD_IN_UEFN.md`, `docs/MAP_COURSE.md`, `docs/ARENA_AND_PUBLISH.md` | `docs/LEVEL_DESIGN_SPEC.md`, `TASKS.md`, `HANDOFF.md`, `CONTRIBUTING.md`, `tools/`, `skills/`, `Verse/`, `assets/` |
| 3 Handoff | handoff agent | `HANDOFF.md`, `CONTRIBUTING.md`, `tools/uefn_mcp.js` | `README.md`, `docs/`, `TASKS.md`, `Verse/`, `skills/`, `assets/`, live project |
| 4 Integration | Buffy | `TASKS.md`, git history | files owned by other cards |

All cards 0-4 are done. New work needs a new card in `TASKS.md` with a disjoint `Owns` set.

`TASKS.md` is authoritative. If this table and the board disagree, follow the board and report the drift.

## Card workflow

1. **Read** [TASKS.md](TASKS.md), [HANDOFF.md](HANDOFF.md) and your card.
2. **Check scope.** Write only inside your `Owns` paths. If the work needs a change in a sibling's path, leave it and report it.
3. **Do the work** to the card's deliverable. If blocked, report the blocker; do not invent a decision or silently widen scope.
4. **Run the card's acceptance check** (a command and expected result). A check that cannot run is reported as not run, not skipped silently.
5. **Report**: files changed, commands run with exit codes, and what you did not verify.
6. **Do not commit** unless the card says to. Card 4 / the integrator commits after verifying the wave.

## No RapidHub

RapidHub is off limits. Do not read, write, run or point any tool or script at it. Nothing in ReloadRumble depends on RapidHub.

## Source-of-truth rule

- **Repo `Verse/` is the source of truth.** The two Verse files are [Verse/ReloadRumble/rr_arena.verse](Verse/ReloadRumble/rr_arena.verse) and [Verse/ReloadRumble/reload_rumble.verse](Verse/ReloadRumble/reload_rumble.verse).
- Edit them here. Sync with `bun tools/uefn_mcp.js write`, then compile with `bun tools/uefn_mcp.js build`.
- Do not make hand edits in the live project's `Content/Verse/ReloadRumble/` as the primary path. If a live-only emergency edit is unavoidable, copy it back to the repo in the same change and note it in your report.
- `docs/LEVEL_DESIGN_SPEC.md`, [docs/MAP_COURSE.md](docs/MAP_COURSE.md) and the Verse `Placements` table must agree on counts, layout and rules. The table is the single list of prop positions.
- The project/documentation facts in [TASKS.md](TASKS.md) and [HANDOFF.md](HANDOFF.md) describe the live project; keep them current when Card 0 or Card 4 changes the live project.

## Live project safety

- **Do not create, delete, open, close or reload the live UEFN project.** Card 0 / the integrator owns it.
- **Do not use** `ReloadRumble` (first attempt, invalid) or `ReloadRumble_old` (kept history) as the live project.
- **Do not call mutating MCP tools from docs cards**: `write`, `setprops`, `place`, `SetClassicDeviceOption`, `AddToSceneFromAsset`, `session start/stop`, `StartSession`. Read-only `info`, `devices`, `validate`, `verse` and `build` are allowed.
- **No secrets in output.** `tools/uefn_mcp.js` does not print credentials; keep that property if you extend it.
- **No destructive commands.** No `git push`, reset, deploy, project reset, or actor deletion unless the user asks and the card owns it.
- **Config values are live state.** The `RR_Arena` prop PPIDs, `RR_Game` wiring, device options and island settings listed in [TASKS.md](TASKS.md) are applied in the map; changing them is a Card 0 live-project change, not a repo edit.

## Commit and verify rules

- **Verify before commit.** Run the card's narrow check plus `git status --porcelain`. Only the card's `Owns` paths should be modified or new. Report anything else.
- **Commit only what you own.** Stage specific files by path; do not `git add -A` across other cards' work.
- **Commit messages** state why the change was made in one or two sentences. No empty commits.
- **Integrator commits** after the wave review and combined-tree check. `git status` must be clean after the final commit.
- **Record what was checked.** In the report and commit context, say what ran and passed, and name anything not verified (for example, a live 3-player match).
- **Handy checks:**
  - `bun tools/uefn_mcp.js info` — project name, path, content root, map, MCP status.
  - `bun tools/uefn_mcp.js validate` — 2 valid, 0 invalid, 1 known UEFN 44.00 warning.
  - `bun build tools/uefn_mcp.js --target=node --outfile /tmp/uefn_mcp_check.js` — MCP tool bundles cleanly.
  - `git status --porcelain` — scope check.

## Related docs

- [TASKS.md](TASKS.md) — card board and live facts.
- [HANDOFF.md](HANDOFF.md) — current state, commands and limits.
- [README.md](README.md) — game overview and quick start.
- [docs/LEVEL_DESIGN_SPEC.md](docs/LEVEL_DESIGN_SPEC.md) — Shatter Yard level spec.
- [docs/MAP_COURSE.md](docs/MAP_COURSE.md) — map layout and builder fields.
- [docs/BUILD_IN_UEFN.md](docs/BUILD_IN_UEFN.md) — build and playtest steps.
- [docs/ARENA_AND_PUBLISH.md](docs/ARENA_AND_PUBLISH.md) — historical manual arena note and publishing checklist.
- [skills/parallel-delivery/SKILL.md](skills/parallel-delivery/SKILL.md) — card and wave workflow.
