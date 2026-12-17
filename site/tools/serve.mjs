// Local static server for the site preview. Not deployed.
// Run from the repo root: bun site/tools/serve.mjs
import { extname, join } from "node:path";

const root = join(import.meta.dir, "..", "public");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.SITE_PORT || 4173),
  async fetch(request) {
    const url = new URL(request.url);
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    if (path.includes("..")) return new Response("bad request", { status: 400 });
    const file = Bun.file(join(root, path));
    if (!(await file.exists())) return new Response("not found", { status: 404 });
    return new Response(file, {
      headers: {
        "content-type": types[extname(path).toLowerCase()] || "application/octet-stream",
        "cache-control": "no-store",
      },
    });
  },
});

const pidFile = process.env.SITE_PID_FILE || join(import.meta.dir, "..", ".server.pid");
await Bun.write(pidFile, String(process.pid));
console.log(`ReloadRumble site: http://127.0.0.1:${server.port} (pid ${process.pid})`);
