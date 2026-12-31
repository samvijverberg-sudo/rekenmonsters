"use strict";
// Gedeeld door het spel (Voortgang) en de meekijkpagina voor ouders.
const API = "https://leermonsters-meekijk.samvijverberg.workers.dev";
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const wanneer = t => new Date(t).toLocaleString("nl-NL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
function week(k) { const r = { n: 0, ok: 0, min: 0 }; for (let i = 0; i < 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); const d = k.days[dag(x)]; if (d) for (const s in r) r[s] += d[s] || 0; } return r; }
// Alle vakken. Nieuw vak? Zet hier een regel bij: id (één letter), naam, plaatje, werelden (nummers uit WERELD), welke soorten opgaven erbij horen en de levels per groep.
// Tabbladen, kaart, doelen, niveaus, arena en voortgang volgen vanzelf. Een nieuwe wereld heeft zes monsters nodig (MON), en een regel in WERELD, decor, GROND, DING, SCHAT en LAND.
const VAKKEN = [
  { id: "r", naam: "Rekenen", ic: "alles", w: [0, 1, 2], cat: c => !/^(Klok|Lezen|Topo):/.test(c), lv: g => vakLevels(R[g]) },
  { id: "k", naam: "Klokkijken", ic: "klok", w: [6, 3], cat: c => /^Klok:/.test(c), lv: g => vakLevels(K[g]) },
  { id: "l", naam: "Taal", ic: "boek", w: [4, 5], cat: c => /^Lezen:/.test(c), lv: g => leesLevels(g) },
  { id: "t", naam: "Topografie", ic: "wereld", w: [7, 8], cat: c => /^Topo:/.test(c), lv: g => vakLevels(TOPO[g]) }
];
const vakVan = id => VAKKEN.find(v => v.id === id);
// Per vak van de laatste 7 dagen: [opgaven, goed, dagen geleden (99 = onbekend, 999 = nog nooit)]
function vakWeek(k, id) {
  let n = 0, ok = 0, sinds = -1; for (let i = 0; i < 14; i++) { const x = new Date(); x.setDate(x.getDate() - i); const v = ((k.days[dag(x)] || {}).v || {})[id]; if (v) { if (sinds < 0) sinds = i; if (i < 7) { n += v[0]; ok += v[1]; } } }
  return [n, ok, sinds >= 0 ? sinds : Object.keys(k.cats || {}).some(vakVan(id).cat) ? 99 : 999];
}
const kortCat = n => n.replace(/^(Klok|Lezen|Topo): /, "");
function samenvatting(k) {
  const w = week(k), z = Object.entries(k.cats || {}).filter(c => c[1][0] >= 5 && c[1][1] / c[1][0] < .7).map(c => kortCat(c[0])).slice(0, 3);
  return (w.n ? `Afgelopen 7 dagen: ${w.n} opgaven, ${Math.round(w.ok / w.n * 100)}% meteen goed${w.min ? `, ${w.min} minuten iPad-tijd verdiend` : ""}.` : "Nog niets geoefend deze week.") + (z.length ? ` Nu lastig: ${esc(z.join(", "))}.` : "");
}
function rapport(k) {
  const cats = Object.entries(k.cats || {}).filter(c => c[1][0] >= 3).map(([n, [a, g]]) => [n, Math.min(100, Math.round(g / a * 100))]).sort((a, b) => a[1] - b[1]);
  return (cats.length ? VAKKEN.map(v => { const c = cats.filter(x => v.cat(x[0])); return c.length ? `<h2>${v.naam}</h2><div class="box">${c.map(([n, p]) => `<div class="bar ${p < 70 ? "lo" : ""}"><span>${esc(kortCat(n).replace(/^./, x => x.toUpperCase()))}</span><div><i style="width:${p}%"></i></div><b>${p}%</b></div>`).join("")}</div>` : ""; }).join("") + `<p class="txtp">Percentage dat meteen goed was. Rood is onder de 70%.</p>` : `<p class="txtp">Hier zie je per onderdeel wat goed gaat en wat lastig is, zodra er geoefend is.</p>`)
    + (k.log.length ? `<h2>Laatst gespeeld</h2><div class="box">${k.log.slice(-15).reverse().map(x => `<div class="log"><span>${esc(x.l)}<small>${wanneer(x.t)}</small></span><b>${+x.g} van de ${+x.n}</b></div>`).join("")}</div>` : "");
}
