/* ReloadRumble — Rumble Run arcade effects. No dependencies.
   Synthesized Web Audio sounds and short DOM effects. Respects reduced motion. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RumbleFX = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const host = typeof window !== "undefined" ? window : globalThis;
  const create = ({ shell, arena, pitch, feed, markers, reduceMotion = false, soundOn = true } = {}) => {
    let enabled = soundOn !== false;
    let layer = null;
    if (arena) {
      layer = arena.querySelector(".rr-fx");
      if (!layer) {
        layer = document.createElement("div");
        layer.className = "rr-fx";
        layer.id = "rrFx";
        layer.setAttribute("aria-hidden", "true");
        arena.appendChild(layer);
      }
    }

    const timers = [];
    const later = (fn, ms) => {
      const id = setTimeout(() => {
        const index = timers.indexOf(id);
        if (index >= 0) timers.splice(index, 1);
        fn();
      }, ms);
      timers.push(id);
      return id;
    };
    const clearTimers = () => {
      for (const id of timers.splice(0)) clearTimeout(id);
    };
    let shakeTimer = null;

    /* ---------- sound (Web Audio, no files) ---------- */
    let ctx = null;
    let master = null;
    let noiseBuffer = null;

    const resume = (c) => {
      if (c.state !== "suspended" || typeof c.resume !== "function") return;
      try {
        const promise = c.resume();
        if (promise && typeof promise.catch === "function") promise.catch(() => {});
      } catch {
        // The browser can block audio before a user gesture. Stay silent.
      }
    };

    const ensureAudio = () => {
      if (!enabled) return null;
      if (ctx) {
        resume(ctx);
        return ctx;
      }
      const AudioCtor = host.AudioContext || host.webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = 0.2;
        master.connect(ctx.destination);
        const length = Math.max(1, Math.floor(ctx.sampleRate * 0.3));
        noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        resume(ctx);
      } catch {
        ctx = null;
        master = null;
        noiseBuffer = null;
      }
      return ctx;
    };

    const tone = ({ freq = 440, to = freq, type = "sine", dur = 0.12, gain = 0.2, delay = 0 }) => {
      if (!enabled) return;
      const c = ensureAudio();
      if (!c || !master) return;
      try {
        const t0 = c.currentTime + delay;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freq), t0);
        if (to !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(master);
        osc.start(t0);
        osc.stop(t0 + dur + 0.04);
      } catch {
        // A closed or limited audio context must not break the demo.
      }
    };

    const burst = ({ dur = 0.14, gain = 0.3, freq = 1700, end = 420, q = 0.9, delay = 0 }) => {
      if (!enabled) return;
      const c = ensureAudio();
      if (!c || !master || !noiseBuffer) return;
      try {
        const t0 = c.currentTime + delay;
        const src = c.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = c.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(Math.max(40, freq), t0);
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, end), t0 + dur);
        filter.Q.value = q;
        const g = c.createGain();
        g.gain.setValueAtTime(Math.max(0.0002, gain), t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(master);
        src.start(t0);
        src.stop(t0 + dur + 0.03);
      } catch {
        // Stay silent if the browser rejects the noise burst.
      }
    };

    /* ---------- DOM effects ---------- */
    const center = () => {
      if (!arena || !pitch) return { x: 120, y: 80 };
      const ar = arena.getBoundingClientRect();
      const pr = pitch.getBoundingClientRect();
      return { x: pr.left - ar.left + pr.width / 2, y: pr.top - ar.top + pr.height * 0.46 };
    };
    const fxColors = (eventId, platform) => {
      if (eventId === "GOLDEN GUN") return ["#ffc857", "#fff3c4", "#ffb84d"];
      if (eventId === "DOUBLE RELOAD") return ["#38e8ff", "#b06bff", "#eef4fc"];
      if (eventId === "HOT ZONE") return platform ? ["#ff6a3d", "#ffc857", "#fff3c4"] : ["#ff6a3d", "#ffc857", "#eef4fc"];
      return ["#38e8ff", "#eef4fc", "#39e58c"];
    };
    const modeFor = (eventId) => (eventId === "GOLDEN GUN" ? "golden" : eventId === "DOUBLE RELOAD" ? "double" : eventId === "HOT ZONE" ? "hot" : "");

    const spawnRing = (x, y, color, big = false) => {
      if (!layer || reduceMotion) return;
      const ring = document.createElement("span");
      ring.className = `rr-ring${big ? " is-big" : ""}`;
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.borderColor = color;
      layer.appendChild(ring);
      ring.addEventListener("animationend", () => ring.remove(), { once: true });
      later(() => ring.remove(), 620);
    };

    const spawnSparks = (x, y, colors) => {
      if (!layer || reduceMotion) return;
      const count = 9;
      for (let i = 0; i < count; i++) {
        const spark = document.createElement("i");
        spark.className = "rr-spark";
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const dist = 38 + Math.random() * 46;
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.background = colors[i % colors.length];
        spark.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
        spark.style.setProperty("--dy", `${(Math.sin(angle) * dist - 8).toFixed(1)}px`);
        spark.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 300)}deg`);
        spark.style.setProperty("--dur", `${(0.42 + Math.random() * 0.22).toFixed(2)}s`);
        layer.appendChild(spark);
        spark.addEventListener("animationend", () => spark.remove(), { once: true });
        later(() => spark.remove(), 800);
      }
    };

    const popup = (text, { x, y, mode = "", big = false, note = false, offset = 0, delay = 0 } = {}) => {
      if (!layer || reduceMotion) return;
      const el = document.createElement("span");
      el.className = `rr-popup${big ? " is-big" : ""}${note ? " is-note" : ""}${mode ? ` is-${mode}` : ""}`;
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y + offset}px`;
      if (delay) el.style.animationDelay = `${delay}s`;
      layer.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
      later(() => el.remove(), 1100 + delay * 1000);
    };

    const confetti = () => {
      if (!layer || reduceMotion) return;
      const colors = ["#38e8ff", "#ffc857", "#ff6a3d", "#39e58c", "#b06bff", "#eef4fc"];
      for (let i = 0; i < 26; i++) {
        const bit = document.createElement("i");
        bit.className = "rr-confetti";
        bit.style.left = `${(Math.random() * 100).toFixed(1)}%`;
        bit.style.background = colors[i % colors.length];
        bit.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 140)}px`);
        bit.style.setProperty("--spin", `${Math.round((Math.random() - 0.5) * 720)}deg`);
        bit.style.setProperty("--delay", `${(Math.random() * 0.25).toFixed(2)}s`);
        bit.style.setProperty("--dur", `${(0.95 + Math.random() * 0.65).toFixed(2)}s`);
        layer.appendChild(bit);
        bit.addEventListener("animationend", () => bit.remove(), { once: true });
        later(() => bit.remove(), 2400);
      }
    };

    const shake = (big = false) => {
      if (!shell || reduceMotion) return;
      shell.classList.remove("is-shaking", "is-shaking-big");
      void shell.offsetWidth;
      const cls = big ? "is-shaking-big" : "is-shaking";
      shell.classList.add(cls);
      if (shakeTimer) clearTimeout(shakeTimer);
      shakeTimer = setTimeout(() => {
        shell.classList.remove(cls);
        shakeTimer = null;
      }, big ? 440 : 290);
    };

    const hitMarker = (name) => {
      const el = markers?.[name];
      if (!el) return;
      if (reduceMotion) {
        el.classList.remove("is-hit");
        return;
      }
      el.classList.remove("is-hit");
      void el.ownerSVGElement?.getBoundingClientRect();
      el.classList.add("is-hit");
      later(() => el.classList.remove("is-hit"), 560);
    };

    /* ---------- yard feed ---------- */
    let feedItems = [];
    const setFeedEmpty = () => {
      feedItems = [];
      if (feed) feed.textContent = "YARD FEED · READY";
    };
    const pushFeed = (text, mode = "") => {
      if (!feed) return;
      feedItems.push({ text, mode });
      if (feedItems.length > 3) feedItems.shift();
      feed.textContent = "";
      feedItems.forEach((item, index) => {
        const span = document.createElement("span");
        span.className = `rr-feed-item${item.mode ? ` is-${item.mode}` : ""}${index === feedItems.length - 1 ? " is-new" : ""}`;
        span.textContent = item.text;
        feed.appendChild(span);
      });
    };

    /* ---------- public actions ---------- */
    const setSound = (on) => {
      enabled = Boolean(on);
      if (enabled) ensureAudio();
      return enabled;
    };
    const isSoundOn = () => enabled;
    const confirm = () => tone({ freq: 660, to: 990, type: "sine", dur: 0.09, gain: 0.09 });
    const tap = () => tone({ freq: 520, to: 700, type: "triangle", dur: 0.05, gain: 0.05 });

    const kill = ({ gained = 1, streak = 0, kicker = "ELIMINATION", victim = "VANTA", eventId = "", platform = false } = {}) => {
      const { x, y } = center();
      const colors = fxColors(eventId, platform);
      const big = gained > 1 || eventId === "GOLDEN GUN";
      const mode = modeFor(eventId);
      const pitchScale = 1 + Math.min(4, Math.max(0, streak - 1)) * 0.06;
      burst({ dur: 0.13, gain: 0.34, freq: 1700 * pitchScale, end: 420, q: 0.85 });
      tone({ freq: 190 * pitchScale, to: 56, type: "triangle", dur: 0.16, gain: 0.32 });
      if (big) {
        tone({ freq: 880, to: 1320, type: "sine", dur: 0.16, gain: 0.16, delay: 0.03 });
        tone({ freq: 1320, to: 1760, type: "sine", dur: 0.18, gain: 0.12, delay: 0.09 });
      }
      if (eventId === "GOLDEN GUN") tone({ freq: 1760, to: 2349, type: "sine", dur: 0.22, gain: 0.12, delay: 0.15 });
      if (eventId === "HOT ZONE" && platform) tone({ freq: 330, to: 620, type: "sawtooth", dur: 0.13, gain: 0.07, delay: 0.02 });
      if (streak >= 3) tone({ freq: 660 + Math.min(4, streak - 3) * 110, type: "square", dur: 0.06, gain: 0.045, delay: 0.12 });
      hitMarker(victim === "VANTA" ? "vanta" : "kilo");
      shake(big);
      spawnRing(x, y, colors[0], big);
      spawnSparks(x, y, colors);
      popup(`+${gained}`, { x, y, mode, big });
      let note = "";
      if (eventId === "DOUBLE RELOAD") note = "DOUBLE RELOAD ×2";
      else if (eventId === "HOT ZONE") note = platform ? "HOT ZONE ×2" : "HOT ZONE FLOOR +1";
      else if (eventId === "GOLDEN GUN") note = "GOLDEN GUN";
      else if (streak === 1) note = "FIRST BLOOD";
      else if (streak >= 8) note = "ON A RAMPAGE";
      else if (streak >= 5) note = "UNSTOPPABLE";
      else if (streak >= 3) note = "ON FIRE";
      if (note) popup(note, { x, y, mode: mode || "streak", note: true, offset: 30, delay: 0.05 });
      pushFeed(`YOU ➜ ${victim} +${gained}`, eventId ? "event" : "you");
      if (kicker === "ON FIRE" || kicker === "UNSTOPPABLE" || kicker === "ON A RAMPAGE") {
        tone({ freq: 1046, type: "triangle", dur: 0.08, gain: 0.05, delay: 0.18 });
      }
    };

    const reload = () => {
      tone({ freq: 1300, to: 900, type: "square", dur: 0.035, gain: 0.06 });
      tone({ freq: 1650, to: 1100, type: "square", dur: 0.035, gain: 0.05, delay: 0.11 });
    };

    const rival = (name) => {
      tone({ freq: 170, to: 128, type: "sine", dur: 0.09, gain: 0.08 });
      pushFeed(`${name} SCORES`, "rival");
    };

    const eventStart = (id) => {
      if (shell) shell.dataset.event = id;
      [523, 659, 784, 1047].forEach((freq, index) => tone({ freq, type: "triangle", dur: 0.17, gain: 0.12, delay: index * 0.065 }));
      if (layer && !reduceMotion) {
        const { x, y } = center();
        popup(id, { x, y, mode: modeFor(id), note: true, offset: -34 });
      }
      pushFeed(`EVENT: ${id}`, "event");
    };

    const warning = () => {
      tone({ freq: 880, type: "square", dur: 0.07, gain: 0.05 });
      tone({ freq: 880, type: "square", dur: 0.07, gain: 0.05, delay: 0.15 });
      pushFeed("EVENT INCOMING", "event");
    };

    const eventEnd = () => {
      if (shell) delete shell.dataset.event;
      tone({ freq: 660, to: 440, type: "triangle", dur: 0.14, gain: 0.09 });
      tone({ freq: 440, to: 330, type: "triangle", dur: 0.16, gain: 0.08, delay: 0.11 });
      pushFeed("EVENT OVER", "");
    };

    const tick = () => tone({ freq: 1100, type: "square", dur: 0.035, gain: 0.045 });

    const end = (result) => {
      if (shell) {
        shell.classList.remove("is-celebrating");
        if (result === "win") {
          void shell.offsetWidth;
          shell.classList.add("is-celebrating");
        }
      }
      if (result === "win") {
        [523, 659, 784, 1047, 1319].forEach((freq, index) => tone({ freq, type: "triangle", dur: 0.24, gain: 0.14, delay: index * 0.085 }));
        burst({ dur: 0.35, gain: 0.12, freq: 3800, end: 1200, delay: 0.34 });
        confetti();
        pushFeed("YOU WIN", "you");
      } else if (result === "loss") {
        tone({ freq: 220, to: 82, type: "sawtooth", dur: 0.42, gain: 0.12 });
        tone({ freq: 164, to: 61, type: "triangle", dur: 0.5, gain: 0.14, delay: 0.12 });
        shake(true);
        pushFeed("MATCH LOST", "rival");
      } else {
        tone({ freq: 440, type: "triangle", dur: 0.16, gain: 0.1 });
        tone({ freq: 440, type: "triangle", dur: 0.16, gain: 0.1, delay: 0.2 });
        pushFeed("TIME UP · DRAW", "");
      }
    };

    const reset = () => {
      clearTimers();
      if (shakeTimer) {
        clearTimeout(shakeTimer);
        shakeTimer = null;
      }
      if (shell) {
        shell.classList.remove("is-shaking", "is-shaking-big", "is-celebrating");
        delete shell.dataset.event;
      }
      if (layer) layer.textContent = "";
      if (markers?.vanta) markers.vanta.classList.remove("is-hit");
      if (markers?.kilo) markers.kilo.classList.remove("is-hit");
      setFeedEmpty();
    };

    return {
      setSound,
      isSoundOn,
      confirm,
      tap,
      kill,
      reload,
      rival,
      eventStart,
      eventEnd,
      warning,
      tick,
      end,
      reset,
    };
  };

  return { create };
});
