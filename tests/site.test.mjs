import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import worker from "../site/worker.js";

const root = join(import.meta.dir, "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const html = read("site/public/index.html");
const app = read("site/public/app.js");
const engine = read("site/public/rumble-engine.js");
const fx = read("site/public/rumble-fx.js");
const rumble = read("site/public/rumble-run.js");
const css = read("site/public/styles.css");
const fonts = read("site/public/fonts.css");

describe("site source", () => {
  test("scripts parse", () => {
    expect(() => new Function(app)).not.toThrow();
    expect(() => new Function(engine)).not.toThrow();
    expect(() => new Function(fx)).not.toThrow();
    expect(() => new Function(rumble)).not.toThrow();
  });

  test("hero image is prioritized and responsive", () => {
    const img = html.match(/<img[^>]*media\/hero[^>]*>/)?.[0] || "";
    expect(img).toContain('fetchpriority="high"');
    expect(img).toContain('decoding="async"');
    expect(img).toContain("hero-900.jpg 900w");
    expect(img).toContain("hero.jpg 1392w");
    expect(img).toContain('width="1392"');
    expect(img).toContain('height="752"');
  });

  test("map is lazy-loaded near the viewport", () => {
    expect(app).toContain('rootMargin: "500px 0px"');
    expect(app).toContain("IntersectionObserver");
    expect(app).toContain("loadMapNow = loadMap");
    expect(app).toContain('setAttribute("aria-busy", "true")');
    expect(app).toContain("requestAnimationFrame(applyScroll)");
    expect(app).toContain("requestAnimationFrame(moveGlow)");
    expect(app).toContain("requestAnimationFrame(processPointer)");
    expect(app).toContain("requestAnimationFrame(apply)");
    expect(html).toContain('<noscript><img src="/arena-map.svg"');
  });

  test("Rumble Run loads engine and effects before its UI and guards DOM writes", () => {
    expect(html).toContain('<script src="/rumble-engine.js" defer></script>');
    expect(html).toContain('<script src="/rumble-fx.js" defer></script>');
    expect(html.indexOf("src=\"/rumble-engine.js\"")).toBeLessThan(html.indexOf("src=\"/rumble-fx.js\""));
    expect(html.indexOf("src=\"/rumble-fx.js\"")).toBeLessThan(html.indexOf("src=\"/rumble-run.js\""));
    expect(engine).toContain("createMatch");
    expect(engine).toContain("RumbleEngine");
    expect(fx).toContain("RumbleFX");
    expect(fx).toContain("AudioContext");
    expect(fx).toContain("reduceMotion");
    expect(fx).toContain("MASTER_GAIN");
    expect(rumble).toContain("window.RumbleEngine.createMatch");
    expect(rumble).toContain("window.RumbleFX.create");
    expect(rumble).toContain("prefers-reduced-motion");
    expect(rumble).toContain("e.key.toLowerCase() !== \"f\"");
    expect(rumble).toContain("rrPitch?.addEventListener(\"click\"");
    expect(rumble).toContain('soundOn ? "ON" : "OFF"');
    expect(rumble).toContain("const rrRows =");
    expect(rumble).toContain("const rrVitals =");
    expect(rumble).toContain("engine.kill()");
    expect(rumble).toContain("const rrText =");
    expect(rumble).toContain("style.getPropertyValue(\"--v\")");
    expect((rumble.match(/\$\$\("\.rr-row", rrRoot\)/g) || []).length).toBe(1);
    expect(rumble).toContain("rrRows.forEach");
  });

  test("sound toggle, effects layer and feed are wired", () => {
    expect(html).toContain('<button class="rr-sound" id="rrSound" type="button" aria-pressed="true">');
    expect(html).toContain('id="rrSoundLabel" aria-hidden="true"');
    expect(html).toContain('id="rrKill" type="button" aria-keyshortcuts="F"');
    expect(html).toContain('id="rrFx"');
    expect(html).toContain('id="rrFeed"');
    expect(html).toContain("PRESS <kbd>F</kbd> TO FIRE");
    expect(fx).toContain("rr-popup");
    expect(fx).toContain("rr-confetti");
    expect(fx).toContain("rr-spark");
    expect(rumble).toContain("localStorage");
    expect(rumble).toContain("fx.kill");
    expect(rumble).toContain("fx.end");
    expect(rumble).toContain("fx.reset");
    expect(rumble).toContain("fx.warning");
    expect(rumble).toContain("fx.tick");
  });

  test("fonts use swap and local files", () => {
    expect(fonts.match(/@font-face/g)).toHaveLength(3);
    expect(fonts.match(/font-display:swap/g)).toHaveLength(3);
    expect(fonts).not.toMatch(/https?:\/\//);
    expect(html).toContain('href="/fonts/space-grotesk.woff2"');
    expect(html).toContain('href="/fonts/inter.woff2"');
  });

  test("local asset references exist and stay local", () => {
    const refs = [...html.matchAll(/(?:src|href)="\/([^"#]+)"/g)].map((m) => m[1]);
    for (const ref of new Set(refs)) expect(existsSync(join(root, "site/public", ref))).toBe(true);
    expect(app).not.toMatch(/https?:\/\//);
    expect(engine).not.toMatch(/https?:\/\//);
    expect(fx).not.toMatch(/https?:\/\//);
    expect(rumble).not.toMatch(/https?:\/\//);
    expect(css.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "")).not.toMatch(/https?:\/\//);
  });

  test("CSS keeps lazy-friendly hide rules and reduced motion", () => {
    expect(css).toContain(".arena-map.hide-dressing .layer-dressing");
    expect(css).toContain(".arena-map.hide-dressing .dressing");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("will-change: transform");
    expect(css).toContain('.rr-shell[data-event="GOLDEN GUN"]');
    expect(css).toContain(".rr-popup");
    expect(css).toContain(".rr-confetti");
    expect(css).toContain(".rr-sound");
  });

  test("critical page assets stay inside the budget", () => {
    const critical = [
      "site/public/index.html",
      "site/public/styles.css",
      "site/public/fonts.css",
      "site/public/app.js",
      "site/public/rumble-engine.js",
      "site/public/rumble-fx.js",
      "site/public/rumble-run.js",
      "site/public/media/hero-900.jpg",
      "site/public/fonts/inter.woff2",
      "site/public/fonts/space-grotesk.woff2",
    ];
    const total = critical.reduce((sum, p) => sum + statSync(join(root, p)).size, 0);
    expect(total).toBeLessThanOrEqual(320_000);
  });

  test("deploy manifest and live metadata are valid", () => {
    const manifest = JSON.parse(read("site/manifest.json"));
    expect(manifest.entrypoint).toBe("worker.js");
    expect(manifest.assetsDirectory).toBe("public");
    expect(manifest.modules?.[0]?.type).toBe("esm");
    expect(existsSync(join(root, "site", manifest.entrypoint))).toBe(true);
    const site = JSON.parse(read("site/site.json"));
    expect(site.productionUrl).toBe("https://reloadrumble.freebuff.site");
    expect(html).toContain(`<meta property="og:url" content="${site.productionUrl}">`);
    expect(html).toContain(`<meta property="og:image" content="${site.productionUrl}/media/hero.jpg">`);
    expect(html).toContain(`<meta name="twitter:image" content="${site.productionUrl}/media/hero.jpg">`);
    expect(html).not.toContain("https://reloadrumble-ky4zxb.freebuff.site");
  });
});

describe("worker headers", () => {
  const call = async (path, type = "text/plain") => {
    const env = {
      ASSETS: {
        fetch: async () =>
          new Response(type === "text/html" ? "<!doctype html>" : "asset", {
            headers: { "content-type": type },
          }),
      },
    };
    return worker.fetch(new Request(`https://example.test${path}`), env);
  };

  test("healthz is no-store", async () => {
    const res = await call("/healthz");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  test("HTML gets CSP, security headers and revalidation", async () => {
    const res = await call("/", "text/html; charset=utf-8");
    expect(res.headers.get("content-security-policy")).toContain("default-src 'self'");
    expect(res.headers.get("cache-control")).toBe("public, max-age=0, must-revalidate");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("permissions-policy")).toContain("camera=()");
  });

  test("unversioned static assets share the five-minute cache", async () => {
    expect((await call("/fonts/inter.woff2", "font/woff2")).headers.get("cache-control")).toBe("public, max-age=300");
    expect((await call("/media/hero.jpg", "image/jpeg")).headers.get("cache-control")).toBe("public, max-age=300");
    expect((await call("/arena-map.svg", "image/svg+xml")).headers.get("cache-control")).toBe("public, max-age=300");
    expect((await call("/app.js", "text/javascript")).headers.get("cache-control")).toBe("public, max-age=300");
    expect((await call("/rumble-engine.js", "text/javascript")).headers.get("cache-control")).toBe("public, max-age=300");
  });
});
