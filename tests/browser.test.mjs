import { expect, test } from "bun:test";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const findByName = (dir, names, depth = 4) => {
  if (depth < 0 || !existsSync(dir)) return null;
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
  entries.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true }));
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isFile() && names.includes(entry.name.toLowerCase())) return full;
    if (entry.isDirectory()) {
      const hit = findByName(full, names, depth - 1);
      if (hit) return hit;
    }
  }
  return null;
};

const findBrowser = () => {
  if (process.env.RR_CHROME_PATH && existsSync(process.env.RR_CHROME_PATH)) return process.env.RR_CHROME_PATH;
  const execNames = ["chrome-headless-shell.exe", "headless_shell.exe", "chrome.exe", "chrome-headless-shell", "headless_shell", "chrome"];
  const pwRoots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, "ms-playwright"),
    process.env.HOME && join(process.env.HOME, ".cache", "ms-playwright"),
    process.env.HOME && join(process.env.HOME, "Library", "Caches", "ms-playwright"),
  ].filter(Boolean);
  for (const base of pwRoots) {
    if (!existsSync(base)) continue;
    let dirs = [];
    try {
      dirs = readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    } catch {
      continue;
    }
    dirs.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    for (const prefix of ["chromium_headless_shell-", "chromium-"]) {
      for (const dir of dirs.filter((name) => name.startsWith(prefix))) {
        const hit = findByName(join(base, dir), execNames);
        if (hit) return hit;
      }
    }
  }
  const system = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  return system.find((p) => existsSync(p)) || null;
};

const browserPath = findBrowser();
const browserTest = browserPath ? test : test.skip;

const startServer = async () => {
  const pidFile = join(tmpdir(), `rr-browser-server-${process.pid}-${Date.now()}.pid`);
  const proc = Bun.spawn([process.execPath, "site/tools/serve.mjs"], {
    cwd: root,
    env: { ...process.env, SITE_PORT: "0", SITE_PID_FILE: pidFile },
    stdout: "pipe",
    stderr: "pipe",
  });
  const reader = proc.stdout.getReader();
  const decoder = new TextDecoder();
  let out = "";
  let port = 0;
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline && !port) {
    const chunk = await Promise.race([reader.read(), sleep(250).then(() => ({ value: null }))]);
    if (chunk.value) out += decoder.decode(chunk.value);
    const match = out.match(/http:\/\/127\.0\.0\.1:(\d+)/);
    if (match) port = Number(match[1]);
  }
  if (!port) {
    proc.kill();
    await proc.exited.catch(() => {});
    throw new Error(`preview server did not start: ${out}`);
  }
  return { proc, port, pidFile };
};

const launchBrowser = async () => {
  const dir = mkdtempSync(join(tmpdir(), "rr-browser-"));
  const args = [
    "--headless",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--mute-audio",
    "--hide-scrollbars",
    "--window-size=1280,900",
    "--remote-debugging-port=0",
    `--user-data-dir=${dir}`,
    "about:blank",
  ];
  if (process.platform === "linux") args.unshift("--no-sandbox", "--disable-dev-shm-usage");
  const proc = Bun.spawn([browserPath, ...args], { stdout: "ignore", stderr: "ignore" });
  const cleanup = async () => {
    proc.kill();
    await proc.exited.catch(() => {});
    rmSync(dir, { recursive: true, force: true });
  };
  let devPort = 0;
  const portFile = join(dir, "DevToolsActivePort");
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline && !devPort) {
    await sleep(100);
    if (existsSync(portFile)) {
      const n = Number(readFileSync(portFile, "utf8").split(/\r?\n/)[0]);
      if (n) devPort = n;
    }
  }
  if (!devPort) {
    await cleanup();
    throw new Error("browser did not open a DevTools port");
  }
  let page = null;
  for (let i = 0; i < 30 && !page; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${devPort}/json/list`)).json();
      page = list.find((target) => target.type === "page");
    } catch {
      // The HTTP endpoint can take a moment after the port file appears.
    }
    if (!page) await sleep(100);
  }
  if (!page) {
    await cleanup();
    throw new Error("browser opened no page target");
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error("CDP websocket failed to open"));
  });
  let nextId = 0;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
      return;
    }
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
    } else if (msg.method === "Runtime.exceptionThrown") {
      consoleErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || "exception");
    } else if (msg.method === "Log.entryAdded" && msg.params.entry?.level === "error") {
      consoleErrors.push(msg.params.entry.text || "log error");
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || "evaluation failed");
    }
    return result.result?.value;
  };
  const close = async () => {
    ws.close();
    await cleanup();
  };
  return { send, evaluate, consoleErrors, close };
};

browserTest(
  "headless Chromium: lazy map, chips, tooltip, Rumble Run effects, sound, hotkey and timer",
  async () => {
    expect(browserPath).toBeTruthy();
    let server = null;
    let browser = null;
    try {
      server = await startServer();
      const base = `http://127.0.0.1:${server.port}`;
      browser = await launchBrowser();
      const { send, evaluate, consoleErrors } = browser;
      await send("Page.enable");
      await send("Runtime.enable");
      await send("Log.enable");
      // Keep a handle on each Web Audio gain node so the mute gate can be checked.
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `(() => {
          window.__rrAudio = { gains: [] };
          const Ctor = window.AudioContext || window.webkitAudioContext;
          if (Ctor && Ctor.prototype.createGain) {
            const original = Ctor.prototype.createGain;
            Ctor.prototype.createGain = function () {
              const gain = original.call(this);
              window.__rrAudio.gains.push(gain);
              return gain;
            };
          }
        })();`,
      });
      // Raw headless browsers default to reduced motion; test the full effects first.
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

      const navigate = async (url, marker) => {
        await send("Page.navigate", { url });
        const deadline = Date.now() + 8000;
        while (Date.now() < deadline) {
          await sleep(100);
          const state = await evaluate(`({ ready: document.readyState, href: location.href })`).catch(() => null);
          if (state && state.href.includes(marker) && state.ready === "complete") {
            await sleep(400);
            return;
          }
        }
        throw new Error(`navigation timed out: ${url}`);
      };
      const waitFor = async (expression, timeout = 4000) => {
        const deadline = Date.now() + timeout;
        while (Date.now() < deadline) {
          const value = await evaluate(expression).catch(() => null);
          if (value) return value;
          await sleep(100);
        }
        throw new Error(`timed out waiting for: ${expression}`);
      };

      // 1. Chip click loads the lazy map at the top of the page.
      await navigate(`${base}/?v=browser-chip-test`, "browser-chip-test");
      const top = await evaluate(`({
        vis: document.visibilityState,
        mapSvg: !!document.querySelector("#arenaMap svg"),
        mapRequested: performance.getEntriesByType("resource").some((e) => e.name.includes("/arena-map.svg")),
        nodes: document.querySelector("#arenaMap svg")?.querySelectorAll("*").length || 0
      })`);
      expect(top).toEqual({ vis: "visible", mapSvg: false, mapRequested: false, nodes: 0 });

      await evaluate(`document.querySelector('.chip[data-layer="dressing"]').click()`);
      await waitFor(`!!document.querySelector("#arenaMap svg")`, 5000);
      await sleep(200);
      const loaded = await evaluate(`({
        nodes: document.querySelectorAll("#arenaMap svg *").length,
        uses: document.querySelectorAll("#arenaMap svg use").length,
        busy: document.querySelector("#arenaMap").getAttribute("aria-busy"),
        requested: performance.getEntriesByType("resource").filter((e) => e.name.includes("/arena-map.svg")).length,
        hidden: document.querySelector("#arenaMap").classList.contains("hide-dressing"),
        pressed: document.querySelector('.chip[data-layer="dressing"]').getAttribute("aria-pressed"),
        display: getComputedStyle(document.querySelector("#arenaMap .layer-dressing")).display
      })`);
      expect(loaded).toEqual({ nodes: 1994, uses: 173, busy: null, requested: 1, hidden: true, pressed: "false", display: "none" });

      await evaluate(`document.querySelector("#mapReset").click()`);
      const restored = await evaluate(`({
        hidden: document.querySelector("#arenaMap").classList.contains("hide-dressing"),
        pressed: document.querySelector('.chip[data-layer="dressing"]').getAttribute("aria-pressed"),
        display: getComputedStyle(document.querySelector("#arenaMap .layer-dressing")).display
      })`);
      expect(restored.hidden).toBe(false);
      expect(restored.pressed).toBe("true");
      expect(restored.display).not.toBe("none");

      const wall = await evaluate(`(() => {
        const part = document.querySelector('#arenaMap .map-part[data-tip^="Wall container"]');
        part.scrollIntoView({ block: "center" });
        const rect = part.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, tip: part.dataset.tip };
      })()`);
      await sleep(150);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: wall.x, y: wall.y, pointerType: "mouse" });
      await waitFor(`!document.querySelector("#mapTooltip").hidden`, 2000);
      const tip = await evaluate(`({
        hidden: document.querySelector("#mapTooltip").hidden,
        text: document.querySelector("#mapTooltip").textContent,
        left: document.querySelector("#mapTooltip").style.left
      })`);
      expect(tip.hidden).toBe(false);
      expect(tip.text).toBe(wall.tip);
      expect(tip.left.endsWith("px")).toBe(true);
      await evaluate(`document.querySelector("#arenaMap").dispatchEvent(new PointerEvent("pointerleave"))`);
      await sleep(100);
      expect(await evaluate(`document.querySelector("#mapTooltip").hidden`)).toBe(true);

      // 2. A fresh page load gets the IntersectionObserver path: no map at top, map after scroll.
      await navigate(`${base}/?v=browser-io-test`, "browser-io-test");
      await sleep(700);
      const ioTop = await evaluate(`({
        vis: document.visibilityState,
        mapSvg: !!document.querySelector("#arenaMap svg"),
        mapRequested: performance.getEntriesByType("resource").some((e) => e.name.includes("/arena-map.svg"))
      })`);
      expect(ioTop).toEqual({ vis: "visible", mapSvg: false, mapRequested: false });

      await evaluate(`(() => {
        const el = document.querySelector("#arenaMap");
        window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 400));
      })()`);
      await waitFor(`!!document.querySelector("#arenaMap svg")`, 5000);
      await sleep(200);
      const ioLoaded = await evaluate(`({
        vis: document.visibilityState,
        requested: performance.getEntriesByType("resource").filter((e) => e.name.includes("/arena-map.svg")).length,
        nodes: document.querySelectorAll("#arenaMap svg *").length,
        uses: document.querySelectorAll("#arenaMap svg use").length
      })`);
      expect(ioLoaded).toEqual({ vis: "visible", requested: 1, nodes: 1994, uses: 173 });

      // 3. Rumble Run runs its timer, reload, second kill and reset in a visible tab.
      await evaluate(`document.querySelector("#rumbleRun").scrollIntoView({ block: "center" })`);
      await sleep(300);
      const initial = await evaluate(`({
        timer: document.querySelector("#rrTimer").textContent,
        score: document.querySelector("#rrScore").textContent,
        event: document.querySelector("#rrEvent").textContent,
        kicker: document.querySelector("#rrKicker").textContent,
        banner: document.querySelector("#rrBannerText").textContent,
        reset: document.querySelector("#rrReset").textContent,
        recapHidden: document.querySelector("#rrRecap").hidden,
        engine: typeof window.RumbleEngine?.createMatch,
        fx: typeof window.RumbleFX?.create,
        sound: document.querySelector("#rrSound").getAttribute("aria-pressed"),
        soundLabel: document.querySelector("#rrSoundLabel").textContent,
        soundName: document.querySelector("#rrSound").getAttribute("aria-label"),
        shortcuts: document.querySelector("#rrKill").getAttribute("aria-keyshortcuts"),
        feed: document.querySelector("#rrFeed").textContent,
        fxChildren: document.querySelector("#rrFx").children.length
      })`);
      expect(initial).toEqual({
        timer: "0:45",
        score: "00",
        event: "NO EVENT · YARD QUIET",
        kicker: "READY",
        banner: "Press ELIMINATE to start the 45-second sprint.",
        reset: "Reset",
        recapHidden: true,
        engine: "function",
        fx: "function",
        sound: "true",
        soundLabel: "ON",
        soundName: null,
        shortcuts: "F",
        feed: "YARD FEED · READY",
        fxChildren: 0,
      });

      // Sound toggle switches, saves the choice and switches back.
      await evaluate(`document.querySelector("#rrSound").click()`);
      expect(await evaluate(`({
        pressed: document.querySelector("#rrSound").getAttribute("aria-pressed"),
        label: document.querySelector("#rrSoundLabel").textContent,
        stored: localStorage.getItem("rr-sound")
      })`)).toEqual({ pressed: "false", label: "OFF", stored: "off" });
      await evaluate(`document.querySelector("#rrSound").click()`);
      expect(await evaluate(`({
        pressed: document.querySelector("#rrSound").getAttribute("aria-pressed"),
        label: document.querySelector("#rrSoundLabel").textContent,
        stored: localStorage.getItem("rr-sound")
      })`)).toEqual({ pressed: "true", label: "ON", stored: "on" });
      const audio = await evaluate(`({
        gains: window.__rrAudio?.gains.length || 0,
        master: Math.round((window.__rrAudio?.gains[0]?.gain.value ?? -1) * 100) / 100
      })`);
      expect(audio.gains).toBeGreaterThanOrEqual(1);
      expect(audio.master).toBe(0.2);

      await evaluate(`document.querySelector("#rrReset").scrollIntoView({ block: "center" })`);
      const firstFx = await evaluate(`(() => {
        document.querySelector("#rrKill").click();
        return {
          score: document.querySelector("#rrScore").textContent,
          popups: document.querySelectorAll("#rrFx .rr-popup").length,
          sparks: document.querySelectorAll("#rrFx .rr-spark").length,
          rings: document.querySelectorAll("#rrFx .rr-ring").length,
          shaking: document.querySelector("#rumbleRun").classList.contains("is-shaking"),
          feed: document.querySelector("#rrFeed").textContent,
          vantaHit: document.querySelector("#rrVantaMarker").classList.contains("is-hit")
        };
      })()`);
      expect(firstFx.score).toBe("01");
      expect(firstFx.popups).toBe(2);
      expect(firstFx.sparks).toBe(9);
      expect(firstFx.rings).toBe(1);
      expect(firstFx.shaking).toBe(true);
      expect(firstFx.feed).toContain("YOU ➜ VANTA +1");
      expect(firstFx.vantaHit).toBe(true);
      await sleep(80);
      const first = await evaluate(`({
        score: document.querySelector("#rrScore").textContent,
        kicker: document.querySelector("#rrKicker").textContent,
        banner: document.querySelector("#rrBannerText").textContent,
        killText: document.querySelector("#rrKill").textContent,
        disabled: document.querySelector("#rrKill").getAttribute("aria-disabled"),
        reloading: document.querySelector("#rrKill").classList.contains("is-reloading"),
        youBar: parseFloat(document.querySelector("#rrYouBar").style.getPropertyValue("--v")),
        career: document.querySelector("#rrCareer").textContent,
        hint: document.querySelector("#rrHint").textContent
      })`);
      expect(first.score).toBe("01");
      expect(first.kicker).toBe("FIRST BLOOD");
      expect(first.banner).toContain("YOU ELIMINATED VANTA · 1/15 +1 · TIER 1/5");
      expect(first.banner).toContain("RELOADED");
      expect(first.killText).toBe("Reloading...");
      expect(first.disabled).toBe("true");
      expect(first.reloading).toBe(true);
      expect(first.youBar).toBeCloseTo(6.667, 2);
      expect(first.career).toBe("0W · 1K · BEST 1");
      expect(first.hint).toBe("Platform kills count 2 during HOT ZONE.");

      await waitFor(`document.querySelector("#rrKill").textContent === "Eliminate" && document.querySelector("#rrTimer").textContent !== "0:45"`, 3000);
      const ready = await evaluate(`({
        timer: document.querySelector("#rrTimer").textContent,
        score: document.querySelector("#rrScore").textContent,
        killText: document.querySelector("#rrKill").textContent,
        disabled: document.querySelector("#rrKill").getAttribute("aria-disabled"),
        reloading: document.querySelector("#rrKill").classList.contains("is-reloading"),
        vanta: document.querySelector("#rrVanta").textContent,
        kilo: document.querySelector("#rrKilo").textContent
      })`);
      expect(ready.timer).toMatch(/^0:4[34]$/);
      expect(ready.score).toBe("01");
      expect(ready.killText).toBe("Eliminate");
      expect(ready.disabled).toBe("false");
      expect(ready.reloading).toBe(false);
      expect(ready.vanta).toBe("00");
      expect(ready.kilo).toBe("00");

      // Press F (real key events) to fire the second elimination.
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "f", code: "KeyF", windowsVirtualKeyCode: 70, nativeVirtualKeyCode: 70 });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: "f", code: "KeyF", windowsVirtualKeyCode: 70, nativeVirtualKeyCode: 70 });
      await sleep(80);
      const second = await evaluate(`({
        score: document.querySelector("#rrScore").textContent,
        kicker: document.querySelector("#rrKicker").textContent,
        banner: document.querySelector("#rrBannerText").textContent,
        streak: document.querySelector("#rrStreak").textContent,
        tier: document.querySelector("#rrTier").textContent,
        killoHit: document.querySelector("#rrKiloMarker").classList.contains("is-hit"),
        feed: document.querySelector("#rrFeed").textContent
      })`);
      expect(second.score).toBe("02");
      expect(second.kicker).toBe("ELIMINATION");
      expect(second.banner).toContain("YOU ELIMINATED KILO · 2/15 +1 · TIER 1/5");
      expect(second.streak).toBe("STREAK 2");
      expect(second.tier).toBe("TIER 1 / 5");
      expect(second.killoHit).toBe(true);
      expect(second.feed).toContain("YOU ➜ KILO +1");

      await evaluate(`document.querySelector("#rrReset").click()`);
      await sleep(150);
      const reset = await evaluate(`({
        timer: document.querySelector("#rrTimer").textContent,
        score: document.querySelector("#rrScore").textContent,
        vanta: document.querySelector("#rrVanta").textContent,
        kilo: document.querySelector("#rrKilo").textContent,
        kicker: document.querySelector("#rrKicker").textContent,
        banner: document.querySelector("#rrBannerText").textContent,
        reset: document.querySelector("#rrReset").textContent,
        disabled: document.querySelector("#rrKill").getAttribute("aria-disabled"),
        reloading: document.querySelector("#rrKill").classList.contains("is-reloading"),
        recapHidden: document.querySelector("#rrRecap").hidden,
        event: document.querySelector("#rrEvent").textContent,
        fxChildren: document.querySelector("#rrFx").children.length,
        shaking: document.querySelector("#rumbleRun").classList.contains("is-shaking") || document.querySelector("#rumbleRun").classList.contains("is-shaking-big"),
        eventTheme: document.querySelector("#rumbleRun").dataset.event || "",
        feed: document.querySelector("#rrFeed").textContent
      })`);
      expect(reset).toEqual({
        timer: "0:45",
        score: "00",
        vanta: "00",
        kilo: "00",
        kicker: "READY",
        banner: "Press ELIMINATE to start the 45-second sprint.",
        reset: "Reset",
        disabled: "false",
        reloading: false,
        recapHidden: true,
        event: "NO EVENT · YARD QUIET",
        fxChildren: 0,
        shaking: false,
        eventTheme: "",
        feed: "YARD FEED · READY",
      });
      await sleep(500);
      const stopped = await evaluate(`({
        timer: document.querySelector("#rrTimer").textContent,
        score: document.querySelector("#rrScore").textContent,
        vanta: document.querySelector("#rrVanta").textContent
      })`);
      expect(stopped).toEqual({ timer: "0:45", score: "00", vanta: "00" });

      // Tap the pitch to start, then click to 15. The win lands during the first event,
      // so the event theme must clear and the win fanfare must use confetti.
      let sawEvent = false;
      let win = null;
      for (let shot = 0; shot < 15; shot++) {
        await waitFor(`document.querySelector("#rrKill").textContent === "Eliminate"`, 3000);
        const themeBefore = await evaluate(`document.querySelector("#rumbleRun").dataset.event || ""`);
        if (shot === 0) await evaluate(`document.querySelector("#rrPitch").click()`);
        else await evaluate(`document.querySelector("#rrKill").click()`);
        await sleep(70);
        const state = await evaluate(`({
          score: document.querySelector("#rrScore").textContent,
          ended: document.querySelector("#rrReset").textContent === "Rematch",
          event: document.querySelector("#rumbleRun").dataset.event || "",
          confetti: document.querySelectorAll("#rrFx .rr-confetti").length,
          recapHidden: document.querySelector("#rrRecap").hidden,
          killText: document.querySelector("#rrKill").textContent,
          feed: document.querySelector("#rrFeed").textContent
        })`);
        if (state.event) sawEvent = true;
        if (state.ended) {
          win = { ...state, themeBefore };
          break;
        }
      }
      expect(sawEvent).toBe(true);
      expect(win).not.toBeNull();
      expect(win.score).toBe("15");
      expect(win.killText).toBe("Match over");
      expect(win.recapHidden).toBe(false);
      expect(win.themeBefore).not.toBe("");
      expect(win.event).toBe("");
      expect(win.confetti).toBeGreaterThan(0);
      expect(win.feed).toContain("YOU WIN");

      // Muting during the win fanfare gates the master gain; unmuting restores it.
      await evaluate(`document.querySelector("#rrSound").click()`);
      expect(await evaluate(`({
        pressed: document.querySelector("#rrSound").getAttribute("aria-pressed"),
        label: document.querySelector("#rrSoundLabel").textContent,
        gain: window.__rrAudio?.gains[0]?.gain.value ?? -1
      })`)).toEqual({ pressed: "false", label: "OFF", gain: 0 });
      await evaluate(`document.querySelector("#rrSound").click()`);
      expect(await evaluate(`({
        pressed: document.querySelector("#rrSound").getAttribute("aria-pressed"),
        label: document.querySelector("#rrSoundLabel").textContent,
        gain: Math.round((window.__rrAudio?.gains[0]?.gain.value ?? -1) * 100) / 100
      })`)).toEqual({ pressed: "true", label: "ON", gain: 0.2 });

      // Reduced motion keeps the feedback text but skips particles, popups and shake.
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      await navigate(`${base}/?v=browser-reduce-test`, "browser-reduce-test");
      await evaluate(`document.querySelector("#rumbleRun").scrollIntoView({ block: "center" })`);
      await sleep(250);
      expect(await evaluate(`({
        sound: document.querySelector("#rrSound").getAttribute("aria-pressed"),
        feed: document.querySelector("#rrFeed").textContent,
        fxChildren: document.querySelector("#rrFx").children.length
      })`)).toEqual({ sound: "true", feed: "YARD FEED · READY", fxChildren: 0 });
      await evaluate(`document.querySelector("#rrKill").click()`);
      await sleep(80);
      const reduced = await evaluate(`({
        score: document.querySelector("#rrScore").textContent,
        kicker: document.querySelector("#rrKicker").textContent,
        popups: document.querySelectorAll("#rrFx .rr-popup").length,
        sparks: document.querySelectorAll("#rrFx .rr-spark").length,
        shaking: document.querySelector("#rumbleRun").classList.contains("is-shaking") || document.querySelector("#rumbleRun").classList.contains("is-shaking-big"),
        feed: document.querySelector("#rrFeed").textContent
      })`);
      expect(reduced.score).toBe("01");
      expect(reduced.kicker).toBe("FIRST BLOOD");
      expect(reduced.popups).toBe(0);
      expect(reduced.sparks).toBe(0);
      expect(reduced.shaking).toBe(false);
      expect(reduced.feed).toContain("YOU ➜ VANTA +1");
      expect(consoleErrors).toEqual([]);
    } finally {
      if (browser) await browser.close().catch(() => {});
      if (server) {
        server.proc.kill();
        await server.proc.exited.catch(() => {});
        rmSync(server.pidFile, { force: true });
      }
    }
  },
  75_000,
);
