"use strict";
// Gedeeld door het spel (Voortgang) en de meekijkpagina voor ouders.
const API = "https://leermonsters-meekijk.samvijverberg.workers.dev";
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const wanneer = t => new Date(t).toLocaleString("nl-NL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
function week(k) { const r = { n: 0, ok: 0, min: 0 }; for (let i = 0; i < 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); const d = k.days[dag(x)]; if (d) for (const s in r) r[s] += d[s]; } return r; }
const VAK = [["Rekenen", c => !/^(Klok|Lezen):/.test(c)], ["Klokkijken", c => /^Klok:/.test(c)], ["Lezen", c => /^Lezen:/.test(c)]];
const kortCat = n => n.replace(/^(Klok|Lezen): /, "");
function samenvatting(k) {
  const w = week(k), z = Object.entries(k.cats || {}).filter(c => c[1][0] >= 5 && c[1][1] / c[1][0] < .7).map(c => kortCat(c[0])).slice(0, 3);
  return (w.n ? `Afgelopen 7 dagen: ${w.n} opgaven, ${Math.round(w.ok / w.n * 100)}% meteen goed${w.min ? `, ${w.min} minuten iPad-tijd verdiend` : ""}.` : "Nog niets geoefend deze week.") + (z.length ? ` Nu lastig: ${esc(z.join(", "))}.` : "");
}
function rapport(k) {
  const cats = Object.entries(k.cats || {}).filter(c => c[1][0] >= 3).map(([n, [a, g]]) => [n, Math.min(100, Math.round(g / a * 100))]).sort((a, b) => a[1] - b[1]);
  return (cats.length ? VAK.map(([v, f]) => { const c = cats.filter(x => f(x[0])); return c.length ? `<h2>${v}</h2><div class="box">${c.map(([n, p]) => `<div class="bar ${p < 70 ? "lo" : ""}"><span>${esc(kortCat(n).replace(/^./, x => x.toUpperCase()))}</span><div><i style="width:${p}%"></i></div><b>${p}%</b></div>`).join("")}</div>` : ""; }).join("") + `<p class="txtp">Percentage dat meteen goed was. Rood is onder de 70%.</p>` : `<p class="txtp">Hier zie je per onderdeel wat goed gaat en wat lastig is, zodra er geoefend is.</p>`)
    + (k.log.length ? `<h2>Laatst gespeeld</h2><div class="box">${k.log.slice(-15).reverse().map(x => `<div class="log"><span>${esc(x.l)}<small>${wanneer(x.t)}</small></span><b>${+x.g} van de ${+x.n}</b></div>`).join("")}</div>` : "");
}
