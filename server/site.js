// leermonsters.nl – Cloudflare Worker (naam leermonsters-site).
//   leermonsters.nl       geeft de bestanden van GitHub Pages door (branch main): de echte app
//   test.leermonsters.nl  geeft de bestanden van branch test door: om nieuwe dingen eerst te proberen
const BRON = "https://samvijverberg-sudo.github.io/rekenmonsters", THUIS = "https://leermonsters.nl";
const PROEF = "https://raw.githubusercontent.com/samvijverberg-sudo/rekenmonsters/refs/heads/test";
const SOORT = { html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", webmanifest: "application/manifest+json", svg: "image/svg+xml", png: "image/png", mp3: "audio/mpeg", mp4: "video/mp4" };
export default {
  async fetch(req) {
    const u = new URL(req.url), proef = u.hostname.startsWith("test.");
    if (u.hostname.startsWith("www.")) return Response.redirect(THUIS + u.pathname + u.search, 301);
    if (u.protocol === "http:") return Response.redirect("https://" + u.host + u.pathname + u.search, 301);
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Niet toegestaan", { status: 405 });
    const h = new Headers(); for (const k of ["Accept", "Range", "If-None-Match", "If-Modified-Since", "If-Range"]) { const v = req.headers.get(k); if (v) h.set(k, v); }
    const stem = /^\/stem\/[a-z0-9]+\.mp3$/.test(u.pathname); // voorgelezen zinnen veranderen nooit
    let pad = u.pathname; if (proef) { if (pad.endsWith("/")) pad += "index.html"; else if (!/\.\w+$/.test(pad)) return Response.redirect(u.origin + pad + "/", 301); }
    const duur = stem ? 2592000 : proef ? 60 : 0;
    const r = await fetch((proef ? PROEF : BRON) + pad + (proef ? "" : u.search), { method: req.method, headers: h, redirect: "manual", cf: duur ? { cacheEverything: true, cacheTtlByStatus: { "200-299": duur, "300-599": 0 } } : { cacheTtlByStatus: { "200-599": 0 } } }); // 0: een nieuwe versie is meteen zichtbaar
    const uit = new Headers(); for (const k of ["Content-Type", "Content-Length", "Content-Range", "Accept-Ranges", "ETag", "Last-Modified", "Cache-Control"]) { const v = r.headers.get(k); if (v) uit.set(k, v); }
    if (r.headers.get("Content-Encoding")) uit.delete("Content-Length"); // de tekst is hier al uitgepakt
    const l = r.headers.get("Location"); if (l) uit.set("Location", l.replace(/^https?:\/\/samvijverberg-sudo\.github\.io\/rekenmonsters/, THUIS));
    if (proef) { const s = SOORT[pad.split(".").pop()]; if (r.ok && s) uit.set("Content-Type", s); uit.set("Cache-Control", "no-cache"); uit.set("X-Robots-Tag", "noindex"); }
    uit.set("X-Content-Type-Options", "nosniff"); uit.set("Referrer-Policy", "no-referrer");
    return new Response(r.body, { status: r.status, headers: uit });
  }
};
