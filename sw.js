// Leermonsters offline cache. Verhoog VERSION bij elke nieuwe versie van de app.
const VERSION = "rekenmonsters-v70";
const STEM = "rekenmonsters-stem1"; // voorgelezen zinnen veranderen nooit: één keer ophalen is genoeg
const FILES = ["./", "index.html", "vragen.js", "lezen.js", "kaarten.js", "topo.js", "beeld.js", "monsters.js", "iconen.js", "qr.js", "verhaal.js", "voortgang.js", "spelletjes.js", "spellen2.js", "leerspel.js", "doelen.js", "schatting.js", "toets.js", "stemlijst.js", "stemspeler.js", "spel.js", "manifest.webmanifest", "privacy/index.html", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("rekenmonsters-") && k !== VERSION && k !== STEM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Eerst het netwerk, zonder tussengeheugen (zo komt een update meteen binnen), anders de opgeslagen kopie.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (/\.mp4$/.test(e.request.url)) return; // filmpje: Safari vraagt stukjes op, dat gaat buiten de opslag om
  if (/\/stem\/[^/]+\.mp3$/.test(e.request.url)) return e.respondWith(caches.open(STEM).then(c => c.match(e.request.url).then(r => r || fetch(e.request.url).then(n => { if (n.ok) c.put(e.request.url, n.clone()); return n; }))));
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r; }).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
