import { expect, test } from "bun:test";
import { existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = join(import.meta.dir, "..");

test("local preview server serves the page and assets", async () => {
  const pidFile = join(tmpdir(), `rr-test-server-${process.pid}.pid`);
  const proc = Bun.spawn([process.execPath, "site/tools/serve.mjs"], {
    cwd: root,
    env: { ...process.env, SITE_PORT: "0", SITE_PID_FILE: pidFile },
    stdout: "pipe",
    stderr: "pipe",
  });
  try {
    const reader = proc.stdout.getReader();
    const decoder = new TextDecoder();
    let out = "";
    const deadline = Date.now() + 5000;
    let port = 0;
    while (Date.now() < deadline && !port) {
      const chunk = await Promise.race([
        reader.read(),
        new Promise((resolve) => setTimeout(() => resolve({ value: null }), 250)),
      ]);
      if (chunk.value) out += decoder.decode(chunk.value);
      const match = out.match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (match) port = Number(match[1]);
    }
    expect(port).toBeGreaterThan(0);
    const base = `http://127.0.0.1:${port}`;

    const home = await fetch(`${base}/`);
    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toContain("text/html");
    expect(home.headers.get("cache-control")).toBe("no-store");

    const map = await fetch(`${base}/arena-map.svg`);
    expect(map.status).toBe(200);
    expect(map.headers.get("content-type")).toBe("image/svg+xml");
    expect((await map.text()).length).toBeGreaterThan(100_000);

    const font = await fetch(`${base}/fonts/inter.woff2`);
    expect(font.status).toBe(200);
    expect(font.headers.get("content-type")).toBe("font/woff2");

    expect((await fetch(`${base}/missing.txt`)).status).toBe(404);
    expect((await fetch(`${base}/..%2fpackage.json`)).status).toBe(400);
  } finally {
    proc.kill();
    await proc.exited;
    if (existsSync(pidFile)) rmSync(pidFile, { force: true });
  }
});
