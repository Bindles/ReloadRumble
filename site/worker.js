// Cloudflare Worker entry for the static ReloadRumble site.
// All files live in ./public and are served by the Workers static assets binding.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/healthz") {
      return new Response("ok", {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);

    headers.set("x-content-type-options", "nosniff");
    headers.set("referrer-policy", "strict-origin-when-cross-origin");
    headers.set("x-frame-options", "DENY");
    headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");

    if ((headers.get("content-type") || "").includes("text/html")) {
      headers.set(
        "content-security-policy",
        "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      );
      headers.set("cache-control", "public, max-age=0, must-revalidate");
    } else if (/\.(woff2|jpg|jpeg|png|webp)$/.test(url.pathname)) {
      // Fonts and images change rarely; keep them a day for repeat visits.
      headers.set("cache-control", "public, max-age=86400");
    } else if (/\.(svg|css|js)$/.test(url.pathname)) {
      headers.set("cache-control", "public, max-age=300");
    }

    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
