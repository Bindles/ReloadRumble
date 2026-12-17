// Small repo/site consistency check. Run from the repo root:
//   bun site/tools/check.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const readIf = (p) => (existsSync(join(root, p)) ? read(p) : "");
let failed = 0;
const ok = (label, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failed++;
};

// 1. README local links
const readme = read("README.md");
const mdLinks = [...readme.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((m) => m[1]);
const localMd = mdLinks.filter((l) => !/^(https?:|mailto:|#)/.test(l));
const missingMd = localMd.filter((l) => !existsSync(resolve(root, l.split("#")[0])));
ok("README local links resolve", missingMd.length === 0, missingMd.join(", "));

// 1b. All local doc links
const docFiles = ["README.md", "HANDOFF.md", "TASKS.md", "site/README.md", ...readdirSync(join(root, "docs")).filter((f) => f.endsWith(".md")).map((f) => `docs/${f}`)];
const brokenDocLinks = [];
for (const f of docFiles) {
  const text = read(f);
  for (const m of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = m[1].split("#")[0];
    if (!target || /^(https?:|mailto:|#)/.test(target)) continue;
    if (!existsSync(resolve(root, dirname(f), target))) brokenDocLinks.push(`${f} -> ${m[1]}`);
  }
}
ok("doc local links resolve", brokenDocLinks.length === 0, brokenDocLinks.join(", "));

// 2. Site local assets and anchors
const html = read("site/public/index.html");
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const missingAnchors = [...new Set(anchors)].filter((a) => !ids.has(a));
ok("site anchors resolve", missingAnchors.length === 0, missingAnchors.join(", "));

const assetRefs = [...html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)].map((m) => m[1]);
const missingAssets = [...new Set(assetRefs)].filter((p) => !existsSync(join(root, "site/public", p)));
ok("site asset references exist", missingAssets.length === 0, missingAssets.join(", "));

// 3. Placement table counts
const verse = read("Verse/ReloadRumble/rr_arena.verse");
const rows = [...verse.matchAll(/placement\{Part := arena_part\.(\w+)/g)].map((m) => m[1]);
const counts = rows.reduce((a, p) => ((a[p] = (a[p] ?? 0) + 1), a), {});
const expected = { Wall: 40, PlatformPlate: 9, Ramp: 4, Deck: 3, Cover: 9, EdgeCover: 6, Tower: 3, LaneGuide: 6 };
ok("placement rows total 80", rows.length === 80, String(rows.length));
ok("placement part counts", Object.entries(expected).every(([p, n]) => counts[p] === n), JSON.stringify(counts));
ok("arena has the LaneGuide part", verse.includes("LaneGuide") && verse.includes("BuildLaneGuides"));

// 4. Generated maps (site + repo artifact)
const mapChecks = (label, map) => {
  const layerCount = (name) => (map.match(new RegExp(`class="layer-${name}"`, "g")) || []).length;
  ok(`${label} has all eight layers`, ["walls", "platform", "ramps", "cover", "edge", "towers", "lanes", "spawns"].every((l) => layerCount(l) === 1));
  ok(`${label} has 40 wall parts`, (map.match(/data-tip="Wall container/g) || []).length === 40);
  ok(`${label} has 9 platform plates`, (map.match(/data-tip="Platform plate/g) || []).length === 9);
  ok(`${label} has 4 ramps`, (map.match(/data-tip="Ramp/g) || []).length === 4);
  ok(`${label} has 9 cover + 6 edge`, (map.match(/data-tip="Cover container/g) || []).length === 9 && (map.match(/data-tip="Edge cover/g) || []).length === 6);
  ok(`${label} has 3 towers`, (map.match(/data-tip="Oil-rig tower/g) || []).length === 3);
  ok(`${label} has 6 spawn pads`, (map.match(/data-tip="Spawn pad/g) || []).length === 6);
  ok(`${label} has 6 lane guides`, (map.match(/data-tip="Lane guide/g) || []).length === 6);
  ok(`${label} says 80 props`, map.includes("80 props") || map.includes("80 PROPS"));
  ok(`${label} has the plan frame`, map.includes('id="floorTex"') && map.includes("HOT ZONE ×2") && map.includes("PLAN SCALE"));
  ok(`${label} has the eight-part legend`, ["Walls", "Platform", "Ramps", "Cover", "Edge", "Lanes", "Towers", "Spawns"].every((n) => map.includes(`>${n}</text>`)));
  const legendCount = (name) => (map.match(new RegExp(`>${name}</text>\\s*<text[^>]*>([0-9]+)</text>`)) || [])[1];
  const legendExpected = { Walls: 40, Platform: 9, Ramps: 4, Cover: 9, Edge: 6, Lanes: 6, Towers: 3, Spawns: 9 };
  ok(`${label} legend counts match the table`, Object.entries(legendExpected).every(([n, v]) => legendCount(n) === String(v)));
  const dressingCount = (cls) => (map.match(new RegExp(`class="${cls}"`, "g")) || []).length;
  ok(`${label} has the dressing layer`, (map.match(/class="layer-dressing"/g) || []).length === 2 && map.includes("DRESSING LAYER · PLAN-ONLY ART"));
  ok(`${label} has the floor dressing`, dressingCount("flood") === 8 && dressingCount("drain") === 8 && dressingCount("manhole") === 4 && dressingCount("puddle") === 18 && dressingCount("skid") === 4 && dressingCount("backdrop") === 4);
  ok(`${label} has the container dressing`, (map.match(/wall-id/g) || []).length === 40 && (map.match(/cover-id/g) || []).length === 15 && dressingCount("door") === 55);
  ok(`${label} has the beacons and deck strips`, (map.match(/platform-beacon/g) || []).length === 4 && (map.match(/tower-beacon/g) || []).length === 3 && dressingCount("deck-strip") === 3);
  ok(`${label} has the full dressing set`, dressingCount("platform-grate") === 4 && dressingCount("platform-hazard") === 4 && dressingCount("tower-ring") === 3 && dressingCount("guy") === 3 && dressingCount("hazard-apron") === 4 && dressingCount("platform-corner") === 4 && dressingCount("wall-line") === 1 && dressingCount("cable-trench") === 1 && dressingCount("flow-arrow") === 4 && dressingCount("ramp-hazard") === 4 && dressingCount("ramp-posts") === 4 && dressingCount("ribs") === 55 && dressingCount("vent") === 19 && dressingCount("rust") === 28 && dressingCount("oil") === 6 && dressingCount("spawn-arrow") === 3);
  ok(`${label} reuses symbols for repeated dressing`, (map.match(/<use /g) || []).length === 173 && ["ribsSym", "doorSym", "ventSym", "rustSym", "drainSym", "manholeSym", "backdropSym"].every((id) => map.includes(`id="${id}"`)));
  ok(`${label} has the dressing key`, map.includes('class="dressing-key"') && ["DRESSING", "Floodlight", "Beacon", "Drain", "Puddle", "Wear", "Backdrop"].every((n) => map.includes(`>${n}</text>`)));
  ok(`${label} has the lane route overlay`, dressingCount("layer-route") === 1);
  ok(`${label} hides decorative dressing from screen readers`, (map.match(/class="dressing" aria-hidden="true"/g) || []).length === 63 && (map.match(/class="layer-dressing" aria-hidden="true"/g) || []).length === 2 && (map.match(/class="layer-route" aria-hidden="true"/g) || []).length === 1);
};
mapChecks("site map", read("site/public/arena-map.svg"));
mapChecks("repo map", readIf("assets/map_course.svg"));
ok("site and repo maps match", read("site/public/arena-map.svg") === readIf("assets/map_course.svg"));
let mapFresh = true;
let mapFreshDetail = "";
try {
  execFileSync(process.execPath, [join(root, "site/tools/build_map.mjs"), "--check"], { cwd: root, encoding: "utf8" });
} catch (e) {
  mapFresh = false;
  mapFreshDetail = String(e.stderr || e.message || "").trim().split("\n").pop();
}
ok("committed maps match the generator output", mapFresh, mapFreshDetail);

// 5. Deploy manifest
const manifest = JSON.parse(read("site/manifest.json"));
ok("manifest module type is esm", manifest.modules?.[0]?.type === "esm");
ok("manifest assets directory", manifest.assetsDirectory === "public");
ok("manifest entrypoint exists", existsSync(join(root, "site", manifest.entrypoint)));

// 6. README facts
ok("README says 80 props", /\b80\b/.test(readme) && /props/i.test(readme));
const canonicalUrl = "https://reloadrumble.freebuff.site";
const siteInfo = JSON.parse(readIf("site/site.json"));
ok("site.json production URL is canonical", siteInfo.productionUrl === canonicalUrl);
ok("README links the live site", readme.includes(siteInfo.productionUrl));
ok(
  "Open Graph metadata uses the canonical live URL",
  html.includes(`<meta property="og:url" content="${siteInfo.productionUrl}">`) &&
    html.includes(`<meta property="og:image" content="${siteInfo.productionUrl}/media/hero.jpg">`) &&
    html.includes(`<meta name="twitter:image" content="${siteInfo.productionUrl}/media/hero.jpg">`),
);
ok("site source has no legacy production URL", !html.includes("https://reloadrumble-ky4zxb.freebuff.site"));
const stale74 = readme
  .split("\n")
  .filter(
    (line) =>
      /\b74\b/.test(line) &&
      !/last live|last 74-prop|last build|previous|history|old build|before this|live device still has|1\.0/i.test(line),
  );
ok("README has no stale 74 claim", stale74.length === 0, stale74.join(" | "));
ok("README has no stale catwalk claim", !/catwalk/i.test(readme));
const staleProduction = /production (waits|still serves)|production deploy is pending/i;
ok("README has no stale production claim", !staleProduction.test(readme));
ok("README status names Waves 7-10", /Waves 7-10/.test(readme) && !/Waves 7-9 status/.test(readme));
const publishPack = readIf("docs/PUBLISH_PACK.md");
ok("publish pack names the Wave 7-10 site source", /Wave 7-10/.test(publishPack) && !/Wave 7 site source/.test(publishPack) && !/1\.1 and Wave 7 Verse/.test(publishPack));
const onboardingDoc = readIf("docs/ONBOARDING.md");
ok("onboarding names the Wave 8 fixes", /Wave 8/.test(onboardingDoc));
const siteReadme = readIf("site/README.md");
ok("site README has no stale production claim", siteReadme.length > 0 && !staleProduction.test(siteReadme));
const handoffDoc = readIf("HANDOFF.md");
const tasksDoc = readIf("TASKS.md");
const specDoc = readIf("docs/LEVEL_DESIGN_SPEC.md");
ok("HANDOFF status names Waves 7-10", /Waves 7-10/.test(handoffDoc) && !/Waves 7-9/.test(handoffDoc));
ok("TASKS status names Waves 7-10", /Waves 7-10/.test(tasksDoc) && !/Waves 7-9/.test(tasksDoc));
ok("site README status names Waves 7-10", /Waves 7-10/.test(siteReadme) && !/Waves 7-9/.test(siteReadme));
ok("spec status names Waves 7-10", /Waves 7-10/.test(specDoc) && !/Waves 7-9/.test(specDoc));

// 7. New feature names and tuning in the gameplay file
const game = readIf("Verse/ReloadRumble/reload_rumble.verse");
const features = [
  "HOT ZONE",
  "PracticeMode",
  "PracticeTier",
  "RematchEnabled",
  "RematchDelaySeconds",
  "HotZoneSeconds",
  "CAREER",
  "RAMP AHEAD",
  "RECAP",
  "REMATCH",
  "5 SECONDS",
];
const missingFeatures = features.filter((f) => !game.includes(f));
ok("gameplay has the new features", missingFeatures.length === 0, missingFeatures.join(", "));
ok("gameplay has the leader cue", game.includes("TAKES THE LEAD") || game.includes("LEADER"));
const joinBlock = game.slice(game.indexOf("OnPlayerJoined(Player:player)"), game.indexOf("OnPlayerLeft(Player:player)"));
const resetBlock = game.slice(game.indexOf("ResetPlayerMatchState(Player:player)"), game.indexOf("OnPlayerJoined(Player:player)"));
ok(
  "late join resets player match state",
  joinBlock.includes("ResetPlayerMatchState(Player)") &&
    ["set Scores", "set Streaks", "set LastKiller", "set BestStreaks", "set Revenges", "set MaxTiers"].every((s) => resetBlock.includes(s)),
);
const eventBlock = game.slice(game.indexOf("RunRandomEvent(Gen:int)"), game.indexOf("EventFiveWarning(Gen:int"));
const eventGuards = (eventBlock.match(/Sleep\([A-Za-z]+Seconds\)\s*\n\s*if \(Gen = MatchGeneration\):/g) || []).length;
ok("event cleanup is generation guarded", eventGuards === 3, `${eventGuards} of 3`);
const streakBlock = game.slice(game.indexOf("ShowStreak(Agent:agent, Streak:int, Tick:int, Gen:int)"), game.indexOf("ShowKillBanner(Killer:agent"));
ok(
  "streak banner checks match generation",
  /if \(MatchRunning\?, Gen = MatchGeneration, KillTick = Tick, GetStreak\(Agent\) = Streak\):/.test(streakBlock),
);
const scoreBlock = game.slice(game.indexOf("ScoreElimination(Killer:agent, Victim:agent)"), game.indexOf("NextScore(OldScore:int"));
ok(
  "leader banner is queued after the kill banner",
  scoreBlock.includes("QueueLeader(KillTick, GetStreak(Killer) >= 3)") && !scoreBlock.includes("EventHud.Show(LeaderText"),
);
const leaderBlock = game.slice(game.indexOf("QueueLeader(Tick:int"), game.indexOf("# ----------------------------- finish"));
ok(
  "leader banner checks match generation",
  leaderBlock.includes("Sleep(Delay)") && /if \(MatchRunning\?, Gen = MatchGeneration, KillTick = Tick\):/.test(leaderBlock),
);

// 8. New docs, publish pack and smoke test
const files = [
  "docs/ARENA_ALIGNMENT.md",
  "docs/ENVIRONMENT_ART.md",
  "docs/PERFORMANCE.md",
  "docs/PUBLISH_PACK.md",
  "docs/PLAYTEST.md",
  "docs/ONBOARDING.md",
  "publish/thumbnail.svg",
  "tools/smoke.js",
  "assets/map_course.svg",
  "tests/map.test.mjs",
  "tests/site.test.mjs",
  "tests/server.test.mjs",
  "tests/rumble-engine.test.mjs",
  "tests/browser.test.mjs",
  "site/public/rumble-engine.js",
  "site/public/rumble-fx.js",
];
const missingFiles = files.filter((p) => !existsSync(join(root, p)));
ok("new docs and files exist", missingFiles.length === 0, missingFiles.join(", "));

const playtest = readIf("docs/PLAYTEST.md");
ok("playtest has the 3-player and 80/80 checks", /3-player/i.test(playtest) && playtest.includes("80/80"));
const onboarding = readIf("docs/ONBOARDING.md");
ok("onboarding has the reload and tier rules", /reload/i.test(onboarding) && /tier/i.test(onboarding));
const publish = readIf("docs/PUBLISH_PACK.md");
ok("publish pack names Epic", /epic/i.test(publish));
const alignment = readIf("docs/ARENA_ALIGNMENT.md");
ok("alignment doc names the lane guides", /lane guide/i.test(alignment) || alignment.includes("LaneGuide"));
const envArt = readIf("docs/ENVIRONMENT_ART.md");
ok("environment art doc has the zones and UEFN plan", /Center platform/.test(envArt) && /UEFN build plan/.test(envArt) && /plan-only/i.test(envArt));
ok("README links the environment art doc", readme.includes("docs/ENVIRONMENT_ART.md"));
const perfDoc = readIf("docs/PERFORMANCE.md");
ok("performance doc has the budgets and test commands", /budget/i.test(perfDoc) && perfDoc.includes("bun test") && /lazy/i.test(perfDoc));
ok("performance doc names the engine and browser tests", perfDoc.includes("rumble-engine.test.mjs") && perfDoc.includes("browser.test.mjs"));
ok("README links the performance doc", readme.includes("docs/PERFORMANCE.md"));
ok("README and docs record the fun pass", /fun pass/i.test(readme) && readme.includes("rumble-fx.js") && /fun pass/i.test(handoffDoc) && /Fun pass \(2026-12-17\)/.test(handoffDoc) && /Fun pass closeout/.test(tasksDoc) && perfDoc.includes("rumble-fx.js"));
const thumb = readIf("publish/thumbnail.svg");
ok("thumbnail is an SVG", thumb.includes("<svg"));

const smoke = readIf("tools/smoke.js");
ok(
  "smoke test has dry-run and live markers",
  smoke.includes("--dry-run") && smoke.includes("80/80") && smoke.includes("RELOAD RUMBLE started"),
);

// 9. Site content for the new state
ok("site says 80 props", /\b80\b/.test(html) && /props/i.test(html));
ok("site has the lane layer chip", html.includes('data-layer="lanes"'));
ok("site has the dressing layer chip", html.includes('data-layer="dressing"'));
ok("site has the environment pass strip", html.includes("ENVIRONMENT PASS") && html.includes("env-strip"));
ok("site hero image is prioritized", html.includes('fetchpriority="high"') && html.includes('decoding="async"'));
ok("site lazy-loads the plan map", read("site/public/app.js").includes("IntersectionObserver") && read("site/public/app.js").includes("loadMapNow = loadMap"));
ok("site names HOT ZONE", html.includes("HOT ZONE"));
ok("site names Solo Lab", /solo lab/i.test(html));
ok("site says compile pending", /compile pending/i.test(html));

// 10. Wave 7 fun and polish markers
const demoIds = ["play", "rumbleRun", "rrKill", "rrReset", "rrBanner", "rrScore", "rrTier"];
const missingDemoIds = demoIds.filter((id) => !html.includes(`id="${id}"`));
ok("site has the Rumble Run markers", missingDemoIds.length === 0, missingDemoIds.join(", "));
const demoJs = readIf("site/public/rumble-run.js");
const engineJs = readIf("site/public/rumble-engine.js");
const demoWired = html.includes('src="/rumble-run.js"') && demoJs.includes("rrKill") && demoJs.includes("rrReset");
ok(
  "rumble-run.js wires the Rumble Run controls",
  demoWired,
  demoWired ? "" : demoJs ? "missing script tag or rrKill/rrReset" : "missing site/public/rumble-run.js",
);
const engineWired = html.includes('src="/rumble-engine.js"') && html.indexOf('src="/rumble-engine.js"') < html.indexOf('src="/rumble-run.js"') && engineJs.includes("createMatch") && demoJs.includes("window.RumbleEngine.createMatch");
ok(
  "site loads the Rumble Run engine before the demo UI",
  engineWired,
  engineWired ? "" : "missing engine script tag, order, or createMatch wiring",
);
const fxJs = readIf("site/public/rumble-fx.js");
const fxWired = html.includes('src="/rumble-fx.js"') && html.indexOf('src="/rumble-fx.js"') < html.indexOf('src="/rumble-run.js"') && html.indexOf('src="/rumble-engine.js"') < html.indexOf('src="/rumble-fx.js"') && fxJs.includes("RumbleFX") && fxJs.includes("MASTER_GAIN") && demoJs.includes("window.RumbleFX.create") && html.includes('id="rrSound"') && html.includes('id="rrFx"') && html.includes('id="rrFeed"') && html.includes('aria-keyshortcuts="F"');
ok(
  "site loads the Rumble Run effects and sound toggle",
  fxWired,
  fxWired ? "" : "missing fx script tag, order, or sound/fx/feed markers",
);
const wave7Callouts = ["ShutdownKillText", "UnstoppableText", "RampageText"];
const wave7Words = ["SHUTDOWN", "UNSTOPPABLE", "ON A RAMPAGE"];
const missingCallouts = [...wave7Callouts, ...wave7Words].filter((name) => !game.includes(name));
ok("gameplay has the Wave 7 callouts", missingCallouts.length === 0, missingCallouts.join(", "));
const thumbPngPath = join(root, "publish/thumbnail.png");
const thumbPng = existsSync(thumbPngPath) ? readFileSync(thumbPngPath) : null;
const pngSig = thumbPng ? thumbPng.subarray(0, 8).toString("hex") : "";
const pngWidth = thumbPng && thumbPng.length >= 24 ? thumbPng.readUInt32BE(16) : 0;
const pngHeight = thumbPng && thumbPng.length >= 24 ? thumbPng.readUInt32BE(20) : 0;
ok("thumbnail PNG exists with PNG signature", pngSig === "89504e470d0a1a0a", pngSig || "missing");
ok("thumbnail PNG is 1920x1080", pngWidth === 1920 && pngHeight === 1080, `${pngWidth}x${pngHeight}`);
ok("README mentions Rumble Run", /rumble run/i.test(readme));
ok("site README mentions Rumble Run", /rumble run/i.test(siteReadme));

console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);
