/* ReloadRumble — interactions. No dependencies. */
(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- header, progress, glow ---------- */
  const header = $("#siteHeader");
  const scrollBar = $("#scrollBar");
  const glow = $(".cursor-glow");
  const heroImg = $(".hero-bg img");

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar) scrollBar.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    if (heroImg && !reduceMotion && y < window.innerHeight * 1.2) {
      heroImg.style.transform = `translateY(${y * 0.08}px) scale(1.04)`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (glow && !reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }, { passive: true });
  }

  /* ---------- reveal ---------- */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("in"));
  }

  /* ---------- counters ---------- */
  const counters = $$("[data-count]");
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (!Number.isFinite(target)) return;
    if (reduceMotion) { el.textContent = `${target}${suffix}`; return; }
    const start = performance.now();
    const dur = 1100;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { animateCount(entry.target); co.unobserve(entry.target); }
      }
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- simulated HUD ---------- */
  const hudStates = [
    { clock: "07:42", scores: [8, 6, 12], kicker: "MATCH POINT", text: "RUSH IS ONE KILL FROM VICTORY", event: "GOLDEN GUN · 0:12", eventMode: false },
    { clock: "07:38", scores: [9, 6, 12], kicker: "ELIMINATION", text: "VANTA ELIMINATED KILO · 9/15 · TIER 4/5 RIFLE", event: "GOLDEN GUN · 0:08", eventMode: false },
    { clock: "07:30", scores: [9, 7, 12], kicker: "REVENGE", text: "KILO ELIMINATED RUSH · 7/15 · TIER 3/5 SHOTGUN", event: "EVENT OVER · BACK TO YOUR OWN GUN", eventMode: false },
    { clock: "07:12", scores: [9, 7, 13], kicker: "ON FIRE", text: "RUSH IS ON FIRE · 4 IN A ROW", event: "YARD EVENT INCOMING", eventMode: true },
    { clock: "06:58", scores: [10, 7, 13], kicker: "YARD EVENT", text: "DOUBLE RELOAD · EVERY KILL COUNTS 2", event: "DOUBLE RELOAD · 0:30", eventMode: true },
    { clock: "06:40", scores: [10, 9, 13], kicker: "CATCH-UP", text: "KILO CATCH-UP · TIER 4/5", event: "DOUBLE RELOAD · 0:12", eventMode: true },
    { clock: "06:20", scores: [10, 9, 14], kicker: "MATCH POINT", text: "RUSH IS ONE KILL FROM VICTORY", event: "EVENT OVER · BACK TO YOUR OWN GUN", eventMode: false },
    { clock: "06:08", scores: [10, 9, 14], kicker: "HOT ZONE", text: "PLATFORM KILLS COUNT 2", event: "HOT ZONE · 0:18", eventMode: true },
    { clock: "06:02", scores: [10, 9, 15], kicker: "WINNER", text: "RUSH · 15 ELIMINATIONS · MATCH BEST STREAK 5", event: "MATCH ENDED · CANSTART", eventMode: false },
    { clock: "00:00", scores: [10, 9, 15], kicker: "MATCH RECAP", text: "RUSH 15 · BEST 5 · KILO 9 · VANTA 10", event: "REMATCH IN 0:08", eventMode: false },
    { clock: "00:00", scores: [10, 9, 15], kicker: "CAREER", text: "RUSH 3W · 42K · BEST 7", event: "REMATCH IN 0:04", eventMode: false }
  ];
  const hudClock = $("#hudClock");
  const hudBanner = $("#hudBanner");
  const hudKicker = $("#hudKicker");
  const hudBannerText = $("#hudBannerText");
  const hudEvent = $("#hudEvent");
  const hudRows = $$(".hud-row");
  let hudIndex = 0;
  const renderHud = (state) => {
    if (hudClock) hudClock.textContent = state.clock;
    if (hudKicker) hudKicker.textContent = state.kicker;
    if (hudBannerText) hudBannerText.textContent = state.text;
    if (hudEvent) hudEvent.textContent = state.event;
    hudBanner?.classList.toggle("is-event", state.eventMode);
    const max = Math.max(...state.scores);
    hudRows.forEach((row, i) => {
      const score = state.scores[i] ?? 0;
      row.querySelector(".hud-kills").textContent = String(score).padStart(2, "0");
      row.querySelector(".hud-bar i").style.setProperty("--v", `${(score / 15) * 100}%`);
      row.classList.toggle("is-leader", score === max && max > 0);
    });
  };
  if (hudClock && hudBannerText) {
    renderHud(hudStates[0]);
    if (!reduceMotion) {
      setInterval(() => {
        if (document.visibilityState === "hidden") return;
        hudIndex = (hudIndex + 1) % hudStates.length;
        renderHud(hudStates[hudIndex]);
      }, 4200);
    }
  }

  /* ---------- Rumble Run arcade demo ---------- */
  const rrRoot = $("#rumbleRun");
  if (rrRoot) {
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
    const RR_TIERS = [
      { at: 0, tier: 1, name: "Pistol" },
      { at: 3, tier: 2, name: "SMG" },
      { at: 6, tier: 3, name: "Tactical Shotgun" },
      { at: 9, tier: 4, name: "Assault Rifle" },
      { at: 12, tier: 5, name: "Pump Shotgun" },
    ];
    const RR_EVENTS = [
      { id: "GOLDEN GUN", detail: "GOLDEN GUN · EVERYONE GETS THE TOP GUN" },
      { id: "DOUBLE RELOAD", detail: "DOUBLE RELOAD · EVERY KILL COUNTS 2" },
      { id: "HOT ZONE", detail: "HOT ZONE · PLATFORM KILLS COUNT 2" },
    ];
    const RR_RIVAL_SPEED = { vanta: 3.2, kilo: 3.9 };

    const rr = {
      running: false,
      ended: false,
      elapsed: 0,
      lastTick: 0,
      timer: null,
      score: 0,
      vanta: 0,
      kilo: 0,
      kills: 0,
      streak: 0,
      bestStreak: 0,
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
      for (const t of RR_TIERS) if (score >= t.at) found = t;
      return found;
    };
    const rrDisplayTier = () => (rr.event?.id === "GOLDEN GUN" ? RR_TIERS[4] : rrTierFor(rr.score));
    const rrSetBar = (el, value) => {
      if (el) el.style.setProperty("--v", `${Math.max(0, Math.min(100, value))}%`);
    };
    const rrSetBanner = (kicker, text, mode = "") => {
      if (rrKicker) rrKicker.textContent = kicker;
      if (rrBannerText) rrBannerText.textContent = text;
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
      const vitals = rrRoot.querySelector(".rr-vitals");
      if (reduceMotion) {
        rrSetBar(rrHealth, 100);
        rrSetBar(rrShield, 100);
        return;
      }
      // Show the fight damage, then refill to full so the reload is visible.
      rrSetBar(rrHealth, 32);
      rrSetBar(rrShield, 18);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          rrSetBar(rrHealth, 100);
          rrSetBar(rrShield, 100);
        });
      });
      if (!vitals) return;
      vitals.classList.remove("is-flash");
      void vitals.offsetWidth;
      vitals.classList.add("is-flash");
    };
    const rrUpdateEventLine = () => {
      if (!rrEvent) return;
      if (rr.event) {
        const left = Math.max(0, rr.eventEndsAt - rr.elapsed);
        rrEvent.textContent = `${rr.event.id} · ${Math.ceil(left)}s`;
      } else if (rr.running && !rr.ended) {
        const until = Math.max(0, rr.eventNextAt - rr.elapsed);
        rrEvent.textContent = until <= 3.1 ? "YARD EVENT INCOMING" : "NO EVENT · YARD QUIET";
      } else {
        rrEvent.textContent = "NO EVENT · YARD QUIET";
      }
      rrEvent.parentElement?.classList.toggle("is-live", Boolean(rr.event));
    };
    const rrRender = () => {
      const remaining = Math.max(0, RR_TIME - rr.elapsed);
      if (rrTimer) rrTimer.textContent = rrClock(remaining);
      if (rrScore) rrScore.textContent = rrPad(rr.score);
      if (rrVanta) rrVanta.textContent = rrPad(rr.vanta);
      if (rrKilo) rrKilo.textContent = rrPad(rr.kilo);
      rrSetBar(rrYouBar, (rr.score / RR_GOAL) * 100);
      rrSetBar(rrVantaBar, (rr.vanta / RR_GOAL) * 100);
      rrSetBar(rrKiloBar, (rr.kilo / RR_GOAL) * 100);
      const top = Math.max(rr.score, rr.vanta, rr.kilo);
      $$(".rr-row", rrRoot).forEach((row) => {
        const key = row.dataset.rrPlayer;
        const value = key === "you" ? rr.score : key === "vanta" ? rr.vanta : rr.kilo;
        row.classList.toggle("is-leader", top > 0 && value === top);
      });
      const tier = rrDisplayTier();
      if (rrTier) rrTier.textContent = `TIER ${tier.tier} / 5`;
      if (rrGun) rrGun.textContent = tier.name;
      if (rrStreak) {
        const word = rr.streak >= 8 ? " · ON A RAMPAGE" : rr.streak >= 5 ? " · UNSTOPPABLE" : rr.streak >= 3 ? " · ON FIRE" : "";
        rrStreak.textContent = `STREAK ${rr.streak}${word}`;
      }
      if (rrCareer) rrCareer.textContent = `${rr.career.wins}W · ${rr.career.kills}K · BEST ${rr.career.best}`;
      const onPlatform = rr.pos === "platform";
      rrPitch?.classList.toggle("is-platform", onPlatform);
      rrPitch?.classList.toggle("is-hot", rr.event?.id === "HOT ZONE");
      if (rrPositionLabel) rrPositionLabel.textContent = `YOU · ${onPlatform ? "PLATFORM" : "FLOOR"}`;
      rrYouMarker?.setAttribute("cy", onPlatform ? "92" : "144");
      rrFloor?.classList.toggle("is-on", !onPlatform);
      rrFloor?.setAttribute("aria-pressed", String(!onPlatform));
      rrPlatform?.classList.toggle("is-on", onPlatform);
      rrPlatform?.setAttribute("aria-pressed", String(onPlatform));
      if (rrHint) {
        rrHint.textContent = rr.event?.id === "HOT ZONE"
          ? onPlatform
            ? "HOT ZONE live: platform kills count 2."
            : "HOT ZONE live: switch to Platform for 2 points."
          : "Platform kills count 2 during HOT ZONE.";
      }
      const ready = !rr.running || rr.ended || rr.elapsed >= rr.reloadReadyAt;
      const reloading = rr.running && !rr.ended && !ready;
      if (rrKill) {
        rrKill.classList.toggle("is-reloading", reloading);
        rrKill.classList.toggle("is-over", rr.ended);
        rrKill.setAttribute("aria-disabled", String(rr.ended || reloading));
        rrKill.textContent = rr.ended ? "Match over" : reloading ? "Reloading..." : "Eliminate";
      }
      if (rrReloadFill) {
        let progress = 0;
        if (rr.running && !rr.ended) {
          progress = ready ? 100 : Math.min(100, Math.max(0, ((rr.elapsed - (rr.reloadReadyAt - RR_RELOAD)) / RR_RELOAD) * 100));
        }
        rrReloadFill.style.width = `${progress}%`;
      }
      if (rrReset) {
        rrReset.textContent = rr.ended ? "Rematch" : "Reset";
        rrReset.setAttribute("aria-label", rr.ended ? "Rematch the arcade demo" : "Reset the arcade demo");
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
      rr.kills = 0;
      rr.streak = 0;
      rr.bestStreak = 0;
      rr.maxTier = 0;
      rr.reloadReadyAt = 0;
      rr.pos = "floor";
      rr.event = null;
      rr.eventEndsAt = 0;
      rr.eventNextAt = RR_FIRST_EVENT;
      rr.eventWarned = false;
      rr.nextVantaAt = RR_RIVAL_SPEED.vanta;
      rr.nextKiloAt = RR_RIVAL_SPEED.kilo;
      rrSetBar(rrHealth, 100);
      rrSetBar(rrShield, 100);
      rrRoot.querySelector(".rr-vitals")?.classList.remove("is-flash");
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
      } else if (reason === "vanta") {
        result = "loss";
        label = "VANTA WINS";
      } else if (reason === "kilo") {
        result = "loss";
        label = "KILO WINS";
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
      rr.career.best = Math.max(rr.career.best, rr.bestStreak);
      const mode = result === "win" ? "win" : result === "loss" ? "loss" : "";
      const kicker = result === "win" ? "WINNER" : result === "loss" ? "DEFEATED" : "DRAW";
      rrSetBanner(kicker, `${label} · YOU ${rr.score} · VANTA ${rr.vanta} · KILO ${rr.kilo}`, mode);
      if (rrRecap) {
        rrRecap.hidden = false;
        if (rrRecapText) rrRecapText.textContent = `YOU ${rr.score} pts · best streak ${rr.bestStreak} · top tier ${rr.maxTier || 1}/5 · VANTA ${rr.vanta} · KILO ${rr.kilo}`;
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
        rrEndMatch("vanta");
        return;
      }
      while (rr.elapsed >= rr.nextKiloAt && rr.kilo < RR_GOAL) {
        rr.kilo += 1;
        rr.nextKiloAt += RR_RIVAL_SPEED.kilo;
      }
      if (rr.kilo >= RR_GOAL) {
        rrEndMatch("kilo");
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
      const victim = rr.kills % 2 === 0 ? "VANTA" : "KILO";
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
      rr.kills += 1;
      rr.streak += 1;
      rr.bestStreak = Math.max(rr.bestStreak, rr.streak);
      rr.career.kills += 1;
      rr.career.best = Math.max(rr.career.best, rr.streak);
      const naturalTier = rrTierFor(rr.score);
      rr.maxTier = Math.max(rr.maxTier, naturalTier.tier);
      const shown = rrDisplayTier();
      const kicker = rr.streak >= 8 ? "ON A RAMPAGE" : rr.streak >= 5 ? "UNSTOPPABLE" : rr.streak >= 3 ? "ON FIRE" : rr.kills === 1 ? "FIRST BLOOD" : "ELIMINATION";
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
  }

  /* ---------- arsenal ---------- */
  const range = $("#killRange");
  const loadout = $(".loadout");
  const tierCards = $$(".tier-card");
  const tiers = tierCards.map((card) => ({
    tier: Number(card.dataset.tier),
    kills: Number(card.dataset.kills),
    gun: card.dataset.gun,
    rarity: card.dataset.rarity,
    color: card.dataset.color,
  }));
  const loadoutTier = $("#loadoutTier");
  const loadoutGun = $("#loadoutGun");
  const loadoutRarity = $("#loadoutRarity");
  const loadoutNext = $("#loadoutNext");
  const loadoutKills = $("#loadoutKills");
  const loadoutFill = $("#loadoutFill");

  const updateLoadout = (kills) => {
    const current = [...tiers].reverse().find((t) => kills >= t.kills) || tiers[0];
    const next = tiers.find((t) => t.kills > kills);
    if (loadoutTier) loadoutTier.textContent = `TIER ${current.tier} / 5`;
    if (loadoutGun) loadoutGun.textContent = current.gun;
    if (loadoutRarity) loadoutRarity.textContent = current.rarity.toUpperCase();
    if (loadoutKills) loadoutKills.textContent = String(kills);
    if (loadoutNext) {
      loadoutNext.textContent = next
        ? `Next unlock: ${next.rarity} ${next.gun} at ${next.kills} kills.`
        : "Max tier. One kill from victory.";
    }
    if (loadout) loadout.style.setProperty("--rarity", current.color);
    if (loadoutFill) loadoutFill.style.width = `${(kills / 15) * 100}%`;
    tierCards.forEach((card) => {
      card.classList.toggle("is-active", Number(card.dataset.tier) === current.tier);
    });
  };
  if (range) {
    range.addEventListener("input", () => updateLoadout(Number(range.value)));
    updateLoadout(Number(range.value));
  }
  tierCards.forEach((card) => {
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Set loadout to tier ${card.dataset.tier}`);
    const select = () => {
      if (!range) return;
      range.value = card.dataset.kills;
      updateLoadout(Number(range.value));
      range.focus({ preventScroll: true });
    };
    card.addEventListener("click", select);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
    });
  });

  /* ---------- map ---------- */
  const mapHost = $("#arenaMap");
  const mapWrap = $("#mapWrap");
  const tooltip = $("#mapTooltip");
  const mapReset = $("#mapReset");
  // Chips are data-driven: walls, platform, ramps, cover, edge, lanes, towers, spawns.
  const chips = $$(".chip[data-layer]");

  const hideTooltip = () => { if (tooltip) tooltip.hidden = true; };
  const showTooltip = (event, tip) => {
    if (!tooltip || !mapWrap) return;
    const rect = mapWrap.getBoundingClientRect();
    tooltip.textContent = tip;
    tooltip.hidden = false;
    tooltip.style.left = `${event.clientX - rect.left}px`;
    tooltip.style.top = `${event.clientY - rect.top}px`;
  };

  const centerMap = () => {
    if (!mapWrap) return;
    const max = mapWrap.scrollWidth - mapWrap.clientWidth;
    if (max > 0) mapWrap.scrollLeft = max / 2;
  };

  const wireMap = () => {
    if (!mapHost) return;
    mapHost.addEventListener("pointermove", (e) => {
      const part = e.target.closest?.(".map-part");
      if (part?.dataset.tip) showTooltip(e, part.dataset.tip);
      else hideTooltip();
    });
    mapHost.addEventListener("pointerleave", hideTooltip);
    mapHost.addEventListener("pointerdown", (e) => {
      const part = e.target.closest?.(".map-part");
      if (part?.dataset.tip) showTooltip(e, part.dataset.tip);
    });
  };

  const setLayer = (chip, on) => {
    const layer = chip.dataset.layer;
    chip.classList.toggle("is-on", on);
    chip.setAttribute("aria-pressed", String(on));
    mapHost?.classList.toggle(`hide-${layer}`, !on);
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => setLayer(chip, !chip.classList.contains("is-on")));
  });
  mapReset?.addEventListener("click", () => chips.forEach((chip) => setLayer(chip, true)));

  if (mapHost) {
    fetch("/arena-map.svg")
      .then((res) => { if (!res.ok) throw new Error(String(res.status)); return res.text(); })
      .then((svg) => {
        mapHost.innerHTML = svg;
        const node = mapHost.querySelector("svg");
        node?.setAttribute("aria-hidden", "false");
        wireMap();
        requestAnimationFrame(centerMap);
        setTimeout(centerMap, 250);
      })
      .catch(() => {
        mapHost.innerHTML = '<img src="/arena-map.svg" alt="Top-down plan of Shatter Yard" width="1200" height="1200">';
      });
  }

  let mapResizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(mapResizeTimer);
    mapResizeTimer = setTimeout(centerMap, 140);
  }, { passive: true });

  /* ---------- copy code ---------- */
  const copyBtn = $("#copyCode");
  copyBtn?.addEventListener("click", async () => {
    const code = $(".code")?.innerText || "";
    try {
      await navigator.clipboard.writeText(code);
      copyBtn.textContent = "Copied";
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); copyBtn.textContent = "Copied"; } catch { copyBtn.textContent = "Copy failed"; }
      area.remove();
    }
    setTimeout(() => { copyBtn.textContent = "Copy"; }, 1600);
  });

  /* ---------- mobile menu ---------- */
  const menuBtn = $("#menuBtn");
  const siteNav = $("#siteNav");
  const closeMenu = () => {
    header?.classList.remove("nav-open");
    menuBtn?.setAttribute("aria-expanded", "false");
  };
  menuBtn?.addEventListener("click", () => {
    const open = header?.classList.toggle("nav-open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });
  siteNav?.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  }, { passive: true });

  /* ---------- active nav ---------- */
  const navLinks = $$(".site-nav a");
  const sections = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((item) => item.section);
  if ("IntersectionObserver" in window && sections.length) {
    const so = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((link) => link.classList.remove("is-active"));
        const match = sections.find((item) => item.section === entry.target);
        match?.link.classList.add("is-active");
      }
    }, { rootMargin: "-42% 0px -52% 0px" });
    sections.forEach((item) => so.observe(item.section));
  }

  /* ---------- spotlight cards ---------- */
  if (!reduceMotion) {
    $$(".spot").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---------- year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
