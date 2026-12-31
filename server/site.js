// leermonsters.nl – Cloudflare Worker (naam leermonsters-site). Geeft de bestanden van GitHub Pages door, dus een push naar main werkt meteen op beide adressen.
const BRON = "https://samvijverberg-sudo.github.io/rekenmonsters", THUIS = "https://leermonsters.nl";
export default {
  async fetch(req) {
    const u = new URL(req.url);
    if (u.hostname.startsWith("www.") || u.protocol === "http:") return Response.redirect(THUIS + u.pathname + u.search, 301);
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Niet toegestaan", { status: 405 });
    const h = new Headers(); for (const k of ["Accept", "Range", "If-None-Match", "If-Modified-Since", "If-Range"]) { const v = req.headers.get(k); if (v) h.set(k, v); }
    const stem = /^\/stem\/[a-z0-9]+\.mp3$/.test(u.pathname); // voorgelezen zinnen veranderen nooit
    const r = await fetch(BRON + u.pathname + u.search, { method: req.method, headers: h, redirect: "manual", ...(stem ? { cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 2592000, "300-599": 0 } } } : {}) });
    const uit = new Headers(); for (const k of ["Content-Type", "Content-Length", "Content-Range", "Accept-Ranges", "ETag", "Last-Modified", "Cache-Control"]) { const v = r.headers.get(k); if (v) uit.set(k, v); }
    if (r.headers.get("Content-Encoding")) uit.delete("Content-Length"); // de tekst is hier al uitgepakt
    const l = r.headers.get("Location"); if (l) uit.set("Location", l.replace(/^https?:\/\/samvijverberg-sudo\.github\.io\/rekenmonsters/, THUIS));
    uit.set("X-Content-Type-Options", "nosniff"); uit.set("Referrer-Policy", "no-referrer");
    return new Response(r.body, { status: r.status, headers: uit });
  }
};
