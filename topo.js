"use strict";
// Topografie, van de plattegrond (groep 3) tot de wereld (groep 8). Kaarten staan in kaarten.js.
// Nieuw soort vraag: type "kaart". Het kind tikt zelf op de goede plek; q.opts zijn de plekken waaruit het kiest.
const LID = Object.assign({ IJsselmeer: "het ", Markermeer: "het ", "Verenigd Koninkrijk": "het " }, ...["Noordzee", "Waddenzee", "Oosterschelde", "Westerschelde", "Oostzee", "Middellandse Zee", "Atlantische Oceaan", "Zwarte Zee", "Grote Oceaan", "Indische Oceaan", "Noordelijke IJszee", "Verenigde Staten", "Rijn", "Lek", "Waal", "Maas", "IJssel"].map(n => ({ [n]: "de " })));
const met = n => (LID[n] || "") + n, paar = s => s.trim().split("|").map(x => x.split("="));
const PROV = { noord: ["Groningen", "Friesland", "Drenthe", "Overijssel", "Flevoland", "Noord-Holland"], zuid: ["Gelderland", "Utrecht", "Zuid-Holland", "Zeeland", "Noord-Brabant", "Limburg"] };
PROV.alle = [...PROV.noord, ...PROV.zuid];
const HOOFD = { // Groningen en Utrecht heten hetzelfde als hun provincie: die vraag geeft zichzelf weg
  nl: paar("Friesland=Leeuwarden|Drenthe=Assen|Overijssel=Zwolle|Flevoland=Lelystad|Noord-Holland=Haarlem|Gelderland=Arnhem|Zuid-Holland=Den Haag|Zeeland=Middelburg|Noord-Brabant=Den Bosch|Limburg=Maastricht"),
  euA: paar("Nederland=Amsterdam|België=Brussel|Duitsland=Berlijn|Frankrijk=Parijs|Verenigd Koninkrijk=Londen|Spanje=Madrid|Italië=Rome|Portugal=Lissabon|Ierland=Dublin|Denemarken=Kopenhagen"),
  euB: paar("Noorwegen=Oslo|Zweden=Stockholm|Finland=Helsinki|Polen=Warschau|Tsjechië=Praag|Oostenrijk=Wenen|Zwitserland=Bern|Hongarije=Boedapest|Griekenland=Athene|Turkije=Ankara|Roemenië=Boekarest|Oekraïne=Kyiv"),
  we: paar("Verenigde Staten=Washington|Canada=Ottawa|Mexico=Mexico-Stad|Brazilië=Brasilia|Argentinië=Buenos Aires|Peru=Lima|Suriname=Paramaribo|Egypte=Caïro|Marokko=Rabat|Kenia=Nairobi|Rusland=Moskou|China=Peking|India=New Delhi|Japan=Tokio|Australië=Canberra|Nieuw-Zeeland=Wellington|Thailand=Bangkok")
};
const STAD = paar("Amsterdam=Noord-Holland|Haarlem=Noord-Holland|Den Helder=Noord-Holland|Rotterdam=Zuid-Holland|Den Haag=Zuid-Holland|Eindhoven=Noord-Brabant|Tilburg=Noord-Brabant|Breda=Noord-Brabant|Den Bosch=Noord-Brabant|Nijmegen=Gelderland|Apeldoorn=Gelderland|Arnhem=Gelderland|Enschede=Overijssel|Zwolle=Overijssel|Almere=Flevoland|Lelystad=Flevoland|Emmen=Drenthe|Assen=Drenthe|Leeuwarden=Friesland|Venlo=Limburg|Maastricht=Limburg|Vlissingen=Zeeland|Middelburg=Zeeland");
const EU = { buren: ["Nederland", "België", "Duitsland"], ruim: ["Nederland", "België", "Duitsland", "Frankrijk", "Verenigd Koninkrijk"], west: ["Nederland", "België", "Duitsland", "Frankrijk", "Verenigd Koninkrijk", "Ierland", "Spanje", "Portugal"], noord: ["Denemarken", "Noorwegen", "Zweden", "Finland", "IJsland", "Polen"], oost: ["Italië", "Zwitserland", "Oostenrijk", "Tsjechië", "Hongarije", "Roemenië", "Bulgarije", "Griekenland", "Turkije", "Kroatië", "Oekraïne"] };
EU.alle = [...EU.west, ...EU.noord, ...EU.oost];
const WE = { delen: ["Europa", "Azië", "Afrika", "Noord-Amerika", "Zuid-Amerika", "Oceanië", "Antarctica"], a: ["Verenigde Staten", "Canada", "Mexico", "Brazilië", "Argentinië", "Rusland", "China", "Australië", "Egypte"], b: ["India", "Japan", "Indonesië", "Thailand", "Saoedi-Arabië", "Turkije", "Marokko", "Nigeria", "Kenia", "Zuid-Afrika", "Peru", "Nieuw-Zeeland"] };
const DEELVAN = paar("Verenigde Staten=Noord-Amerika|Canada=Noord-Amerika|Mexico=Noord-Amerika|Brazilië=Zuid-Amerika|Argentinië=Zuid-Amerika|Suriname=Zuid-Amerika|Peru=Zuid-Amerika|China=Azië|India=Azië|Japan=Azië|Thailand=Azië|Indonesië=Azië|Egypte=Afrika|Marokko=Afrika|Nigeria=Afrika|Kenia=Afrika|Zuid-Afrika=Afrika|Australië=Oceanië|Nieuw-Zeeland=Oceanië|Spanje=Europa|Polen=Europa|Zweden=Europa");
const VLAG = {
  a: paar("Nederland=🇳🇱|België=🇧🇪|Duitsland=🇩🇪|Frankrijk=🇫🇷|Italië=🇮🇹|Turkije=🇹🇷|Suriname=🇸🇷"),
  b: paar("Nederland=🇳🇱|België=🇧🇪|Duitsland=🇩🇪|Frankrijk=🇫🇷|Italië=🇮🇹|Spanje=🇪🇸|Portugal=🇵🇹|Ierland=🇮🇪|Denemarken=🇩🇰|Noorwegen=🇳🇴|Zweden=🇸🇪|Finland=🇫🇮|Polen=🇵🇱|Oostenrijk=🇦🇹|Zwitserland=🇨🇭|Griekenland=🇬🇷|Turkije=🇹🇷|Oekraïne=🇺🇦"),
  c: paar("Verenigde Staten=🇺🇸|Canada=🇨🇦|Mexico=🇲🇽|Brazilië=🇧🇷|Argentinië=🇦🇷|Suriname=🇸🇷|Marokko=🇲🇦|Egypte=🇪🇬|Zuid-Afrika=🇿🇦|Kenia=🇰🇪|China=🇨🇳|Japan=🇯🇵|India=🇮🇳|Australië=🇦🇺|Nieuw-Zeeland=🇳🇿|Thailand=🇹🇭")
};
const LANDSCHAP = paar("berg=⛰️|eiland=🏝️|woestijn=🏜️|vulkaan=🌋|stad=🏙️|zee=🌊|brug=🌉|bos=🌲");
const DIER = [["giraf", "🦒", "Afrika", "Europa Azië Noordpool"], ["zebra", "🦓", "Afrika", "Europa Azië Noordpool"], ["gorilla", "🦍", "Afrika", "Europa Azië Noordpool"], ["panda", "🐼", "Azië", "Europa Afrika Noordpool"], ["tijger", "🐯", "Azië", "Europa Afrika Noordpool"], ["koala", "🐨", "Australië", "Europa Afrika Noordpool"], ["pinguïn", "🐧", "Zuidpool", "Europa Azië Noordpool"]];

/* ---------- vragen ---------- */
const tik = (l, ic, soort, kaart, set, x) => ({ l, ic, g() { const a = pick(set); return { key: `tk${kaart}${x && x.punt ? "p" : ""}-${a}`, cat: "Topo: " + soort, type: "kaart", kaart, ans: a, opts: set, ...x, text: `Tik op ${met(a)}.`, why: `Kijk, hier ligt ${met(a)}.` }; } });
const wie = (l, soort, kaart, set) => ({ l, ic: "kaart", g() { const a = pick(set), prov = kaart === "nl"; return kiesv(`wi${kaart}-${a}`, "Topo: " + soort, a, drie(set, a), `Dit is ${met(a)}.`, { text: prov ? "Welke provincie is dit?" : "Welk land is dit?", plaat: kaartje(kaart, a) }); } });
const vanTot = (l, ic, soort, set, vraag, why, om) => ({ l, ic, g() { let [a, b] = pick(set); if (om) [a, b] = [b, a]; return kiesv(`${om ? "om" : "va"}-${a}-${b}`, "Topo: " + soort, b, drie(set.map(x => x[om ? 0 : 1]), b), why(a, b), { text: vraag(a) }); } });
const hoofdstad = (l, set, soort) => vanTot(l, "stad", soort || "hoofdsteden", set, a => `Wat is de hoofdstad van ${met(a)}?`, (a, b) => `De hoofdstad van ${met(a)} is ${b}.`);
const inProv = l => vanTot(l, "stad", "steden", STAD, a => `In welke provincie ligt ${a}?`, (a, b) => `${a} ligt in ${b}.`);
const inDeel = l => vanTot(l, "wereld", "werelddelen", DEELVAN, a => `In welk werelddeel ${a === "Verenigde Staten" ? "liggen" : "ligt"} ${met(a)}?`, (a, b) => `${met(a).replace(/^./, c => c.toUpperCase())} ${a === "Verenigde Staten" ? "liggen" : "ligt"} in ${b}.`);
const vlag = (l, s) => ({ l, ic: "vlag", g() { const [n, v] = pick(VLAG[s]); return kiesv("vl" + n, "Topo: vlaggen", n, drie(VLAG[s].map(x => x[0]), n), `Dit is de vlag van ${met(n)}.`, { text: "Van welk land is deze vlag?", plaat: v }); } });
const WIND = ["noord", "noordoost", "oost", "zuidoost", "zuid", "zuidwest", "west", "noordwest"];
const roos = g => `<svg class="roos" viewBox="0 0 200 200" role="img" aria-label="Kompas"><circle cx="100" cy="100" r="92" fill="#fff" stroke="#2b1b4d" stroke-width="8"/>${WIND.map((_, i) => `<path d="M100 14v${i % 2 ? 8 : 16}" stroke="#2b1b4d" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 45} 100 100)"/>`).join("")}<text x="100" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#2b1b4d">${g ? "N" : ""}</text><g transform="rotate(${g} 100 100)"><path d="M100 34l20 72h-40z" fill="#e0383e"/><path d="M80 106h40l-20 46z" fill="#c9bce4"/></g><circle cx="100" cy="106" r="7" fill="#2b1b4d"/></svg>`;
const wind = (l, n) => ({ l, ic: "wind", g() { const i = ri(0, n - 1) * (8 / n), a = WIND[i], bij = n === 4 ? WIND.filter((_, j) => j % 2 === 0) : WIND; return kiesv("wr" + a, "Topo: windrichtingen", a, n === 4 ? bij.filter(x => x !== a) : drie(bij, a), n === 4 ? "Onthoud: nooit opstaan zonder wekker. Noord, oost, zuid, west." : `${a.length > 5 ? "Deze ligt tussen twee windrichtingen in. " : ""}Dit is ${a}.`, { text: "Naar welke kant wijst de rode pijl?", plaat: roos(i * 45) }); } });
const DORP = [["het huis", "🏠"], ["de boom", "🌳"], ["de school", "🏫"], ["de boot", "⛵"], ["de auto", "🚗"], ["de kerk", "⛪"], ["de fiets", "🚲"], ["de hond", "🐶"], ["de bloem", "🌸"]];
const plattegrond = (rij, n) => `<svg class="dorp" viewBox="0 0 ${n ? 350 : 300} 300" role="img" aria-label="Plattegrond">${rij.map((x, i) => `<rect x="${i % 3 * 100 + 4}" y="${Math.floor(i / 3) * 100 + 4}" width="92" height="92" rx="16" fill="${(i % 2) ? "#d9efc4" : "#c6e6ae"}"/><text x="${i % 3 * 100 + 50}" y="${Math.floor(i / 3) * 100 + 70}" text-anchor="middle" font-size="56">${x[1]}</text>`).join("")}${n ? `<path d="M325 24l14 44h-28z" fill="#e0383e"/><text x="325" y="96" text-anchor="middle" font-size="28" font-weight="800" fill="#2b1b4d">N</text>` : ""}</svg>`;
const buurt = (l, w) => ({ l, ic: "kaart", g() {
  const rij = shuffle(DORP), k = ri(0, 3), [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k]; let i; do i = ri(0, 8); while (i % 3 + dx < 0 || i % 3 + dx > 2 || Math.floor(i / 3) + dy < 0 || Math.floor(i / 3) + dy > 2);
  const a = rij[i + dx + dy * 3][1], om = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter(([x, y]) => (x !== dx || y !== dy) && i % 3 + x >= 0 && i % 3 + x < 3 && i + x + y * 3 >= 0 && i + x + y * 3 < 9).map(([x, y]) => rij[i + x + y * 3][1]), rest = drie(rij.map(x => x[1]).filter(x => x !== rij[i][1] && !om.includes(x)), a);
  return kiesv(`bu${w ? "w" : ""}${k}-${rij[i][0].split(" ")[1]}`, w ? "Topo: windrichtingen" : "Topo: plattegrond", a, [...om, ...rest].slice(0, 3), w ? ["Noord is naar boven op de kaart.", "Oost is naar rechts op de kaart.", "Zuid is naar beneden op de kaart.", "West is naar links op de kaart."][k] : ["Kijk in het vakje erboven.", "Kijk in het vakje rechts ernaast.", "Kijk in het vakje eronder.", "Kijk in het vakje links ernaast."][k],
    { text: w ? `Wat ligt ten ${WIND[k * 2]}en van ${rij[i][0]}?` : `Wat staat ${["boven", "rechts van", "onder", "links van"][k]} ${rij[i][0]}?`, plaat: plattegrond(rij, w), beeld: 1 });
} });
const land = (l, b) => ({ l, ic: "berg", g() { const [w, p] = pick(LANDSCHAP), f = drie(LANDSCHAP.map(x => x[b ? 1 : 0]), b ? p : w); return kiesv((b ? "lb" : "lw") + w, "Topo: landschap", b ? p : w, f, `Dit is een ${w}.`, b ? { text: `Zoek ${/^(eiland|bos)$/.test(w) ? "het" : "de"} ${w}.`, beeld: 1 } : { text: "Wat zie je hier?", plaat: p }); } });
const dier = l => ({ l, ic: "dier", g() { const [n, p, a, f] = pick(DIER); return kiesv("di" + n, "Topo: dieren", a, f.split(" "), a === "Zuidpool" ? "De pinguïn hoort bij de Zuidpool." : `De ${n} leeft in ${a}.`, { text: "Waar leeft dit dier in het wild?", plaat: p }); } });

const GROOT = ["Amsterdam", "Rotterdam", "Den Haag", "Utrecht", "Eindhoven", "Groningen"], P = { punt: 1 };
const TOPO = {
  3: [buurt("Wat staat waar?"), land("Zoek het plaatje", 1), wind("Windrichtingen", 4), tik("Nederland en de buren", "kaart", "landen", "eu", EU.buren),
    buurt("Plattegrond met wind", 1), dier("Waar leeft het dier?"), vlag("Vlaggen", "a"), tik("Meer landen", "kaart", "landen", "eu", EU.ruim)],
  4: [wind("Windrichtingen", 4), buurt("Plattegrond met wind", 1), land("Landschappen"), tik("Landen om ons heen", "kaart", "landen", "eu", EU.ruim),
    tik("Provincies in het noorden", "kaart", "provincies", "nl", PROV.noord), dier("Waar leeft het dier?"), vlag("Vlaggen", "a"), tik("Provincies in het zuiden", "kaart", "provincies", "nl", PROV.zuid)],
  5: [tik("Provincies in het noorden", "kaart", "provincies", "nl", PROV.noord), wind("Acht windrichtingen", 8), wie("Welke provincie?", "provincies", "nl", PROV.alle), tik("Provincies in het zuiden", "kaart", "provincies", "nl", PROV.zuid),
    tik("Grote steden", "stad", "steden", "nl", GROOT, P), hoofdstad("Hoofdsteden", HOOFD.nl, "hoofdsteden van provincies"), inProv("Stad en provincie"), tik("Zeeën en meren", "water", "wateren", "nl", ["Noordzee", "Waddenzee", "IJsselmeer", "Markermeer", "Westerschelde"], P)],
  6: [tik("Alle provincies", "kaart", "provincies", "nl", PROV.alle), hoofdstad("Hoofdsteden", HOOFD.nl, "hoofdsteden van provincies"), inProv("Stad en provincie"), tik("Hoofdsteden op de kaart", "stad", "steden", "nl", HOOFD.nl.map(x => x[1]), P),
    tik("Rivieren", "water", "wateren", "nl", ["Maas", "Waal", "IJssel", "Lek"], P), wie("Welke provincie?", "provincies", "nl", PROV.alle), vlag("Vlaggen", "b"), tik("Waddeneilanden", "water", "wateren", "nl", ["Texel", "Vlieland", "Terschelling", "Ameland", "Schiermonnikoog"], P)],
  7: [tik("West-Europa", "kaart", "landen", "eu", EU.west), hoofdstad("Hoofdsteden", HOOFD.euA), vlag("Vlaggen van Europa", "b"), tik("Noord-Europa", "kaart", "landen", "eu", EU.noord),
    tik("Zuid en Oost", "kaart", "landen", "eu", EU.oost), wie("Welk land?", "landen", "eu", EU.alle), hoofdstad("Meer hoofdsteden", HOOFD.euB), tik("Zeeën van Europa", "water", "wateren", "eu", ["Noordzee", "Oostzee", "Middellandse Zee", "Atlantische Oceaan", "Zwarte Zee"], P)],
  8: [tik("Werelddelen", "wereld", "werelddelen", "we", WE.delen), inDeel("Land en werelddeel"), vlag("Vlaggen van de wereld", "c"), tik("Landen van de wereld", "wereld", "landen", "we", WE.a),
    tik("Oceanen", "water", "wateren", "we", ["Atlantische Oceaan", "Grote Oceaan", "Indische Oceaan", "Noordelijke IJszee"], P), hoofdstad("Hoofdsteden", HOOFD.we), vlag("Alle vlaggen", "c"), tik("Meer landen", "wereld", "landen", "we", WE.b)]
};
TOPO[8][6] = vanTot("Van stad naar land", "stad", "hoofdsteden", HOOFD.we, a => `Van welk land is ${a} de hoofdstad?`, (a, b) => `De hoofdstad van ${met(b)} is ${a}.`, 1);

/* ---------- de kaart ---------- */
const kNaam = (kaart, v) => { if (kaart !== "we") return [v[0]]; return v[0].split("|"); };
function kVak(k, bs, pad, min) { // uitsnede rond een paar landen
  let x0 = Math.min(...bs.map(b => b[0])), y0 = Math.min(...bs.map(b => b[1])), x1 = Math.max(...bs.map(b => b[2])), y1 = Math.max(...bs.map(b => b[3]));
  const m = Math.max(x1 - x0, y1 - y0) * pad, w = Math.max(min, x1 - x0 + 2 * m), h = Math.max(min * .8, y1 - y0 + 2 * m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  x0 = Math.max(0, Math.min(k.w - w, cx - w / 2)); y0 = Math.max(0, Math.min(k.h - h, cy - h / 2)); return [Math.round(x0), Math.round(y0), Math.round(Math.min(k.w, w)), Math.round(Math.min(k.h, h))];
}
const kVlak = (v, kl, n) => `<path class="${kl}" d="${v[1]}"${n ? ` data-v="${n}"` : ""}/>`;
const kSoort = (v, o) => v[0][0] === "~" ? "ks-w" : v[0][0] === "!" ? "ks-b" : o ? "ks-o" : "ks-l";
function kaartje(kaart, a) { // kleine kaart met één gekleurde plek
  const k = KAART[kaart], zelf = k.v.filter(v => kNaam(kaart, v).includes(a)), b = kaart === "nl" ? [0, 90, k.w, k.h - 200] : kVak(k, zelf.map(v => v.slice(4)), .6, 330);
  return `<svg class="kaartje" viewBox="${b.join(" ")}" style="width:${Math.round(b[2] / b[3] * 150)}px" role="img" aria-label="Kaart">${k.v.map(v => zelf.includes(v) ? "" : kVlak(v, kSoort(v))).join("")}${zelf.map(v => kVlak(v, "ks-goed")).join("")}${k.v.filter(v => v[0][0] === "~").map(v => kVlak(v, "ks-w")).join("")}</svg>`;
}
function kaartGroot(q, ruimB, ruimH) {
  const k = KAART[q.kaart], vlak = v => !q.punt && kNaam(q.kaart, v).find(n => q.opts.includes(n)), mee = k.v.filter(vlak), b = q.vak = q.kaart === "eu" && !q.punt ? kVak(k, mee.map(v => v.slice(4)), .08, 300) : q.kaart === "nl" ? [0, 60, k.w, k.h - 110] : [0, 0, k.w, k.h];
  const s = Math.min(ruimB / b[2], ruimH / b[3]), r = q.punt ? b[2] * .016 : 0; q.schaal = s;
  return `<svg class="kaart${WE.delen.includes(q.ans) ? " delen" : ""}" viewBox="${b.join(" ")}" width="${Math.round(b[2] * s)}" height="${Math.round(b[3] * s)}" style="stroke-width:${1.6 / s}" role="img" aria-label="Kaart. Tik op de goede plek.">${k.v.map(v => { const n = vlak(v); return kVlak(v, kSoort(v, n), n); }).join("")}${q.punt ? k.l.map(([n, d]) => q.opts.includes(n) ? `<path class="ks-r" d="${d}" data-v="${n}" style="stroke-width:${6 / s}"/>` : `<path class="ks-r dun" d="${d}" style="stroke-width:${2 / s}"/>`).join("") : ""}${q.punt ? q.opts.filter(n => k.p[n]).map(n => `<circle class="ks-p" cx="${k.p[n][0]}" cy="${k.p[n][1]}" r="${Math.max(r, 9 / s)}" style="stroke-width:${3 / s}" data-v="${n}"/>`).join("") : ""}<g></g></svg>`;
}
const kMidden = (q, n) => { const k = KAART[q.kaart]; if (!q.punt) { const v = k.v.filter(v => kNaam(q.kaart, v).includes(n)).sort((a, b) => (b[6] - b[4]) * (b[7] - b[5]) - (a[6] - a[4]) * (a[7] - a[5]))[0]; return [v[2], v[3]]; } if (k.p[n]) return k.p[n]; const c = k.l.find(l => l[0] === n)[1].match(/^M(\d+) (\d+)l(.*)$/), d = c[3].match(/-?\d+/g).map(Number); let x = +c[1], y = +c[2]; for (let i = 0; i < d.length / 2 - 1; i += 2) { x += d[i]; y += d[i + 1]; } return [x, y]; };
function kaartTik(svg, q, doe) { // de aangetikte plek, of de dichtstbijzijnde als je er net naast zit
  svg.addEventListener("click", e => {
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / q.schaal + q.vak[0], y = (e.clientY - r.top) / q.schaal + q.vak[1], raak = e.target.getAttribute && e.target.getAttribute("data-v");
    const rivier = q.punt && KAART[q.kaart].l.some(l => q.opts.includes(l[0]));
    if (raak && !q.punt) return doe(raak);
    const af = rivier ? q.opts.map(n => { const p = svg.querySelector(`path[data-v="${n}"]`), L = p.getTotalLength(); let m = 1e9; for (let i = 0; i <= 80; i++) { const c = p.getPointAtLength(L * i / 80); m = Math.min(m, Math.hypot(c.x - x, c.y - y)); } return [m, n]; }) : q.opts.map(n => { const m = kMidden(q, n); return [Math.hypot(m[0] - x, m[1] - y), n]; });
    af.sort((a, b) => a[0] - b[0]); if (af[0][0] * q.schaal < (q.punt ? 44 : 30)) doe(af[0][1]);
  });
}
function kaartToon(svg, q, a) { // na het antwoord: de goede plek groen met de naam erbij, de foute rood
  const zet = (n, kl) => svg.querySelectorAll("[data-v]").forEach(e => { if (e.getAttribute("data-v") === n) e.classList.add(kl); }), f = 17 / q.schaal, b = q.vak;
  zet(q.ans, "ks-goed"); if (a !== q.ans) zet(a, "ks-fout");
  const [mx, my] = kMidden(q, q.ans);
  svg.querySelector("g").innerHTML = (q.kaart === "we" && !WE.delen.includes(q.ans) || q.punt ? `<circle cx="${mx}" cy="${my}" r="${20 / q.schaal}" fill="none" stroke="#1c9a50" stroke-width="${4 / q.schaal}"/>` : "") + [...new Set([q.ans, a])].map(n => { const [x, y] = kMidden(q, n), half = n.length * f * .3; return `<text x="${Math.max(b[0] + half, Math.min(b[0] + b[2] - half, x))}" y="${q.punt || q.kaart === "we" && !WE.delen.includes(n) ? y - f * 1.6 < b[1] + f ? y + f * 2.3 : y - f * 1.6 : y + f * .3}" font-size="${f}" stroke-width="${f * .25}">${n}</text>`; }).join("");
}
