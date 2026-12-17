/* ReloadRumble — Rumble Run arcade demo. No dependencies.
   Rules live in rumble-engine.js; sound and effects in rumble-fx.js;
   this file owns the DOM and the 100 ms timer. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rrRoot = $("#rumbleRun");
  if (!rrRoot) return;

  const rrVitals = rrRoot.querySelector(".rr-vitals");
  const rrRows = $$(".rr-row", rrRoot).map((row) => ({ row, key: row.dataset.rrPlayer }));
  const rrArena = $(".rr-arena", rrRoot);
  const rrClock = $(".rr-clock", rrRoot);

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
  const rrVantaMarker = $("#rrVantaMarker");
  const rrKiloMarker = $("#rrKiloMarker");
  const rrRecap = $("#rrRecap");
  const rrRecapText = $("#rrRecapText");
  const rrRecapCareer = $("#rrRecapCareer");
  const rrReloadFill = $("#rrReloadFill");
  const rrFloor = $("#rrFloor");
  const rrPlatform = $("#rrPlatform");
  const rrHint = $("#rrHint");
  const rrFeed = $("#rrFeed");
  const rrSound = $("#rrSound");
  const rrSoundLabel = $("#rrSoundLabel");

  // Read the tier ladder from the arsenal cards so the demo cannot drift.
  const RR_TIERS = $$(".tier-card")
    .map((card) => ({
      at: Number(card.dataset.kills),
      tier: Number(card.dataset.tier),
      name: card.dataset.gun,
    }))
    .filter((tier) => Number.isFinite(tier.at) && Number.isFinite(tier.tier) && tier.name)
    .sort((a, b) => a.at - b.at);
  if (RR_TIERS.length === 0 || !window.RumbleEngine) return;

  const engine = window.RumbleEngine.createMatch({ tiers: RR_TIERS });
  const { GOAL: RR_GOAL, TIME: RR_TIME, RELOAD: RR_RELOAD, pad: rrPad, clock: rrClockText } = window.RumbleEngine;
  const rr = engine.state;

  let soundOn = true;
  try {
    soundOn = window.localStorage.getItem("rr-sound") !== "off";
  } catch {
    // Storage can be blocked in private or embedded views; keep sound on.
  }
  const fx = window.RumbleFX
    ? window.RumbleFX.create({
        shell: rrRoot,
        arena: rrArena,
        pitch: rrPitch,
        feed: rrFeed,
        markers: { vanta: rrVantaMarker, kilo: rrKiloMarker },
        reduceMotion,
        soundOn,
      })
    : {
        setSound: () => {},
        confirm: () => {},
        tap: () => {},
        kill: () => {},
        reload: () => {},
        rival: () => {},
        eventStart: () => {},
        eventEnd: () => {},
        warning: () => {},
        tick: () => {},
        end: () => {},
        reset: () => {},
      };

  let rrTimerId = null;
  let rrLastYou = 0;
  let rrLastVanta = 0;
  let rrLastKilo = 0;
  let rrLastTickSec = null;

  const rrText = (el, text) => {
    if (el && el.textContent !== text) el.textContent = text;
  };
  const rrSetBar = (el, value) => {
    if (!el) return;
    const next = `${Math.max(0, Math.min(100, value))}%`;
    if (el.style.getPropertyValue("--v") !== next) el.style.setProperty("--v", next);
  };
  const rrBump = (el) => {
    if (!el || reduceMotion) return;
    el.classList.remove("is-bumped");
    void el.offsetWidth;
    el.classList.add("is-bumped");
  };
  const rrSyncSound = () => {
    if (rrSound) {
      rrSound.setAttribute("aria-pressed", String(soundOn));
      rrSound.setAttribute("aria-label", soundOn ? "Mute arcade sound" : "Turn arcade sound on");
    }
    rrText(rrSoundLabel, soundOn ? "SOUND ON" : "SOUND OFF");
  };
  const rrSetBanner = (kicker, text, mode = "") => {
    rrText(rrKicker, kicker);
    rrText(rrBannerText, text);
    rrBanner?.classList.toggle("is-event", mode === "event");
    rrBanner?.classList.toggle("is-win", mode === "win");
    rrBanner?.classList.toggle("is-loss", mode === "loss");
  };
  const rrHandleBanner = (banner) => {
    rrSetBanner(banner.kicker, banner.text, banner.mode);
    if (banner.kicker === "YARD EVENT INCOMING") fx.warning();
    else if (banner.kicker === "EVENT OVER") fx.eventEnd();
    else if (banner.mode === "event") fx.eventStart(banner.kicker);
  };
  const rrClearTimer = () => {
    if (rrTimerId) {
      clearInterval(rrTimerId);
      rrTimerId = null;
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
    rrText(rrEvent, engine.eventLine());
    rrEvent.parentElement?.classList.toggle("is-live", Boolean(rr.event));
  };
  const rrRender = () => {
    const remaining = Math.max(0, RR_TIME - rr.elapsed);
    rrText(rrTimer, rrClockText(remaining));
    const urgent = rr.running && !rr.ended && remaining <= 10;
    const critical = rr.running && !rr.ended && remaining <= 5;
    if (rrClock) {
      rrClock.classList.toggle("is-urgent", urgent && !critical);
      rrClock.classList.toggle("is-critical", critical);
    }
    if (critical) {
      const sec = Math.ceil(remaining);
      if (sec > 0 && sec !== rrLastTickSec) {
        if (rrLastTickSec !== null) fx.tick();
        rrLastTickSec = sec;
      }
    }
    if (rr.score > rrLastYou) rrBump(rrScore);
    if (rr.vanta > rrLastVanta) {
      rrBump(rrVanta);
      if (rr.running) fx.rival("VANTA");
    }
    if (rr.kilo > rrLastKilo) {
      rrBump(rrKilo);
      if (rr.running) fx.rival("KILO");
    }
    rrLastYou = rr.score;
    rrLastVanta = rr.vanta;
    rrLastKilo = rr.kilo;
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
    const tier = engine.displayTier();
    rrText(rrTier, `TIER ${tier.tier} / 5`);
    rrText(rrGun, tier.name);
    const word = rr.streak >= 8 ? " · ON A RAMPAGE" : rr.streak >= 5 ? " · UNSTOPPABLE" : rr.streak >= 3 ? " · ON FIRE" : "";
    rrText(rrStreak, `STREAK ${rr.streak}${word}`);
    rrStreak?.classList.toggle("is-fire", rr.streak >= 3 && rr.streak < 8);
    rrStreak?.classList.toggle("is-rampage", rr.streak >= 8);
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
  const rrShowEnd = (end) => {
    rrClearTimer();
    rrSetBanner(end.kicker, end.bannerText, end.mode);
    if (rrRecap) {
      rrRecap.hidden = false;
      if (rrRecapText) rrRecapText.textContent = end.recapText;
      if (rrRecapCareer) rrRecapCareer.textContent = end.recapCareer;
    }
    fx.end(end.result);
    rrRender();
  };
  const rrResetMatch = () => {
    rrClearTimer();
    engine.reset();
    rrLastYou = 0;
    rrLastVanta = 0;
    rrLastKilo = 0;
    rrLastTickSec = null;
    rrVitals?.classList.remove("is-flash");
    rrScore?.classList.remove("is-bumped");
    rrVanta?.classList.remove("is-bumped");
    rrKilo?.classList.remove("is-bumped");
    if (rrRecap) rrRecap.hidden = true;
    fx.reset();
    rrSetBanner("READY", "Press ELIMINATE to start the 45-second sprint.");
    rrRender();
  };
  const rrTick = () => {
    const result = engine.tick(performance.now(), document.visibilityState === "hidden");
    if (!result || result.paused) return;
    if (result.ended) {
      rrShowEnd(result.ended);
      return;
    }
    if (result.banner) rrHandleBanner(result.banner);
    rrRender();
  };
  const rrStartMatch = () => {
    if (!engine.start(performance.now())) return;
    rrLastYou = rr.score;
    rrLastVanta = rr.vanta;
    rrLastKilo = rr.kilo;
    rrLastTickSec = null;
    rrClearTimer();
    rrTimerId = setInterval(rrTick, 100);
  };
  const rrDoKill = () => {
    const eventId = rr.event?.id || "";
    const platform = rr.pos === "platform";
    const result = engine.kill();
    if (!result.ok) return;
    rrFlashReload();
    fx.kill({
      gained: result.gained,
      streak: rr.streak,
      kicker: result.kicker,
      victim: result.victim,
      eventId,
      platform,
    });
    if (result.ended) {
      rrShowEnd(result.ended);
      return;
    }
    fx.reload();
    rrSetBanner(result.kicker, result.bannerText, result.mode);
    rrRender();
  };

  rrSound?.addEventListener("click", () => {
    soundOn = !soundOn;
    fx.setSound(soundOn);
    try {
      window.localStorage.setItem("rr-sound", soundOn ? "on" : "off");
    } catch {
      // Ignore blocked storage; the toggle still works for this session.
    }
    rrSyncSound();
    if (soundOn) fx.confirm();
  });
  rrKill?.addEventListener("click", () => {
    if (rr.ended) return;
    if (!rr.running) rrStartMatch();
    rrDoKill();
  });
  rrReset?.addEventListener("click", rrResetMatch);
  rrFloor?.addEventListener("click", () => {
    engine.setPosition("floor");
    fx.tap();
    rrRender();
  });
  rrPlatform?.addEventListener("click", () => {
    engine.setPosition("platform");
    fx.tap();
    rrRender();
  });
  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (typeof e.key !== "string" || e.key.toLowerCase() !== "f") return;
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
    if (!rrKill) return;
    const rect = rrRoot.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    e.preventDefault();
    rrKill.click();
  });

  rrSyncSound();
  rrResetMatch();
})();
