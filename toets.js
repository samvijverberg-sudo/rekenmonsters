"use strict";
// Oefenen voor een toets van school: welke onderdelen, wat komt vandaag aan bod, en een proeftoets. De schermen staan in spel.js.
const zeef = (src, goed) => ({ g() { let q; for (let i = 0; i < 600; i++) { q = src.g(); if (goed(q)) break; } return q; } }); // alleen vragen over de gekozen plekken
const TPLEK = { // topografie: per onderdeel kun je losse plaatsen kiezen
  prov: { kop: "Nederland", naam: "Provincies", ic: "kaart", set: PROV.alle, kaart: "nl", soort: "provincies", ook: [wie("", "provincies", "nl", PROV.alle)] },
  hnl: { kop: "Nederland", naam: "Hoofdsteden van provincies", ic: "stad", set: HOOFD.nl.map(x => x[1]), kaart: "nl", soort: "steden", x: P, ook: [hoofdstad("", HOOFD.nl, "hoofdsteden van provincies")] },
  stad: { kop: "Nederland", naam: "Steden", ic: "stad", set: STAD.map(x => x[0]).concat("Utrecht", "Groningen"), kaart: "nl", soort: "steden", x: P, ook: [inProv("")] },
  zee: { kop: "Nederland", naam: "Zeeën en meren", ic: "water", set: ["Noordzee", "Waddenzee", "IJsselmeer", "Markermeer", "Oosterschelde", "Westerschelde"], kaart: "nl", soort: "wateren", x: P },
  riv: { kop: "Nederland", naam: "Rivieren", ic: "water", set: ["Maas", "Waal", "IJssel", "Lek"], kaart: "nl", soort: "wateren", x: P },
  wad: { kop: "Nederland", naam: "Waddeneilanden", ic: "water", set: ["Texel", "Vlieland", "Terschelling", "Ameland", "Schiermonnikoog"], kaart: "nl", soort: "wateren", x: P },
  eul: { kop: "Europa", naam: "Landen", ic: "kaart", set: EU.alle, kaart: "eu", soort: "landen", ook: [wie("", "landen", "eu", EU.alle)] },
  euh: { kop: "Europa", naam: "Hoofdsteden", ic: "stad", set: HOOFD.euA.concat(HOOFD.euB).map(x => x[1]), ook: [hoofdstad("", HOOFD.euA.concat(HOOFD.euB))] },
  euz: { kop: "Europa", naam: "Zeeën", ic: "water", set: ["Noordzee", "Oostzee", "Middellandse Zee", "Atlantische Oceaan", "Zwarte Zee"], kaart: "eu", soort: "wateren", x: P },
  euv: { kop: "Europa", naam: "Vlaggen", ic: "vlag", set: VLAG.b.map(x => x[0]), ook: [vlag("", "b")] },
  wed: { kop: "Wereld", naam: "Werelddelen", ic: "wereld", set: WE.delen, kaart: "we", soort: "werelddelen" },
  wel: { kop: "Wereld", naam: "Landen", ic: "wereld", set: WE.a.concat(WE.b), kaart: "we", soort: "landen" },
  weh: { kop: "Wereld", naam: "Hoofdsteden", ic: "stad", set: HOOFD.we.map(x => x[1]), ook: [hoofdstad("", HOOFD.we)] },
  weo: { kop: "Wereld", naam: "Oceanen", ic: "water", set: ["Atlantische Oceaan", "Grote Oceaan", "Indische Oceaan", "Noordelijke IJszee"], kaart: "we", soort: "wateren", x: P },
  wev: { kop: "Wereld", naam: "Vlaggen", ic: "vlag", set: VLAG.c.map(x => x[0]), ook: [vlag("", "c")] },
  w4: { kop: "Kompas", naam: "Vier windrichtingen", ic: "wind", ook: [wind("", 4)] },
  w8: { kop: "Kompas", naam: "Acht windrichtingen", ic: "wind", ook: [wind("", 8)] }
};
function toetsKeuze(vak, g) { // wat kun je aankruisen? Rekenen, klok en taal volgen de levels van die groep
  if (vak === "t") return Object.keys(TPLEK).map(id => ({ id, ...TPLEK[id] }));
  const uit = vak === "r" && g > 3 ? [["keer", "Tafels", "keer"], ["deel", "Deeltafels", "deel"]].map(([id, naam, ic]) => ({ id, naam, ic, set: TIEN.concat(11, 12).map(String) })) : [], gezien = {};
  vakVan(vak).lv(g).forEach((l, i) => { if (l.boss || l.mix || gezien[l.l] || vak === "r" && /^(Alle )?(Deel)?[Tt]afels?\b/.test(l.l)) return; gezien[l.l] = 1; uit.push({ id: `${vak}${g}.${i}`, naam: l.l, ic: levelIcoon(l, vak) }); });
  return uit;
}
function toetsDeel(id, sel) { // onderdeel uit een bewaarde toets: { id, naam, src }
  if (id === "keer" || id === "deel") { const n = sel.map(Number); return { id, naam: id === "keer" ? "Tafels" : "Deeltafels", src: n.length ? [id === "keer" ? tafel("", ...n) : deel("", ...n)] : [] }; }
  if (TPLEK[id]) {
    const d = TPLEK[id], set = Array.isArray(sel) ? d.set.filter(x => sel.includes(x)) : d.set, src = [];
    if (d.set && !set.length) return { id, naam: d.naam, src };
    if (d.kaart) src.push(tik("", d.ic, d.soort, d.kaart, set, { ...d.x, opts: set.length < 6 ? d.set : set }));
    (d.ook || []).forEach(s => { // inProv vraagt naar de provincie, dus kijken we naar de hele vraag
      if (!d.set) return src.push(s); const q0 = q => set.some(n => q.ans === n || q.key.split("-").slice(1).join("-").indexOf(n) === 0);
      if (id !== "stad" || set.some(n => STAD.some(x => x[0] === n))) src.push(zeef(s, id === "stad" ? q => set.some(n => q.key.indexOf(`va-${n}-`) === 0) : q0));
    });
    return { id, naam: (d.kop === "Nederland" || d.kop === "Kompas" ? "" : d.kop + ": ") + d.naam, src };
  }
  const m = /^([a-z])(\d)\.(\d+)$/.exec(id), l = m && vakVan(m[1]) && vakVan(m[1]).lv(+m[2])[+m[3]];
  return l ? { id, naam: l.l, src: l.src } : null;
}
const toetsDelen = t => Object.keys(t.on).map(id => toetsDeel(id, t.on[id])).filter(d => d && d.src.length);
const dagVan = s => { const [j, m, d] = s.split("-").map(Number); return new Date(j, m - 1, d, 12); };
const nogDagen = (d, van = dag()) => Math.round((dagVan(d) - dagVan(van)) / 86400000);
const overDagen = n => n <= 0 ? "vandaag" : n === 1 ? "morgen" : `over ${n} dagen`;
const toetsVan = k => (k.toetsen || []).filter(t => nogDagen(t.d) >= 0 && toetsDelen(t).length).sort((a, b) => (!!a.dagen[dag()] - !!b.dagen[dag()]) || (a.d < b.d ? -1 : 1))[0]; // eerst een toets die vandaag nog niet geoefend is
const proefNu = t => { const n = nogDagen(t.d); return n > 0 && n <= (nogDagen(t.d, t.van) >= 4 ? 2 : 1) && !(t.proef || []).some(p => nogDagen(t.d, p.d) <= 2); }; // twee dagen ervoor, zodat er nog een dag is om fouten te herstellen
const toetsBak = delen => { const bak = delen.map(d => { const m = new Map(); d.src.forEach(s => { for (let i = 0; i < 90; i++) { const q = s.g(); if (q && !m.has(q.key)) { q.deel = d.id; m.set(q.key, q); } } }); return shuffle([...m.values()]); }); return bak; };
function omEnOm(bakken, n) { // om de beurt uit elk onderdeel
  const uit = [], b = bakken.map(x => x.slice()); while (uit.length < n && b.some(x => x.length)) for (const x of b) if (x.length && uit.length < n) uit.push(x.shift()); return uit;
}
function toetsRij(t, stats) { // het oefenen van vandaag: fouten eerst, dan nieuwe stof verdeeld over de dagen die er nog zijn, dan herhalen
  const bak = toetsBak(toetsDelen(t)), gez = t.gez || {}, over = Math.max(1, nogDagen(t.d) - (nogDagen(t.d) > 2 ? 1 : 0));
  const fout = q => gez[q.key] === -1, nieuw = bak.map(b => b.filter(q => !gez[q.key])), telt = nieuw.reduce((a, b) => a + Math.min(12, b.length), 0);
  const eis = Math.ceil(telt / over), n = eis > 7 ? 15 : 10, terug = omEnOm(bak.map(b => b.filter(fout)), Math.ceil(n * .5));
  const vers = omEnOm(nieuw, Math.min(n - terug.length, Math.max(4, eis))), al = new Set(terug.concat(vers).map(q => q.key));
  const rest = omEnOm(bak.map(b => b.filter(q => gez[q.key] && !al.has(q.key)).sort((x, y) => (gez[x.key] - gez[y.key]) || ((stats[x.key] || [0])[0] - (stats[y.key] || [0])[0]))), n - al.size);
  let uit = terug.concat(vers, rest); uit.forEach(q => al.add(q.key)); if (uit.length < n) uit = uit.concat(omEnOm(nieuw.map(b => b.filter(q => !al.has(q.key))), n - uit.length));
  while (uit.length < n) uit = uit.concat(omEnOm(toetsBak(toetsDelen(t)), n - uit.length)); // weinig stof: dan komt alles vaker terug
  return shuffle(uit);
}
function proefRij(t) { const delen = toetsDelen(t), bak = toetsBak(delen), n = Math.max(10, Math.min(20, Math.max(delen.length * 3, bak.reduce((a, b) => a + Math.min(8, b.length), 0)))); let uit = omEnOm(bak, n); while (uit.length < 10) uit = uit.concat(omEnOm(toetsBak(delen), 10 - uit.length)); return shuffle(uit); }
