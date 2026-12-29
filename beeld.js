"use strict";
// Een tekening bij de uitleg, passend bij de strategie in de tekst: lege getallenlijn, rijtjes stippen, tienveld of breukbalk.
const BLAUW = "#2378d8", ORANJE = "#f08a24", INKT = "#2b1b4d";
const prent = (b, h, x, alt) => `<svg class="bu" viewBox="0 0 ${b} ${h}" role="img" aria-label="${alt}">${x}</svg>`;
function getallenlijn(van, stappen) { // de lege getallenlijn: sprongen van links naar rechts (of terug)
  const punt = [van]; stappen.forEach(s => punt.push(punt[punt.length - 1] + s));
  const terug = stappen[0] < 0, som = stappen.reduce((a, s) => a + Math.sqrt(Math.abs(s)) + 1.5, 0), W = 400; let u = 0;
  const x = [0].concat(stappen.map(s => u += (Math.sqrt(Math.abs(s)) + 1.5) / som * W)).map(q => terug ? 470 - q : 50 + q);
  return prent(520, 130, `<path d="M15 92H505" stroke="${INKT}" stroke-width="4" stroke-linecap="round"/>` + stappen.map((s, i) => { const m = (x[i] + x[i + 1]) / 2, k = i % 2 ? ORANJE : BLAUW, r = terug ? 1 : -1; return `<path d="M${x[i]} 88Q${m} ${20} ${x[i + 1]} 88" fill="none" stroke="${k}" stroke-width="5"/><path d="M${x[i + 1] + r * 3} 74l${-r * 3} 14 ${r * 13} -5" fill="none" stroke="${k}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><text x="${m}" y="36" text-anchor="middle" fill="${k}" font-size="24">${s < 0 ? "−" : "+"}${nl(Math.abs(s))}</text>`; }).join("") + punt.map((p, i) => `<path d="M${x[i]} 84v16" stroke="${INKT}" stroke-width="4"/><text x="${x[i]}" y="124" text-anchor="middle" font-size="${i === punt.length - 1 ? 27 : 22}">${nl(p)}</text>`).join(""), "Sprongen op de getallenlijn");
}
function rijtjes(a, b, kleur2) { // a rijtjes van b; na 5 rijtjes een andere kleur, want 5 keer weet je al
  const s = Math.min(26, 200 / a), y = r => 6 + s * (r + .5) + (r > 4 ? 8 : 0), L = 60; let x = "";
  for (let r = 0; r < a; r++) for (let k = 0; k < b; k++) x += `<circle cx="${L + s * (k + .5) + (k > 4 ? 6 : 0)}" cy="${y(r)}" r="${s * .38}" fill="${r > 4 || kleur2 && r ? ORANJE : BLAUW}"/>`;
  const R = L + s * b + 24, H = y(a - 1) + s; if (a > 5) x += `<text x="${R}" y="${y(2) + 8}" font-size="22" fill="${BLAUW}">5 × ${b} = ${5 * b}</text><text x="${R}" y="${(y(5) + y(a - 1)) / 2 + 8}" font-size="22" fill="${ORANJE}">${a - 5} × ${b} = ${(a - 5) * b}</text>`; else x += `<text x="${R}" y="${H / 2 + 6}" font-size="22">${a} × ${b} = ${a * b}</text>`;
  return prent(R + 170, H, x, `${a} rijtjes van ${b}`);
}
function beeldUitleg(q) {
  let m; const k = q.key, i = s => Number(s);
  if (m = /^(\d+)\+(\d+)$/.exec(k)) { let a = i(m[1]), b = i(m[2]); if (b > a && b < 1000 && q.cat !== "Plus tot een rond tiental") [a, b] = [b, a]; if (a + b > 1000) return ""; return getallenlijn(a, sprongen(a, b, 1)); }
  if (m = /^(\d+)-(\d+)$/.exec(k)) return i(m[1]) > 1000 || m[1] === m[2] && i(m[1]) > 20 ? "" : getallenlijn(i(m[1]), sprongen(i(m[1]), i(m[2]), -1));
  if ((m = /^(?:gr|w[01])?(\d+)x(\d+)$/.exec(k)) && i(m[1]) <= 12 && i(m[2]) <= 12) return rijtjes(i(m[1]), i(m[2]));
  if ((m = /^(\d+):(\d+)$/.exec(k)) && i(m[2]) <= 12 && i(m[1]) / i(m[2]) <= 10) return rijtjes(i(m[1]) / i(m[2]), i(m[2]));
  if ((m = /^v(\d+)-(\d+)$/.exec(k)) && i(m[1]) <= 20) { const t = i(m[1]), a = i(m[2]); return prent(260, Math.ceil(t / 5) * 40 + 8, [...Array(t)].map((_, j) => `<circle cx="${j % 5 * 44 + 42}" cy="${Math.floor(j / 5) * 40 + 24}" r="16" fill="${j < a ? BLAUW : ORANJE}"/>`).join(""), `${a} en ${t - a} is samen ${t}`); }
  if (m = /^([dh])(\d+)$/.exec(k)) { const a = m[1] === "h" ? i(m[2]) / 2 : i(m[2]); return a <= 10 ? prent(a * 30 + 30, 74, [0, 1].map(r => [...Array(a)].map((_, j) => `<circle cx="${j * 30 + 30}" cy="${r * 34 + 20}" r="12" fill="${r ? ORANJE : BLAUW}"/>`).join("")).join(""), `twee keer ${a}`) : ""; }
  if (m = /^b(\d+)\/(\d+)-(\d+)$/.exec(k)) { const t = i(m[1]), n = i(m[2]), d = i(m[3]) / n, w = 480 / n; return prent(500, 76, [...Array(n)].map((_, j) => `<rect x="${10 + j * w}" y="8" width="${w}" height="58" fill="${j < t ? BLAUW : "#fff"}" stroke="${INKT}" stroke-width="4"/><text x="${10 + (j + .5) * w}" y="46" text-anchor="middle" font-size="24" fill="${j < t ? "#fff" : INKT}">${d}</text>`).join(""), `${t} van de ${n} stukken`); }
  return "";
}
function sprongen(a, b, r) { // dezelfde stappen als in de uitlegtekst
  const e = b % 10, uit = r > 0 ? (10 - a % 10) % 10 : a % 10;
  const s = b < 10 && uit && b > uit ? [uit, b - uit] : b > 10 && e && b < 100 ? [b - e, e] : b >= 100 && b % 100 ? [b - b % 100, b % 100] : [b];
  return s.map(x => x * r);
}

/* ---------- waar hoort dit getal op de lijn? ---------- */
const LIJN = { 3: [20], 4: [100], 5: [100, 1000], 6: [1000, 10000], 7: [1, 1000], 8: [1, "breuk"] };
const lijnBron = gr => ({ l: "Getallenlijn", g() {
  const s = pick(LIJN[gr]); let a, t, tot = s;
  if (s === "breuk") { const n = pick([2, 3, 4, 5, 8]), j = ri(1, n - 1); a = j / n; t = `${j}/${n}`; tot = 1; } else if (s === 1) { a = ri(5, 95) / 100; t = nl(a); } else { const st = s / (s === 10000 ? 200 : s === 1000 ? 200 : 100) || 1; do a = s === 20 ? ri(1, 19) : Math.round(ri(3, 97) / 100 * s / Math.max(1, st)) * Math.max(1, st); while (a <= 0 || a >= s); t = nl(a); }
  const f = a / tot, bij = f === .5 ? "precies in het midden" : f === .25 ? "halverwege het begin en het midden" : f === .75 ? "halverwege het midden en het einde" : f < .15 ? "dicht bij het begin" : f > .85 ? "dicht bij het einde" : f < .5 ? "vóór het midden" : "voorbij het midden";
  return num(`gl${s}-${t}`, s === "breuk" ? "Getallenlijn: breuken" : `Getallenlijn tot ${nl(tot)}`, null, a, `Het midden is ${nl(tot / 2)}. Dus ${t} hoort ${bij}.`, { text: `Waar hoort ${t}?`, lijn: tot, t });
} });

/* ---------- woorden bouwen uit klanken ---------- */
const klanken = w => w.match(/ch|ng|aa|ee|oo|uu|ie|oe|eu|ui|ou|au|ij|ei|./g);
const BOUW = { 3: [...PLAAT.a], 4: [...PLAAT.a, ...PLAAT.b], 5: [...PLAAT.b, ...PLAAT.c], 6: [...PLAAT.c] };
const LASTIG = { ij: "ei", ei: "ij", ou: "au", au: "ou", aa: "a", a: "aa", ee: "e", e: "ee", oo: "o", o: "oo", uu: "u", u: "uu", ie: "i", i: "ie", b: "d", d: "t", t: "d", p: "b", f: "v", v: "f", s: "z", z: "s", ch: "g", g: "ch", m: "n", n: "m", oe: "eu", eu: "ui", ui: "eu", k: "c", c: "k" };
const bouwBron = gr => ({ l: "Woordbouwer", g() {
  let w, p; do [w, p] = gr > 6 ? [pick(pick(LIJKT.d))] : pick(BOUW[gr]); while (klanken(w).length > 12 || /[^a-zïë]/.test(w));
  const kl = klanken(w), extra = shuffle([...new Set(kl.map(x => LASTIG[x]).filter(x => x && !kl.includes(x)))]).slice(0, gr === 3 ? 1 : 2);
  return { key: "bo" + w, cat: "Lezen: woorden bouwen", type: "bouw", ans: w, kl, tegels: shuffle([...kl, ...extra]), plaat: p, text: p ? "Bouw het woord." : "Bouw het woord dat je hoort.", why: `Je schrijft: ${w}.` };
} });
