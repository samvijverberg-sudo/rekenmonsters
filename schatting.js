"use strict";
// Het spel schat zelf wat een kind kan. Start: de groep. Daarna schuift de schatting per vak na elk antwoord een beetje.
// Een schatting van 5,0 betekent: gemiddeld groep 5. Een opgave van precies dat niveau gaat dan in ongeveer 8 van de 10 keer goed.
const KANS = (t, m) => 1 / (1 + Math.exp(-1.4 - 1.6 * (t - m)));
const schatting = (k, vak) => { const s = (k.sch || (k.sch = {}))[vak]; return s && s.g === k[vak] ? s : (k.sch[vak] = { t: k[vak], n: 0, g: k[vak] }); }; // groep met de hand gewijzigd: opnieuw beginnen
function schatBij(k, vak, moeilijk, goed) {
  const s = schatting(k, vak), stap = Math.max(.12, .5 / (1 + s.n / 20)); // eerst grote stappen, later kleine
  s.t = Math.round(Math.max(2.5, Math.min(8.9, s.t + stap * ((goed ? 1 : 0) - KANS(s.t, moeilijk)))) * 1000) / 1000; s.n++;
}
const plafond = (k, vak) => k.gr !== 3 ? 8 : vak === "k" ? 3 : 4; // wie in groep 3 zit krijgt geen halve uren, en in groep 4 een eigen kaart zonder keersommen (R3PLUS)
function schatGroep(k, vak) { // na een level: past een andere groep beter? 1 = omhoog, -1 = omlaag
  const s = schatting(k, vak), r = s.n < 25 ? 0 : s.t >= k[vak] + .8 && k[vak] < plafond(k, vak) ? 1 : s.t <= k[vak] - .9 && k[vak] > 3 ? -1 : 0;
  if (r) { k[vak] += r; s.g = k[vak]; s.n = 15; } // schatting blijft staan; eerst weer een paar levels kijken
  return r;
}
const levelMoeite = (g, i, n) => g - .5 + (i + .5) / n; // eerste level van een groep is makkelijker dan het laatste
const niveauTekst = (k, vak) => { const s = schatting(k, vak); if (s.n < 10) return "nog te weinig gespeeld"; const g = Math.round(s.t), r = s.t - g; return `${r < -.2 ? "begin" : r > .2 ? "eind" : "midden"} groep ${g}`; };
// Het spel kiest het doel: wat gaat het minst goed, op een stap die past bij de schatting?
function kiesDoel(k) {
  const tafels = k.r < 4 || k.gr === 3 ? [] : (k.r < 5 ? [2, 10, 5, 3, 4] : [2, 5, 10, 3, 4, 6, 8, 7, 9].concat(k.r > 5 ? [11, 12] : [])).filter(n => !tafelKlaar(k, n)).map(tafelDoel);
  const vorig = k.vorigDoel && doelVan(k.vorigDoel);
  const rij = tafels.concat(DOELEN).filter(d => !doelOk(k, d)).map(d => {
    const i = doelStap(k, d), t = schatting(k, d.vak).t, g = d.st[i][0]; if (g > Math.min(Math.max(k[d.vak], Math.floor(t + .5)), k.gr === 3 ? 3 : 8)) return null; // nog te moeilijk
    const r = d.tafel ? TIEN.map(a => weet(k, a, d.tafel)).filter(x => x).map(x => x > 1 ? "1" : "0").join("") : (k.rc || {})[d.st[i][2].g().cat] || "";
    const p = ((r.match(/1/g) || []).length + 5 * KANS(t, g)) / (r.length + 5); // wat we zagen, aangevuld met wat we verwachten
    return { d, p: p + (vorig && vorig.vak === d.vak ? .1 : 0) }; // liefst een ander vak dan de vorige keer
  }).filter(Boolean).sort((a, b) => a.p - b.p);
  return rij.length ? rij[0].d.id : null;
}

// Startopdracht: tien vragen die meebewegen met wat een kind laat zien. Daarna weten we in welke groep en bij welke wereld het begint.
const STARTN = 10, RASTER = Array.from({ length: 65 }, (_, i) => 2.5 + i / 10), STARTP = {};
function startPool(vak) { // alle onderdelen van groep 3 tot en met 8 met hun moeilijkheid; geen lange teksten
  if (!STARTP[vak]) { STARTP[vak] = []; for (let g = 3; g < 9; g++) { const lv = vakVan(vak).lv(g); lv.forEach((l, i) => { if (!l.boss && !l.mix && !l.src[0].tekst) STARTP[vak].push({ s: l.src[0], m: levelMoeite(g, i, lv.length) }); }); } }
  return STARTP[vak];
}
const startNieuw = (vak, g) => ({ vak, g, kans: RASTER.map(t => Math.exp(-Math.pow((t - g + .4) / (g < 5 ? .8 : 1.1), 2) / 2)), top: g - .8, nr: 0, al: {}, op: [], cat: "" });
const startSchat = s => { const som = s.kans.reduce((a, x) => a + x, 0); return RASTER.reduce((a, t, i) => a + t * s.kans[i], 0) / som; };
function startVraag(s) { // begint makkelijk en klimt pas na een goed antwoord, in kleine stapjes; nooit ver boven de eigen groep (groep 3 krijgt dus geen 50 + 40)
  const jong = s.g < 5, hoogst = s.g + (jong ? .15 : 1), doel = Math.min(startSchat(s) + .1, s.top + (s.nr ? jong ? s.nr < 3 ? 0 : .12 : .4 : 0), s.mis ? s.nu.m - .2 : 9), rij = startPool(s.vak).filter(x => !s.op.slice(-2).includes(x.s) && x.m <= hoogst).sort((a, b) => Math.abs(a.m - doel) - Math.abs(b.m - doel)).slice(0, jong ? 3 : 4);
  let x, q, i = 0; do { x = pick(rij); q = x.s.g(); if (s.g === 3 && s.vak === "r") q = opbouw(Array.from({ length: s.nr < 2 ? 15 : 4 }, () => x.s.g()))[0]; } while ((s.al[q.key] || q.cat === s.cat && i < 12) && ++i < 40); s.al[q.key] = 1;
  s.nu = { m: x.m, gok: q.type === "pick" ? 1 / q.opts.length : 0 }; s.op.push(x.s); s.cat = q.cat; s.nr++; return q;
}
function startBij(s, goed) { const { m, gok } = s.nu; s.mis = !goed; if (goed) s.top = Math.max(s.top, m); s.kans = s.kans.map((k, i) => { const p = gok + (1 - gok) * KANS(RASTER[i], m); return k * (goed ? p : 1 - p); }); }
function startKlaar(k, s) { // groep en eerste wereld kiezen, liever iets te makkelijk dan te moeilijk
  const t = startSchat(s), g = Math.max(3, Math.min(8, s.g + (s.g < 5 ? 0 : 1), Math.round(t - .1))), n = vakVan(s.vak).lv(g).length; let w = 0;
  while ((w + 1) * 6 < n && levelMoeite(g, (w + 1) * 6, n) <= t - .25 && s.g > 3) w++; // groep 3 begint altijd bij het eerste level: eerst succes, daarna gaat het vanzelf sneller
  k[s.vak] = g; (k.over || (k.over = {}))[s.vak.toUpperCase() + g] = w * 6; (k.st || (k.st = {}))[s.vak] = 1;
  (k.sch || (k.sch = {}))[s.vak] = { t: Math.round(Math.max(2.5, Math.min(8.9, t)) * 1000) / 1000, n: 15, g };
}
function startNodig(k, vak) { // 0 = een ouder vraagt erom; anders alleen zolang er nog geen level van dit vak gehaald is
  const st = (k.st || {})[vak]; if (st === 0) return true;
  return !st && (k.inst || {}).auto !== 0 && ![3, 4, 5, 6, 7, 8].some(g => Object.keys(k.maps[vak.toUpperCase() + g] || {}).length);
}
