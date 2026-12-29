"use strict";
// Eigen leerdoelen. Een doel is een trap: elke stap is [groep waar hij bij hoort, naam, bron]. Bij 8 van de 10 goed ga je een stap omhoog.
const keerX = (as, n) => ({ l: "", g() { const a = pick(as), om = ri(0, 1); return om ? num(`${n}x${a}`, `Tafel van ${n}`, `${n} × ${a} =`, a * n, `${n} × ${a} is hetzelfde als ${a} × ${n}. ${whyKeer(a, n)}`) : num(`${a}x${n}`, `Tafel van ${n}`, `${a} × ${n} =`, a * n, whyKeer(a, n)); } });
const TIEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], TAFELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25];
const tafelDoel = n => ({ id: "t" + n, naam: `Tafel van ${n}`, ic: "keer", vak: "r", tafel: n, st: [
  [4, "De makkelijke", keerX([1, 2, 3, 5, 10], n)], [4, "Alle keersommen", tafel("", n)], [4, "Welk getal mist?", mix("", keerX([4, 6, 7, 8, 9], n), welk("", n))],
  [5, "Deelsommen", deel("", n)], [5, "Meesterproef", mix("", keerX([6, 7, 8, 9, 11, 12], n), deel("", n), welk("", n))]] });
const DOELEN = [
  { id: "plus", naam: "Plussommen", ic: "plus", vak: "r", st: [[3, "Tot 10", plus("", 10)], [3, "Over de 10", plus("", 20, { b: 9, over: true })], [4, "Tot 100", plus("", 100, { b: 9, lo: 21 })], [4, "Grote sommen", plus("", 100, { bmin: 11 })], [5, "Rond tiental", rond("")], [6, "Tot 1000", plus("", 1000, { bmin: 21, lo: 200 })], [6, "Tot 10.000", plus("", 10000, { step: 50, lo: 1000 })], [7, "Met een komma", komma("", "+")]] },
  { id: "min", naam: "Minsommen", ic: "min", vak: "r", st: [[3, "Tot 10", min("", 10)], [3, "Terug over de 10", min("", 19, { b: 9, over: true, lo: 11 })], [4, "Tot 100", min("", 100, { b: 9, lo: 21 })], [4, "Grote sommen", min("", 100, { bmin: 11 })], [6, "Tot 1000", min("", 1000, { bmin: 21, lo: 200 })], [6, "Tot 10.000", min("", 10000, { step: 50, lo: 1000 })], [7, "Met een komma", komma("", "-")]] },
  { id: "klok", naam: "Klokkijken", ic: "klok", vak: "k", st: [[3, "Hele uren", lees("", HEEL)], [3, "Half", lees("", [0, 30, 30])], [4, "Kwart over en voor", lees("", KW)], [5, "5 en 10 voor of over", lees("", ROND)], [5, "Voor en over half", lees("", OMHALF)], [5, "Alles door elkaar", lees("", VIJF)]] },
  { id: "digi", naam: "Digitale klok", ic: "digi", vak: "k", st: [[3, "Hele uren", digitaal("", HEEL)], [4, "Heel en half", digitaal("", HALF)], [4, "Kwartieren", digitaal("", KWART)], [5, "Alle tijden", digitaal("", VIJF)]] },
  { id: "lijn", naam: "Getallenlijn", ic: "sprong", vak: "r", spel: "lijn", st: [3, 4, 5, 6, 7, 8].map((g, i) => [g, `Lijn ${i + 1}`, lijnBron(g)]) },
  { id: "deel", naam: "Deelsommen", ic: "deel", vak: "r", st: [[4, "Door 2, 5 en 10", deel("", 2, 5, 10)], [5, "Door 3, 4 en 6", deel("", 3, 4, 6)], [5, "Door 7, 8 en 9", deel("", 7, 8, 9)], [6, "Met tientallen", deelTien("")], [6, "Met rest", rest("")], [6, "Grote deelsommen", deelGroot("", 11, 25)], [8, "Heel groot", deelGroot("", 101, 299)]] },
  { id: "meet", naam: "Meter, dm en cm", ic: "maat", vak: "r", st: [[5, "Meten", maten("")]] },
  { id: "breuk", naam: "Breuken", ic: "taart", vak: "r", st: [[6, "Eén deel", breuk("", true)], [7, "Meer delen", breuk("", false)]] },
  { id: "proc", naam: "Procenten", ic: "procent", vak: "r", st: [[7, "10, 25 en 50", proc("", [10, 25, 50])], [7, "Meer procenten", proc("", [5, 10, 20, 25, 50, 75])], [8, "Korting", korting("")]] },
  { id: "woord", naam: "Woorden lezen", ic: "boek", vak: "l", st: [[3, "Korte woorden", woordje("", "a")], [3, "Kies het woord", plaatje("", "a")], [3, "Lastige woorden", woordje("", "b")], [4, "Nog lastiger", plaatje("", "b")], [5, "Lange woorden", plaatje("", "c")]] },
  { id: "bouw", naam: "Woorden bouwen", ic: "abc", vak: "l", spel: "bouw", st: [[3, "Korte woorden", bouwBron(3)], [4, "Langere woorden", bouwBron(4)], [5, "Lange woorden", bouwBron(5)], [6, "Heel lange woorden", bouwBron(6)], [7, "Lastige woorden", bouwBron(7)]] },
  { id: "hoor", naam: "Goed luisteren", ic: "oor", vak: "l", st: [[3, "Korte woorden", hoor("", "a")], [4, "Lijkt op elkaar", hoor("", "b")], [5, "Langere woorden", hoor("", "c")], [7, "Lastige woorden", hoor("", "d")]] },
  { id: "flits", naam: "Snel lezen", ic: "oog", vak: "l", st: [[4, "Flitswoorden", flits("", "b")], [5, "Langere woorden", flits("", "c")], [6, "Moeilijke woorden", flits("", "d")]] },
  { id: "zin", naam: "Zinnen afmaken", ic: "praat", vak: "l", st: [[3, "Korte zinnen", zin("", "a")], [5, "Langere zinnen", zin("", "b")], [6, "Want, maar of dus", zin("", "c")]] },
  { id: "wind", naam: "Windrichtingen", ic: "wind", vak: "t", st: [[3, "Noord, oost, zuid, west", wind("", 4)], [4, "Op de plattegrond", buurt("", 1)], [5, "Acht richtingen", wind("", 8)]] },
  { id: "prov", naam: "Provincies", ic: "kaart", vak: "t", st: [[4, "Het noorden", wie("", "provincies", "nl", PROV.noord)], [4, "Het zuiden", wie("", "provincies", "nl", PROV.zuid)], [5, "Alle twaalf", wie("", "provincies", "nl", PROV.alle)], [5, "Hoofdsteden", hoofdstad("", HOOFD.nl, "hoofdsteden van provincies")], [6, "Stad en provincie", inProv("")]] },
  { id: "vlag", naam: "Vlaggen", ic: "vlag", vak: "t", st: [[3, "De eerste vlaggen", vlag("", "a")], [6, "Europa", vlag("", "b")], [8, "De wereld", vlag("", "c")]] },
  { id: "euro", naam: "Europa", ic: "stad", vak: "t", st: [[6, "Landen in het westen", wie("", "landen", "eu", EU.west)], [7, "Alle landen", wie("", "landen", "eu", EU.alle)], [7, "Hoofdsteden", hoofdstad("", HOOFD.euA)], [7, "Meer hoofdsteden", hoofdstad("", HOOFD.euB)]] },
  { id: "wereld", naam: "De wereld", ic: "wereld", vak: "t", st: [[7, "Werelddelen", inDeel("")], [8, "Hoofdsteden", hoofdstad("", HOOFD.we)]] },
  { id: "tegen", naam: "Tegenstellingen", ic: "wissel", vak: "l", st: [[4, "Gewone woorden", tegen("", "a")], [6, "Moeilijke woorden", tegen("", "b")]] }
];
const doelVan = id => /^t\d+$/.test(id) && TAFELS.includes(+id.slice(1)) ? tafelDoel(+id.slice(1)) : DOELEN.find(d => d.id === id);
const weet = (k, a, n) => Math.max(...[`${a}x${n}`, `${n}x${a}`].map(s => k.stats[s] ? k.stats[s][2] >= 2 ? 3 : k.stats[s][2] > 0 ? 2 : 1 : 0)); // 0 nog niet, 1 lastig, 2 bijna, 3 weet ik
const tafelKlaar = (k, n) => TIEN.every(a => weet(k, a, n) === 3);
function doelStap(k, d) { // waar begint of staat dit kind? Wat het al kan slaan we over.
  const s = k.dl && k.dl[d.id]; if (s) return Math.min(s.s, d.st.length - 1);
  if (d.tafel) return tafelKlaar(k, d.tafel) ? 2 : 0;
  const i = d.st.findIndex(x => x[0] >= k[d.vak]); return i < 0 ? d.st.length - 1 : i;
}
const doelOk = (k, d) => !!(k.dl && k.dl[d.id] && k.dl[d.id].ok);
function doelKlaar(k, d, goed, n) { // na een potje: 1 = stap omhoog, 2 = doel gehaald, -1 = stap terug, 0 = blijven oefenen
  const i = doelStap(k, d), s = (k.dl || (k.dl = {}))[d.id] || (k.dl[d.id] = { s: i }); s.s = i;
  if (goed >= n * .8) { if (i < d.st.length - 1) { s.s++; return 1; } const eerst = !s.ok; s.ok = 1; return eerst ? 2 : 0; }
  if (goed < n * .5 && i > 0) { s.s--; return -1; }
  return 0;
}
