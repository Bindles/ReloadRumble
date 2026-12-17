import { describe, expect, test } from "bun:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const RumbleEngine = require("../site/public/rumble-engine.js");

const TIERS = [
  { at: 0, tier: 1, name: "STANDARD" },
  { at: 3, tier: 2, name: "SMG" },
  { at: 6, tier: 3, name: "SHOTGUN" },
  { at: 9, tier: 4, name: "RIFLE" },
  { at: 12, tier: 5, name: "TOP GUN" },
];

const make = (random = () => 0) => RumbleEngine.createMatch({ tiers: TIERS, random });

const advance = (match, toMs, stepMs = 100) => {
  let t = match.state.lastTick;
  let last = null;
  const banners = [];
  while (t < toMs) {
    const next = Math.min(toMs, t + stepMs);
    const res = match.tick(next);
    t = next;
    last = res;
    if (res?.banner) banners.push(res.banner);
    if (res?.ended) return { banners, banner: banners[banners.length - 1] || null, ended: res.ended, last };
  }
  return { banners, banner: banners[banners.length - 1] || null, ended: null, last };
};

const finishAtTime = (scores) => {
  const m = make();
  m.start(0);
  Object.assign(m.state, { elapsed: 44.95, lastTick: 1000, nextVantaAt: 999, nextKiloAt: 999, eventNextAt: 999, ...scores });
  const tick = m.tick(1050);
  return { m, tick };
};

describe("RumbleEngine constants and helpers", () => {
  test("keeps the arcade timings and text helpers", () => {
    expect(RumbleEngine.GOAL).toBe(15);
    expect(RumbleEngine.TIME).toBe(45);
    expect(RumbleEngine.RELOAD).toBe(0.9);
    expect(RumbleEngine.EVENT_LENGTH).toBe(8);
    expect(RumbleEngine.EVENT_GAP).toBe(14);
    expect(RumbleEngine.FIRST_EVENT).toBe(10);
    expect(RumbleEngine.RIVAL_SPEED).toEqual({ vanta: 2.9, kilo: 3.3 });
    expect(RumbleEngine.pad(3)).toBe("03");
    expect(RumbleEngine.clock(45)).toBe("0:45");
    expect(RumbleEngine.clock(44.1)).toBe("0:45");
    expect(RumbleEngine.clock(1.2)).toBe("0:02");
    expect(RumbleEngine.clock(0)).toBe("0:00");
    expect(RumbleEngine.clock(-5)).toBe("0:00");
  });

  test("needs at least one tier", () => {
    expect(() => RumbleEngine.createMatch()).toThrow("at least one tier");
    expect(() => RumbleEngine.createMatch({ tiers: [] })).toThrow("at least one tier");
  });
});

describe("RumbleEngine match state", () => {
  test("starts, ticks, pauses when hidden, resets and clamps the position", () => {
    const m = make();
    expect(m.state.pos).toBe("floor");
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");
    expect(m.kill()).toEqual({ ok: false, reason: "not-running" });
    expect(m.tick(100)).toBeNull();
    expect(m.start(1000)).toBe(true);
    expect(m.start(1100)).toBe(false);
    expect(m.tick(1100)).toEqual({ banner: null, ended: null });
    expect(m.state.elapsed).toBeCloseTo(0.1, 6);
    expect(m.tick(1300, true)).toEqual({ paused: true, banner: null, ended: null });
    expect(m.state.elapsed).toBeCloseTo(0.1, 6);
    m.tick(1400);
    expect(m.state.elapsed).toBeCloseTo(0.2, 6);
    expect(m.setPosition("platform")).toBe("platform");
    expect(m.setPosition("floor")).toBe("floor");
    expect(m.setPosition("moon")).toBe("floor");
    m.state.score = 4;
    m.state.elapsed = 5;
    m.state.pos = "platform";
    m.reset();
    expect(m.state).toMatchObject({
      running: false,
      ended: false,
      elapsed: 0,
      score: 0,
      vanta: 0,
      kilo: 0,
      streak: 0,
      maxTier: 0,
      pos: "floor",
      event: null,
      eventWarned: false,
    });
    expect(m.state.career).toEqual({ wins: 0, kills: 0, best: 0 });
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");
  });

  test("maps scores to tiers and shows the top tier during GOLDEN GUN", () => {
    const m = make();
    expect([0, 2, 3, 5, 6, 8, 9, 11, 12, 15].map((score) => m.tierFor(score).tier)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect(m.displayTier().tier).toBe(1);
    m.state.event = { id: "GOLDEN GUN" };
    expect(m.displayTier()).toEqual({ at: 12, tier: 5, name: "TOP GUN" });
    m.state.event = { id: "HOT ZONE" };
    expect(m.displayTier().tier).toBe(1);
  });

  test("kills alternate rivals, respect the reload, map tiers and step up streak kickers", () => {
    const m = make();
    m.start(0);
    let res = m.kill();
    expect(res).toMatchObject({
      ok: true,
      victim: "VANTA",
      value: 1,
      gained: 1,
      kicker: "FIRST BLOOD",
      mode: "",
      ended: null,
    });
    expect(res.bannerText).toBe("YOU ELIMINATED VANTA · 1/15 +1 · TIER 1/5 STANDARD · RELOADED");
    expect(m.state.reloadReadyAt).toBeCloseTo(0.9, 6);
    expect(m.kill()).toEqual({ ok: false, reason: "reloading" });

    advance(m, 1000);
    res = m.kill();
    expect(res).toMatchObject({ ok: true, victim: "KILO", gained: 1, kicker: "ELIMINATION" });
    expect(m.state.nextKiloAt).toBeCloseTo(4.3, 6);

    advance(m, 1900);
    res = m.kill();
    expect(res).toMatchObject({ ok: true, victim: "VANTA", gained: 1, kicker: "ON FIRE" });
    expect(res.shown.tier).toBe(2);
    expect(res.bannerText).toContain("3/15 +1 · TIER 2/5 SMG · RELOADED");
    expect(m.state.maxTier).toBe(2);
    expect(m.state.nextVantaAt).toBeCloseTo(4.8, 6);

    for (const [before, kicker] of [
      [0, "FIRST BLOOD"],
      [1, "ELIMINATION"],
      [2, "ON FIRE"],
      [4, "UNSTOPPABLE"],
      [7, "ON A RAMPAGE"],
    ]) {
      const streakMatch = make();
      streakMatch.start(0);
      streakMatch.state.streak = before;
      streakMatch.state.reloadReadyAt = 0;
      const out = streakMatch.kill();
      expect(out.ok).toBe(true);
      expect(out.kicker).toBe(kicker);
    }
  });

  test("rival clocks advance, kills push the victim back and VANTA can end the match", () => {
    const m = make();
    m.start(0);
    advance(m, 2800);
    expect(m.state.vanta).toBe(0);
    expect(m.state.kilo).toBe(0);
    advance(m, 2900);
    expect(m.state.vanta).toBe(1);
    expect(m.state.kilo).toBe(0);
    advance(m, 3300);
    expect(m.state.vanta).toBe(1);
    expect(m.state.kilo).toBe(1);

    const pushed = make();
    pushed.start(0);
    advance(pushed, 1000);
    const res = pushed.kill();
    expect(res.victim).toBe("VANTA");
    expect(pushed.state.nextVantaAt).toBeCloseTo(3.9, 6);
    expect(pushed.state.nextKiloAt).toBeCloseTo(3.3, 6);
    advance(pushed, 3800);
    expect(pushed.state.vanta).toBe(0);
    expect(pushed.state.kilo).toBe(1);
    advance(pushed, 3900);
    expect(pushed.state.vanta).toBe(1);

    const timed = make();
    timed.start(0);
    const out = advance(timed, 45000);
    expect(out.ended).toMatchObject({
      reason: "rival",
      result: "loss",
      label: "VANTA WINS",
      kicker: "DEFEATED",
      mode: "loss",
      bannerText: "VANTA WINS · YOU 0 · VANTA 15 · KILO 13",
    });
    expect(timed.state.vanta).toBe(15);
    expect(timed.state.kilo).toBe(13);
    expect(timed.state.elapsed).toBeGreaterThanOrEqual(43.5);
    expect(timed.state.elapsed).toBeLessThan(43.8);
    expect(timed.state.ended).toBe(true);
    expect(timed.state.running).toBe(false);
    expect(timed.state.career.wins).toBe(0);
    expect(timed.tick(46000)).toBeNull();
    expect(timed.kill()).toEqual({ ok: false, reason: "not-running" });

    const kiloEnd = make();
    kiloEnd.start(0);
    Object.assign(kiloEnd.state, { elapsed: 20, vanta: 0, kilo: 15 });
    expect(kiloEnd.endMatch("rival").label).toBe("KILO WINS");
    expect(kiloEnd.endMatch("rival")).toBeNull();
  });
});

describe("RumbleEngine events", () => {
  test("warns, starts, counts down, ends and repeats events on schedule", () => {
    const picks = [0, 0.34, 0.67];
    const m = make(() => picks.shift() ?? 0);
    m.start(0);
    expect(advance(m, 6800).banners).toEqual([]);
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");

    let step = advance(m, 10200);
    expect(step.banners).toEqual([
      { kicker: "YARD EVENT INCOMING", text: "An event lands in 3 seconds. Watch the banner.", mode: "event" },
      { kicker: "GOLDEN GUN", text: "GOLDEN GUN · EVERYONE GETS THE TOP GUN", mode: "event" },
    ]);
    expect(m.state.event).toEqual({ id: "GOLDEN GUN" });
    expect(m.eventLine()).toBe("GOLDEN GUN · 8s");

    step = advance(m, 18300);
    expect(step.banners).toEqual([
      { kicker: "EVENT OVER", text: "EVENT OVER · BACK TO YOUR OWN GUN", mode: "" },
    ]);
    expect(m.state.event).toBeNull();
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");

    step = advance(m, 33400);
    expect(step.banners).toEqual([
      { kicker: "YARD EVENT INCOMING", text: "An event lands in 3 seconds. Watch the banner.", mode: "event" },
      { kicker: "DOUBLE RELOAD", text: "DOUBLE RELOAD · EVERY KILL COUNTS 2", mode: "event" },
    ]);
    expect(m.state.event).toEqual({ id: "DOUBLE RELOAD" });

    step = advance(m, 40500);
    expect(step.banners).toEqual([
      { kicker: "EVENT OVER", text: "EVENT OVER · BACK TO YOUR OWN GUN", mode: "" },
    ]);
    expect(m.state.event).toBeNull();
  });

  test("DOUBLE RELOAD and GOLDEN GUN change scoring and display tier", () => {
    const doubled = make(() => 0.34);
    doubled.start(0);
    expect(advance(doubled, 10200).banner?.kicker).toBe("DOUBLE RELOAD");
    const res = doubled.kill();
    expect(res).toMatchObject({ ok: true, value: 2, gained: 2, mode: "event", kicker: "FIRST BLOOD" });
    expect(res.tag).toBe(" · DOUBLE RELOAD +2");
    expect(res.bannerText).toContain("2/15 +2 · TIER 1/5 STANDARD · RELOADED · DOUBLE RELOAD +2");
    expect(doubled.state.score).toBe(2);

    const golden = make(() => 0);
    golden.start(0);
    expect(advance(golden, 10200).banner?.kicker).toBe("GOLDEN GUN");
    expect(golden.displayTier().name).toBe("TOP GUN");
    const gold = golden.kill();
    expect(gold).toMatchObject({ ok: true, value: 1, gained: 1, mode: "event" });
    expect(gold.tag).toBe(" · GOLDEN GUN");
    expect(gold.shown).toEqual({ at: 12, tier: 5, name: "TOP GUN" });
    expect(gold.bannerText).toContain("1/15 +1 · TIER 5/5 TOP GUN · RELOADED · GOLDEN GUN");
  });

  test("HOT ZONE scores double only on the platform and ends with its own banner", () => {
    const m = make();
    m.start(0);
    Object.assign(m.state, { event: { id: "HOT ZONE" }, eventEndsAt: 30, eventNextAt: 999 });
    let res = m.kill();
    expect(res).toMatchObject({ ok: true, value: 1, gained: 1, mode: "event" });
    expect(res.tag).toBe(" · HOT ZONE FLOOR +1");
    expect(res.bannerText).toContain("1/15 +1");
    expect(m.eventLine()).toBe("HOT ZONE · 30s");

    advance(m, 1000);
    m.setPosition("platform");
    res = m.kill();
    expect(res).toMatchObject({ ok: true, value: 2, gained: 2, mode: "event" });
    expect(res.tag).toBe(" · HOT ZONE +2");
    expect(m.state.score).toBe(3);
    expect(res.shown.tier).toBe(2);
    expect(res.bannerText).toContain("3/15 +2 · TIER 2/5 SMG · RELOADED · HOT ZONE +2");

    const over = advance(m, 30300);
    expect(over.banner).toEqual({ kicker: "EVENT OVER", text: "HOT ZONE OVER · BACK TO NORMAL", mode: "" });
    expect(m.state.event).toBeNull();
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");
  });

  test("counts the event line down and falls back to quiet", () => {
    const m = make();
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");
    m.start(0);
    m.state.elapsed = 5;
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");
    m.state.elapsed = 7.5;
    expect(m.eventLine()).toBe("YARD EVENT INCOMING");
    m.state.event = { id: "GOLDEN GUN" };
    m.state.eventEndsAt = 18;
    m.state.elapsed = 12;
    expect(m.eventLine()).toBe("GOLDEN GUN · 6s");
    m.state.elapsed = 17.2;
    expect(m.eventLine()).toBe("GOLDEN GUN · 1s");
    m.state.event = null;
    m.state.eventNextAt = 999;
    m.state.elapsed = 20;
    expect(m.eventLine()).toBe("NO EVENT · YARD QUIET");
  });
});

describe("RumbleEngine endings and career", () => {
  test("you win at 15, the score caps at 15, and rematch keeps the career", () => {
    const m = make();
    m.start(0);
    m.state.score = 14;
    m.state.streak = 12;
    m.state.reloadReadyAt = 0;
    const res = m.kill();
    expect(res.ok).toBe(true);
    expect(res.gained).toBe(1);
    expect(m.state.score).toBe(15);
    expect(res.ended).toMatchObject({
      reason: "you",
      result: "win",
      label: "YOU WIN",
      kicker: "WINNER",
      mode: "win",
      bannerText: "YOU WIN · YOU 15 · VANTA 0 · KILO 0",
      recapText: "YOU 15 pts · best streak 13 · top tier 5/5 · VANTA 0 · KILO 0",
      recapCareer: "Session career: 1W · 1K · best streak 13. Rematch keeps the career.",
    });
    expect(m.state.career).toEqual({ wins: 1, kills: 1, best: 13 });
    expect(m.state.ended).toBe(true);
    expect(m.state.running).toBe(false);
    expect(m.kill()).toEqual({ ok: false, reason: "not-running" });
    expect(m.start(0)).toBe(false);

    m.reset();
    expect(m.state).toMatchObject({ score: 0, ended: false, streak: 0, maxTier: 0 });
    expect(m.state.career).toEqual({ wins: 1, kills: 1, best: 13 });
    expect(m.start(0)).toBe(true);

    m.state.score = 14;
    m.state.event = { id: "DOUBLE RELOAD" };
    m.state.reloadReadyAt = 0;
    const cap = m.kill();
    expect(cap.gained).toBe(1);
    expect(m.state.score).toBe(15);
    expect(cap.bannerText).toBe("YOU ELIMINATED VANTA · 15/15 +1 · TIER 5/5 TOP GUN · RELOADED · DOUBLE RELOAD +2");
    expect(cap.ended.recapText).toBe("YOU 15 pts · best streak 1 · top tier 5/5 · VANTA 0 · KILO 0");
    expect(cap.ended.recapCareer).toBe("Session career: 2W · 2K · best streak 13. Rematch keeps the career.");
    expect(m.state.career).toEqual({ wins: 2, kills: 2, best: 13 });
  });

  test("time up resolves win, loss and draw", () => {
    const draw = finishAtTime({ score: 7, vanta: 7, kilo: 7 });
    expect(draw.tick.ended).toMatchObject({
      reason: "time",
      result: "draw",
      label: "TIME UP · DRAW",
      kicker: "DRAW",
      mode: "",
      bannerText: "TIME UP · DRAW · YOU 7 · VANTA 7 · KILO 7",
    });
    expect(draw.m.state.ended).toBe(true);
    expect(draw.m.state.career.wins).toBe(0);

    const win = finishAtTime({ score: 8, vanta: 7, kilo: 6 });
    expect(win.tick.ended).toMatchObject({
      reason: "time",
      result: "win",
      label: "TIME UP · YOU WIN",
      kicker: "WINNER",
      mode: "win",
    });
    expect(win.m.state.career.wins).toBe(1);

    const vanta = finishAtTime({ score: 6, vanta: 7, kilo: 5 });
    expect(vanta.tick.ended).toMatchObject({
      reason: "time",
      result: "loss",
      label: "TIME UP · VANTA WINS",
      kicker: "DEFEATED",
      mode: "loss",
    });
    expect(vanta.m.state.career.wins).toBe(0);

    const kilo = finishAtTime({ score: 6, vanta: 5, kilo: 7 });
    expect(kilo.tick.ended).toMatchObject({ reason: "time", result: "loss", label: "TIME UP · KILO WINS" });

    const rivals = finishAtTime({ score: 6, vanta: 7, kilo: 7 });
    expect(rivals.tick.ended).toMatchObject({ reason: "time", result: "draw", label: "TIME UP · DRAW" });
  });
});
