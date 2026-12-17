/* ReloadRumble — Rumble Run match rules. No dependencies.
   Browser global: window.RumbleEngine. CommonJS: require("./rumble-engine.js"). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RumbleEngine = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const GOAL = 15;
  const TIME = 45;
  const RELOAD = 0.9;
  const EVENT_LENGTH = 8;
  const EVENT_GAP = 14;
  const FIRST_EVENT = 10;
  // Fast enough that a rival can hit 15 before time. Every elimination you
  // score pushes that rival's next point back, so the 45 s clock also matters.
  const RIVAL_SPEED = { vanta: 2.9, kilo: 3.3 };
  const EVENTS = [
    { id: "GOLDEN GUN", detail: "GOLDEN GUN · EVERYONE GETS THE TOP GUN" },
    { id: "DOUBLE RELOAD", detail: "DOUBLE RELOAD · EVERY KILL COUNTS 2" },
    { id: "HOT ZONE", detail: "HOT ZONE · PLATFORM KILLS COUNT 2" },
  ];

  const pad = (n) => String(n).padStart(2, "0");
  const clock = (seconds) => {
    const s = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };

  const createMatch = ({ tiers, random = Math.random } = {}) => {
    const sortedTiers = [...(tiers || [])].sort((a, b) => a.at - b.at);
    if (sortedTiers.length === 0) throw new Error("RumbleEngine: at least one tier is required");
    const topTier = sortedTiers[sortedTiers.length - 1];

    const state = {
      running: false,
      ended: false,
      elapsed: 0,
      lastTick: 0,
      score: 0,
      vanta: 0,
      kilo: 0,
      streak: 0,
      maxTier: 0,
      reloadReadyAt: 0,
      pos: "floor",
      event: null,
      eventEndsAt: 0,
      eventNextAt: FIRST_EVENT,
      eventWarned: false,
      nextVantaAt: RIVAL_SPEED.vanta,
      nextKiloAt: RIVAL_SPEED.kilo,
      career: { wins: 0, kills: 0, best: 0 },
    };

    const tierFor = (score) => {
      let found = sortedTiers[0];
      for (const tier of sortedTiers) if (score >= tier.at) found = tier;
      return found;
    };
    const displayTier = () => (state.event?.id === "GOLDEN GUN" ? topTier : tierFor(state.score));

    const reset = () => {
      state.running = false;
      state.ended = false;
      state.elapsed = 0;
      state.lastTick = 0;
      state.score = 0;
      state.vanta = 0;
      state.kilo = 0;
      state.streak = 0;
      state.maxTier = 0;
      state.reloadReadyAt = 0;
      state.pos = "floor";
      state.event = null;
      state.eventEndsAt = 0;
      state.eventNextAt = FIRST_EVENT;
      state.eventWarned = false;
      state.nextVantaAt = RIVAL_SPEED.vanta;
      state.nextKiloAt = RIVAL_SPEED.kilo;
      return state;
    };

    const start = (now) => {
      if (state.running || state.ended) return false;
      state.running = true;
      state.elapsed = 0;
      state.lastTick = now;
      state.nextVantaAt = RIVAL_SPEED.vanta;
      state.nextKiloAt = RIVAL_SPEED.kilo;
      state.eventNextAt = FIRST_EVENT;
      state.eventWarned = false;
      return true;
    };

    const endMatch = (reason) => {
      if (state.ended) return null;
      state.ended = true;
      state.running = false;
      state.event = null;
      state.eventEndsAt = 0;
      const top = Math.max(state.score, state.vanta, state.kilo);
      const leaders = [];
      if (state.score === top) leaders.push("YOU");
      if (state.vanta === top) leaders.push("VANTA");
      if (state.kilo === top) leaders.push("KILO");
      let result;
      let label;
      if (reason === "you") {
        result = "win";
        label = "YOU WIN";
      } else if (reason === "rival") {
        result = "loss";
        label = state.vanta >= GOAL ? "VANTA WINS" : "KILO WINS";
      } else if (leaders.length > 1) {
        result = "draw";
        label = "TIME UP · DRAW";
      } else if (leaders[0] === "YOU") {
        result = "win";
        label = "TIME UP · YOU WIN";
      } else {
        result = "loss";
        label = `TIME UP · ${leaders[0]} WINS`;
      }
      if (result === "win") state.career.wins += 1;
      const mode = result === "win" ? "win" : result === "loss" ? "loss" : "";
      const kicker = result === "win" ? "WINNER" : result === "loss" ? "DEFEATED" : "DRAW";
      return {
        reason,
        result,
        label,
        kicker,
        mode,
        bannerText: `${label} · YOU ${state.score} · VANTA ${state.vanta} · KILO ${state.kilo}`,
        recapText: `YOU ${state.score} pts · best streak ${state.streak} · top tier ${state.maxTier || 1}/5 · VANTA ${state.vanta} · KILO ${state.kilo}`,
        recapCareer: `Session career: ${state.career.wins}W · ${state.career.kills}K · best streak ${state.career.best}. Rematch keeps the career.`,
      };
    };

    const tick = (now, paused = false) => {
      if (!state.running || state.ended) return null;
      const delta = Math.min(0.25, Math.max(0, (now - state.lastTick) / 1000));
      state.lastTick = now;
      if (paused) return { paused: true, banner: null, ended: null };
      state.elapsed += delta;
      while (state.elapsed >= state.nextVantaAt && state.vanta < GOAL) {
        state.vanta += 1;
        state.nextVantaAt += RIVAL_SPEED.vanta;
      }
      if (state.vanta >= GOAL) return { banner: null, ended: endMatch("rival") };
      while (state.elapsed >= state.nextKiloAt && state.kilo < GOAL) {
        state.kilo += 1;
        state.nextKiloAt += RIVAL_SPEED.kilo;
      }
      if (state.kilo >= GOAL) return { banner: null, ended: endMatch("rival") };
      let banner = null;
      if (state.event) {
        if (state.elapsed >= state.eventEndsAt) {
          const endedEvent = state.event.id;
          state.event = null;
          banner = {
            kicker: "EVENT OVER",
            text: endedEvent === "HOT ZONE" ? "HOT ZONE OVER · BACK TO NORMAL" : "EVENT OVER · BACK TO YOUR OWN GUN",
            mode: "",
          };
          state.eventNextAt = state.elapsed + EVENT_GAP;
          state.eventWarned = false;
        }
      } else {
        if (!state.eventWarned && state.elapsed >= state.eventNextAt - 3) {
          state.eventWarned = true;
          banner = {
            kicker: "YARD EVENT INCOMING",
            text: "An event lands in 3 seconds. Watch the banner.",
            mode: "event",
          };
        }
        if (state.elapsed >= state.eventNextAt) {
          const pick = EVENTS[Math.floor(random() * EVENTS.length)];
          state.event = { id: pick.id };
          state.eventEndsAt = state.elapsed + EVENT_LENGTH;
          banner = { kicker: pick.id, text: pick.detail, mode: "event" };
        }
      }
      if (state.elapsed >= TIME) return { banner, ended: endMatch("time") };
      return { banner, ended: null };
    };

    const kill = () => {
      if (state.ended || !state.running) return { ok: false, reason: "not-running" };
      if (state.elapsed < state.reloadReadyAt) return { ok: false, reason: "reloading" };
      const victim = state.streak % 2 === 0 ? "VANTA" : "KILO";
      let value = 1;
      let tag = "";
      if (state.event?.id === "DOUBLE RELOAD") {
        value = 2;
        tag = " · DOUBLE RELOAD +2";
      } else if (state.event?.id === "HOT ZONE") {
        if (state.pos === "platform") {
          value = 2;
          tag = " · HOT ZONE +2";
        } else {
          tag = " · HOT ZONE FLOOR +1";
        }
      } else if (state.event?.id === "GOLDEN GUN") {
        tag = " · GOLDEN GUN";
      }
      const before = state.score;
      state.score = Math.min(GOAL, state.score + value);
      const gained = state.score - before;
      state.streak += 1;
      state.career.kills += 1;
      state.career.best = Math.max(state.career.best, state.streak);
      if (victim === "VANTA") {
        state.nextVantaAt = Math.max(state.nextVantaAt, state.elapsed + RIVAL_SPEED.vanta);
      } else {
        state.nextKiloAt = Math.max(state.nextKiloAt, state.elapsed + RIVAL_SPEED.kilo);
      }
      const naturalTier = tierFor(state.score);
      state.maxTier = Math.max(state.maxTier, naturalTier.tier);
      const shown = displayTier();
      const kicker = state.streak >= 8 ? "ON A RAMPAGE" : state.streak >= 5 ? "UNSTOPPABLE" : state.streak >= 3 ? "ON FIRE" : state.streak === 1 ? "FIRST BLOOD" : "ELIMINATION";
      const gain = gained > 1 ? `+${gained}` : "+1";
      const bannerText = `YOU ELIMINATED ${victim} · ${state.score}/15 ${gain} · TIER ${shown.tier}/5 ${shown.name.toUpperCase()} · RELOADED${tag}`;
      const mode = state.event ? "event" : "";
      state.reloadReadyAt = state.elapsed + RELOAD;
      const ended = state.score >= GOAL ? endMatch("you") : null;
      return { ok: true, victim, value, gained, tag, kicker, bannerText, mode, shown, ended };
    };

    const eventLine = () => {
      if (state.event) {
        const left = Math.max(0, state.eventEndsAt - state.elapsed);
        return `${state.event.id} · ${Math.ceil(left)}s`;
      }
      if (state.running && !state.ended) {
        const until = Math.max(0, state.eventNextAt - state.elapsed);
        return until <= 3.1 ? "YARD EVENT INCOMING" : "NO EVENT · YARD QUIET";
      }
      return "NO EVENT · YARD QUIET";
    };

    const setPosition = (pos) => {
      state.pos = pos === "platform" ? "platform" : "floor";
      return state.pos;
    };

    return { state, reset, start, tick, kill, endMatch, tierFor, displayTier, eventLine, setPosition };
  };

  return { GOAL, TIME, RELOAD, EVENT_LENGTH, EVENT_GAP, FIRST_EVENT, RIVAL_SPEED, EVENTS, pad, clock, createMatch };
});
