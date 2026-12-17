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

  // Coalesce scroll reads and style writes into one animation frame.
  let scrollTicking = false;
  let lastScrollPct = -1;
  let headerScrolled = null;
  const applyScroll = () => {
    scrollTicking = false;
    const y = window.scrollY;
    const scrolled = y > 12;
    if (scrolled !== headerScrolled) {
      headerScrolled = scrolled;
      header?.classList.toggle("scrolled", scrolled);
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar) {
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      if (Math.abs(pct - lastScrollPct) >= 0.05) {
        lastScrollPct = pct;
        scrollBar.style.width = `${pct.toFixed(2)}%`;
      }
    }
    if (heroImg && !reduceMotion && y < window.innerHeight * 1.2) {
      heroImg.style.transform = `translateY(${(y * 0.08).toFixed(2)}px) scale(1.04)`;
    }
  };
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(applyScroll);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  applyScroll();

  if (glow && !reduceMotion) {
    let glowX = 0;
    let glowY = 0;
    let glowFrame = 0;
    const moveGlow = () => {
      glowFrame = 0;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
    };
    window.addEventListener("pointermove", (e) => {
      glowX = e.clientX;
      glowY = e.clientY;
      if (!glowFrame) glowFrame = requestAnimationFrame(moveGlow);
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
  const hudRows = $$(".hud-row").map((row) => ({
    row,
    kills: row.querySelector(".hud-kills"),
    bar: row.querySelector(".hud-bar i"),
  }));
  let hudIndex = 0;
  const renderHud = (state) => {
    if (hudClock) hudClock.textContent = state.clock;
    if (hudKicker) hudKicker.textContent = state.kicker;
    if (hudBannerText) hudBannerText.textContent = state.text;
    if (hudEvent) hudEvent.textContent = state.event;
    hudBanner?.classList.toggle("is-event", state.eventMode);
    const max = Math.max(...state.scores);
    hudRows.forEach(({ row, kills, bar }, i) => {
      const score = state.scores[i] ?? 0;
      const text = String(score).padStart(2, "0");
      if (kills && kills.textContent !== text) kills.textContent = text;
      const pct = `${(score / 15) * 100}%`;
      if (bar && bar.style.getPropertyValue("--v") !== pct) bar.style.setProperty("--v", pct);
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

  let lastTip = "";
  const hideTooltip = () => {
    lastTip = "";
    if (tooltip && !tooltip.hidden) tooltip.hidden = true;
  };
  const showTooltip = (event, tip) => {
    if (!tooltip || !mapWrap) return;
    if (tip !== lastTip) {
      lastTip = tip;
      tooltip.textContent = tip;
    }
    if (tooltip.hidden) tooltip.hidden = false;
    const rect = mapWrap.getBoundingClientRect();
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
    let pointer = null;
    let pointerFrame = 0;
    const processPointer = () => {
      pointerFrame = 0;
      const ev = pointer;
      pointer = null;
      if (!ev) return;
      const part = ev.target.closest?.(".map-part");
      if (part?.dataset.tip) showTooltip(ev, part.dataset.tip);
      else hideTooltip();
    };
    mapHost.addEventListener("pointermove", (e) => {
      pointer = e;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(processPointer);
    }, { passive: true });
    mapHost.addEventListener("pointerleave", () => {
      pointer = null;
      hideTooltip();
    });
    mapHost.addEventListener("pointerdown", (e) => {
      const part = e.target.closest?.(".map-part");
      if (part?.dataset.tip) showTooltip(e, part.dataset.tip);
    });
  };

  let loadMapNow = null;
  const setLayer = (chip, on) => {
    const layer = chip.dataset.layer;
    chip.classList.toggle("is-on", on);
    chip.setAttribute("aria-pressed", String(on));
    mapHost?.classList.toggle(`hide-${layer}`, !on);
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      loadMapNow?.();
      setLayer(chip, !chip.classList.contains("is-on"));
    });
  });
  mapReset?.addEventListener("click", () => {
    loadMapNow?.();
    chips.forEach((chip) => setLayer(chip, true));
  });

  if (mapHost) {
    let mapStarted = false;
    const loadMap = () => {
      if (mapStarted) return;
      mapStarted = true;
      mapHost.setAttribute("aria-busy", "true");
      fetch("/arena-map.svg")
        .then((res) => { if (!res.ok) throw new Error(String(res.status)); return res.text(); })
        .then((svg) => {
          mapHost.innerHTML = svg;
          const node = mapHost.querySelector("svg");
          node?.setAttribute("aria-hidden", "false");
          wireMap();
          mapHost.removeAttribute("aria-busy");
          requestAnimationFrame(centerMap);
          setTimeout(centerMap, 250);
        })
        .catch(() => {
          mapHost.innerHTML = '<img src="/arena-map.svg" alt="Top-down plan of Shatter Yard" width="1200" height="1200" decoding="async">';
          mapHost.removeAttribute("aria-busy");
        });
    };
    loadMapNow = loadMap;
    // The plan is 185 KB of SVG. Load it only when the yard is near the viewport.
    if ("IntersectionObserver" in window) {
      const mapObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          mapObserver.disconnect();
          loadMap();
          break;
        }
      }, { rootMargin: "500px 0px" });
      mapObserver.observe(mapHost);
    } else {
      loadMap();
    }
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
      let x = 0;
      let y = 0;
      let frame = 0;
      const apply = () => {
        frame = 0;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${x - rect.left}px`);
        card.style.setProperty("--my", `${y - rect.top}px`);
      };
      card.addEventListener("pointermove", (e) => {
        x = e.clientX;
        y = e.clientY;
        if (!frame) frame = requestAnimationFrame(apply);
      }, { passive: true });
    });
  }

  /* ---------- year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
