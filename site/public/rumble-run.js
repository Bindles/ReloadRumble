/* ReloadRumble — Rumble Run arcade demo. No dependencies. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rrRoot = $("#rumbleRun");
  if (!rrRoot) return;

  const rrVitals = rrRoot.querySelector(".rr-vitals");
  const rrRows = $$(".rr-row", rrRoot).map((row) => ({ row, key: row.dataset.rrPlayer }));

  const rrKill = $("#rrKill");
  const rrReset = $("#rrReset");
  const rrBanner = $("#rrBanner");
  const rrKicker = $("#rrKicker");
  const rrBannerText = $("#rrBannerText");
  const rrTimer = $("#rrTimer");
  const rrScore = $("#rrScore");
  const rrVanta = $("#rrVanta");
  const rrKilo = $("#rrKilo");
  const rrYouBar = $("#rrYouBar");
  const rrVantaBar = $("#rrVantaBar");
  const rrKiloBar = $("#rrKiloBar");
  const rrTier = $("#rrTier");
  const rrGun = $("#rrGun");
  const rrStreak = $("#rrStreak");
  const rrHealth = $("#rrHealth");
  const rrShield = $("#rrShield");
  const rrEvent = $("#rrEvent");
  const rrCareer = $("#rrCareer");
  const rrPitch = $("#rrPitch");
  const rrPositionLabel = $("#rrPositionLabel");
  const rrYouMarker = $("#rrYouMarker");
  const rrRecap = $("#rrRecap");
  const rrRecapText = $("#rrRecapText");
  const rrRecapCareer = $("#rrRecapCareer");
  const rrReloadFill = $("#rrReloadFill");
  const rrFloor = $("#rrFloor");
  const rrPlatform = $("#rrPlatform");
  const rrHint = $("#rrHint");

  const RR_GOAL = 15;
  const RR_TIME = 45;
  const RR_RELOAD = 0.9;
  const RR_EVENT_LENGTH = 8;
  const RR_EVENT_GAP = 14;
  const RR_FIRST_EVENT = 10;
  // Fast enough that a rival can hit 15 before time. Every elimination you
  // score pushes that rival's next point back, so the 45 s clock also matters.
  const RR_RIVAL_SPEED = { vanta: 2.9, kilo: 3.3 };
  const RR_EVENTS = [
    { id: "GOLDEN GUN", detail: "GOLDEN GUN · EVERYONE GETS THE TOP GUN" },
    { id: "DOUBLE RELOAD", detail: "DOUBLE RELOAD · EVERY KILL COUNTS 2" },
    { id: "HOT ZONE", detail: "HOT ZONE · PLATFORM KILLS COUNT 2" },
  ];
  // Read the tier ladder from the arsenal cards so the demo cannot drift.
  const RR_TIERS = $$(".tier-card")
    .map((card) => ({
      at: Number(card.dataset.kills),
      tier: Number(card.dataset.tier),
      name: card.dataset.gun,
    }))
    .filter((tier) => Number.isFinite(tier.at) && Number.isFinite(tier.tier) && tier.name)
    .sort((a, b) => a.at - b.at);
  if (RR_TIERS.length === 0) return;
  const RR_TOP_TIER = RR_TIERS[RR_TIERS.length - 1];

  const rr = {
    running: false,
    ended: false,
    elapsed: 0,
    lastTick: 0,
    timer: null,
    score: 0,
    vanta: 0,
    kilo: 0,
    streak: 0,
    maxTier: 0,
    reloadReadyAt: 0,
    pos: "floor",
    event: null,
    eventEndsAt: 0,
    eventNextAt: RR_FIRST_EVENT,
    eventWarned: false,
    nextVantaAt: RR_RIVAL_SPEED.vanta,
    nextKiloAt: RR_RIVAL_SPEED.kilo,
    career: { wins: 0, kills: 0, best: 0 },
  };

  const rrPad = (n) => String(n).padStart(2, "0");
  const rrClock = (seconds) => {
    const s = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const rrTierFor = (score) => {
    let found = RR_TIERS[0];
    for (const tier of RR_TIERS) if (score >= tier.at) found = tier;
    return found;
  };
  const rrDisplayTier = () => (rr.event?.id === "GOLDEN GUN" ? RR_TOP_TIER : rrTierFor(rr.score));
  const rrText = (el, text) => {
    if (el && el.textContent !== text) el.textContent = text;
  };
  const rrSetBar = (el, value) => {
    if (!el) return;
    const next = `${Math.max(0, Math.min(100, value))}%`;
    if (el.style.getPropertyValue("--v") !== next) el.style.setProperty("--v", next);
  };
  const rrSetBanner = (kicker, text, mode = "") => {
    rrText(rrKicker, kicker);
    rrText(rrBannerText, text);
    rrBanner?.classList.toggle("is-event", mode === "event");
    rrBanner?.classList.toggle("is-win", mode === "win");
    rrBanner?.classList.toggle("is-loss", mode === "loss");
  };
  const rrClearTimer = () => {
    if (rr.timer) {
      clearInterval(rr.timer);
      rr.timer = null;
    }
  };
  const rrFlashReload = () => {
    if (reduceMotion || !rrVitals) return;
    rrVitals.classList.remove("is-flash");
    void rrVitals.offsetWidth;
    rrVitals.classList.add("is-flash");
  };
  const rrUpdateEventLine = () => {
    if (!rrEvent) return;
    let text;
    if (rr.event) {
      const left = Math.max(0, rr.eventEndsAt - rr.elapsed);
      text = `${rr.event.id} · ${Math.ceil(left)}s`;
    } else if (rr.running && !rr.ended) {
      const until = Math.max(0, rr.eventNextAt - rr.elapsed);
      text = until <= 3.1 ? "YARD EVENT INCOMING" : "NO EVENT · YARD QUIET";
    } else {
      text = "NO EVENT · YARD QUIET";
    }
    rrText(rrEvent, text);
    rrEvent.parentElement?.classList.toggle("is-live", Boolean(rr.event));
  };
  const rrRender = () => {
    const remaining = Math.max(0, RR_TIME - rr.elapsed);
    rrText(rrTimer, rrClock(remaining));
    rrText(rrScore, rrPad(rr.score));
    rrText(rrVanta, rrPad(rr.vanta));
    rrText(rrKilo, rrPad(rr.kilo));
    rrSetBar(rrYouBar, (rr.score / RR_GOAL) * 100);
    rrSetBar(rrVantaBar, (rr.vanta / RR_GOAL) * 100);
    rrSetBar(rrKiloBar, (rr.kilo / RR_GOAL) * 100);
    const top = Math.max(rr.score, rr.vanta, rr.kilo);
    rrRows.forEach(({ row, key }) => {
      const value = key === "you" ? rr.score : key === "vanta" ? rr.vanta : rr.kilo;
      row.classList.toggle("is-leader", top > 0 && value === top);
    });
    const tier = rrDisplayTier();
    rrText(rrTier, `TIER ${tier.tier} / 5`);
    rrText(rrGun, tier.name);
    const word = rr.streak >= 8 ? " · ON A RAMPAGE" : rr.streak >= 5 ? " · UNSTOPPABLE" : rr.streak >= 3 ? " · ON FIRE" : "";
    rrText(rrStreak, `STREAK ${rr.streak}${word}`);
    rrText(rrCareer, `${rr.career.wins}W · ${rr.career.kills}K · BEST ${rr.career.best}`);
    const onPlatform = rr.pos === "platform";
    rrPitch?.classList.toggle("is-platform", onPlatform);
    rrPitch?.classList.toggle("is-hot", rr.event?.id === "HOT ZONE");
    rrText(rrPositionLabel, `YOU · ${onPlatform ? "PLATFORM" : "FLOOR"}`);
    const markerY = onPlatform ? "92" : "144";
    if (rrYouMarker && rrYouMarker.getAttribute("cy") !== markerY) rrYouMarker.setAttribute("cy", markerY);
    rrFloor?.classList.toggle("is-on", !onPlatform);
    if (rrFloor && rrFloor.getAttribute("aria-pressed") !== String(!onPlatform)) rrFloor.setAttribute("aria-pressed", String(!onPlatform));
    rrPlatform?.classList.toggle("is-on", onPlatform);
    if (rrPlatform && rrPlatform.getAttribute("aria-pressed") !== String(onPlatform)) rrPlatform.setAttribute("aria-pressed", String(onPlatform));
    const hint = rr.event?.id === "HOT ZONE"
      ? onPlatform
        ? "HOT ZONE live: platform kills count 2."
        : "HOT ZONE live: switch to Platform for 2 points."
      : "Platform kills count 2 during HOT ZONE.";
    rrText(rrHint, hint);
    const ready = !rr.running || rr.ended || rr.elapsed >= rr.reloadReadyAt;
    const reloading = rr.running && !rr.ended && !ready;
    // Show the hit during the reload, then snap back to full. Reduced-motion
    // users get the same dip and reset without the flash animation.
    rrSetBar(rrHealth, reloading ? 32 : 100);
    rrSetBar(rrShield, reloading ? 18 : 100);
    if (rrKill) {
      rrKill.classList.toggle("is-reloading", reloading);
      rrKill.classList.toggle("is-over", rr.ended);
      const disabled = String(rr.ended || reloading);
      if (rrKill.getAttribute("aria-disabled") !== disabled) rrKill.setAttribute("aria-disabled", disabled);
      rrText(rrKill, rr.ended ? "Match over" : reloading ? "Reloading..." : "Eliminate");
    }
    if (rrReloadFill) {
      let progress = 0;
      if (rr.running && !rr.ended) {
        progress = ready ? 100 : Math.min(100, Math.max(0, ((rr.elapsed - (rr.reloadReadyAt - RR_RELOAD)) / RR_RELOAD) * 100));
      }
      const width = `${progress}%`;
      if (rrReloadFill.style.width !== width) rrReloadFill.style.width = width;
    }
    if (rrReset) {
      rrText(rrReset, rr.ended ? "Rematch" : "Reset");
      const label = rr.ended ? "Rematch the arcade demo" : "Reset the arcade demo";
      if (rrReset.getAttribute("aria-label") !== label) rrReset.setAttribute("aria-label", label);
    }
    rrUpdateEventLine();
  };
  const rrResetMatch = () => {
    rrClearTimer();
    rr.running = false;
    rr.ended = false;
    rr.elapsed = 0;
    rr.lastTick = 0;
    rr.score = 0;
    rr.vanta = 0;
    rr.kilo = 0;
    rr.streak = 0;
    rr.maxTier = 0;
    rr.reloadReadyAt = 0;
    rr.pos = "floor";
    rr.event = null;
    rr.eventEndsAt = 0;
    rr.eventNextAt = RR_FIRST_EVENT;
    rr.eventWarned = false;
    rr.nextVantaAt = RR_RIVAL_SPEED.vanta;
    rr.nextKiloAt = RR_RIVAL_SPEED.kilo;
    rrVitals?.classList.remove("is-flash");
    if (rrRecap) rrRecap.hidden = true;
    rrSetBanner("READY", "Press ELIMINATE to start the 45-second sprint.");
    rrRender();
  };
  const rrEndMatch = (reason) => {
    if (rr.ended) return;
    rr.ended = true;
    rr.running = false;
    rrClearTimer();
    rr.event = null;
    rr.eventEndsAt = 0;
    const top = Math.max(rr.score, rr.vanta, rr.kilo);
    const leaders = [];
    if (rr.score === top) leaders.push("YOU");
    if (rr.vanta === top) leaders.push("VANTA");
    if (rr.kilo === top) leaders.push("KILO");
    let result;
    let label;
    if (reason === "you") {
      result = "win";
      label = "YOU WIN";
    } else if (reason === "rival") {
      result = "loss";
      label = rr.vanta >= RR_GOAL ? "VANTA WINS" : "KILO WINS";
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
    if (result === "win") rr.career.wins += 1;
    const mode = result === "win" ? "win" : result === "loss" ? "loss" : "";
    const kicker = result === "win" ? "WINNER" : result === "loss" ? "DEFEATED" : "DRAW";
    rrSetBanner(kicker, `${label} · YOU ${rr.score} · VANTA ${rr.vanta} · KILO ${rr.kilo}`, mode);
    if (rrRecap) {
      rrRecap.hidden = false;
      if (rrRecapText) rrRecapText.textContent = `YOU ${rr.score} pts · best streak ${rr.streak} · top tier ${rr.maxTier || 1}/5 · VANTA ${rr.vanta} · KILO ${rr.kilo}`;
      if (rrRecapCareer) rrRecapCareer.textContent = `Session career: ${rr.career.wins}W · ${rr.career.kills}K · best streak ${rr.career.best}. Rematch keeps the career.`;
    }
    rrRender();
  };
  const rrStartMatch = () => {
    if (rr.running || rr.ended) return;
    rr.running = true;
    rr.elapsed = 0;
    rr.lastTick = performance.now();
    rr.nextVantaAt = RR_RIVAL_SPEED.vanta;
    rr.nextKiloAt = RR_RIVAL_SPEED.kilo;
    rr.eventNextAt = RR_FIRST_EVENT;
    rr.eventWarned = false;
    rrClearTimer();
    rr.timer = setInterval(rrTick, 100);
  };
  const rrTick = () => {
    if (!rr.running || rr.ended) return;
    const now = performance.now();
    const delta = Math.min(0.25, (now - rr.lastTick) / 1000);
    rr.lastTick = now;
    if (document.visibilityState === "hidden") return;
    rr.elapsed += delta;
    while (rr.elapsed >= rr.nextVantaAt && rr.vanta < RR_GOAL) {
      rr.vanta += 1;
      rr.nextVantaAt += RR_RIVAL_SPEED.vanta;
    }
    if (rr.vanta >= RR_GOAL) {
      rrEndMatch("rival");
      return;
    }
    while (rr.elapsed >= rr.nextKiloAt && rr.kilo < RR_GOAL) {
      rr.kilo += 1;
      rr.nextKiloAt += RR_RIVAL_SPEED.kilo;
    }
    if (rr.kilo >= RR_GOAL) {
      rrEndMatch("rival");
      return;
    }
    if (rr.event) {
      if (rr.elapsed >= rr.eventEndsAt) {
        const endedEvent = rr.event.id;
        rr.event = null;
        rrSetBanner("EVENT OVER", endedEvent === "HOT ZONE" ? "HOT ZONE OVER · BACK TO NORMAL" : "EVENT OVER · BACK TO YOUR OWN GUN");
        rr.eventNextAt = rr.elapsed + RR_EVENT_GAP;
        rr.eventWarned = false;
      }
    } else {
      if (!rr.eventWarned && rr.elapsed >= rr.eventNextAt - 3) {
        rr.eventWarned = true;
        rrSetBanner("YARD EVENT INCOMING", "An event lands in 3 seconds. Watch the banner.", "event");
      }
      if (rr.elapsed >= rr.eventNextAt) {
        const pick = RR_EVENTS[Math.floor(Math.random() * RR_EVENTS.length)];
        rr.event = { id: pick.id };
        rr.eventEndsAt = rr.elapsed + RR_EVENT_LENGTH;
        rrSetBanner(pick.id, pick.detail, "event");
      }
    }
    if (rr.elapsed >= RR_TIME) {
      rrEndMatch("time");
      return;
    }
    rrRender();
  };
  const rrDoKill = () => {
    if (rr.ended || !rr.running) return;
    if (rr.elapsed < rr.reloadReadyAt) return;
    const victim = rr.streak % 2 === 0 ? "VANTA" : "KILO";
    let value = 1;
    let tag = "";
    if (rr.event?.id === "DOUBLE RELOAD") {
      value = 2;
      tag = " · DOUBLE RELOAD +2";
    } else if (rr.event?.id === "HOT ZONE") {
      if (rr.pos === "platform") {
        value = 2;
        tag = " · HOT ZONE +2";
      } else {
        tag = " · HOT ZONE FLOOR +1";
      }
    } else if (rr.event?.id === "GOLDEN GUN") {
      tag = " · GOLDEN GUN";
    }
    const before = rr.score;
    rr.score = Math.min(RR_GOAL, rr.score + value);
    const gained = rr.score - before;
    rr.streak += 1;
    rr.career.kills += 1;
    rr.career.best = Math.max(rr.career.best, rr.streak);
    if (victim === "VANTA") {
      rr.nextVantaAt = Math.max(rr.nextVantaAt, rr.elapsed + RR_RIVAL_SPEED.vanta);
    } else {
      rr.nextKiloAt = Math.max(rr.nextKiloAt, rr.elapsed + RR_RIVAL_SPEED.kilo);
    }
    const naturalTier = rrTierFor(rr.score);
    rr.maxTier = Math.max(rr.maxTier, naturalTier.tier);
    const shown = rrDisplayTier();
    const kicker = rr.streak >= 8 ? "ON A RAMPAGE" : rr.streak >= 5 ? "UNSTOPPABLE" : rr.streak >= 3 ? "ON FIRE" : rr.streak === 1 ? "FIRST BLOOD" : "ELIMINATION";
    const gain = gained > 1 ? `+${gained}` : "+1";
    rrSetBanner(kicker, `YOU ELIMINATED ${victim} · ${rr.score}/15 ${gain} · TIER ${shown.tier}/5 ${shown.name.toUpperCase()} · RELOADED${tag}`, rr.event ? "event" : "");
    rrFlashReload();
    rr.reloadReadyAt = rr.elapsed + RR_RELOAD;
    if (rr.score >= RR_GOAL) {
      rrEndMatch("you");
      return;
    }
    rrRender();
  };

  rrKill?.addEventListener("click", () => {
    if (rr.ended) return;
    if (!rr.running) rrStartMatch();
    rrDoKill();
  });
  rrReset?.addEventListener("click", rrResetMatch);
  rrFloor?.addEventListener("click", () => {
    rr.pos = "floor";
    rrRender();
  });
  rrPlatform?.addEventListener("click", () => {
    rr.pos = "platform";
    rrRender();
  });

  rrResetMatch();
})();
