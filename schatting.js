"use strict";
// Het spel schat zelf wat een kind kan. Start: de groep. Daarna schuift de schatting per vak na elk antwoord een beetje.
// Een schatting van 5,0 betekent: gemiddeld groep 5. Een opgave van precies dat niveau gaat dan in ongeveer 8 van de 10 keer goed.
const KANS = (t, m) => 1 / (1 + Math.exp(-1.4 - 1.6 * (t - m)));
const schatting = (k, vak) => { const s = (k.sch || (k.sch = {}))[vak]; return s && s.g === k[vak] ? s : (k.sch[vak] = { t: k[vak], n: 0, g: k[vak] }); }; // groep met de hand gewijzigd: opnieuw beginnen
function schatBij(k, vak, moeilijk, goed) {
  const s = schatting(k, vak), stap = Math.max(.12, .5 / (1 + s.n / 20)); // eerst grote stappen, later kleine
  s.t = Math.round(Math.max(2.5, Math.min(8.9, s.t + stap * ((goed ? 1 : 0) - KANS(s.t, moeilijk)))) * 1000) / 1000; s.n++;
}
function schatGroep(k, vak) { // na een level: past een andere groep beter? 1 = omhoog, -1 = omlaag
  const s = schatting(k, vak), r = s.n < 25 ? 0 : s.t >= k[vak] + .8 && k[vak] < 8 ? 1 : s.t <= k[vak] - .9 && k[vak] > 3 ? -1 : 0;
  if (r) { k[vak] += r; s.g = k[vak]; s.n = 15; } // schatting blijft staan; eerst weer een paar levels kijken
  return r;
}
const levelMoeite = (g, i, n) => g - .5 + (i + .5) / n; // eerste level van een groep is makkelijker dan het laatste
const niveauTekst = (k, vak) => { const s = schatting(k, vak); if (s.n < 10) return "nog te weinig gespeeld"; const g = Math.round(s.t), r = s.t - g; return `${r < -.2 ? "begin" : r > .2 ? "eind" : "midden"} groep ${g}`; };
// Het spel kiest het doel: wat gaat het minst goed, op een stap die past bij de schatting?
function kiesDoel(k) {
  const tafels = k.r < 4 ? [] : (k.r < 5 ? [2, 10, 5, 3, 4] : [2, 5, 10, 3, 4, 6, 8, 7, 9].concat(k.r > 5 ? [11, 12] : [])).filter(n => !tafelKlaar(k, n)).map(tafelDoel);
  const vorig = k.vorigDoel && doelVan(k.vorigDoel);
  const rij = tafels.concat(DOELEN).filter(d => !doelOk(k, d)).map(d => {
    const i = doelStap(k, d), t = schatting(k, d.vak).t, g = d.st[i][0]; if (g > Math.max(k[d.vak], Math.floor(t + .5))) return null; // nog te moeilijk
    const r = d.tafel ? TIEN.map(a => weet(k, a, d.tafel)).filter(x => x).map(x => x > 1 ? "1" : "0").join("") : (k.rc || {})[d.st[i][2].g().cat] || "";
    const p = ((r.match(/1/g) || []).length + 5 * KANS(t, g)) / (r.length + 5); // wat we zagen, aangevuld met wat we verwachten
    return { d, p: p + (vorig && vorig.vak === d.vak ? .1 : 0) }; // liefst een ander vak dan de vorige keer
  }).filter(Boolean).sort((a, b) => a.p - b.p);
  return rij.length ? rij[0].d.id : null;
}
