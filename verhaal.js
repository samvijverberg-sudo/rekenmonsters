"use strict";
// Het verhaal: een storm blies alles voor het grote monsterfeest weg. In elke wereld krijg je iets terug.
const DING = [["appel", "appels", "🍎"], ["schelp", "schelpen", "🐚"], ["lampion", "lampions", "🏮"], ["ster", "sterren", "⭐"], ["brief", "brieven", "✉️"], ["boek", "boeken", "📕"], ["klokje", "klokjes", "⏰"], ["rugzak", "rugzakken", "🎒"], ["kaart", "kaarten", "🗺️"]];
const SCHAT = [["de taart", "🎂"], ["de slingers", "🎀"], ["de lampjes", "💡"], ["de muziek", "🎵"], ["de uitnodigingen", "💌"], ["het feestboek", "📖"], ["de ballonnen", "🎈"], ["de vlaggetjes", "🚩"], ["de wereldbol", "🌍"]];
const hoeveel = (n, d) => `${n} ${n === "1" ? d[0] : d[1]}`;

const BEGIN = [
  { t: "Morgen is het grote monsterfeest!", e: "🎈", wie: "me" },
  { t: "Maar o nee! Een storm blies alles weg. De taart, de slingers, de lampjes…", e: "💨", wie: "me" },
  { t: "De monsters hebben alles gevonden. Help jij ze, dan krijg je het terug!", e: "🎁", wie: "me" }
];
const LAND = [
  "Dit is Tikbos. Hier waaide de taart naartoe. Onderweg liggen overal appels!",
  "Dit is Borrelzee. De slingers zakten naar de bodem, tussen de schelpen.",
  "Dit is Vonkenberg. Hier zijn de lampjes. Pas op, het is er warm!",
  "Dit is Sterrenruim. De muziek zweeft hier rond tussen de sterren.",
  "Dit zijn de Letterduinen. De uitnodigingen liggen in het zand. Wie kan ze lezen?",
  "Dit is de Boekenberg. Hier ligt het feestboek, helemaal bovenaan!",
  "Dit is Klokkendal. De ballonnen hangen hier aan de grote toren!",
  "Dit is Kompasbaai. De vlaggetjes dreven hier met een bootje weg. Zoek jij de weg?",
  "Dit is Wolkenpas. De wereldbol rolde hier de berg op. Ga je mee op reis?"
];
const OPDRACHT = { // M = het monster, D = de dingen van deze wereld
  plus: "Ik heb D gevonden, en jij ook. Tel ze bij elkaar op, dan mogen ze mee naar het feest!",
  min: "Mmm, ik pak steeds D weg. Weet jij hoeveel er overblijven?",
  plusmin: "Er komen D bij en er gaan D weg. Ik raak de tel kwijt! Help jij?",
  keer: "Ik doe de D in zakjes, in elk zakje evenveel. Hoeveel zijn het er samen?",
  deel: "Iedereen op het feest krijgt evenveel D. Help jij eerlijk delen?",
  dubbel: "Ik zie alles dubbel! Of is het juist de helft? Reken jij het uit?",
  sprong: "Ik spring over de D. Waar kom ik terecht?",
  mist: "Oeps, ik heb een getal opgegeten! Weet jij welk getal het was?",
  procent: "Alles voor het feest is in de aanbieding. Hoeveel is het?",
  komma: "Ik weeg en meet alles heel precies. Reken je mee?",
  nullen: "Er komen steeds nullen bij. Dat worden veel D!",
  taart: "Ik snijd de taart in stukken. Welk deel krijgt iedereen?",
  maat: "Hoe lang moet de slinger zijn? Meet je mee?",
  tabel: "Ik heb een lijst en een kaart gemaakt. Kun jij zien wat waar hoort?",
  snel: "Ik ren naar het feest! Hoe snel ga ik?",
  alles: "Ik heb van alles door elkaar gegooid. Los jij het op?",
  klok: "Hoe laat is het? Ik wil niet te laat komen op het feest!",
  zet: "Mijn klok staat verkeerd! Zet jij hem goed, dan ben ik op tijd.",
  digi: "Mijn klok heeft alleen maar cijfers. Hoe laat is het?",
  abc: "De wind blies mijn woorden door elkaar. Lees jij ze voor mij?",
  oor: "Sst, luister goed! Welk woord fluister ik?",
  oog: "Mijn woorden zijn snel. Zie jij ze voorbijvliegen?",
  klank: "Er is een stukje van mijn woord weggewaaid. Wat hoort er?",
  rijm: "Ik maak een lied voor het feest. Rijm jij mee?",
  knip: "Ik klap de woorden in stukjes voor het feestlied. Klap je mee?",
  wissel: "Ik zeg altijd het omgekeerde. Snap jij mij?",
  raadsel: "Ik heb raadsels voor het feest. Kun jij ze oplossen?",
  praat: "Er zitten gaten in de uitnodiging. Welk woord past erin?",
  boek: "Ik heb een verhaal gevonden. Lees je het met mij?",
  kaart: "Ik ben verdwaald! Help jij mij met de kaart?",
  vlag: "Ik hang vlaggen op voor het feest. Weet jij van welk land ze zijn?",
  wind: "De wind draait steeds. Naar welke kant moet ik lopen?",
  stad: "Ik nodig monsters uit de stad uit. Weet jij waar ze wonen?",
  water: "Ik kom met mijn bootje naar het feest. Waar vaar ik nu?",
  wereld: "Er komen gasten van over de hele wereld. Waar komen ze vandaan?",
  dier: "De dieren komen ook naar het feest. Waar wonen ze?",
  berg: "Ik ben op reis geweest. Weet jij wat ik heb gezien?"
};
function scenes(i, l, w, nieuw) { // wat er vóór een level te zien is
  const d = DING[w], uit = nieuw ? [{ t: BEGIN.map(x => x.t).join(" "), e: BEGIN[1].e, wie: "me" }] : []; // het begin in één scherm
  if (i % 6 === 0 && !nieuw) uit.push({ t: LAND[w], e: d[2], wie: "me" });
  uit.push(l.boss ? { t: `Ha! Ik ben de baas hier. Ik heb ${SCHAT[w][0]}. Win van mij, dan geef ik alles terug!`, e: SCHAT[w][1], wie: "foe" }
    : l.mix ? { t: "Ik bewaak een schat! Weet jij alles nog? Dan is hij van jou.", e: "💎", wie: "foe" }
    : { t: OPDRACHT[levelIcoon(l, vakVan("l").w.includes(w) ? "l" : "r")].replace(/\bD\b/g, d[1]), e: d[2], wie: "foe" });
  return uit;
}
function slot(naam, l, w) { // na de eerste keer winnen
  if (!l.boss) return `${naam} geeft de ${DING[w][1]} terug en gaat mee naar het feest.`;
  const rij = VAKKEN.find(v => v.w.includes(w)).w, na = rij[rij.indexOf(w) + 1];
  return na == null ? `Je hebt ${SCHAT[w][0]} terug! ${w === 5 ? "Wat een lezer ben jij!" : w === 8 ? "Jij vindt overal de weg!" : "Nu kan het monsterfeest beginnen!"}` : `Je hebt ${SCHAT[w][0]} terug! Op naar ${WERELD[na]}.`;
}
// zinnetje bij een kale som; plaatjes alleen bij kleine getallen
function bijSom(q, w, plaatjes) {
  const d = DING[w], G = "([\\d.]+)", kies = (r, s) => (s || "").match(new RegExp("^" + r + "$")), n = x => +x.replace(/\./g, ""), e = (k, klas = "") => `<i class="${klas}">${`<b>${d[2]}</b>`.repeat(k)}</i>`;
  let m, t = "", p = "";
  if (q.type === "num" && !q.text && !q.html && q.post) {
    if ((m = kies(`${G} \\+ → = ${G}`, `${q.pre} → ${q.post}`))) { t = `Ik heb ${hoeveel(m[1], d)}. Ik wil er ${m[2]}. Hoeveel geef jij erbij?`; if (n(m[2]) <= 20) p = e(n(m[1])) + e(n(m[2]) - n(m[1]), "leeg"); }
    else if ((m = kies(`${G} × → = ${G}`, `${q.pre} → ${q.post}`))) t = `${m[2]} ${d[1]} in ${m[1]} ${m[1] === "1" ? "zakje" : "zakjes"}. Hoeveel in elk zakje?`;
    else if ((m = kies(`→ × ${G} = ${G}`, `${q.pre} → ${q.post}`.trim()))) t = `${m[2]} ${d[1]}, in elk zakje ${m[1]}. Hoeveel zakjes zijn dat?`;
  } else if (q.type === "num" && !q.text && !q.html) {
    if ((m = kies(`${G} \\+ ${G} =`, q.sum))) { t = `Ik heb ${hoeveel(m[1], d)} en jij hebt er ${m[2]}. Hoeveel samen?`; if (q.ans <= 20) p = e(n(m[1])) + e(n(m[2])); }
    else if ((m = kies(`${G} − ${G} =`, q.sum))) { t = `Er ${m[1] === "1" ? "ligt" : "liggen"} ${hoeveel(m[1], d)}. Ik pak er ${m[2]} weg. Hoeveel blijven er over?`; if (n(m[1]) <= 20) p = e(q.ans) + e(n(m[2]), "weg"); }
    else if ((m = kies(`${G} × ${G} =`, q.sum))) { t = `${m[1]} ${m[1] === "1" ? "zakje met" : "zakjes met elk"} ${hoeveel(m[2], d)}. Hoeveel ${d[1]} zijn dat?`; if (q.ans <= 20 && n(m[1]) <= 5 && q.ans > 0) p = e(n(m[2])).repeat(n(m[1])); }
    else if ((m = kies(`${G} : ${G} =`, q.sum))) t = `Ik verdeel ${hoeveel(m[1], d)} over ${m[2]} ${m[2] === "1" ? "bakje" : "bakjes"}. Hoeveel in elk bakje?`;
  } else if (q.type === "set" && (m = (q.text || "").match(/^Zet de klok op (.+)$/))) t = `Om ${m[1]} is er taart!`;
  return t ? { t, p: plaatjes ? p : "" } : null;
}
