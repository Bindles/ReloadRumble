#!/usr/bin/env bun
// ReloadRumble smoke test.
//
//   bun tools/smoke.js --dry-run   repo checks only; no UEFN, no session
//   bun tools/smoke.js             repo checks, then a live UEFN session
//
// The live mode starts a session, waits for the arena and game log lines,
// then stops the session. It needs the UEFN MCP at MCP_URL (default
// http://127.0.0.1:8000/mcp). The dry run is safe offline.
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = process.env.RR_ROOT ? resolve(process.env.RR_ROOT) : resolve(here, "..");
const dryRun = process.argv.includes("--dry-run");
const runtime = process.execPath;
const mcp = join(root, "tools", "uefn_mcp.js");
const check = join(root, "site", "tools", "check.mjs");
const siteMap = join(root, "site", "public", "arena-map.svg");
const repoMap = join(root, "assets", "map_course.svg");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failed = 0;
const ok = (label, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failed++;
};

const run = (args, timeout = 60000) =>
  spawnSync(runtime, args, { cwd: root, encoding: "utf8", timeout });

const repoChecks = () => {
  console.log("== repo checks ==");
  const checkRun = run([check], 120000);
  if (checkRun.stdout) process.stdout.write(checkRun.stdout);
  if (checkRun.stderr) process.stderr.write(checkRun.stderr);
  ok("site/tools/check.mjs", checkRun.status === 0, `exit ${checkRun.status}`);

  for (const [label, file] of [
    ["site map", siteMap],
    ["repo map", repoMap],
  ]) {
    if (!existsSync(file)) {
      ok(`${label} exists`, false, file);
      continue;
    }
    const svg = readFileSync(file, "utf8");
    ok(`${label} has the lane layer`, svg.includes('class="layer-lanes"'));
    ok(`${label} has 6 lane guides`, (svg.match(/data-tip="Lane guide/g) || []).length === 6);
    ok(`${label} says 80 props`, svg.includes("80 props") || svg.includes("80 PROPS"));
  }

  const siteHtml = existsSync(join(root, "site", "public", "index.html"))
    ? readFileSync(join(root, "site", "public", "index.html"), "utf8")
    : "";
  const siteApp = existsSync(join(root, "site", "public", "app.js"))
    ? readFileSync(join(root, "site", "public", "app.js"), "utf8")
    : "";
  const gameFile = existsSync(join(root, "Verse", "ReloadRumble", "reload_rumble.verse"))
    ? readFileSync(join(root, "Verse", "ReloadRumble", "reload_rumble.verse"), "utf8")
    : "";
  ok(
    "Wave 7 Rumble Run site demo exists",
    ["play", "rumbleRun", "rrKill", "rrReset"].every((id) => siteHtml.includes(`id="${id}"`)) &&
      siteApp.includes("rrKill") &&
      siteApp.includes("rrReset"),
  );
  ok(
    "Wave 7 gameplay callouts exist",
    ["ShutdownKillText", "UnstoppableText", "RampageText"].every((name) => gameFile.includes(name)),
  );
  ok(
    "Wave 7 revenge check uses the killer's last killer",
    gameFile.includes("if (LastKiller[Killer] = Victim):"),
  );
  ok("Wave 7 thumbnail PNG exists", existsSync(join(root, "publish", "thumbnail.png")));

  ok("UEFN MCP client exists", existsSync(mcp));
  if (existsSync(mcp)) {
    const client = readFileSync(mcp, "utf8");
    ok(
      "MCP client has session and verse commands",
      client.includes("StartSession") && client.includes("GetVerseOutput"),
    );
  }
};

const liveChecks = async () => {
  console.log("\n== live session ==");
  if (!existsSync(mcp)) {
    ok("UEFN MCP client exists", false, mcp);
    return;
  }
  let started = false;
  try {
    const start = run([mcp, "session", "start"], 90000);
    if (start.stdout) process.stdout.write(start.stdout);
    if (start.stderr) process.stderr.write(start.stderr);
    if (start.status !== 0) {
      ok(
        "session start",
        false,
        "UEFN MCP is unreachable. Start UEFN and the MCP server, then run again.",
      );
      return;
    }
    started = true;
    ok("session start", true);
    await sleep(5000);

    const deadline = Date.now() + 180000;
    let output = "";
    let arena = false;
    let game = false;
    while (Date.now() < deadline) {
      const verse = run([mcp, "verse"], 60000);
      output = `${verse.stdout || ""}${verse.stderr || ""}`;
      arena = output.includes("80/80 props placed");
      game = output.includes("RELOAD RUMBLE started");
      if (arena && game) break;
      await sleep(3000);
    }
    ok("arena log 80/80 props placed", arena);
    ok("game log RELOAD RUMBLE started", game);
    if (!arena || !game) {
      console.log("--- last verse output ---");
      console.log(output.trim() || "(empty)");
    }
  } finally {
    if (started) {
      const stop = run([mcp, "session", "stop"], 60000);
      if (stop.stdout) process.stdout.write(stop.stdout);
      if (stop.stderr) process.stderr.write(stop.stderr);
      ok("session stop", stop.status === 0, `exit ${stop.status}`);
    }
  }
};

repoChecks();
if (dryRun) {
  console.log(
    failed
      ? `\nDRY RUN FAILED: ${failed} check(s)`
      : "\nDRY RUN PASSED: repo checks only; no session started.",
  );
  process.exit(failed ? 1 : 0);
}
if (failed) {
  console.log(`\nLIVE RUN SKIPPED: ${failed} repo check(s) failed.`);
  process.exit(1);
}
await liveChecks();
console.log(failed ? `\nSMOKE FAILED: ${failed} check(s)` : "\nSMOKE PASSED: arena and game log lines found.");
process.exit(failed ? 1 : 0);
