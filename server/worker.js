// Leermonsters meekijken – Cloudflare Worker + KV (binding GEZIN) + rate limits (RL en RLNIEUW)
//
//   POST   /gezin          nieuw gezin                 → { lees }     (geheime sleutel voor de telefoon van de ouder)
//   POST   /code           met leessleutel             → { code }     (24 uur geldig, om iPads te koppelen)
//   POST   /koppel {code}  vanaf een iPad              → { schrijf }  (kan alleen insturen, niet meelezen)
//   PUT    /stand  {...}   met schrijfsleutel          stand van één speler
//   DELETE /stand?id=      met schrijf- of leessleutel speler weg
//   GET    /stand          met leessleutel             → { spelers }
//   PUT    /wens {id, b, m, e} met leessleutel      b: welk vak extra tijd geeft; m: speeltijd erbij of eraf in seconden, alles bij elkaar opgeteld vanaf begin e
//   GET    /wens?id=      met schrijfsleutel         → { wens }       (de iPad haalt hem op; komt ook mee bij PUT /stand)
//   POST   /verhuis {...}  hele stand van een iPad    → { code }     (24 uur bewaard, om naar een ander adres te verhuizen)
//   POST   /verhuis/haal {code}                      → { db }
//   DELETE /gezin          met leessleutel             alles wissen
//
// Sleutels in KV:  f:<gezin> hashes van de sleutels,  c:<code> gezin,  v:<code> verhuizing,  s:<gezin>:<speler> stand,  w:<gezin>:<speler> wens
const ORIGINS = ["https://leermonsters.nl", "https://test.leermonsters.nl", "https://samvijverberg-sudo.github.io", "http://localhost:8123"];
const JAAR = 400 * 86400, CODE = 86400;
const AB = "abcdefghjkmnpqrstuvwxyz23456789"; // zonder i, l, o, 0 en 1
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => AB[x % 31]).join("");
const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, "0")).join("");
const str = (s, n) => typeof s === "string" ? s.replace(/[\u0000-\u001f<>]/g, "").slice(0, n) : "";
const int = (n, max = 1e7) => Number.isFinite(n) ? Math.max(0, Math.min(max, Math.round(n))) : 0;
const obj = o => o && typeof o === "object" && !Array.isArray(o) ? o : {};
const BONUS = /^(auto|uit|[rklt])$/;
const heel = (n, max) => Number.isInteger(n) && Math.abs(n) <= max;
const ID = /^[a-z0-9]{1,16}$/;

function schoon(b) { // alleen bekende velden, met grenzen
  if (!b || !ID.test(b.id) || !str(b.name, 20)) return null;
  const groep = g => Math.max(3, Math.min(8, int(g)));
  const cats = {}, days = {}, vk = {};
  for (const v of "rklt") { const x = obj(b.vk)[v]; if (Array.isArray(x)) vk[v] = [0, 1, 2, 3, 4].map(i => int(x[i], 99999)); }
  for (const [k, v] of Object.entries(obj(b.cats)).slice(0, 80)) if (Array.isArray(v)) cats[str(k, 50)] = [int(v[0]), int(v[1])];
  for (const [k, v] of Object.entries(obj(b.days)).slice(-14)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) days[k] = { n: int(obj(v).n), ok: int(obj(v).ok), min: int(obj(v).min) };
  return {
    id: b.id, name: str(b.name, 20), r: groep(b.r), k: groep(b.k), l: groep(b.l), min: int(b.min), pt: int(b.pt), gevangen: int(b.gevangen, 99),
    mon: Number.isInteger(b.mon) ? int(b.mon, 99) : "av", av: Array.isArray(b.av) ? b.av.slice(0, 7).map(x => int(x, 30)) : null, goud: b.goud ? 1 : 0,
    vk, sec: int(b.sec), wm: heel(b.wm, 1e6) ? b.wm : 0, we: int(b.we, 1e14), b: BONUS.test(b.b) ? b.b : "auto", bn: /^[rklt]$/.test(b.bn) ? b.bn : "",
    cats, days, log: (Array.isArray(b.log) ? b.log.slice(-30) : []).map(x => ({ t: int(obj(x).t, 1e14), l: str(obj(x).l, 40), g: int(obj(x).g, 99), n: int(obj(x).n, 99) })), t: Date.now()
  };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "", url = new URL(req.url), pad = req.method + " " + url.pathname;
    const kop = { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400", "Vary": "Origin", "Content-Type": "application/json", "Cache-Control": "no-store" };
    const uit = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: kop });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: kop });
    if (pad === "GET /") return uit({ ok: true, app: "leermonsters-meekijk" });
    const ip = req.headers.get("CF-Connecting-IP") || "?";
    const mag = await (/^POST \/(gezin|koppel|verhuis)/.test(pad) ? env.RLNIEUW : env.RL).limit({ key: ip });
    if (!mag.success) return uit({ fout: "te vaak" }, 429);
    const kv = env.GEZIN;
    try {
      const lijf = async () => { const t = await req.text(); if (t.length > 20000) throw 0; return obj(JSON.parse(t)); };
      if (pad === "POST /gezin") {
        if (!ORIGINS.includes(origin)) return uit({ fout: "niet toegestaan" }, 403);
        const f = rid(12), lees = rid(32), schrijf = rid(32);
        await kv.put("f:" + f, JSON.stringify({ lees: await sha(lees), schrijf: await sha(schrijf), t: Date.now() }), { expirationTtl: JAAR });
        // de schrijfsleutel gaat alleen naar gekoppelde iPads; de telefoon bewaart hem in de geheime link om codes te maken
        return uit({ lees: `${f}.${lees}.${schrijf}` });
      }
      if (pad === "POST /koppel") {
        const code = str((await lijf()).code, 20).toLowerCase().replace(/[^a-z0-9]/g, ""), s = code.length === 8 && await kv.get("c:" + code);
        return s ? uit({ schrijf: s }) : uit({ fout: "onbekende code" }, 404);
      }
      if (pad === "POST /verhuis") {
        if (!ORIGINS.includes(origin)) return uit({ fout: "niet toegestaan" }, 403);
        const t = await req.text(), d = t.length <= 1e6 && obj(JSON.parse(t)); if (!d || !Array.isArray(d.kids) || !d.kids.length || d.kids.length > 12) return uit({ fout: "ongeldig" }, 400);
        const code = rid(8); await kv.put("v:" + code, JSON.stringify(d), { expirationTtl: CODE }); return uit({ code });
      }
      if (pad === "POST /verhuis/haal") {
        const code = str((await lijf()).code, 20).toLowerCase().replace(/[^a-z0-9]/g, ""), d = code.length === 8 && await kv.get("v:" + code, "json");
        return d ? uit({ db: d }) : uit({ fout: "onbekende code" }, 404);
      }
      const [f, sleutel, extra] = (req.headers.get("Authorization") || "").replace("Bearer ", "").split(".");
      const g = f && sleutel && /^[a-z0-9]{12}$/.test(f) && await kv.get("f:" + f, "json"); if (!g) return uit({ fout: "geen toegang" }, 401);
      const h = await sha(sleutel), leest = h === g.lees, schrijft = h === g.schrijf; if (!leest && !schrijft) return uit({ fout: "geen toegang" }, 401);
      if (pad === "PUT /stand" && schrijft) {
        const d = schoon(await lijf()); if (!d) return uit({ fout: "ongeldig" }, 400);
        const key = `s:${f}:${d.id}`;
        if (await kv.get(key) === null && (await kv.list({ prefix: `s:${f}:` })).keys.length >= 12) return uit({ fout: "te veel spelers" }, 409);
        await kv.put(key, JSON.stringify(d), { expirationTtl: JAAR });
        if (Date.now() - g.t > 30 * 864e5) await kv.put("f:" + f, JSON.stringify({ ...g, t: Date.now() }), { expirationTtl: JAAR });
        return uit({ ok: true, wens: await kv.get(`w:${f}:${d.id}`, "json") });
      }
      if (pad === "GET /wens" && schrijft) { const id = url.searchParams.get("id") || ""; return ID.test(id) ? uit({ wens: await kv.get(`w:${f}:${id}`, "json") }) : uit({ fout: "ongeldig" }, 400); }
      if (pad === "DELETE /stand") { const id = url.searchParams.get("id") || ""; if (!ID.test(id)) return uit({ fout: "ongeldig" }, 400); await kv.delete(`s:${f}:${id}`); await kv.delete(`w:${f}:${id}`); return uit({ ok: true }); }
      if (!leest) return uit({ fout: "geen toegang" }, 403);
      if (pad === "GET /stand") { const l = (await kv.list({ prefix: `s:${f}:` })).keys, s = await Promise.all(l.map(async k => { const [d, w] = await Promise.all([kv.get(k.name, "json"), kv.get("w" + k.name.slice(1), "json")]); return d && { ...d, wens: w }; })); return uit({ spelers: s.filter(Boolean) }); }
      if (pad === "PUT /wens") { const b = await lijf(), min = heel(b.m, 1e6) && heel(b.e, 1e14); if (!ID.test(b.id) || !(BONUS.test(b.b) || min && b.b === undefined) || await kv.get(`s:${f}:${b.id}`) === null) return uit({ fout: "ongeldig" }, 400); const w = { ...await kv.get(`w:${f}:${b.id}`, "json"), ...(b.b === undefined ? {} : { b: b.b, t: Date.now() }), ...(min ? { m: b.m, e: b.e, mt: Date.now() } : {}) }; await kv.put(`w:${f}:${b.id}`, JSON.stringify(w), { expirationTtl: JAAR }); return uit({ wens: w }); }
      if (pad === "POST /code") { if (!extra || await sha(extra) !== g.schrijf) return uit({ fout: "geen toegang" }, 403); const code = rid(8); await kv.put("c:" + code, `${f}.${extra}`, { expirationTtl: CODE }); return uit({ code }); }
      if (pad === "DELETE /gezin") { for (const k of (await kv.list({ prefix: `s:${f}:` })).keys) { await kv.delete(k.name); await kv.delete("w" + k.name.slice(1)); } await kv.delete("f:" + f); return uit({ ok: true }); }
      return uit({ fout: "onbekend" }, 404);
    } catch (e) { return uit({ fout: "ongeldig" }, 400); }
  }
};
