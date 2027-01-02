"use strict";
{
const KEY = "rekenmonsters.v1", app = document.getElementById("app"), BON = 15, WINST = 60; // seconden Speelhal per verslagen monster
const geldig = d => d && typeof d === "object" && Array.isArray(d.kids) && d.kids.every(k => k.id && k.name && R[k.r] && K[k.k] && (k.l == null || L[k.l]) && k.maps && k.caught && k.stats && (k.mon !== "av" || Array.isArray(k.av)) && (k.mon == null || k.mon === "av" || MON[k.mon]) && k.days && Array.isArray(k.bon));
let db = { kids: [], stil: false };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (geldig(d)) db = d; } catch { }
const tijdTekst = s => s % 60 ? `${s} seconden` : s === 60 ? "1 minuut" : `${s / 60} minuten`;
const zorg = (o, k, v) => o[k] || (o[k] = v);
const bij = () => { delete db.pin; db.kids.forEach(k => { VAKKEN.forEach(v => { if (!k[v.id]) k[v.id] = k.r; }); if (!k.pad) k.pad = "r"; if (!k.log) k.log = []; if (k.pt == null) k.pt = 50; if (!k.hi) k.hi = {}; if (k.tot == null) k.tot = k.pt; if (k.sl == null) { k.sl = Math.min(3, Object.keys(k.caught).filter(i => i > 2).length); k.niv = {}; } if (k.sec == null) { k.sec = WINST; k.win = WINST; k.per = 0; } if (!k.w60) { k.w60 = 1; if (k.win === 30) k.win = WINST; } if (!k.gr) { k.gr = k.l; if (k.gr === 3) VAKKEN.forEach(v => { if ((k.st || {})[v.id] === 1 && k[v.id] > 3) { k[v.id] = 3; k.st[v.id] = 0; } }); } if (!k.w38) { // de echte groep staat nog in een vak zonder startopdracht en zonder gehaalde levels; groep 3 mag niet in de tafels of halve uren zitten
    k.w38 = 1; const v = ["t", "l", "k", "r"].find(p => (k.st || {})[p] !== 1 && !Object.keys(k.maps).some(m => m[0] === p.toUpperCase() && Object.keys(k.maps[m]).length)); if (v && k[v] === 3) k.gr = 3;
    if (k.gr === 3) ["r", "k"].forEach(p => { if (k[p] > 3) k[p] = 3; }); }
    if (!k.w39) { k.w39 = 1; if (k.gr === 3) { k.over = {}; VAKKEN.forEach(v => { if (v.id !== "t" && k[v.id] > 3) k[v.id] = 3; }); k.sch = {}; } } /* groep 3 opnieuw vanaf het eerste level dat nog niet gehaald is */ apart(k); if (!k.w44) { k.w44 = 1; k.pt += (k.sl || 0) * 50; k.tot += (k.sl || 0) * 50; k.sl = 0; Object.keys(k.niv).forEach(id => { k.niv[id] = { nu: k.niv[id].nu, p: 0 }; }); } /* sleutels zijn vervallen: 50 punten per stuk; niveaus haal je nu in het spel zelf */ /* de eerste startopdracht (v36) zette groep 3 te hoog: eenmalig opnieuw */ }); }; // oudere gegevens aanvullen
// Vroeger zaten rekenen en klok in één kaart (sleutel "5-5"). Wat gehaald is, gaat mee naar de losse vakken.
function apart(k) {
  Object.keys(k.maps).filter(s => s.includes("-")).forEach(s => {
    const [r, kl] = s.split("-");
    Object.keys(k.maps[s]).forEach(i => {
      const j = i % 6, w = Math.floor(i / 6); if (j === 5) return; // bazen haal je opnieuw
      const v = j % 2 ? "k" : "r", nr = j % 2 ? w * 2 + (j - 1) / 2 : w * 3 + j / 2, p = Math.floor(nr / 4) * 6 + nr % 4, g = v === "k" ? kl : r, m = k.maps[v.toUpperCase() + g] || (k.maps[v.toUpperCase() + g] = {});
      m[p] = Math.max(m[p] || 0, k.maps[s][i]); if (+k[v] === +g && !k.caught[mon(p, v)]) k.caught[mon(p, v)] = 1;
    });
    delete k.maps[s];
  });
}
const wereldVan = (i, pad) => vakVan(pad).w[Math.floor(i / 6)], mon = (i, pad = kid.pad) => 3 + wereldVan(i, pad) * 6 + i % 6, wereld = i => wereldVan(i, kid.pad);
bij();
if (!db.proef2) { db.proef2 = 1; db.kids.forEach(k => { if (/^pap(p?a)?$/i.test(k.name.trim())) zorg(k, "inst", {}).proef = 1; }); } // eenmalig: speler Papa mag alles uitproberen, uit te zetten bij Voor ouders
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast("Opslaan lukt niet op dit toestel"); } };
let kid = null, F = null, form = null;
// Wat ouders aan of uit zetten (k.inst). Staat er niets, dan is alles aan.
const mag = (k, wat, id) => { const i = (k.inst || {})[wat]; return id == null ? i !== 0 : !i || i[id] !== 0; };
const proef = k => !!(k.inst || {}).proef; // uitproberen: alle levels en spelletjes open, zonder dat er speeltijd af gaat
const vakkenVan = k => { const v = VAKKEN.filter(x => mag(k, "vak", x.id)); return v.length ? v : VAKKEN; };
const halRest = k => { const m = (k.inst || {}).max; return m ? Math.max(0, m * 60 - (vandaag(k).hal || 0)) : 1e9; }; // seconden Speelhal die vandaag nog mogen
const halNu = k => proef(k) ? 300 : Math.min(k.sec, halRest(k));
const kaart = (k, pad = k.pad) => zorg(k.maps, pad.toUpperCase() + k[pad], {});
const nuLevel = () => { const m = kaart(kid), lv = lijst(kid), van = (kid.over || {})[kid.pad.toUpperCase() + kid[kid.pad]] || 0, i = lv.findIndex((_, j) => j >= van && !m[j]); return i < 0 ? lv.findIndex((_, j) => !m[j]) : i; }; // na de startopdracht begin je soms een wereld verder; wat je oversloeg blijft open
const LV = {}; // de levels per groep; wat in een leerspel past speel je als leerspel (ook de schat), het eerste level en de baas zijn altijd een gevecht
const lijst = (k, pad = k.pad) => { const jong = k.gr === 3 && (pad === "t" || pad === "r" && k.r === 4), s = pad + k[pad] + (jong ? "j" : ""); return LV[s] || (LV[s] = metSpel(jong && pad === "r" ? vakLevels(R3PLUS) : vakVan(pad).lv(k[pad]), pad, jong && pad === "t")); }; // jong: geen spelletjes met woordbordjes, want in het gewone level wordt elk antwoord voorgelezen
function metSpel(lv, pad, jong) {
  if (jong) return lv;
  const rond = LEER.filter(x => !x.pad).map(x => x.id); let nr = VAKKEN.findIndex(v => v.id === pad) * 2;
  const past = s => { let ok = 0; for (let i = 0; i < 40; i++) if (pastLes(s.g())) ok++; return ok > 36; };
  for (let w = 0; w < lv.length / 6; w++) for (const j of [1, 3, 4, 2]) { const l = lv[w * 6 + j]; if (l.src[0].tekst || (l.mix ? l.src.filter(past).length < 2 : !past(l.src[0]))) continue; l.spel = pad === "l" && /klank/.test(l.l) ? "bouw" : pad === "r" && w === 1 && j === 4 ? "lijn" : rond[nr++ % rond.length]; }
  return lv;
}
const DPAK = DEEL.length - 1; // laatste tabblad: kostuums, op punten
function verdien(n) { // punten erbij; geeft tekst over een nieuw of het volgende kostuum
  const d = DEEL[DPAK][2], voor = kid.tot; kid.pt += n; kid.tot += n;
  const i = d.reduce((a, x, j) => x > voor && x <= kid.tot ? j : a, 0), v = d.findIndex(x => x > kid.tot);
  return i ? `Nieuw kostuum: ${PAK[i]}!` : v > 0 ? `Nog ${d[v] - kid.tot} punten tot ${PAK[v]}.` : "";
}
const spelOpen = x => proef(kid) || gevangen(kid) >= x.nodig;
const heeft = (deel, i) => proef(kid) || (deel === DPAK ? kid.tot : gevangen(kid)) >= DEEL[deel][2][i];
const duur = s => s < 100 ? `${s} sec` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ""}`;
const ik = k => k.mon === "av" ? monster(k.av) : monster(k.mon, k.caught[k.mon] > 1), gevangen = k => Object.keys(k.caught).filter(i => i > 2).length;
const vandaag = k => zorg(k.days, dag(), { n: 0, ok: 0, min: 0 });
const show = (h, grond) => { app.innerHTML = h; document.body.classList.toggle("geenhal", !!kid && !mag(kid, "hal")); document.body.classList.toggle("klein", !!klein()); if (/^<div class="full res"/.test(h)) passend(); document.body.style.background = grond || ""; scrollTo(0, 0); }; // grond: kleur onder het scherm, want oude iPads laten daar soms een strook vrij
function passend() { // een uitslag past altijd op één scherm: winst in een rijtje, naast het monster, en zo nodig iets kleiner
  const m = app.querySelector(".res .mid"), p = m && m.querySelector(".panel"); if (!p) return;
  let w = p.querySelector(".winst"); if (!w) { const x = [...p.querySelectorAll(".plus")]; if (x.length) { w = document.createElement("div"); w.className = "winst"; const na = p.querySelector(".stars") || p.querySelector("h1"); p.insertBefore(w, na.nextSibling); x.forEach(e => w.appendChild(e)); } }
  const vol = app.querySelector(".res"), c = getComputedStyle(vol), ruim = innerHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); vol.style.minHeight = innerHeight + "px";
  p.style.zoom = 1; const hoog = () => m.getBoundingClientRect().height > ruim, rij = [...p.querySelectorAll(".tdl.mis .log")]; if (innerHeight < 500 || innerWidth < 600) while (rij.length > 1 && hoog()) rij.pop().remove(); // op een telefoon minder regels
  for (let z = .96; z > .5 && hoog(); z -= .04) p.style.zoom = z;
}
const GROND = ["#478f3c", "#dcb562", "#5a1d33", "#8469ba", "#c98537", "#c4d9ec", "#6fa457", "#e4c47c", "#64ab54"], LILA = "#f6f2fd", terug = (a, t = "Terug") => `<button class="b w s terug" data-a="${a}">${ic("terug")}${t}</button>`;
function toast(t) { const oud = document.querySelector(".toast"); if (oud) oud.remove(); const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; if (hulp() && !F) zegt(t); document.body.append(e); setTimeout(() => e.remove(), 2600); }

/* voorlezen met eigen geluidsbestanden (stemspeler.js); een leeswoord zonder geluid flitst in beeld */
const stem = w => w ? !!stemWoord(w) : STEMSET.size > 0;
function zegt(t, stilte) { stemStop(); if (!stilte) stemSpeel(stemRij(t)); }
function zegWoord(w, eens) { const s = stemWoord(w); stemStop(); stemSpeel(eens ? [s] : [s, "", "", "", s]); } // een los woord klinkt twee keer
function flitsen(w) { const e = document.getElementById("flits"); if (!e) return; clearTimeout(flitsen.t); e.textContent = w; e.classList.remove("weg"); flitsen.t = setTimeout(() => e.classList.add("weg"), 700 + w.length * 90); }

/* voorleeshulp: in groep 3 leest de app opdrachten en knoppen vanzelf voor; verder alleen na een tik op de luidspreker */
const uitspraak = t => String(t).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/×/g, " keer ").replace(/−/g, " min ").replace(/\+/g, " plus ").replace(/=/g, " is ").replace(/(\d+)\/(\d+)/g, (_, t, n) => `${t} ${{ 2: "tweede", 3: "derde", 4: "vierde", 5: "vijfde", 6: "zesde", 8: "achtste", 10: "tiende" }[n] || "gedeeld door " + n}`).replace(/\bkm\b/g, "kilometer").replace(/\bcm\b/g, "centimeter").replace(/\bdm\b/g, "decimeter").replace(/(\d|\bis|hoeveel) m\b/g, "$1 meter").replace(/kolom (ma|di|wo|do|vr)\b/g, (_, d) => "kolom " + { ma: "maandag", di: "dinsdag", wo: "woensdag", do: "donderdag", vr: "vrijdag" }[d]).replace(/(\d):(\d\d)/g, (_, u, m) => m === "00" ? u + " uur" : `${u} uur ${+m}`).replace(/(\d) : (\d)/g, "$1 gedeeld door $2").replace(/%/g, " procent").replace(/\s+/g, " ").trim();
const hulp = () => { const v = kid && (kid.inst || {}).lees; return !db.stil && kid && stem() && v !== 0 && (v === 1 || kid.gr === 3 || VAKKEN.some(x => kid[x.id] === 3)); };
const leesbaar = q => !/^Lezen/.test(q.cat) || /zinnen|teksten|betekenis|uitdruk|tegenstel|verbinding/.test(q.cat); // hier mag alles voorgelezen worden; bij woorden en klanken zou dat het antwoord verklappen
const zelfLezen = q => !!q.lees && !zacht(); // begrijpend lezen vanaf groep 4: het kind moet het verhaal zelf lezen, dus niets voorlezen, ook de vraag niet
const helemaal = q => kid && !zacht() && /^Lezen/.test(q.cat) ? opdracht(q) : [opdracht(q), leesbaar(q) && (q.zin || /^Lezen: tegen/.test(q.cat) && q.groot), leesbaar(q) && q.type === "pick" && !q.beeld && q.opts.join(". ")].filter(Boolean).join(". ");
const zacht = () => !!kid && kid.gr === 3; // groep 3: korte levels, plaatjes erbij, makkelijker na een fout, en altijd een beloning
const klein = () => hulp() && (kid.gr === 3 || kid.l === 3); // kan nog niet lezen: plaatjes en stem in plaats van tekst
const leesVoor = t => { if (stem()) zegt(uitspraak(t)); };
function opdracht(q) { // de vraag zelf; bij lezen nooit het woord dat het kind moet lezen
  if (/^Lezen/.test(q.cat)) return q.text || "";
  return [q.vh && q.vh.t, q.text, q.type === "num" ? q.post ? `${q.pre} hoeveel ${q.post}.` : (q.sum || "").replace(/,\s*$/, ", en dan?") : ""].filter(Boolean).join(" ");
}

/* meekijken: na elk level gaat een samenvatting naar de telefoon van de ouder, alleen als deze iPad gekoppeld is */
const api = (m, pad, body) => { const o = { method: m, headers: { Authorization: "Bearer " + db.kop } }; if (body) { o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(body); } return fetch(API + pad, o); };
function meld(k) {
  if (!db.kop) return Promise.resolve();
  k.vuil = Date.now(); const nr = k.vuil; save(); const days = {}; Object.keys(k.days).sort().slice(-14).forEach(d => { days[d] = k.days[d]; });
  const vk = {}; vakkenVan(k).forEach(v => { const l = lijst(k, v.id), m = kaart(k, v.id); vk[v.id] = vakWeek(k, v.id).concat(l.filter((_, i) => m[i]).length, l.length); });
  return api("PUT", "/stand", { vk, sec: k.sec, wm: k.wm || 0, we: k.we || 0, b: (k.inst || {}).bonus || "auto", bn: bonusVak(k) || "", id: k.id, name: k.name, r: k.r, k: k.k, l: k.l, min: k.min, pt: k.pt, gevangen: gevangen(k), mon: k.mon, av: k.av, goud: k.caught[k.mon] > 1, cats: k.cats, days, log: k.log.slice(-30), ct: db.slotT || 0, ca: db.kwijt || 0 })
    .then(a => { if (a.ok && k.vuil === nr) { k.vuil = 0; save(); } if (a.status === 401) { delete db.kop; delete db.mee; save(); } return a.ok ? a.json() : {}; })
    .then(d => wensIn(k, d.wens)).catch(() => { }); // geen internet: later opnieuw
}
// Wat de ouder op de telefoon koos: een vak met extra tijd (b), en speeltijd erbij of eraf (m: alles opgeteld, dus dubbel verwerken kan niet).
function wensIn(k, w) {
  if (!w || kid === k && app.querySelector(".veld")) return; // midden in een spel telt de klok nog: straks
  const vak = w.b && w.t > (k.wt || 0), tijd = Number.isInteger(w.m) && w.mt > (k.wmt || 0) ? w.m - (w.e === k.we ? k.wm || 0 : 0) : 0; if (w.mt > (k.wmt || 0)) { k.wmt = w.mt; k.wm = w.m; k.we = w.e; }
  if (vak) { k.wt = w.t; zetBonus(k, w.b); } if (tijd) { const d = vandaag(k), n = Math.max(-k.sec, tijd); k.sec += n; d.hal = (d.hal || 0) - n; k.xm = (k.xm || 0) + n; } if (!vak && !tijd) return; save();
  if (tijd) meld(k); if (kid !== k && kid || form) return; // iemand anders speelt
  if (!kid) { if (app.querySelector(".who")) start(); return; }
  const y = scrollY, extra = k.xm; if (app.querySelector(".trail")) { kaartScherm(); scrollTo(0, y); } else if (app.querySelector('.hal,.res [data-a="extra-vraag"]')) { hal(); scrollTo(0, y); }
  if (extra) meldTijd();
}
function meldTijd() { // pas als het kind zelf kijkt, en niet midden in een level
  if (!kid || !kid.xm || F || app.querySelector(".veld,.wlk")) return; const n = kid.xm; kid.xm = 0; save(); toast(n > 0 ? "Je krijgt extra speeltijd!" : "Je speeltijd is aangepast."); const e = document.querySelector(".toast"); if (e) e.insertAdjacentHTML("beforeend", ` <b>${n > 0 ? "+" : "−"} ${duur(Math.abs(n))}</b>`); if (n > 0) toon([[523, 0, .1], [659, .1, .1], [784, .2, .25]]);
}
const haalWens = () => { if (!db.kop || document.hidden || app.querySelector(".veld")) return; (kid ? [kid] : db.kids).forEach(k => { if (k.mon != null) api("GET", "/wens?id=" + k.id).then(a => a.ok ? a.json() : {}).then(d => wensIn(k, d.wens)).catch(() => { }); }); if (kid) meldTijd(); };
setInterval(haalWens, 30000); document.addEventListener("visibilitychange", haalWens);
/* bonusvak: een vak dat blijft liggen geeft 1 minuut extra. Vanzelf, of door de ouder gekozen (inst.bonus: vak of "uit"). */
const VAKBON = 60, zetBonus = (k, b) => { const s = zorg(k, "inst", {}); if (b === "auto") delete s.bonus; else s.bonus = b; };
function sindsVan(k) { // hoeveel gewonnen levels geleden elk vak voor het laatst gewonnen is
  if (!k.sinds) { const n = {}; VAKKEN.forEach(v => { n[v.id] = Object.entries(k.cats || {}).filter(c => v.cat(c[0])).reduce((a, c) => a + c[1][0], 0); }); const mx = Math.max(...Object.values(n)); k.sinds = {}; VAKKEN.forEach(v => { k.sinds[v.id] = mx >= 20 && n[v.id] < mx / 3 ? 3 + (1 - n[v.id] / mx) : 0; }); }
  return k.sinds;
}
function bonusVak(k) {
  const w = (k.inst || {}).bonus, V = vakkenVan(k).filter(v => { const m = kaart(k, v.id); return lijst(k, v.id).some((_, i) => !m[i]); }); if (w === "uit") return null; if (V.some(v => v.id === w)) return w;
  const s = sindsVan(k), v = V.slice().sort((a, b) => s[b.id] - s[a.id])[0]; return V.length > 1 && s[v.id] >= 3 ? v.id : null;
}
const sindsTel = (k, vak) => { const s = sindsVan(k); VAKKEN.forEach(v => { s[v.id] = v.id === vak ? 0 : s[v.id] + 1; }); };
const bonusZeg = { r: " Doe je nu rekenen, dan krijg je een minuut extra!", k: " Doe je nu klokkijken, dan krijg je een minuut extra!", l: " Doe je nu taal, dan krijg je een minuut extra!", t: " Doe je nu topografie, dan krijg je een minuut extra!" };
const bonusAnder = () => { const b = bonusVak(kid); return b && b !== kid.pad ? b : null; };
const inhalen = () => db.kids.forEach(k => { if (k.vuil && k.mon != null) meld(k); });
addEventListener("online", inhalen);

/* geluid */
let ac;
function toon(ns, type = "triangle") {
  if (db.stil) return;
  try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); ns.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.13, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d); }); } catch { }
}
const rustig = matchMedia("(prefers-reduced-motion:reduce)");
const beweeg = (e, k, o) => rustig.matches || !e || !e.animate ? null : e.animate(k, o);
function confetti() { if (rustig.matches || !document.body.animate) return; for (let i = 0; i < 36; i++) { const e = document.createElement("i"); e.className = "cf"; e.style.left = ri(0, 100) + "vw"; e.style.background = pick(["#ffc928", "#ef4d5a", "#3fb4ee", "#7ccb4a", "#9a6be0"]); document.body.append(e); e.animate([{ transform: "none" }, { transform: `translate(${ri(-90, 90)}px,110vh) rotate(${ri(300, 900)}deg)` }], { duration: ri(1500, 3000), delay: ri(0, 400), easing: "ease-in" }).onfinish = () => e.remove(); } }

/* ---------- start ---------- */
function start() {
  kid = null; F = null;
  if (!db.kids.length) return nieuw();
  show(`<div class="full">${decor(0)}<div class="mid"><h1>Wie speelt er?</h1>${/^test\./.test(location.hostname) ? `<p class="tipv">Dit is de testversie</p>` : ""}<div class="who">${db.kids.map((k, i) => `<button data-a="speel" data-v="${i}">${k.mon == null ? `<span class="dark">${monster(0)}</span>` : ik(k)}${esc(k.name)}<small>${duur(k.sec)} Speelhal</small></button>`).join("")}</div><div class="row"><button class="b w s" data-a="nieuw">${ic("nieuw")}Nieuwe speler</button><button class="b w s" data-a="filmpje">${ic("speel")}Filmpje</button><button class="b w s" data-a="ouder">${ic("grafiek")}Voor ouders</button></div></div></div>`, GROND[0]);
}
function nieuw(k) { // k: speler die vanaf het monster maken terugkomt om naam of groep te wijzigen
  k = k && k.id ? k : null; form = { groep: k ? k.r : 0, k };
  show(`<div class="full">${decor(0)}${db.kids.length ? terug("start") : ""}<div class="mid"><h1>Leermonsters</h1><div class="who">${[0, 1, 2].map(i => `<div style="width:min(130px,25vw)">${monster(i)}</div>`).join("")}</div>${db.kids.length ? "" : `<div class="row"><button class="b w s" data-a="filmpje">${ic("speel")}Bekijk het filmpje</button><button class="b w s" data-a="filmpje" data-v="ouders">${ic("speel")}Voor ouders</button></div>`}<div class="panel"><label class="fld" style="width:min(320px,100%);font-size:20px;font-weight:800;color:var(--ink)">Hoe heet je?<input id="f-name" value="${k ? esc(k.name) : ""}" maxlength="20" autocomplete="off"></label><div><b>In welke groep zit je?</b><div class="kz">${[3, 4, 5, 6, 7, 8].map(g => `<button data-a="groep" data-v="${g}" class="${form.groep === g ? "on" : ""}">${g}</button>`).join("")}</div></div><div class="row"><button class="b" data-a="maak">${ic("speel")}Spelen!</button></div></div></div></div>`, GROND[0]);
}

/* ---------- eigen monster ontwerpen ---------- */
function maker(tab = 0) {
  const eerst = kid.mon == null, av = maker.av = maker.av || (kid.av ? [...kid.av] : [ri(0, 7), ri(0, 4), 0, ri(1, 6), ri(0, 3), ri(0, 3), 0]), d = DEEL[tab], y = scrollY; maker.tab = tab;
  show(`<div class="full">${decor(0)}${terug("maker-terug")}<div class="mid"><h1>${eerst ? "Maak je eigen monster" : "Jouw monster"}</h1><div class="zelf">${monster(av)}</div><div class="panel"><div class="kz">${DEEL.map((x, i) => `<button data-a="deel" data-v="${i}" class="${i === tab ? "on" : ""}" style="font-size:17px">${x[0]}</button>`).join("")}</div><div class="var">${d[1].map((_, i) => { const p = [...av]; p[tab] = i; const dicht = !heeft(tab, i); return `<button data-a="kiesdeel" data-v="${i}" class="${av[tab] === i ? "on" : ""} ${dicht ? tab === DPAK ? "nog" : "dark" : ""}" aria-label="${d[0]} ${i + 1}">${monster(p)}${dicht ? `<small>${tab === DPAK ? d[2][i] + " punten" : "Vang " + d[2][i]}</small>` : ""}</button>`; }).join("")}</div>${tab === DPAK ? `<p>Je hebt in totaal ${kid.tot} punten verdiend. Kostuums krijg je gratis: punten uitgeven in de Speelhal telt niet mee.</p>` : ""}<div class="row"><button class="b w" data-a="verras">${ic("verras")}Verras me</button><button class="b" data-a="klaar">${ic("speel")}${eerst ? "Klaar, spelen!" : "Opslaan"}</button></div></div></div></div>`, GROND[0]);
  scrollTo(0, y); if (eerst && klein() && !maker.zei) { maker.zei = 1; zegt("Maak je eigen monster."); }
}

/* ---------- kaart ---------- */
let vanaf = "kaart"; // waar Speeltijd naar terug gaat
const kop = (terug, titel) => `<header class="top"><button class="t" data-a="${terug}">${ic("terug")}Terug</button><b style="flex:1">${titel}</b>${kid ? `<button class="t m" data-a="hal" aria-label="Speelhal: ${duur(kid.sec)}">${ic("tijd")}${duur(kid.sec)}</button>` : ""}</header>`;
function kaartScherm() {
  if (kid.mon == null) return maker();
  vanaf = "kaart"; if (!vakkenVan(kid).some(v => v.id === kid.pad)) kid.pad = vakkenVan(kid)[0].id;
  const lv = lijst(kid), m = kaart(kid), nu = nuLevel();
  const X = [22, 54, 80, 66, 34, 60], Y = [13, 23, 37, 53, 64, 82];
  show(`<header class="top"><button class="t" data-a="start" aria-label="Terug">${ic("terug")}<em>Terug</em></button><button class="nm" data-a="start" aria-label="Andere speler">${ik(kid)}<span>${esc(kid.name)}</span></button><button class="t" data-a="dex" aria-label="Monsters">${ic("monsters")}<em>Monsters</em></button><button class="t" data-a="oefen" aria-label="Arena">${ic("arena")}<em>Arena</em></button><button class="t m" data-a="hal" aria-label="Speelhal: ${duur(kid.sec)}">${ic("tijd")}${duur(kid.sec)}</button></header><nav class="tabs">${vakkenVan(kid).map(v => `<button data-a="pad" data-v="${v.id}" class="${kid.pad === v.id ? "on" : ""}">${ic(v.ic)}<span>${v.naam}</span>${bonusVak(kid) === v.id ? `<em class="bt">+1</em>` : ""}</button>`).join("")}<button data-a="hal">${ic("speelhal")}<span>Speelhal</span></button></nav>` + vakVan(kid.pad).w.map((nr, w) => `<section class="world">${decor(nr)}<div class="trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${X.map((x, i) => `${x} ${Y[i]}`).join("L")}" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="1 17" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>${lv.slice(w * 6, w * 6 + 6).map((l, j) => { const i = w * 6 + j, open = proef(kid) || nu < 0 || i <= nu || m[i], c = kid.caught[mon(i)]; return `<button class="nd ${l.boss ? "boss" : ""} ${open ? "" : "lock"} ${i === nu ? "now" : ""} ${c ? "" : "new"}" style="left:${X[j]}%;top:${Y[j]}%" data-a="level" data-v="${i}" ${open ? "" : 'aria-disabled="true"'}><i>${monster(mon(i), c > 1)}</i>${l.mix ? SCHATKIST.replace("<svg", '<svg class="lv ks"') : ic(levelIcoon(l, kid.pad), "lv")}${l.spel ? ic("speelhal", "sp") : ""}${m[i] ? sterren(m[i]) : ""}<span>${l.boss ? "Baas: " + MON[mon(i)][0] : l.l}</span></button>`; }).join("")}</div><h2>${WERELD[nr]}</h2></section>`).join(""), GROND[vakVan(kid.pad).w.slice(-1)[0]]);
  if (reeksNu(kid)) app.insertAdjacentHTML("beforeend", `<div class="dagk rij">${reeksBalk(reeksNu(kid))}</div>`);
  const tz = toetsVan(kid);
  if (tz) app.insertAdjacentHTML("beforeend", `<button class="dagk rechts" data-a="toets" data-v="${tz.id}">${ic(tz.dagen[dag()] ? "vlag" : "toets")}<span><b>${nogDagen(tz.d) ? `Toets ${overDagen(nogDagen(tz.d))}` : "Vandaag toets!"}</b><small>${tz.dagen[dag()] ? "Vandaag al geoefend" : proefNu(tz) ? "Doe de proeftoets" : "Een klein stukje oefenen"}</small></span></button>`);
  else if (nu < 0 && kid[kid.pad] < plafond(kid, kid.pad)) app.insertAdjacentHTML("beforeend", `<button class="dagk rechts" data-a="hoger">${ic("baas")}<span><b>Nieuwe levels</b><small>Een stap moeilijker: groep ${kid[kid.pad] + 1}</small></span></button>`);
  else if (bonusAnder()) { const b = vakVan(bonusAnder()); app.insertAdjacentHTML("beforeend", `<button class="dagk rechts" data-a="bonusvak">${ic(b.ic)}<span><b>${b.naam}</b><small>1 minuut extra!</small></span><em class="bt">+1</em></button>`); }
  if (klein() && kaartScherm.zei !== kid.id) { kaartScherm.zei = kid.id; zegt("Tik op het monster met de gele cirkel."); } // één keer per bezoek
  const e = app.querySelector(".now"); if (e && nu > 2) e.scrollIntoView({ block: "center" });
}

/* ---------- verhaal vooraf ---------- */
let film = null;
const STARTT = "Hoi! Ik ben benieuwd wat jij al kan. Ik stel je tien vragen. Weet je iets niet? Dat is niet erg. Tik dan op het vraagteken.";
function vooraf(i) { // één keer per level, tot je het gehaald hebt
  if (startNodig(kid, kid.pad)) { film = { i: "start", w: wereld(0), nr: 0, foe: mon(0), rij: [{ t: zacht() ? STARTT.replace("tien", "vijf") : STARTT, e: "⭐", wie: "foe" }] }; return scene(); }
  if (kaart(kid)[i] === 3) return kenIk(i);
  const l = lijst(kid)[i], sleutel = "v" + kid.pad + kid[kid.pad] + "-" + i, gezien = zorg(kid, "gezien", {});
  if (gezien[sleutel] || kaart(kid)[i]) return begin(i);
  if (i % 6 && l.spel && !kid.hi[l.spel]) { gezien[sleutel] = 1; save(); return begin(i); } // nieuw leerspel: de uitleg is al een scherm, dus geen verhaaltje ervoor
  film = { i, sleutel, w: wereld(i), nr: 0, foe: mon(i), rij: scenes(i, l, wereld(i), !gezien.start) }; film.rij.forEach(x => { if (x.wie === "foe") x.t = `Hoi! Ik ben een monster en ik heet ${MON[film.foe][0]}. ${x.t.replace(/^Ha! /, "")}`; }); scene();
}
/* welkomstfilmpje: één keer per dag (bij uitproberen altijd), ongeveer 10 seconden, met de uitdaging van vandaag */
function uitdaging(k) { // het vak met extra tijd, en anders het vak dat het langst geleden gewonnen is
  const V = vakkenVan(k).filter(v => { const m = kaart(k, v.id); return lijst(k, v.id).some((_, i) => !m[i]); }), s = sindsVan(k), v = V.sort((a, b) => s[b.id] - s[a.id])[0]; return bonusVak(k) || (v ? v.id : null);
}
const eersteVan = vak => { const p = kid.pad; kid.pad = vak; const n = nuLevel(); kid.pad = p; return Math.max(0, n); };
let wlkBeurt = 0;
function welkom() {
  if (kid.mon == null) return kaartScherm(); const vak = proef(kid) || (kid.wlk || {}).d !== dag() ? uitdaging(kid) : null; if (!vak) return kaartScherm();
  kid.wlk = { d: dag(), vak }; save();
  const i = eersteVan(vak), w = wereldVan(i, vak), v = vakVan(vak), extra = bonusVak(kid) === vak, beurt = ++wlkBeurt, anders = new Date().getDate() % 2;
  show(`<div class="full vhs wlk">${decor(w)}${terug("kaart", "Overslaan")}<div class="regen" aria-hidden="true">${[8, 22, 37, 51, 66, 80, 92].map((x, j) => `<b style="left:${x}%;animation-delay:${(j * 37 % 100) / 90}s">⭐</b>`).join("")}</div><div class="toneel"><div class="ik praat">${ik(kid)}</div></div><div id="wlk" aria-live="polite"></div></div>`, GROND[w]);
  const zet = (h, wie) => { document.getElementById("wlk").innerHTML = `<div class="ballon ${wie}">${h}</div>`; }, zegWel = t => { if (!db.stil && stem()) zegt(t); };
  const stap = [
    () => { zet(`<p class="wg">${anders ? "Hoi" : "Welkom terug"}, ${esc(kid.name)}!</p><p>${anders ? "Wat fijn dat je er weer bent!" : "Goed dat je er bent!"}</p>`, "b-ik"); zegWel(anders ? "Hoi, daar ben je weer! Wat fijn dat je er weer bent!" : "Welkom terug! Goed dat je er bent!"); },
    () => { app.querySelector(".toneel").insertAdjacentHTML("beforeend", `<div class="hij praat">${monster(mon(i, vak))}</div>`); zet(`<p>De uitdaging van vandaag</p><p class="wg wv">${ic(v.ic)}${v.naam}</p>`, "b-hij"); zegWel(`De uitdaging van vandaag is ${v.naam.toLowerCase()}!`); toon([[523, 0, .1], [784, .12, .2]]); },
    () => { zet(`<p class="wg wv">${ic(v.ic)}${v.naam}</p><p>Vang een monster en ${extra ? "krijg 1 minuut extra!" : "verdien speeltijd!"}</p><div class="row"><button class="b go" data-a="uitdaging">${ic("speel")}Start!</button></div>`, "b-hij"); zegWel(`Vang een monster en ${extra ? "krijg een minuut extra!" : "verdien speeltijd!"} Jij kunt het!`); }
  ];
  let nr = 0, t = 0; const door = () => { clearTimeout(t); if (beurt !== wlkBeurt || !app.querySelector(".wlk") || nr >= stap.length) return; stap[nr++](); t = setTimeout(door, nr === 1 ? 3700 : 3000); };
  app.querySelector(".wlk").addEventListener("click", e => { if (!e.target.closest("button")) door(); }); door(); // tikken = sneller verder
}
// Meteen door naar het eerste level dat nog niet gehaald is; is alles klaar, dan naar de kaart.
const volgend = () => { const n = nuLevel(); return n < 0 ? `data-a="kaart"` : `data-a="level" data-v="${n}"`; };
function scene() {
  const s = film.rij[film.nr], laatst = film.nr === film.rij.length - 1;
  show(`<div class="full vhs">${decor(film.w)}${terug("kaart")}<div class="regen" aria-hidden="true">${[8, 22, 37, 51, 66, 80, 92].map((x, j) => `<b style="left:${x}%;animation-delay:${(j * 37 % 100) / 90}s">${s.e}</b>`).join("")}</div><div class="toneel"><div class="ik ${s.wie === "me" ? "praat" : ""}">${ik(kid)}</div>${s.wie === "foe" ? `<div class="hij praat">${monster(film.foe)}</div>` : ""}</div><div class="ballon ${s.wie === "me" ? "b-ik" : "b-hij"}" aria-live="polite"><div class="emo" aria-hidden="true">${s.e}</div><p>${s.t}</p><div class="row">${stem() ? `<button class="spk" data-a="leesballon" aria-label="Lees voor">${ic("luister")}</button>` : ""}${laatst ? `<button class="b" data-a="film-klaar">${ic("speel")}Spelen!</button>` : `<button class="b" data-a="film-verder">${ic("verder")}Verder</button><button class="b w s" data-a="film-klaar">Overslaan</button>`}</div></div></div>`, GROND[film.w]);
  if (hulp()) zegt(s.t); else toon([[420, 0, .1], [560, .09, .14]]);
}

function kenIk(i) { // drie sterren: liever iets nieuws, of hetzelfde maar lastiger
  const nu = nuLevel(), t = "Dit kan je al heel goed! Zullen we iets nieuws leren?";
  show(`<div class="full res">${decor(wereld(i))}${terug("kaart")}<div class="mid"><div class="big">${monster(mon(i), kid.caught[mon(i)] > 1)}</div><div class="panel"><h1>Dit kan je al!</h1>${sterren(3)}<p>${t}</p><div class="row"><button class="b" ${nu < 0 ? `data-a="kaart"` : `data-a="level" data-v="${nu}"`}>${ic("verder")}Iets nieuws</button><button class="b w" data-a="lastig" data-v="${i}">${ic("baas")}Extra lastig</button></div><p>${zorg(kid, "zwaar", {})[kid.pad.toUpperCase() + kid[kid.pad] + "-" + i] ? "Extra lastig geeft dubbele punten." : `Extra lastig geeft dubbele punten en één keer ${tijdTekst(kid.win)}.`}</p><button class="b w s" data-a="weer" data-v="${i}">${ic("nog")}Gewoon nog eens</button></div></div></div>`, GROND[wereld(i)]);
  if (hulp()) zegt(t);
}
function lastiger(i) { // de volgende stappen van hetzelfde onderdeel, door elkaar
  const lv = lijst(kid), z = lv.filter((l, j) => j !== i && !l.boss && !l.mix && !l.src[0].tekst), na = z.filter(l => lv.indexOf(l) > i).slice(0, 2);
  return (na.length ? na : z.slice(-3)).map(l => l.src[0]);
}

/* ---------- gevecht ---------- */
function begin(i, hard) {
  zegt(" ", true); // iOS staat voorlezen pas toe na een tik
  const lv = lijst(kid);
  const los = i === "arena" || i === "toets" || i === "start"; // geen gewoon level
  if (!los && lv[i].spel && !hard) { LVNU = +i; return kid.hi[lv[i].spel] ? lesStart(lv[i].spel) : lesUitleg(lv[i].spel); }
  if (i === "toets") { } else if (i === "start") { const s = startNieuw(kid.pad, kid[kid.pad]); F = { i, start: s, proef: 1, rij: [startVraag(s)], n: zacht() ? 5 : STARTN, foe: mon(0), l: "Startopdracht" }; } else if (i === "arena") {
    const klaar = [].concat(...vakkenVan(kid).map(v => v.id).map(p => lijst(kid, p).filter((l, j) => kaart(kid, p)[j] && !l.boss && !l.mix).map(l => l.src[0])));
    if (klaar.length < 3) return toast("De arena gaat open als je 3 monsters hebt gevangen");
    const caught = Object.keys(kid.caught).map(Number), nogNiet = caught.filter(c => kid.caught[c] < 2);
    F = { i, src: klaar, n: 10, foe: pick(nogNiet.length ? nogNiet : caught) };
    // zwakste onderdelen eerst
    const zwak = klaar.map(s => { const q = s.g(), c = (kid.cats || {})[q.cat]; return { s, w: (c && c[0] > 4 ? c[1] / c[0] : .6) + Math.random() * .3 }; }).sort((a, b) => a.w - b.w).slice(0, 5).map(x => x.s);
    F.src = zwak;
  } else { const l = lv[i]; F = { i, src: l.src, n: zacht() ? l.boss ? 8 : 6 : l.n, foe: mon(i), boss: l.boss, l: l.boss ? `Baas ${MON[mon(i)][0]}` : l.l }; if (hard) { F.src = lastiger(i); F.l += " (extra lastig)"; F.hard = 1; } F.moe = hard ? kid[kid.pad] + .5 : levelMoeite(kid[kid.pad], +i, lv.length); }
  if (i !== "toets" && i !== "start") { F.rij = zacht() && kid.pad === "r" && i !== "arena" ? opbouw(kies(F.src, F.n * 2, kid.stats)).slice(0, F.n) : kies(F.src, F.n, kid.stats); /* groep 3: de makkelijkste helft */ if (i !== "arena" && !hard && !lv[i].boss && !lv[i].src[0].tekst && (!zacht() || kid.doelZ)) F.rij = metExtra(F.rij); if (i !== "arena" && kid.pad === "r") F.rij = opbouw(F.rij); } F.mix = !los && lv[i].mix; DM = null; F.hp = F.n; F.goed = 0; F.reeks = 0;
  const w = F.w = i === "start" ? wereld(0) : los ? ri(0, 5) : wereld(i);
  show(`<div class="fight"><div class="kopb"><button class="x" data-a="stop">${ic("terug")}<span>Terug</span></button><div class="hp"><span>${i === "toets" ? F.proef ? "Proeftoets" : "Oefenen voor je toets" : i === "start" ? "Laat zien wat je al kan!" : `Vang monster ${MON[F.foe][0]}!`}</span><div><i></i></div></div>${i === "start" ? `<button class="x wn" data-a="weetniet" aria-label="Weet ik nog niet"><b aria-hidden="true">?</b><span>Weet ik nog niet</span></button>` : ""}<small id="nogte"></small></div><div class="arena">${decor(w)}<div class="foe">${monster(F.foe, i === "arena")}</div><div class="me">${ik(kid)}</div><div class="orb">${DING[w][2]}</div></div><div class="q" id="q"></div></div>`); balk();
  vraag();
}
const balk = () => { app.querySelector(".hp i").style.width = 100 * (F.n - F.hp) / F.n + "%"; document.getElementById("nogte").textContent = `${F.n - F.hp} van ${F.n}`; }; // de balk loopt vol
function vraag() {
  const q = F.q = F.rij[0], el = document.getElementById("q"); F.wacht = false; F.inp = "";
  const vk = VAKKEN.find(v => v.cat(q.cat)); el.className = `q q-${vk ? vk.id : kid.pad}${q.type === "set" ? " set" : ""}`; el.scrollTop = 0;
  const vh = q.vh = F.proef && !(F.start && zacht()) ? null : q.vh || bijSom(q, F.w, kid.r < 5), bal = vh && (vh.p || !klein()) ? `<div class="vh">${vh.p ? `<div class="vp" aria-hidden="true">${vh.p}</div>` : ""}<p>${vh.t}</p></div>` : "";
  const spk = stem() && opdracht(q) && !q.hoor && !zelfLezen(q) ? `<button class="spk" data-a="lees" aria-label="Lees voor">${ic("luister")}</button>` : "", txt = q.text ? `<div class="txt ${spk ? "ms" : ""}">${spk}<span>${q.text}</span></div>` : "";
  if (q.type === "num") {
    const vak = `<span class="in" id="inp" aria-live="polite">&nbsp;</span>`;
    el.innerHTML = `<div class="vkt">${bal}${txt}${q.html || ""}<div class="sum">${q.post ? `${q.pre} ${vak} ${q.post}` : `${q.sum || ""} ${vak}`}${q.text ? "" : spk}</div></div><div class="pad" id="ant">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="cijfer" data-v="${n}">${n}</button>`).join("")}${q.dec ? `<button data-a="cijfer" data-v=",">,</button>` : "<span></span>"}<button data-a="cijfer" data-v="0">0</button><button data-a="cijfer" data-v="w" aria-label="Wis">⌫</button><button class="ok" data-a="ok">${ic("gooi")}Gooi!</button></div>`;
  } else if (q.type === "pick") {
    el.innerHTML = `<div class="vkt">${q.lees ? "" : q.hoor && !stem(q.hoor) ? `<div class="txt">Kijk goed! Welk woord zag je?</div>` : txt}${q.html || ""}${q.clock != null ? klok(q.clock) : ""}${q.digi ? `<div class="digi">${q.digi}</div>` : ""}${q.lees ? `<div class="lees">${zacht() && stem() && stemZin(q.lees.match(/^[^.!?…]+[.!?…]/)[0]) ? `<button class="b w s la" data-a="leesalles">${ic("luister")}Lees alles voor</button>` : ""}${q.lees}</div>${zelfLezen(q) && F.tekst !== q.lees ? `<button class="b gel" data-a="gelezen">${ic("verder")}Gelezen</button>` : ""}${txt}` : ""}${q.plaat ? `<div class="plaat">${q.plaat}</div>` : ""}${q.groot ? `<div class="word">${q.groot}</div>` : ""}${q.zin ? `<div class="zin">${q.zin}</div>` : ""}${q.hoor && stem(q.hoor) ? `<button class="b" data-a="nogeens">${ic("luister")}Luister nog eens</button>` : q.flits || q.hoor ? `<div class="word" id="flits"></div><button class="b w s" data-a="nogeens">${ic("oog")}Nog een keer kijken</button>` : ""}</div><div class="opts ${q.beeld ? "bld" : ""} ${q.lees ? "een" : ""}" id="ant">${q.opts.map(o => { const k = `<button data-a="kies" data-v="${esc(o)}">${o}</button>`; return klein() && leesbaar(q) && !zelfLezen(q) && !q.beeld && /[a-z]{2}/i.test(o) && stemZin(uitspraak(o)) ? `<span class="ow">${k}<button class="spk" data-a="leesopt" data-v="${esc(o)}" aria-label="Lees voor">${ic("luister")}</button></span>` : k; }).join("")}</div>`; // kan een kind nog niet lezen, dan heeft elk antwoord een eigen luidspreker
    if (q.hoor && stem(q.hoor)) zegWoord(q.hoor); else if (q.flits || q.hoor) flitsen(q.flits || q.hoor);
  } else if (q.type === "kaart") {
    const B = el.clientWidth || innerWidth, breed = B < innerWidth * .8;
    el.innerHTML = `<div class="vkt krt">${txt}${kaartGroot(q, B - 60, innerHeight * (breed ? .7 : .42))}</div>`; const svg = el.querySelector(".kaart"); kaartTik(svg, q, a => antwoord(a));
  } else {
    F.t = q.start;
    el.innerHTML = `<div class="vkt">${bal}${txt}${klok(F.t)}</div><div class="row" id="ant"><button class="b w s" data-a="draai" data-v="60">+ 1 uur</button><button class="b w s" data-a="draai" data-v="${q.step}">+ ${q.step} min</button><button class="b" data-a="ok">${ic("gooi")}Gooi!</button></div>`;
    sleep(el.querySelector(".clk"), q.step);
  }
  if (q.lees) { if (zelfLezen(q) && F.tekst !== q.lees) el.className += " eerst"; F.tekst = q.lees; } // eerst het verhaal, daarna pas de vraag
  if (q.type === "num" && el.scrollHeight > el.clientHeight + 2) el.className += " krap"; // cijfers in twee rijen als het anders niet past
  if (hulp() && !zelfLezen(q) && !(q.hoor && stem(q.hoor)) && (vh || q.text) && (vh ? vh.t : q.text) !== F.gelezen && (!vh || (F.verteld = (F.verteld || 0) + 1) < 4 || q.text)) zegt((F.gelezen ? "" : (F.l || "Arena").replace(/[.?!]$/, "") + ". ") + uitspraak(opdracht(q)));
  F.gelezen = vh ? vh.t : q.text || F.gelezen || " ";
}
function wijzers(svg, t) { svg.querySelector(".hu").setAttribute("transform", `rotate(${t / 2} 100 100)`); svg.querySelector(".hm").setAttribute("transform", `rotate(${t % 60 * 6} 100 100)`); }
function sleep(svg, step) {
  let hand = null, acc = 0, vorig = 0;
  const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 200 - 100, (e.clientY - r.top) / r.height * 200 - 100]; };
  const hoek = ([x, y]) => (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
  const lijn = (p, a, len) => { const ux = Math.sin(a * Math.PI / 180), uy = -Math.cos(a * Math.PI / 180), d = Math.max(0, Math.min(len, p[0] * ux + p[1] * uy)); return Math.hypot(p[0] - d * ux, p[1] - d * uy); };
  const pak = e => { if (F.wacht) return; const p = pos(e); const dm = lijn(p, F.t % 60 * 6, 55), du = lijn(p, F.t / 2, 34);
    hand = Math.abs(dm - du) < 6 ? (Math.hypot(p[0], p[1]) < 38 ? "u" : "m") : dm < du ? "m" : "u"; // over elkaar: binnenin de korte, buiten de lange
    acc = F.t; vorig = hoek(p); };
  const trek = e => {
    if (!hand || F.wacht) return; const a = hoek(pos(e)); let d = a - vorig; if (d > 180) d -= 360; if (d < -180) d += 360; vorig = a;
    if (hand === "m") { acc = (acc + d / 6 + 1440) % 720; F.t = Math.round(acc / step) * step % 720; }
    else { const m = F.t % 60; F.t = ((Math.round((a * 2 - m) / 60) * 60 + m) % 720 + 720) % 720; }
    wijzers(svg, F.t);
  };
  const los = () => { hand = null; };
  if (window.PointerEvent) {
    svg.addEventListener("pointerdown", e => { pak(e); svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener("pointermove", trek); svg.addEventListener("pointerup", los); svg.addEventListener("pointercancel", los);
  } else { // iOS 12 kent alleen aanraak-events
    svg.addEventListener("touchstart", e => { e.preventDefault(); pak(e.changedTouches[0]); }, { passive: false });
    svg.addEventListener("touchmove", e => { e.preventDefault(); trek(e.changedTouches[0]); }, { passive: false });
    svg.addEventListener("touchend", los); svg.addEventListener("touchcancel", los);
  }
}
// In elk level zitten een paar opgaven extra: van het doel dat een ouder koos (3), of anders wat vandaag terug moet komen (2).
let DM = null; // wat er met het doel gebeurde, voor het uitslagscherm
const doelNu = (k, vak) => { const d = k.doelZ && k.doel && doelVan(k.doel); return d && !d.spel && d.vak === vak && !doelOk(k, d) ? d : null; };
function metExtra(rij, past = () => true) {
  let d = doelNu(kid, kid.pad); if (d && kid.gr === 3 && !d.tafel && d.st[doelStap(kid, d)][0] > 3) d = null; const er = new Set(rij.map(q => q.key)); let x = [];
  if (d) { const b = d.st[doelStap(kid, d)][2]; x = kies([{ g() { let q, i = 0; do q = b.g(); while (!past(q) && ++i < 60); return q; } }], 6, kid.stats).filter(q => past(q)).slice(0, 3).map(q => Object.assign(q, { doel: d.id, extra: 1 })); }
  else { const m = kaart(kid), pool = {}; lijst(kid).forEach((l, i) => { if (m[i] && !l.boss && !l.mix && !l.src[0].tekst) for (let j = 0; j < 800; j++) { const q = l.src[0].g(), s = kid.stats[q.key]; if (s && aanDeBeurt(s) && !er.has(q.key) && past(q)) pool[q.key] = q; } }); x = shuffle(Object.keys(pool)).slice(0, 2).map(s => Object.assign(pool[s], { extra: 1 })); }
  const uit = rij.slice(0, rij.length - x.length); x.forEach((q, i) => uit.splice(Math.min(uit.length, 2 + i * 3), 0, q)); return uit;
}
function doelTel(goed) { // na 8 doelopgaven kijken we of het een stap moeilijker of makkelijker kan
  const d = doelVan(kid.doel); if (!d) return; const i = doelStap(kid, d), s = zorg(kid, "dl", {})[d.id] || (kid.dl[d.id] = { s: i }); s.r = (s.r || "") + (goed ? 1 : 0); if (s.r.length < 8) return;
  const st = doelKlaar(kid, d, s.r.split("1").length - 1, 8); s.r = ""; if (st > 0) DM = st === 2 ? `Doel gehaald: ${d.naam}! 100 punten extra.` : `${d.naam}: een stap omhoog!`; if (st === 2) { kid.pt += 100; kid.tot += 100; }
}
function telMee(q, goed, moeite) { // voortgang bijhouden; alleen voor de eerste poging
  if (q.extra) moeite = 0; if (q.doel) doelTel(goed);
  const s = zorg(kid.stats, q.key, [0, 0, 0]); s[0]++; if (goed) s[1]++; s[2] = goed ? Math.min(5, Math.max(0, s[2]) + 1) : -1; onthoud(s, goed);
  const c = zorg(zorg(kid, "cats", {}), q.cat, [0, 0]); c[0]++; if (goed) c[1]++;
  const vv = VAKKEN.find(x => x.cat(q.cat)); if (vv) { const d = zorg(zorg(vandaag(kid), "v", {}), vv.id, [0, 0]); d[0]++; if (goed) d[1]++; }
  const rc = zorg(kid, "rc", {}); rc[q.cat] = ((rc[q.cat] || "") + (goed ? 1 : 0)).slice(-10); // de laatste tien keer, voor "Dit kan ik al"
  const v = moeite && VAKKEN.find(x => x.cat(q.cat)); if (v) schatBij(kid, v.id, moeite, goed); // schatting.js
  const d = vandaag(kid); d.n++; if (goed) d.ok++; save();
}
function antwoord(a, knop) {
  if (F.wacht) return; F.wacht = true; stemStop();
  const q = F.q, goed = q.type === "num" ? Math.abs(a - q.ans) < 1e-6 : a === q.ans;
  if (!q.weer) { // alleen de eerste poging telt
    telMee(q, goed, F.moe); F.bezig = 1; if (goed) F.goed++;
    if (F.toets) { zorg(F.toets, "gez", {})[q.key] = goed ? Math.max(0, F.toets.gez[q.key] || 0) + 1 : -1; F.uit.push([q, goed]); save(); }
  }
  if (F.proef) { // proeftoets: geen goed of fout in beeld, gewoon door
    const mij = F; F.rij.shift(); F.hp--; if (F.start) { startBij(F.start, goed); F.mis = goed ? 0 : (F.mis || 0) + 1; if (F.start.nr < F.n && !(zacht() && F.mis > 1)) F.rij.push(startVraag(F.start)); } if (knop) knop.classList.add("gekozen"); toon([[480, 0, .08]]);
    balk();
    return void setTimeout(() => { if (F === mij) F.rij.length ? vraag() : F.start ? startEinde() : toetsEinde(); }, 450);
  }
  if (q.type === "kaart") { const s = app.querySelector(".kaart"); kaartToon(s, q, a); if (!goed && innerHeight < 900) { s.setAttribute("width", s.getAttribute("width") * .72); s.setAttribute("height", s.getAttribute("height") * .72); } }
  F.rij.shift();
  const foe = app.querySelector(".foe"), mij = F;
  if (goed) {
    F.hp--; F.reeks++; if (knop) knop.classList.add("good");
    toon([[520 + F.reeks * 25, 0, .12], [780 + F.reeks * 25, .1, .2]]);
    const ar = app.querySelector(".arena").getBoundingClientRect(), fr = foe.getBoundingClientRect(), orb = app.querySelector(".orb"), or = orb.getBoundingClientRect(), dx = fr.left + fr.width / 2 - or.left - 17, dy = fr.top + fr.height * .55 - or.top - 17;
    beweeg(orb, [{ opacity: 1, transform: "none" }, { opacity: 1, transform: `translate(${dx / 2}px,${dy / 2 - ar.height * .22}px) scale(1.3)`, offset: .5 }, { opacity: 1, transform: `translate(${dx}px,${dy}px)` }], { duration: 420, easing: "linear" });
    setTimeout(() => {
      if (F !== mij) return;
      balk();
      beweeg(foe, [{ transform: "none" }, { transform: "translateX(16px) rotate(7deg)" }, { transform: "translateX(-9px) rotate(-5deg)" }, { transform: "none" }], { duration: 330 });
    }, 400);
    setTimeout(() => { if (F === mij) F.rij.length ? vraag() : einde(); }, 1000);
  } else {
    F.reeks = 0; if (zacht() && kid.pad === "r" && !F.toets && !q.weer) { const n = F.rij.filter(x => !x.weer).length; F.rij = makkelijker(F.src, n).concat(F.rij.filter(x => x.weer)); } q.weer = true; F.rij.push(q); toon([[260, 0, .18], [210, .15, .25]], "sine");
    const ant = document.getElementById("ant"), el = document.getElementById("q");
    if (knop) { knop.classList.add("bad"); const g = [...ant.querySelectorAll("[data-a=kies]")].find(b => b.dataset.v === q.ans); if (g) g.classList.add("good"); }
    if (q.type === "set") wijzers(el.querySelector(".clk"), q.ans);
    if (q.type !== "pick" && ant) ant.remove();
    if (q.type === "num") document.getElementById("inp").innerHTML = `<s>${nl(a)}</s> <b class="juist">${nl(q.ans)}</b>`;
    const w = document.createElement("div"); w.className = "why"; w.innerHTML = `<strong>Bijna! Kijk even mee:</strong>${stem() ? `<button class="spk" data-a="uitlees" aria-label="Lees de uitleg voor">${ic("luister")}</button>` : ""}${beeldUitleg(q)}<div>${q.why}</div><button class="b" data-a="verder">${ic("verder")}Ik snap het</button>`;
    if (hulp()) zegt(uitspraak(q.why)); el.append(w); w.scrollIntoView({ block: "nearest" }); w.querySelector("[data-a=verder]").focus({ preventScroll: true });
  }
}
function startEinde() {
  const f = F, k = kid; F = null; startKlaar(k, f.start); const bon = bonusVak(k) === f.start.vak ? VAKBON : 0; k.sec += k.win + bon; sindsTel(k, f.start.vak); const rn = reeksErbij(k);
  k.log.push({ t: Date.now(), l: `Startopdracht ${vakVan(f.start.vak).naam.toLowerCase()}`, g: f.goed, n: f.n }); k.log = k.log.slice(-150); verdien(50); save(); setTimeout(() => meld(k), 0);
  toon([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .45]]); confetti(); const t = "Goed gedaan! Nu weet ik wat bij jou past. Je eerste level staat klaar.";
  show(`<div class="full res">${decor(f.w)}${terug("kaart")}<div class="mid"><div class="big">${ik(k)}</div><div class="panel"><h1>${rn >= RIJ ? "5 op een rij!" : "Goed gedaan!"}</h1>${buit(k.win + bon + (rn >= RIJ ? RIJKREEG : 0))}${reeksBalk(rn)}<div class="plus pt">+ 50 punten</div><div class="row"><button class="b" ${volgend()}>${ic("verder")}Naar je level</button></div></div></div></div>`, GROND[f.w]);
  if (rn >= RIJ) rijFeest(); if (hulp()) zegt(t + reeksZeg(rn));
}
// De beloning als plaatjes, zonder lappen tekst. In groep 3 zegt de stem erbij wat het is.
const buit = (win, x = []) => `<div class="buit">${win ? `<span class="tijd">${ic("speelhal")}<b>${win % 60 ? win < 100 ? win + " sec" : duur(win) : win / 60 + " min"}</b></span>` : ""}${x.join("")}</div>`;
const rijFeest = () => { setTimeout(() => { confetti(); toon([[659, 0, .1], [784, .1, .1], [1047, .2, .1], [1319, .3, .1], [1568, .4, .4]]); }, 800); };
const NIEUWK = `<p><b>Nieuwe kaart!</b></p>`;
// Vijf gewonnen levels op een rij zonder tussendoor te spelen: altijd 1 minuut extra. Een level dat niet lukt telt niet mee, maar breekt de rij ook niet. Elke dag begint opnieuw.
const RIJ = 5, RIJKREEG = 60, reeksNu = k => k.reeks && k.reeks.d === dag() ? k.reeks.n : 0;
function reeksErbij(k) { const n = reeksNu(k) + 1; k.reeks = { d: dag(), n: n >= RIJ ? 0 : n }; if (n >= RIJ) k.sec += RIJKREEG; return n; }
const rijMin = (n, woord) => woord ? "een minuut" : "1 minuut";
const reeksZeg = n => n >= RIJ ? ` Vijf levels op een rij! Je krijgt ${rijMin(n, 1)} extra.` : n === 4 ? ` Nog één level, dan krijg je ${rijMin(n, 1)} extra!` : n === 3 ? ` Nog twee levels, dan krijg je ${rijMin(n, 1)} extra!` : "";
const reeksBalk = n => `<span class="rks${n >= RIJ ? " vol" : ""}" role="img" aria-label="${n} van ${RIJ} levels op een rij, daarna ${rijMin(n)} extra">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "ja" : ""}">${i <= n ? "✓" : ""}</i>`).join("")}<b>${ic("speelhal")}+ 1 min</b></span>`;
function einde() {
  if (F.toets) return toetsEinde();
  const f = F; kid.log.push({ t: Date.now(), l: f.i === "arena" ? "Arena" : f.l, g: f.goed, n: f.n }); kid.log = kid.log.slice(-150); save();
  const van = kid; setTimeout(() => meld(van), 0);
  const m = kaart(kid), p = f.goed / f.n, st = p >= .95 ? 3 : p >= .8 ? 2 : p >= .7 || zacht() ? 1 : 0, haalt = st && (!zacht() || p >= .5), nodig = Math.ceil(f.n * .7), naam = MON[f.foe][0]; F = null;
  const past = f.i === "arena" || !mag(kid, "auto") ? 0 : schatGroep(kid, kid.pad); // kaart(kid) hieronder is de kaart van dit level, dus die moet hiervoor al vast staan
  const o = kid.pad.toUpperCase() + kid[kid.pad], sprong = f.i !== "arena" && !f.hard && !past && mag(kid, "auto"), ov = zorg(kid, "over", {}); let terugStap = 0;
  if (sprong && !m[f.i] && f.goed === f.n && !f.boss && !f.mix) { const v = lijst(kid)[+f.i + 1]; if (v && !v.boss && !v.mix) ov[o] = Math.max(ov[o] || 0, +f.i + 2); } // alles goed: een level overslaan, zodat het sneller uitdagend wordt
  if (sprong && p < .5 && ov[o] > 0 && f.i >= ov[o]) { ov[o] = Math.max(0, ov[o] - 6); terugStap = 1; } // veel fout na een sprong: een wereld terug
  if (!st) {
    const pak = verdien(f.goed * 5); save();
    toon([[330, 0, .2], [294, .2, .3]], "sine"); if (klein()) setTimeout(() => { if (app.querySelector(".res")) zegt("Het monster ontsnapte. Probeer het nog een keer!"); }, 700);
    return show(`<div class="full res">${decor(f.w)}${terug("kaart")}<div class="mid"><div class="big dark">${monster(f.foe)}</div><div class="panel"><h1>Monster ${naam} ontsnapte!</h1><p>${f.goed} van de ${f.n} goed. Bij ${nodig} vang je hem!</p>${past ? NIEUWK : ""}<div class="plus pt">+ ${f.goed * 5} punten</div>${pak ? `<p>${pak}</p>` : ""}<div class="row">${past ? `<button class="b" data-a="kaart">${ic("verder")}Verder</button>` : `<button class="b" ${terugStap ? volgend() : `data-a="level" data-v="${f.i}"`}>${terugStap ? "Verder" : "Nog een keer"}</button><button class="b w" data-a="kaart">Naar de kaart</button>`}</div></div></div></div>`, GROND[f.w]);
  }
  const eerste = f.i === "arena" || !m[f.i], d = vandaag(kid);
  const zw = zorg(kid, "zwaar", {}), nieuw = f.hard ? !zw[o + "-" + f.i] : eerste, win = nieuw ? kid.win : 0; if (f.hard && haalt) zw[o + "-" + f.i] = 1; // al gehaald: wel punten, geen speeltijd meer
  const punten = (f.goed * 10 + st * 10) * (f.hard ? 2 : 1); kid.sec += win; const telt = haalt && nieuw, rn = telt ? reeksErbij(kid) : reeksNu(kid), bon = telt && f.i !== "arena" && bonusVak(kid) === kid.pad ? VAKBON : 0; kid.sec += bon; if (telt && f.i !== "arena") sindsTel(kid, kid.pad);
  let zeg = (nieuw ? "Gewonnen! Je hebt speeltijd verdiend." : "Goed gedaan!" + (nuLevel() < 0 ? "" : " Doe een nieuw level, dan krijg je speeltijd.")) + (bon ? " Je krijgt een minuut extra!" : ""); const voor = gevangen(kid), totVoor = kid.tot, pl = [];
  if (f.i === "arena") { if (kid.caught[f.foe] < 2) { kid.caught[f.foe] = 2; } }
  else { if (!kid.caught[f.foe]) kid.caught[f.foe] = 1; else if (eerste) kid.caught[f.foe] = 2; if (!f.hard && haalt) m[f.i] = Math.max(m[f.i] || 0, st); }
  const vrij = gevangen(kid); if (vrij > voor) HAL.filter(x => x.nodig === vrij).forEach(x => { if (mag(kid, "hal") && mag(kid, "spel", x.id)) { pl.push(`<button class="spb nw" data-a="uitleg" data-v="${x.id}" aria-label="${x.naam}">${PLAATJE[x.id](ik(kid))}</button>`); zeg += " Je hebt een nieuw spel!"; } });
  if (vrij > voor && DEEL.some(d => d[2].includes(vrij))) { if (kid.av) { pl.push(`<button data-a="maker" aria-label="Jouw monster">${monster(kid.av)}<b>+</b></button>`); zeg += " Er is iets nieuws voor je monster."; } }
  verdien(punten); const pakNu = DEEL[DPAK][2].reduce((a, x, j) => x > totVoor && x <= kid.tot ? j : a, 0); if (pakNu && kid.av) { const a = [...kid.av]; a[DPAK] = pakNu; pl.push(`<button data-a="maker" aria-label="Nieuw kostuum">${monster(a)}</button>`); zeg += " Je hebt een nieuw kostuum!"; }
  const dmT = DM; DM = null; if (telt) zeg += reeksZeg(rn); const ander = f.i !== "arena" && !past ? bonusAnder() : null; if (ander && !(telt && reeksZeg(rn))) zeg += bonusZeg[ander]; if (bon) pl.unshift(`<span class="bv">${ic(vakVan(kid.pad).ic)}+ 1 min</span>`);
  if (telt && f.i !== "arena" && kid.wlk && kid.wlk.d === dag() && kid.wlk.vak === kid.pad && !kid.wlk.ok) { kid.wlk.ok = 1; zeg = "Uitdaging gehaald! " + zeg; pl.unshift(`<span class="bv ug" role="img" aria-label="Uitdaging gehaald">${ic("vlag")}<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="#1c7f44" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`); }
  let schat = ""; if (f.mix && eerste) { const n = kid.stempel = (kid.stempel || 0) + 1, p5 = (n - 1) % 5 + 1; if (p5 === 5) { kid.pt += 100; kid.tot += 100; } schat = `<div class="stmp" role="img" aria-label="${p5} van 5 schatten">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= p5 ? "" : "nog"}">${SCHATKIST}</span>`).join("")}</div><p>${p5 === 5 ? "Vijf schatten! + 100 punten extra." : "Bij 5 schatten krijg je 100 punten extra."}</p>`; }
  const plusM = eerste ? Math.max(0, Math.min(kid.per * (f.boss ? 2 : 1), kid.max - d.min)) : 0;
  kid.min += plusM; d.min += plusM; save();
  toon([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .45]]); confetti();
  show(`<div class="full res">${decor(f.w)}${terug("kaart")}<div class="mid"><div class="big">${monster(f.foe, kid.caught[f.foe] > 1)}</div><div class="panel"><h1>${telt && rn >= RIJ ? "5 op een rij!" : schat ? "Schat gevonden!" : eerste && f.i !== "arena" ? "Gevangen!" : "Gewonnen!"}</h1>${sterren(st)}${schat ? schat.replace(/<p>.*<\/p>/, "") : ""}${buit(win + bon + (telt && rn >= RIJ ? RIJKREEG : 0), pl)}${reeksBalk(rn)}${nieuw || nuLevel() < 0 ? "" : "<p>Een nieuw level geeft weer speeltijd.</p>"}${dmT ? `<p><b>${dmT}</b></p>` : past ? NIEUWK : ""}${plusM ? `<div class="plus">${ic("tijd")}+ ${plusM} min iPad</div>` : ""}<div class="plus pt">+ ${punten + (schat && kid.stempel % 5 === 0 ? 100 : 0)} punten</div><div class="row"><button class="b" ${past || f.i === "arena" ? `data-a="kaart"` : volgend()}>${ic("verder")}${past || f.i === "arena" || !/level/.test(volgend()) ? "Verder" : "Volgend level"}</button>${f.i === "arena" ? `<button class="b w" data-a="oefen">Nog een gevecht</button>` : ""}${ander ? `<button class="b w" data-a="bonusvak">${ic(vakVan(ander).ic)}${vakVan(ander).naam} + 1 min</button>` : ""}${gevangen(kid) ? `<button class="b w" data-a="hal">${ic("speelhal")}Kies een spel</button>` : ""}</div></div></div></div>`, GROND[f.w]);
  if (telt && rn >= RIJ) { rijFeest(); app.querySelector(".tijd").classList.add("groot"); }
  if (klein()) setTimeout(() => { if (app.querySelector(".res")) zegt(schat ? zeg.replace("Gewonnen!", "Je hebt een schat gevonden!") : zeg); }, 900);
  beweeg(app.querySelector(".big"), [{ transform: "scale(.2) rotate(-20deg)" }, { transform: "scale(1.15)" }, { transform: "none" }], { duration: 600, easing: "ease-out" });
}

/* ---------- speelhal ---------- */
const PLAATJE = {
  vlieg: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#8edcf2"/><path d="M0 130q80-34 160-8t140-14v52H0z" fill="#86c765"/><g fill="#fff"><circle cx="60" cy="40" r="16"/><circle cx="80" cy="34" r="20"/><circle cx="102" cy="42" r="14"/></g><g transform="translate(90 22) scale(.56) rotate(-10 100 100)">${k}</g>${[210, 238, 266].map((x, i) => `<path transform="translate(${x} ${62 - i * 12})" d="M12 1.5l3.2 6.7 7.3 1-5.3 5.1 1.3 7.3L12 18l-6.5 3.6 1.3-7.3L1.5 9.2l7.3-1z" fill="#ffc928" stroke="#2b1b4d"/>`).join("")}</svg>`,
  zoek: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#8edcf2"/><path d="M0 90q80-24 160-4t140-10v84H0z" fill="#86c765"/><g transform="translate(108 30) scale(.42)">${k}</g><g fill="#3f8a3a"><circle cx="120" cy="116" r="26"/><circle cx="180" cy="116" r="26"/><circle cx="150" cy="104" r="22"/><circle cx="150" cy="126" r="26"/></g><g fill="#5aa848"><circle cx="116" cy="110" r="18"/><circle cx="174" cy="110" r="18"/></g><path d="M20 140v-34h44v34zM22 108l40 30M62 108l-40 30" fill="#a8642c" stroke="#7a4a2a" stroke-width="4"/><path d="M230 142q0-40 24-42t30 42z" fill="#8b98b3"/></svg>`,
  duik: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#bfeaf7"/><rect y="122" width="300" height="38" fill="#1f86c4"/><path d="M50 122q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#fff" stroke-width="4"/><path d="M10 58h10v102H10zM30 58h10v102H30z" fill="#64577f"/><path d="M6 56h34q30 0 44 30" fill="none" stroke="#2b1b4d" stroke-width="13" stroke-linecap="round"/><path d="M6 56h34q30 0 44 30" fill="none" stroke="#e0383e" stroke-width="8" stroke-linecap="round"/><path d="M96 66q50-66 104-18t48 70" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round"/><g transform="translate(140 0) rotate(40 32 32) scale(.34)">${k}</g><ellipse cx="248" cy="122" rx="30" ry="10" fill="none" stroke="#2b1b4d" stroke-width="13"/><ellipse cx="248" cy="122" rx="30" ry="10" fill="none" stroke="#ff5a4f" stroke-width="9"/><ellipse cx="248" cy="122" rx="30" ry="10" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="14 14"/><ellipse cx="212" cy="66" rx="14" ry="16" fill="#7a45c9" stroke="#2b1b4d" stroke-width="3"/></svg>`,
  rol: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#6fcdf3"/><g fill="#a9def5"><path d="M24 52h26v70H24zM232 34h22v90h-22zM262 58h28v70h-28z"/></g><path d="M176 26q60 8 34 26T110 74 96 160h132q2-46-14-62t44-26 10-54q-40-6-92 8z" fill="#1c6f9f" transform="translate(0 7)"/><path d="M176 26q60 8 34 26T110 74 96 160h132q2-46-14-62t44-26 10-54q-40-6-92 8z" fill="#eeb878"/><path d="M176 26q60 8 34 26T110 74 96 160M268 18q34 38-10 54t-44 26 14 62" fill="none" stroke="#2b1b4d" stroke-width="8"/><path d="M176 26q60 8 34 26T110 74 96 160M268 18q34 38-10 54t-44 26 14 62" fill="none" stroke="#ffc928" stroke-width="6" stroke-dasharray="9 9"/><circle cx="162" cy="116" r="35" fill="#d6f4ff" stroke="#2b1b4d" stroke-width="3"/><path d="M129 106q33-22 66 0M129 128q33 20 66 0" fill="none" stroke="#2378d8" stroke-width="6"/><g transform="translate(136 90) scale(.26)">${k}</g><ellipse cx="150" cy="102" rx="9" ry="5" fill="#fff" transform="rotate(-35 150 102)"/></svg>`,
  slang: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#9bd672"/><path d="M0 0h75v80H0zM150 0h75v80h-75zM75 80h75v80H75zM225 80h75v80h-75z" fill="#8fcc66"/>${[["M20 128q40-60 74-14t54-28", "#1c9a50", "#8be8a0", 30], ["M286 30q-26 34-52 14t-40 10", "#c22d33", "#ff9a8c", 20]].map(([d, a, c, w]) => `<path d="${d}" fill="none" stroke="#2b1b4d" stroke-width="${w + 6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${a}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w * .6}" stroke-dasharray="2 ${w * .8}" stroke-linecap="round"/>`).join("")}<g transform="translate(118 48) scale(.34)">${k}</g><g transform="translate(172 34) scale(.2)">${monster(5)}</g><g font-family="ui-rounded,Arial Rounded MT Bold,sans-serif" font-weight="800" font-size="19" fill="#fff" text-anchor="middle"><rect x="130" y="20" width="44" height="25" rx="12" fill="#1f6fd0" stroke="#2b1b4d" stroke-width="3"/><text x="152" y="39">24</text><rect x="190" y="10" width="38" height="24" rx="12" fill="#1c7f44" stroke="#2b1b4d" stroke-width="3"/><text x="209" y="29">9</text></g></svg>`,
  snake: ik => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#8fd6ec"/><rect x="16" y="12" width="268" height="136" rx="14" fill="#8a5a2e"/><rect x="24" y="20" width="252" height="120" rx="6" fill="#a5dc7c"/><path d="M24 20h42v40h-42zM108 20h42v40h-42zM192 20h42v40h-42zM66 60h42v40h-42zM150 60h42v40h-42zM234 60h42v40h-42zM24 100h42v40h-42zM108 100h42v40h-42zM192 100h42v40h-42z" fill="#98d26e"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M50 116h62V54h62v36" stroke="#1d5a37" stroke-width="30"/><path d="M50 116h62V54h62v36" stroke="#4fd07a" stroke-width="23"/><path d="M50 116h62V54h62v36" stroke="#ffe066" stroke-width="23" stroke-dasharray="1 44"/></g><circle cx="174" cy="92" r="25" fill="#1d5a37"/><circle cx="174" cy="92" r="22" fill="#4fd07a"/><g transform="translate(120 66) scale(.36)">${ik}</g><circle cx="238" cy="96" r="14" fill="#e0383e"/><path d="M238 84l3-9" stroke="#7a4a2a" stroke-width="4"/><ellipse cx="247" cy="78" rx="7" ry="3.5" fill="#3f9a44"/><circle cx="233" cy="91" r="3" fill="#fff" opacity=".7"/></svg>`,
  water: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#8edcf2"/><rect y="118" width="300" height="42" fill="#1f86c4"/><path d="M0 104h236v14H0z" fill="#c98537"/><path d="M40 116h10v44H40zM120 116h10v44h-10zM200 116h10v44h-10z" fill="#8a4f20"/><g transform="translate(14 24) scale(.42)">${k}</g><path d="M78 76l24-10" stroke="#2b1b4d" stroke-width="15" stroke-linecap="round"/><path d="M78 76l24-10" stroke="#ffc928" stroke-width="9" stroke-linecap="round"/><path d="M106 64q40-30 82 6" fill="none" stroke="#2f9be0" stroke-width="15" stroke-linecap="round"/><path d="M106 64q40-30 82 6" fill="none" stroke="#c2ecff" stroke-width="6" stroke-linecap="round"/><g transform="translate(180 26) rotate(10 90 90) scale(.42)">${monster(9)}</g></svg>`,
  ren: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#9fd8f7"/><path d="M0 124h120v36H0zM166 124h134v36H166z" fill="#a8642c"/><path d="M0 124h120v10H0zM166 124h134v10H166z" fill="#5fae4b"/><g transform="translate(92 34) scale(.38)">${k}</g>${[196, 224, 252].map((x, i) => `<rect x="${x}" y="36" width="26" height="26" fill="${i === 1 ? "#ffc928" : "#c9a06a"}" stroke="#7a4a2a" stroke-width="3"/>`).join("")}<path d="M214 124c0-34 40-34 40 0z" fill="#9a6be0"/><circle cx="228" cy="112" r="5" fill="#fff"/><circle cx="241" cy="112" r="5" fill="#fff"/><circle cx="227" cy="113" r="2.5" fill="#2b1b4d"/><circle cx="240" cy="113" r="2.5" fill="#2b1b4d"/></svg>`,
  piloot: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#7cc0f0"/><rect y="98" width="300" height="62" fill="#79bb5e"/><path d="M0 98l40-24 40 24 50-34 50 34 40-20 80 20z" fill="#8fb3c9"/><circle cx="196" cy="58" r="34" fill="none" stroke="#2b1b4d" stroke-width="11"/><circle cx="196" cy="58" r="34" fill="none" stroke="#ffc928" stroke-width="7"/><circle cx="256" cy="44" r="13" fill="none" stroke="#ffc928" stroke-width="4"/><ellipse cx="100" cy="110" rx="76" ry="7" fill="#c22d33"/><g transform="translate(66 42) scale(.34)">${k}</g><path d="M78 100h44q0 28-22 28t-22-28z" fill="#e0383e"/></svg>`,
  ballon: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#7accf4"/><path d="M0 136q80-24 160-6t140-10v40H0z" fill="#86c765"/><g transform="translate(24 38) scale(.46)">${k}</g>${[["#e0383e", 34, "8"], ["#1f6fd0", 80, "6"], ["#1c9a50", 126, "9"]].map(([f, y, t], i) => `<g transform="translate(${i === 1 ? 236 : 214} ${y})"><circle r="21" fill="${f}"/><rect x="-14" y="-12" width="28" height="24" rx="7" fill="#fff"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#2b1b4d">${t}</text></g>`).join("")}</svg>`,
  boemerang: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#f2c98a"/><path d="M0 0h50v40H0zM100 0h50v40h-50zM200 0h50v40h-50zM50 40h50v40H50zM150 40h50v40h-50zM250 40h50v40h-50zM0 80h50v40H0zM100 80h50v40h-50zM200 80h50v40h-50zM50 120h50v40H50zM150 120h50v40h-50zM250 120h50v40h-50z" fill="#ebbd78"/><g transform="translate(22 60) scale(.46)">${k}</g><g transform="translate(192 14) scale(.44)">${monster(4)}</g><path d="M112 96q40-10 76-34" fill="none" stroke="#2b1b4d" stroke-opacity=".45" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/><g transform="translate(148 92) rotate(-24)" fill="none" stroke-linecap="round"><path d="M-17 12Q0-17 17 12" stroke="#2b1b4d" stroke-width="16"/><path d="M-17 12Q0-17 17 12" stroke="#ffc928" stroke-width="10"/></g></svg>`,
  zoekles: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#8edcf2"/><path d="M0 84q80-24 160-4t140-10v90H0z" fill="#86c765"/><g transform="translate(36 22) scale(.42)">${monster(5)}</g><g transform="translate(168 16) scale(.44)">${k}</g>${[[78, "4"], [212, "7"]].map(([x, t]) => `<g fill="#3f8a3a"><circle cx="${x - 28}" cy="126" r="23"/><circle cx="${x + 28}" cy="126" r="23"/><circle cx="${x}" cy="124" r="27"/></g><rect x="${x - 21}" y="78" width="42" height="30" rx="8" fill="#fff" stroke="#2b1b4d" stroke-width="3"/><text x="${x}" y="101" text-anchor="middle" font-size="23" font-weight="800" fill="#2b1b4d">${t}</text>`).join("")}</svg>`,
  stuiter: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#6a7ce0"/><g fill="#fff"><circle cx="30" cy="24" r="2.5"/><circle cx="120" cy="16" r="2"/><circle cx="270" cy="30" r="3"/><circle cx="190" cy="22" r="2"/></g>${[[62, "12"], [150, "15"], [238, "18"]].map(([x, t]) => `<path d="M${x - 36} 50h72v12h-72z" fill="#8a4f20"/><path d="M${x - 36} 50h72v5h-72z" fill="#5fae4b"/><rect x="${x - 22}" y="66" width="44" height="26" rx="8" fill="#fff"/><text x="${x}" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#2b1b4d">${t}</text>`).join("")}<path d="M0 146h300v14H0z" fill="#8a4f20"/><path d="M0 146h300v5H0z" fill="#5fae4b"/><circle cx="150" cy="119" r="25" fill="#e0444f"/><g transform="translate(129 97) scale(.21)">${k}</g></svg>`,
  blokken: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#8fd0f7"/><path d="M0 110q70-30 150-6t150-12v60H0z" fill="#a9dba5"/><path d="M0 134h300v26H0z" fill="#b06a30"/><path d="M0 134h300v8H0z" fill="#58ad45"/>${[[60, "kat"], [150, "vis"], [240, "bal"]].map(([x, t]) => `<rect x="${x - 32}" y="16" width="64" height="42" fill="#f3a93c" stroke="#2b1b4d" stroke-width="3"/><rect x="${x - 25}" y="23" width="50" height="28" rx="7" fill="#fff"/><text x="${x}" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#2b1b4d">${t}</text>`).join("")}<g transform="translate(112 62) scale(.38)">${k}</g></svg>`,
  ringen: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#7cc0f0"/><rect y="84" width="300" height="76" fill="#79bb5e"/><path d="M0 84l40-20 40 20 50-28 50 28 40-18 80 18z" fill="#93b9cf"/>${[[58, "20"], [150, "24"], [242, "28"]].map(([x, t]) => `<circle cx="${x}" cy="58" r="33" fill="none" stroke="#2b1b4d" stroke-width="11"/><circle cx="${x}" cy="58" r="33" fill="none" stroke="#ff8a3c" stroke-width="7"/><rect x="${x - 21}" y="44" width="42" height="28" rx="8" fill="#fff"/><text x="${x}" y="65" text-anchor="middle" font-size="20" font-weight="800" fill="#2b1b4d">${t}</text>`).join("")}<ellipse cx="150" cy="132" rx="70" ry="7" fill="#c22d33"/><g transform="translate(117 78) scale(.33)">${k}</g><path d="M128 126h44q0 26-22 26t-22-26z" fill="#e0383e"/></svg>`,
  lijn: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#7cc8f5"/><path d="M0 122h300v38H0z" fill="#6cb653"/><path d="M24 128h252" stroke="#2b1b4d" stroke-width="6" stroke-linecap="round"/><path d="M24 118v20M150 118v20M276 118v20M196 92v36" stroke="#2b1b4d" stroke-width="5"/><path d="M196 88l26 9-26 10z" fill="#e0383e"/><g font-size="17" font-weight="800" fill="#2b1b4d" text-anchor="middle"><text x="24" y="155">0</text><text x="150" y="155">50</text><text x="270" y="155">100</text></g><path d="M44 50Q50 8 92 8t48 42l-16-6-16 6-16-6-16 6-16-6z" fill="#e0383e"/><path d="M46 50l34 26M92 46v28M138 50l-34 26" stroke="#2b1b4d" stroke-width="2"/><g transform="translate(62 62) scale(.3)">${k}</g></svg>`,
  bouw: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#ffe3b0"/><path d="M0 128h300v32H0z" fill="#c98537"/><path d="M8 126h284" stroke="#2b1b4d" stroke-width="5"/><path d="M14 84h42v32H14z" fill="#e0383e"/><path d="M50 58h30v58H50z" fill="#1f6fd0"/><g transform="translate(22 26) scale(.26)">${k}</g>${[["v", 92], ["i", 158], ["s", 224]].map(([t, x], i) => `<rect x="${x}" y="72" width="58" height="44" rx="8" fill="${["#ffc928", "#8bd674", "#9fd0ff"][i]}" stroke="#2b1b4d" stroke-width="3"/><text x="${x + 29}" y="104" text-anchor="middle" font-size="32" font-weight="800" fill="#2b1b4d">${t}</text>`).join("")}<g fill="#2b1b4d">${[28, 66, 106, 136, 172, 202, 238, 268].map(x => `<circle cx="${x}" cy="119" r="8"/>`).join("")}</g><text x="190" y="54" font-size="44" text-anchor="middle">🐟</text></svg>`,
  bowl: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#5a2ba6"/><path d="M100 20h100l70 140H30z" fill="#e9b56b"/>${[[126, 58], [150, 58], [174, 58], [138, 68], [162, 68], [150, 78]].map(([x, y]) => `<path d="M${x - 5} ${y}c-7-12-2-16-3-22 0-9 16-9 16 0-1 6 4 10-3 22z" fill="#fff" stroke="#2b1b4d"/>`).join("")}<circle cx="150" cy="122" r="28" fill="#1f6fe0"/><g transform="translate(127 97) scale(.23)">${k}</g></svg>`,
  baan: k => `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#ffc08a"/><path d="M0 120q60-40 110-10t70 20 120-50" fill="none" stroke="#2b1b4d" stroke-width="10"/><path d="M0 118q60-40 110-10t70 20 120-50" fill="none" stroke="#e0383e" stroke-width="5"/><circle cx="196" cy="84" r="42" fill="none" stroke="#e0383e" stroke-width="6"/><g transform="translate(36 28) scale(.36)">${k}</g><path d="M46 78h54q2 20-12 20H56q-10 0-10-20z" fill="#1f6fe0"/></svg>`
};
function hal() {
  if (!mag(kid, "hal")) return kaartScherm();
  vanaf = "hal"; if (klein()) zegt("Kies een spel.");
  const n = gevangen(kid);
  show(`${kop("kaart", "Speelhal")}<div class="pg"><h1>${proef(kid) ? "Alles staat open" : klein() ? ic("tijd") + duur(kid.sec) : duur(kid.sec) + " speeltijd"}</h1>${proef(kid) ? `<p class="txtp"><b>Je mag alles uitproberen. Er gaat geen speeltijd af.</b></p>` : ""}${halRest(kid) < 1e9 ? `<p class="txtp"><b>${halRest(kid) < 3 ? "Je hebt genoeg gespeeld voor vandaag. Morgen mag je weer!" : `Vandaag mag je nog ${duur(halRest(kid))} spelen.`}</b></p>` : ""}<p class="txtp halt">Elk nieuw level dat je haalt geeft ${tijdTekst(kid.win)}. Kies zelf welk spel je speelt. Tijd die over is, blijft bewaard.</p><p class="sleut">${reeksBalk(reeksNu(kid))}<span>Win ${RIJ} levels op een rij en krijg ${rijMin(0)} extra.${reeksNu(kid) ? " Ga je nu spelen, dan begint de rij opnieuw." : ""}</span></p>${kid.per || kid.min ? `<button class="b w s" data-a="kluis" style="margin-top:12px">${ic("tijd")}iPad-tijd: ${kid.min} minuten</button>` : ""}<div class="hal">${HAL.filter(x => mag(kid, "spel", x.id)).map(x => { const open = spelOpen(x); const kan = open && halNu(kid) >= 3 && (topVan(x.id) || kid.hi[x.id] > 0); return `<div><button data-a="${kan ? "start-spel" : "uitleg"}" data-v="${x.id}" class="${open ? "" : "slot"}">${PLAATJE[x.id](ik(kid))}<b>${x.naam}</b>${open ? `<span class="hniv">Level ${rondeVan(x.id).lv} ${hartjes(rondeVan(x.id).hart)}${kronen(x.id) ? ` ${KROON}${kronen(x.id)}` : ""}</span>` : ""}<small class="${open ? "op" : ""}">${open ? (topVan(x.id) ? `Record: ${duizend(topVan(x.id).pt)} punten` : kid.hi[x.id] ? "Haal een record!" : "Nieuw!") : klein() ? `<span class="nogm">${ic("monsters")}${n} / ${x.nodig}</span>` : `Vang ${x.nodig} ${x.nodig === 1 ? "monster" : "monsters"} om dit te openen (${n} van ${x.nodig})`}</small></button>${kan ? `<button class="hnv" data-a="uitleg" data-v="${x.id}">${ic("luister")}Uitleg</button>` : ""}</div>`; }).join("")}</div></div>`, LILA);
}
/* ---------- mijn doel ---------- */
function kunnen() { // eigen voortgang voor het kind, zonder percentages
  const c = Object.entries(kid.cats || {}).filter(x => x[1][0] >= 5).map(([n, [a, g]]) => { const r = (kid.rc || {})[n] || "", p = r.length >= 5 ? r.split("1").length / r.length - 1 / r.length : Math.min(1, g / a); const m = /^Tafel van (\d+)$/.exec(n), heel = !m || tafelKlaar(kid, +m[1]) || doelOk(kid, tafelDoel(+m[1])); return { n, r, v: p >= .9 && heel ? 2 : p >= .7 ? 1 : 0 }; });
  const kaartje = x => { const l = /^Lezen/.test(x.n), naam = kortCat(x.n).replace(/^./, q => q.toUpperCase()); return `<div>${ic(levelIcoon({ l: naam, src: [{ g: () => ({ cat: x.n }) }] }, l ? "l" : "r"))}<span>${esc(naam)}${x.r ? `<span class="blok" aria-hidden="true">${x.r.split("").map(q => `<i class="${q === "1" ? "g" : "f"}"></i>`).join("")}</span>` : ""}</span></div>`; };
  const deelt = (v, kopje) => { const z = c.filter(x => x.v === v); return z.length ? `<h2>${kopje}</h2><div class="dt">${z.map(kaartje).join("")}</div>` : ""; }, n = Object.values(kid.stats).filter(s => s[2] >= 2).length, T = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].concat(kid.doel && +kid.doel.slice(1) > 12 && /^t/.test(kid.doel) ? [+kid.doel.slice(1)] : []);
  const tk = kid.r > 3 || T.some(a => TIEN.some(b => weet(kid, b, a)));
  show(`${kop("dex", "Dit kan ik al")}<div class="pg"><h1>${n ? `Je weet al ${n} ${n === 1 ? "opgave" : "opgaven"}!` : "Hier zie je wat je al kunt"}</h1><p class="txtp">${c.length || n ? "Een opgave telt mee als je hem twee keer achter elkaar goed had." : "Speel een paar levels, dan komt hier te staan wat je al goed kunt."}</p>${deelt(2, "Dit kan ik al")}${deelt(1, "Bijna!")}${deelt(0, "Hier word ik steeds beter in")}${tk ? `<h2>Mijn tafelkaart</h2><div class="box"><table class="tkaart"><tr><th>×</th>${TIEN.map(a => `<th>${a}</th>`).join("")}</tr>${T.map(b => `<tr><th>${b}</th>${TIEN.map(a => `<td class="w${weet(kid, a, b)}">${a * b}</td>`).join("")}</tr>`).join("")}</table><div class="leg"><span><i style="background:#1c7f44"></i>weet ik</span><span><i style="background:#bfe6a8"></i>bijna</span><span><i style="background:#f0a33a"></i>nog lastig</span><span><i style="background:#e6dff2"></i>nog niet gedaan</span></div></div>` : ""}</div>`, LILA);
}
function speluitleg(id, stil) {
  const x = HAL.find(y => y.id === id); if (!mag(kid, "hal") || !mag(kid, "spel", id)) return kaartScherm(); if (!spelOpen(x)) return klein() ? zegt("Dit spel is nog dicht. Vang nog meer monsters, dan gaat het open!") : toast(`Vang nog ${x.nodig - gevangen(kid)} monster${x.nodig - gevangen(kid) === 1 ? "" : "s"} om ${x.naam.toLowerCase()} te openen`);
  const v = rondeVan(id), top = topVan(id), pijl = (d, t, i) => proef(kid) ? `<button data-a="niveau" data-v="${id}:${d}" aria-label="${t}" ${v.lv + d < 1 ? "disabled" : ""}>${i}</button>` : "";
  const nivs = `<div class="nivs"><div>${pijl(-1, "Makkelijker", "−")}<b>Level ${v.lv} ${hartjes(v.hart)}</b>${pijl(1, "Moeilijker", "+")}</div>${baasRij(v.lv)}<small>${LEVENZIN}</small>${top ? `<small>Record: ${duizend(top.pt)} punten</small>` : ""}</div>`;
  show(`<div class="full">${decor(3)}${terug("hal")}<div class="mid"><div class="panel"><h1>${x.naam}</h1><div style="width:min(${innerHeight < 800 ? 300 : 420}px,100%)" class="spb">${PLAATJE[id](ik(kid))}</div><p>${x.uitleg}</p>${nivs}${stem() ? `<button class="spk" data-a="leesdit" aria-label="Lees voor">${ic("luister")}</button>` : ""}${kid.sec >= 3 && halNu(kid) < 3 ? "<p>Je hebt genoeg gespeeld voor vandaag. Morgen mag je weer!</p>" : halNu(kid) < 3 ? `<p>Je speeltijd is op. Versla een monster, dan krijg je ${tijdTekst(kid.win)}!</p>` : ""}<div class="row">${halNu(kid) < 3 ? `<button class="b" data-a="kaart">${ic("rekenen")}Naar de levels</button>${extraVraag()}` : `<button class="b" data-a="start-spel" data-v="${id}">${ic("speel")}Spelen (${duur(halNu(kid))})</button>`}</div></div></div></div>`, GROND[3]);
  if (hulp() && !stil) zegt(halNu(kid) < 3 && kid.sec < 3 ? "Je speeltijd is op. Versla een monster, dan mag je weer spelen!" : x.naam + ". " + x.uitleg + " " + LEVENZIN);
}
// Een ronde blijft bewaard als de speeltijd op is: level, levens en punten. Zijn de levens op, dan begin je weer bij level 1.
const LEVENZIN = "Je hebt 3 levens. Elke 1000 punten krijg je een extra leven.", BEGINNIV = { 3: 1, 4: 1, 5: 2, 6: 3, 7: 4, 8: 5 };
const nieuweRonde = () => ({ lv: 1, hart: LEVENS, pt: 0, bon: 0 }), rondeVan = id => { const r = zorg(kid, "ronde", {}); if (!r[id] || r[id].hart < 1) r[id] = nieuweRonde(); return r[id]; }, topVan = id => zorg(kid, "top", {})[id];
const lastig = (lv, k = kid) => Math.min(NIVMAX, k.gr === 3 ? 1 + Math.floor((lv - 1) / 2) : BEGINNIV[k.r] + lv - 1); // groep 3 klimt langzamer
const nieuwBij = lv => Object.keys(NIEUWS.vlieg).map(Number).filter(q => q <= lastig(lv) && (lv > 1 ? q > lastig(lv - 1) : q === lastig(lv))); // wat er in dit level voor het eerst bij komt
// Vijf bolletjes: hoe ver nog tot het baaslevel. lv = het level dat nu komt.
const KROON = `<svg class="krn" viewBox="0 0 24 20" aria-hidden="true"><path d="M3 18L1 5l6 5 5-9 5 9 6-5-2 13z" fill="#ffc928" stroke="#2b1b4d" stroke-width="1.8" stroke-linejoin="round"/></svg>`, kronen = id => zorg(kid, "kroon", {})[id] || 0;
const baasRij = lv => { const nu = (lv - 1) % BAAS; return `<div class="brij" role="img" aria-label="${nu === BAAS - 1 ? "Nu komt het baaslevel" : `Nog ${BAAS - 1 - nu} tot het baaslevel`}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < nu ? "ja" : i === nu ? "nu" : ""}">${i === BAAS - 1 ? KROON : ""}</i>`).join("")}</div>`; };
let dicht = 0; // even geen knoppen, zodat doortikken na een spel niets raakt
// Wie al vinkjes heeft, kiest eerst: doorgaan voor de bonus of nu spelen (dan begint de rij opnieuw).
function rijKeuze(id) {
  const n = reeksNu(kid), nog = RIJ - n, t = `Nog ${["", "één level", "twee levels", "drie levels", "vier levels"][nog]} voor de bonus. Wil je doorgaan of nu spelen?`;
  show(`<div class="full">${decor(3)}${terug("hal")}<div class="mid"><div class="panel"><h1>Wil je de bonus halen?</h1>${reeksBalk(n)}<p>${t} Ga je nu spelen, dan begint de rij opnieuw.</p><div class="kies2"><button class="ja" ${volgend()}>${monster(nuLevel() < 0 ? mon(0) : mon(nuLevel()))}<b>Doorgaan</b></button><button data-a="toch-spelen" data-v="${id}">${PLAATJE[id](ik(kid))}<b>Nu spelen</b></button></div></div></div></div>`, GROND[3]);
  if (hulp()) zegt(t);
}
function speel(id, _, toch) {
  stemStop();
  if (halNu(kid) < 3) return speluitleg(id);
  if (toch !== true && !proef(kid) && reeksNu(kid)) return rijKeuze(id);
  const x = HAL.find(y => y.id === id), k = kid, had = k.sec, mocht = halNu(k), d = vandaag(k), hal0 = d.hal || 0, over = r => { if (proef(k)) return; k.sec = had - (mocht - r); d.hal = hal0 + mocht - r; };
  const R = rondeVan(id), praat = t => { if (!db.stil && (k.inst || {}).lees !== 0) zegt(t); }; if (!proef(k)) k.reeks = null;
  show(`<div class="veld"><canvas></canvas><div class="stand"></div><button class="b w s" data-a="stopspel">${ic("terug")}<span>Terug</span></button></div>`);
  const nw = nieuwBij(R.lv), baas = isBaas(R.lv); if (hulp() || nw.length) praat((baas ? "Baaslevel! " : "") + (nw.length ? `Nieuw! ${NIEUWS[id][nw[nw.length - 1]]}!` : doelZin(id)));
  speel.stop = startSpel(id, app.querySelector(".veld"), { ronde: R, n: lastig(R.lv), nieuw: nw, svg: ik(kid), plaat: n => monster(n), toon, tijd: mocht, tik: r => { over(r); if (r % 5 === 0) save(); }, kwijt: save, extra: () => praat("Je hebt een extra leven!"), klaar: (e, rest) => {
    dicht = Date.now() + 800; over(rest); const lv = R.lv; if (e.af === "stop") { save(); return kid === k ? hal() : 0; }
    R.pt += e.punten; const top = zorg(k, "top", {}), oud = top[id], rec = R.pt > (oud ? oud.pt : 0), eerst = rec && oud && !R.rec; if (rec) { top[id] = { pt: R.pt, lv }; if (oud) R.rec = 1; } const dood = e.af === "dood", pt = R.pt, hart = R.hart, nog = HARTPT - pt % HARTPT;
    const kr = zorg(k, "kroon", {}), kroonBij = !dood && baas && lv / BAAS > (kr[id] || 0); if (kroonBij) kr[id] = lv / BAAS; if (dood) k.ronde[id] = nieuweRonde(); else R.lv++; save(); if (kid !== k) return;
    if (!dood || rec) confetti(); if (rec && (dood || eerst)) toon([[523, 0, .15], [659, .13, .15], [784, .26, .3]]);
    const op = halNu(kid) < 3, dagOp = op && kid.sec >= 3, isRec = rec && (oud || dood);
    show(`<div class="full res">${decor(3)}${terug("hal")}<div class="mid"><div class="big">${ik(kid)}</div><div class="panel"><h1>${dood ? "Game over" : baas ? "Baas verslagen!" : `Level ${lv} gehaald!`}</h1>${dood ? "" : `<div class="hrs">${hartjes(hart)}</div>${baasRij(lv + 1)}`}${kroonBij ? `<div class="rec">${KROON}Je hebt een kroon verdiend!</div>` : ""}<div class="ptn"><b id="ptn">${duizend(pt)}</b> punten</div>${isRec ? `<div class="rec">${ic("arena")}Nieuw record!</div>` : `<p>${oud ? `Record: ${duizend(oud.pt)} punten` : ""}</p>`}${dood ? `<p>Je kwam tot level ${lv}.</p>` : `${e.foutloos ? `<p>Foutloos! + ${baas ? 100 : 50} punten</p>` : ""}${hart < MAXHART ? `<div class="nivs"><i class="nvb"><b style="width:${100 - nog / HARTPT * 100}%"></b></i><small>Nog ${nog} punten tot een extra leven</small></div>` : ""}`}<p>${dagOp ? "Je hebt genoeg gespeeld voor vandaag. Morgen mag je weer!" : op ? `Je speeltijd is op.${dood ? "" : " Je ronde blijft bewaard."} Versla een monster, dan krijg je weer ${tijdTekst(kid.win)}!` : `Je hebt nog ${duur(halNu(kid))}.`}</p><div class="row">${op ? "" : `<button class="b" data-a="start-spel" data-v="${id}">${dood ? `${ic("nog")}Opnieuw ${hartjes(LEVENS)}` : `${isBaas(lv + 1) ? KROON + "Baaslevel" : `${ic("verder")}Level ${lv + 1}`}`}</button>`}<button class="b ${op ? "" : "w"}" ${volgend()}>${ic("rekenen")}Verder leren</button>${op ? extraVraag() : ""}</div></div></div></div>`, GROND[3]);
    optellen(document.getElementById("ptn"), pt - e.punten, pt);
    if (hulp()) zegt((dood ? "Game over!" : baas ? "Baas verslagen!" : "Level gehaald!") + (kroonBij ? " Je hebt een kroon verdiend!" : "") + (isRec && (dood || eerst) ? " Nieuw record!" : "") + (op && !dagOp ? " Je speeltijd is op. Versla een monster, dan mag je weer spelen!" : ""));
  } });
}
function optellen(e, van, tot) { // punten lopen op
  if (rustig.matches || van >= tot) return; const t0 = Date.now(), f = () => { if (!document.contains(e)) return; const k = Math.min(1, (Date.now() - t0) / 900); e.textContent = duizend(Math.round(van + (tot - van) * k)); if (k < 1) requestAnimationFrame(f); }; f();
}

/* ---------- leerspellen: spelen met de opgaven zelf ---------- */
let LESN = 10; let LES = null, LVNU = 0; // LVNU: het level dat je als leerspel speelt
const pasBron = x => { let n = 0; for (let i = 0; i < 12; i++) if (pastLes(x.g())) n++; return n > 1 && { l: x.l, g() { let q, i = 0; do q = x.g(); while (!pastLes(q) && ++i < 60); return q; } }; };
const SCHATKIST = `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M6 26C6 12 14 6 24 6h16c10 0 18 6 18 20z" fill="#c9762b" stroke="#2b1b4d" stroke-width="4"/><path d="M6 26h52v24H6z" fill="#a85c1e" stroke="#2b1b4d" stroke-width="4" stroke-linejoin="round"/><path d="M16 8v42M48 8v42" stroke="#ffc928" stroke-width="5"/><rect x="25" y="20" width="14" height="16" rx="4" fill="#ffc928" stroke="#2b1b4d" stroke-width="3"/><circle cx="32" cy="28" r="2.5" fill="#2b1b4d"/></svg>`;
function lesUitleg(id) {
  const x = LEER.find(y => y.id === id);
  show(`<div class="full">${decor(3)}${terug("kaart")}<div class="mid"><div class="panel"><h1>${x.naam}</h1><div style="width:min(420px,100%)" class="spb">${PLAATJE[id](ik(kid))}</div><p>${x.uitleg}</p>${stem() ? `<button class="spk" data-a="leesdit" aria-label="Lees voor">${ic("luister")}</button>` : ""}<div class="row"><button class="b" data-a="start-les" data-v="${id}">${ic("speel")}Spelen</button></div></div></div></div>`, GROND[3]);
  if (hulp()) zegt(x.naam + ". " + x.uitleg);
}
function lesStart(id) {
  zegt(" ", true); LESN = zacht() ? 6 : 10; const k = kid, l = lijst(k)[LVNU], eigen = id === "bouw" || id === "lijn"; DM = null;
  let rij = eigen ? kies([id === "bouw" ? bouwBron(k.l) : lijnBron(k.r)], LESN, k.stats) : l.mix ? dagMix(l.src.map(pasBron).filter(Boolean), LESN, k.stats) : zacht() && k.pad === "r" ? opbouw(kies([pasBron(l.src[0])], LESN * 2, k.stats)).slice(0, LESN) : kies([pasBron(l.src[0])], LESN, k.stats); if (!eigen) { if (!zacht() || k.doelZ) rij = metExtra(rij, pastLes); if (k.pad === "r") rij = opbouw(rij); }
  LES = { id, rij, goed: 0, nr: 0, moe: levelMoeite(k[k.pad], LVNU, lijst(k).length) }; const mij = LES;
  show(`<div class="veld"><canvas></canvas><div class="vraag" id="vraag"></div><div class="stand"></div><button class="b w s" data-a="stoples">${ic("terug")}<span>Terug</span></button></div>`);
  const veld = app.querySelector(".veld"); if (id === "bouw") { veld.classList.add("bouw"); LES.spel = { stop() { } }; return bouwVraag(); }
  LES.spel = startLes(id, veld, { svg: ik(kid), plaat: n => monster(n), toon, n: LESN, foe: mon(LVNU), top: () => document.getElementById("vraag").getBoundingClientRect().bottom + 12,
    kies: a => { if (LES !== mij || kid !== k) return; const q = LES.q, goed = a === (q.type === "num" ? nl(q.ans) : q.ans); LES.klaar = goed; if (!q.weer) { telMee(q, goed, LES.moe); if (goed) LES.goed++; } toon(goed ? [[620, 0, .12], [880, .1, .22]] : [[260, 0, .18], [210, .15, .25]], goed ? "triangle" : "sine"); LES.rij.shift(); if (goed) LES.nr++; else { q.weer = true; if (zacht() && k.pad === "r" && !eigen && LES.rij.length) { const n = LES.rij.filter(x => !x.weer).length; LES.rij = makkelijker(l.src, n, pastLes).concat(LES.rij.filter(x => x.weer)); } LES.rij.push(q); } },
    verder: () => { if (LES === mij) LES.rij.length ? lesVraag() : lesEinde(); },
    uitleg: () => { if (LES !== mij) return; const d = document.createElement("div"); d.className = "why lesw"; d.innerHTML = `<strong>Bijna! Kijk even mee:</strong>${stem() ? `<button class="spk" data-a="lesw" aria-label="Lees de uitleg voor">${ic("luister")}</button>` : ""}${beeldUitleg(LES.q)}<div>${LES.q.why}</div><button class="b" data-a="lesverder">${ic("verder")}Ik snap het</button>`; veld.append(d); if (hulp()) zegt(uitspraak(LES.q.why)); } });
  lesVraag();
}
function lesVraag() {
  const q = LES.q = LES.rij[0], el = document.getElementById("vraag"), t = opdracht(q), spk = (q.hoor ? stem(q.hoor) : stem() && t) ? `<button class="spk" data-a="leesles" aria-label="Lees voor">${ic("luister")}</button>` : "", vak = `<span class="in">?</span>`, luister = q.hoor && stem(q.hoor), flits = !luister && (q.hoor || q.flits);
  app.querySelector(".stand").textContent = `${LES.nr} van ${LESN}`;
  el.innerHTML = `${q.text && !(q.hoor && !stem(q.hoor)) ? `<div class="txt">${q.text}</div>` : flits ? `<div class="txt">Kijk goed! Welk woord zag je?</div>` : ""}${q.clock != null ? klok(q.clock) : ""}${q.digi ? `<div class="digi">${q.digi}</div>` : ""}${q.plaat ? `<div class="plaat">${q.plaat}</div>` : ""}${q.groot ? `<div class="word">${q.groot}</div>` : ""}${q.zin ? `<div class="zin">${q.zin}</div>` : ""}${q.type === "num" && (q.sum || q.post) ? `<div class="sum">${q.post ? `${q.pre} ${vak} ${q.post}` : `${q.sum} ${vak}`}</div>` : ""}${flits ? `<div class="word" id="flits"></div><button class="b w s" data-a="lesflits">${ic("oog")}Nog eens</button>` : ""}${spk}`;
  if (luister) zegWoord(q.hoor); else if (flits) flitsen(flits); else if (hulp() && t) zegt(uitspraak(t));
  const opts = keuzes(q, LESSPEL[LES.id].n); LES.spel.vraag(q.lijn ? [nl(q.ans)] : opts, q.type === "num" ? nl(q.ans) : q.ans, LES.nr, q);
}
// woordtrein: tik de klanken in volgorde; elke klank wordt een wagon
function bouwVraag() {
  const q = LES.q = LES.rij[0], veld = app.querySelector(".veld"), luister = stem(LES.q.ans); LES.plek = 0; LES.mis = 0; LES.mispl = 0;
  veld.innerHTML = `${decor(0)}<div class="stand">${LES.nr} van ${LESN}</div><button class="b w s" data-a="stoples">${ic("terug")}<span>Terug</span></button><div class="bw"><div class="bwv">${q.plaat ? `<div class="plaat">${q.plaat}</div>` : ""}${luister ? `<button class="b" data-a="bouwhoor">${ic("luister")}Luister</button>` : q.plaat ? "" : `<div class="word" id="flits"></div><button class="b w s" data-a="bouwhoor">${ic("oog")}Nog eens</button>`}</div><div class="trein"><svg class="loc" viewBox="0 0 100 90" aria-hidden="true"><path d="M10 34h52v34H10z" fill="#e0383e" stroke="#2b1b4d" stroke-width="4"/><path d="M58 10h32v58H58z" fill="#1f6fd0" stroke="#2b1b4d" stroke-width="4"/><path d="M66 19h16v18H66z" fill="#e6f7ff" stroke="#2b1b4d" stroke-width="3"/><path d="M18 14h16l-4 20h-8z" fill="#ffc928" stroke="#2b1b4d" stroke-width="4" stroke-linejoin="round"/><circle cx="26" cy="72" r="12" fill="#2b1b4d"/><circle cx="26" cy="72" r="5" fill="#ffc928"/><circle cx="72" cy="72" r="12" fill="#2b1b4d"/><circle cx="72" cy="72" r="5" fill="#ffc928"/></svg>${q.kl.map(() => `<span class="wagon"></span>`).join("")}</div><div class="tegels">${q.tegels.map(t => `<button data-a="tegel" data-v="${t}">${t}</button>`).join("")}</div></div>`;
  if (luister) zegWoord(q.ans); else if (!q.plaat) flitsen(q.ans);
}
function tegel(t, b) {
  const q = LES.q, mij = LES; if (LES.plek >= q.kl.length) return;
  if (t !== q.kl[LES.plek]) { LES.mis++; LES.mispl++; toon([[240, 0, .15]], "sine"); beweeg(b, [{ transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 260 }); if (LES.mispl > 1) { const g = [...app.querySelectorAll(".tegels button")].find(x => !x.disabled && x.dataset.v === q.kl[LES.plek]); if (g) g.classList.add("tip"); } return; }
  const w = app.querySelectorAll(".wagon")[LES.plek]; w.textContent = t; w.classList.add("vol"); b.disabled = true; b.classList.remove("tip"); LES.plek++; LES.mispl = 0; toon([[440 + LES.plek * 50, 0, .1]]); beweeg(w, [{ transform: "translateY(60px) scale(.6)" }, { transform: "none" }], { duration: 200, easing: "ease-out" });
  if (LES.plek < q.kl.length) return;
  const goed = LES.mis === 0; if (!q.weer) { telMee(q, goed, LES.moe); if (goed) LES.goed++; } LES.rij.shift(); if (goed || q.weer) LES.nr++; else { q.weer = true; LES.rij.push(q); }
  setTimeout(() => { if (LES !== mij) return; if (stem(q.ans)) zegWoord(q.ans, 1); toon([[523, 0, .1], [784, .1, .2]]); beweeg(app.querySelector(".trein"), [{ transform: "none" }, { transform: "translateX(12px)", offset: .45 }, { transform: "translateX(-120vw)" }], { duration: 1500, easing: "ease-in", fill: "forwards" }); }, 250);
  setTimeout(() => { if (LES === mij) LES.rij.length ? bouwVraag() : lesEinde(); }, 1800);
}
function lesEinde() {
  const s = LES, k = kid; s.spel.stop(); LES = null; dicht = Date.now() + 500;
  k.hi[s.id] = Math.max(k.hi[s.id] || 0, s.goed); const l = lijst(k)[LVNU]; F = { i: LVNU, l: l.l, mix: l.mix, goed: s.goed, n: LESN, foe: mon(LVNU), w: wereld(LVNU) }; einde();
}

/* ---------- kluis en monsterboek ---------- */
function kluis() {
  const d = vandaag(kid), open = kid.bon.filter(b => !b.op);
  show(`${kop(vanaf, "Speeltijd")}<div class="pg"><h1>${kid.min} minuten gespaard</h1><p class="txtp">Vandaag verdiend: ${d.min} van maximaal ${kid.max} minuten.</p><div class="row" style="justify-content:flex-start;margin-top:18px"><button class="b" data-a="bon" ${kid.min < BON ? "disabled" : ""}>Maak een bon van ${BON} minuten</button>${kid.min < BON ? `<span class="txtp">Nog ${BON - kid.min} minuten sparen voor een bon.</span>` : ""}</div><h2>Jouw bonnen</h2>${open.length ? open.map(b => `<div class="tick"><div><b>${b.min} minuten</b><small>${esc(kid.name)}, ${wanneer(b.t)}</small></div><div class="row"><button class="b w s" data-a="stuur" data-v="${b.t}">Stuur een berichtje</button><button class="b w s" data-a="op" data-v="${b.t}">Bon gebruikt</button></div></div>`).join("") : `<p class="txtp">Je hebt nu geen bonnen. Een bon laat je zien aan je vader of moeder. Die geeft je de tijd op de iPad.</p>`}</div>`, LILA);
}
function dex() {
  vanaf = "dex";
  const n = MON.filter((_, i) => i > 2 && kid.caught[i]).length;
  show(`${kop("kaart", "Monsterboek")}<div class="pg"><h1>${n} van de ${MON.length - 3} gevangen</h1><p class="txtp">Tik op een monster om het je maatje te maken. In de arena maak je ze goud.</p><div class="row" style="margin-top:14px;justify-content:flex-start"><button class="b" data-a="kunnen">${ic("grafiek")}Dit kan ik al</button><button class="b w" data-a="maker">${kid.av ? "Eigen monster aanpassen" : "Maak je eigen monster"}</button></div><div class="dex">${kid.av ? `<button data-a="maat" data-v="av" class="${kid.mon === "av" ? "sel" : ""}">${monster(kid.av)}${esc(kid.name)}<small>Eigen monster</small></button>` : ""}${MON.map((m, i) => { const c = kid.caught[i]; return i < 3 && !c ? "" : `<button data-a="maat" data-v="${i}" class="${c > 1 ? "gold" : ""} ${c ? "" : "dark"} ${kid.mon === i ? "sel" : ""}" ${c ? "" : "disabled"}>${monster(i, c > 1)}${c ? m[0] : "???"}<small>${kid.mon === i ? "Jouw maatje" : i < 3 ? "Maatje" : WERELD[Math.floor((i - 3) / 6)]}</small></button>`; }).join("")}</div></div>`, LILA);
}

/* ---------- voortgang ---------- */
const optie = (van, v, f) => van.map(x => `<option value="${x}" ${x === v ? "selected" : ""}>${f(x)}</option>`).join("");
const GR = [3, 4, 5, 6, 7, 8], velden = k => `<div class="flds"><label class="fld">Naam<input id="f-name" maxlength="20" autocomplete="off" value="${esc(k.name)}"></label>${VAKKEN.map(v => [v.id, v.naam]).map(([v, n]) => `<label class="fld">${n}<select id="f-${v}">${optie(GR, k[v], x => "Groep " + x)}</select></label>`).join("")}<label class="fld">iPad-tijd per nieuw level<select id="f-per">${optie([0, 1, 2, 3, 5, 10], k.per, x => x ? x + (x === 1 ? " minuut" : " minuten") : "Geen")}</select></label><label class="fld">iPad-tijd, hoogstens per dag<select id="f-max">${optie([15, 30, 45, 60, 90, 120], k.max, x => x + " minuten")}</select></label></div>`;
/* ---------- voor ouders: achter een code van vier cijfers ---------- */
let OUD = { open: 0, in: "", eerst: "", mis: 0, wacht: 0, later: 0 }, TAB = "hoe";
const codeHash = c => { let h = 5381; for (const x of "lm" + c) h = (h * 33 ^ x.charCodeAt(0)) >>> 0; return h.toString(36); }; // tegen meekijkende kinderen, geen echte beveiliging
const binnen = () => OUD.open && Date.now() - OUD.open < 10 * 60000;
function ouder() { OUD.voor = OUD.geef = OUD.poort = null; OUD.wissel = 0; kid = null; form = null; if (binnen()) return overzicht(); OUD.in = ""; OUD.eerst = ""; codeScherm(); }
function codeScherm(fout) {
  const nieuw = !db.slot || OUD.wissel, p = OUD.poort;
  show(`<div class="full">${decor(3)}${terug("start")}<div class="mid"><div class="panel code"><h1>${p ? "Haal er even een ouder bij" : "Voor ouders"}</h1><p>${nieuw ? OUD.eerst ? "Typ de code nog een keer." : `${p ? "Ouder: kies" : "Kies"} een code van vier cijfers. Daarmee geef je speeltijd en stel je dingen in. Vertel hem niet aan je kind.` : "Typ je code."}</p><div class="bol" role="img" aria-label="${OUD.in.length} van 4 cijfers">${[0, 1, 2, 3].map(i => `<i class="${i < OUD.in.length ? "vol" : ""}"></i>`).join("")}</div>${fout ? `<p class="fout" role="alert">${fout}</p>` : ""}<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="code" data-v="${n}">${n}</button>`).join("")}<span></span><button data-a="code" data-v="0">0</button><button data-a="code" data-v="w" aria-label="Wis">⌫</button></div>${nieuw ? "" : `<button class="b w s" data-a="code-kwijt">Code vergeten?</button>`}${p ? `<div class="row"><button class="b w s" data-a="filmpje" data-v="ouders">${ic("speel")}Filmpje voor ouders</button>${p.mon != null ? `<button class="b w s" data-a="code-later">Later</button>` : ""}</div>` : ""}</div></div></div>`, GROND[3]);
}
function codeTik(v) {
  if (Date.now() < OUD.wacht) return codeScherm("Even wachten. Probeer het over een halve minuut opnieuw."); OUD.in = v === "w" ? OUD.in.slice(0, -1) : (OUD.in + v).slice(0, 4); if (OUD.in.length < 4) return codeScherm();
  const c = OUD.in; OUD.in = "";
  if (!db.slot || OUD.wissel) { if (!OUD.eerst) { OUD.eerst = c; return codeScherm(); } if (OUD.eerst !== c) { OUD.eerst = ""; return codeScherm("De codes zijn niet gelijk. Begin opnieuw."); } db.slot = codeHash(c); db.slotT = Date.now(); delete db.kwijt; OUD.wissel = 0; save(); meldAlles(); }
  else if (codeHash(c) !== db.slot) { if (++OUD.mis >= 5) { OUD.mis = 0; OUD.wacht = Date.now() + 30000; } return codeScherm("Deze code klopt niet."); }
  OUD.mis = 0; if (db.kwijt) { OUD.stop = db.kwijt; delete db.kwijt; save(); meldAlles(); } // wie de code kent, stopt een aanvraag voor een nieuwe
  if (OUD.poort) { const k = OUD.poort; OUD.poort = null; verder(k); return toast("Code opgeslagen. Je kind kan nu spelen!"); }
  if (OUD.voor) { const k = OUD.voor; OUD.voor = null; return extraScherm(k); } OUD.open = Date.now(); overzicht();
}
const meldAlles = () => { if (db.kop) db.kids.forEach(k => { if (k.mon != null) meld(k); }); };
// Eerst een code van een ouder, dan pas spelen. Speelde een kind hier al, dan mag het ook later.
const verder = k => { kid = k; maker.av = null; if (k.mon == null) kaartScherm(); else { welkom(); meld(k); } };
function naarSpel(k, stil) {
  if (db.slot || OUD.later && k.mon != null) return verder(k);
  kid = null; OUD.voor = OUD.geef = null; OUD.in = OUD.eerst = ""; OUD.wissel = 0; OUD.poort = k; codeScherm(); if (!db.stil && !stil) zegt("Haal er even een ouder bij.");
}
// Code vergeten: met een code van de gekoppelde telefoon, of een dag wachten. De tijd komt van internet, want de klok van de iPad kan een kind verzetten.
const DAGMS = 864e5, netTijd = async () => { const t = Date.parse((await fetch("sw.js?t=" + Date.now(), { method: "HEAD", cache: "no-store" })).headers.get("date")); if (!t) throw 0; return t; };
function codeKwijt() {
  const w = db.kwijt;
  show(`<div class="full">${decor(3)}${terug("ouder")}<div class="mid"><div class="panel"><h1>Code vergeten</h1>${db.kop ? `<p>Open Meekijken op je telefoon. Tik onderaan op <b>Oudercode vergeten</b> en maak een code. Vul die hier in.</p><div class="row"><input id="f-tel" class="cd" maxlength="9" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="Code van je telefoon"><button class="b" data-a="code-tel">Verder</button></div><p><b>Geen telefoon bij de hand?</b></p>` : ""}<p>${w ? `Er is een nieuwe code aangevraagd. Je kunt hem hier kiezen vanaf ${wanneer(w + DAGMS)}. Weet je de oude code weer? Typ die, dan stopt de aanvraag.` : "Vraag hier een nieuwe code aan. Na een dag kun je hem kiezen. Zo kan je kind het niet snel zelf doen."}</p><button class="b ${db.kop ? "w s" : ""}" data-a="code-vraag">${w ? "Nieuwe code kiezen" : "Nieuwe code aanvragen"}</button></div></div></div>`, GROND[3]);
}
const codeKies = () => { OUD.voor = OUD.poort = null; OUD.in = OUD.eerst = ""; OUD.mis = OUD.wacht = 0; OUD.wissel = 1; codeScherm(); };
// Eenmalig extra speeltijd, alleen met de oudercode. Telt ook boven op een daggrens.
const EXTRA = [1, 3, 5, 10], extraKnoppen = i => `<div class="row xtra">${EXTRA.map(n => `<button class="b s" data-a="extra" data-v="${i}|${n}">+ ${n} min</button>`).join("")}</div>`;
function extraGeef(k, min) { k.sec += min * 60; const d = vandaag(k); d.hal = (d.hal || 0) - min * 60; (d.xtra || (d.xtra = [])).push(min); save(); toon([[523, 0, .1], [659, .1, .1], [784, .2, .25]]); }
// De laatste keer extra tijd van vandaag terugdraaien. Wat al gespeeld is, kan niet meer terug.
const extraLaatst = k => { const x = vandaag(k).xtra; return x && x.length ? x[x.length - 1] : 0; };
function extraTerug(k) { const d = vandaag(k), min = extraLaatst(k); if (!min) return 0; d.xtra.pop(); const s = Math.min(k.sec, min * 60); k.sec -= s; d.hal = (d.hal || 0) + min * 60; save(); return s; }
const extraVraag = () => `<button class="b w" data-a="extra-vraag">${ic("tijd")}Extra tijd (ouder)</button>`;
function extraScherm(k) { // na de code, vanuit de Speelhal van het kind
  kid = k; show(`<div class="full">${decor(3)}${terug("hal")}<div class="mid"><div class="panel"><h1>Extra speeltijd voor ${esc(k.name)}</h1><p>Eén keer erbij, omdat het zo goed ging.</p>${extraKnoppen(db.kids.indexOf(k))}</div></div></div>`, GROND[3]); OUD.geef = k;
}
let QR = false; // is de QR-code open?
const naarQr = () => { const e = app.querySelector(".qr"); if (e) e.scrollIntoView({ block: "center" }); };
function overzicht(hernoem = -1) {
  if (!binnen()) return ouder(); OUD.open = Date.now(); kid = null; form = null; const stop = OUD.stop; OUD.stop = 0;
  show(`${kop("start", "Voor ouders")}<div class="pg"><h1>Wat leren ze?</h1>${stop ? `<div class="box"><b>Let op</b><p class="txtp">Iemand vroeg een nieuwe oudercode aan (${wanneer(stop)}). Die aanvraag is nu gestopt.</p></div>` : ""}${db.kids.map((k, i) => `<div class="box ok"><div class="okp">${k.mon == null ? monster(0) : ik(k)}</div><div class="okt">${i === hernoem ? `<div class="row nmw"><input id="f-naam" class="cd" maxlength="20" autocomplete="off" aria-label="Naam" value="${esc(k.name)}"><button class="b s" data-a="naam-ok" data-v="${i}">Opslaan</button></div>` : `<h2 style="margin:0">${esc(k.name)}</h2>`}<span class="txtp">${samenvatting(k)}</span></div><button class="b s" data-a="kind" data-v="${i}">Bekijken en instellen</button><div class="xt"><b>Extra speeltijd</b> (nu ${duur(k.sec)})${extraKnoppen(i)}${extraLaatst(k) ? `<button class="b w s xterug" data-a="extra-terug" data-v="${i}">${ic("terug")}${extraLaatst(k)} min terugdraaien</button>` : k.sec > 0 ? `<div class="row xtra">${[1, 5].map(n => `<button class="b w s xterug" data-a="extra-min" data-v="${i}|${n}">− ${n} min</button>`).join("")}</div>` : ""}</div><div class="xt wegr"><button class="b w s nmk" data-a="naam" data-v="${i}">Naam aanpassen</button><button class="b w s" data-a="weg" data-v="${i}">${esc(k.name)} verwijderen</button></div></div>`).join("") || `<p class="txtp">Er zijn nog geen spelers.</p>`}
<p class="txtp">Je ziet hier de kinderen die op dit toestel spelen.</p>
<h2>Dit toestel</h2><div class="box">${schuif("geluid", "", !db.stil, "Geluid", "Muziekjes, voorlezen en geluidjes")}<div class="row" style="justify-content:flex-start;margin-top:14px"><button class="b w s" data-a="code-nieuw">Code veranderen</button><button class="b w s" data-a="kopie">Back-up kopiëren</button><button class="b w s" data-a="terug">Back-up terugzetten</button></div>${db.slotT ? `<p class="txtp" style="margin-top:12px">Deze code is gekozen: ${wanneer(db.slotT)}.</p>` : ""}<div id="bk"></div><p class="txtp" style="margin-top:14px"><a href="privacy/">Privacy: wat de app bewaart</a></p></div>
<h2>Meekijken op je telefoon</h2><div class="box">${db.mee ? `<p class="txtp">${QR ? "Richt de camera van je telefoon op dit plaatje en tik op de link. Klaar!" : "Dit toestel is gekoppeld. Na elk level gaan naam, niveau en resultaten naar je telefoon."}</p>${QR ? qrSvg(location.href.replace(/[^/]*$/, "") + "meekijken/#" + db.mee) + `<p class="txtp">Heb je meer iPads? Doe daar hetzelfde. Alle kinderen komen bij elkaar op je telefoon. Laat dit plaatje alleen zien aan wie mag meekijken.</p>` : ""}<div class="row" style="justify-content:flex-start;margin-top:12px"><button class="b s" data-a="qr">${QR ? "Sluiten" : "Laat QR-code zien"}</button><button class="b w s" data-a="ontkoppel">Ontkoppelen</button></div>` : db.kop ? `<p class="txtp" style="margin-bottom:12px">Dit toestel is gekoppeld. Na elk level gaan naam, niveau en resultaten naar je telefoon.</p><button class="b w s" data-a="ontkoppel">Ontkoppelen</button>` : `<p class="txtp" style="margin-bottom:12px">Zie op je telefoon hoe het gaat. De voornaam, het niveau en de resultaten worden dan online bewaard. Alleen wie de QR-code of de link heeft, kan ze zien. <a href="privacy/">Lees wat er wordt bewaard</a></p><button class="b" data-a="meekijk">Maak een QR-code</button><details class="kc"><summary>Ik heb een code van mijn telefoon</summary><div class="row" style="justify-content:flex-start;margin-top:8px"><input id="f-code" class="cd" maxlength="9" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="Koppelcode"><button class="b s" data-a="koppel">Koppelen</button></div></details>`}</div></div>`, LILA);
}
const schuif = (a, v, aan, naam, uitleg) => `<button class="schf ${aan ? "aan" : ""}" data-a="${a}" data-v="${v}" role="switch" aria-checked="${!!aan}"><span>${naam}${uitleg ? `<small>${uitleg}</small>` : ""}</span><i></i></button>`;
function kindScherm(i, tab) {
  if (!binnen()) return ouder(); OUD.open = Date.now(); if (tab) TAB = tab; const k = db.kids[i]; form = { i };
  const zet = (w, id) => `${i}|${w}|${id == null ? "" : id}`, S = (w, id, naam, uitleg) => schuif("zet", zet(w, id), mag(k, w, id), naam, uitleg), kz = (w, nu, rij) => `<div class="kz tv">${rij.map(([x, n]) => `<button data-a="stel" data-v="${i}|${w}|${x}" class="${String(nu) === String(x) ? "on" : ""}">${n}</button>`).join("")}</div>`, inst = k.inst || {};
  const lastig = Object.entries(k.stats || {}).filter(([, s]) => s[2] < 0).map(([key]) => key).filter(x => /^\d+[x:+-]\d+$/.test(x)).slice(-12);
  const blad = {
    hoe: () => !(k.log || []).length ? `<p class="txtp" style="margin-top:20px">${esc(k.name)} heeft nog niet gespeeld. Na het eerste level zie je hier per vak wat goed gaat en wat lastig is.</p>` : `${k.doelZ && k.doel && doelVan(k.doel) ? `<p class="txtp"><b>Doel:</b> ${doelVan(k.doel).naam}, ${doelOk(k, doelVan(k.doel)) ? "gehaald" : `stap ${doelStap(k, doelVan(k.doel)) + 1} van de ${doelVan(k.doel).st.length}`}.</p>` : ""}${rapport(k)}${(() => { const v = Object.values(k.stats || {}), n = v.filter(s => s[4] >= 3).length, b = v.filter(s => s[4] > 0 && s[4] < 3).length; return n + b ? `<p class="txtp" style="margin-top:10px"><b>${n} opgaven zitten er goed in</b> (op drie verschillende dagen goed, met steeds meer tijd ertussen). ${b} zijn onderweg.</p>` : ""; })()}${lastig.length ? `<p class="txtp" style="margin-top:10px">Sommen die terugkomen: ${lastig.map(x => esc(x.replace("x", " × ").replace(":", " : ").replace("+", " + ").replace("-", " − "))).join(", ")}.</p>` : ""}`,
    aan: () => `<h2>Uitproberen</h2><div class="box">${schuif("proef", i, proef(k), "Alles open", "Alle levels, spelletjes en niveaus open om te proberen. Er gaat geen speeltijd af.")}</div>
<h2>Stimuleren</h2><div class="box"><p class="txtp" style="margin-bottom:10px">Eén vak geeft bij elk nieuw level 1 minuut extra. Kies je Vanzelf, dan is dat het vak dat het langst is blijven liggen.${bonusVak(k) ? ` Nu: <b>${vakVan(bonusVak(k)).naam}</b>.` : ""}</p><div class="kz tv">${[["auto", "Vanzelf"], ...vakkenVan(k).map(v => [v.id, v.naam]), ["uit", "Uit"]].map(([x, n]) => `<button data-a="bonus" data-v="${i}|${x}" class="${(inst.bonus || "auto") === x ? "on" : ""}">${n}</button>`).join("")}</div></div>
<h2>Vakken</h2><div class="box">${VAKKEN.map(v => S("vak", v.id, v.naam)).join("")}</div>
<h2>Speelhal</h2><div class="box">${S("hal", null, "Speelhal", "De spelletjes die je kind verdient met leren")}${mag(k, "hal") ? HAL.map(x => S("spel", x.id, x.naam)).join("") : ""}</div>
${mag(k, "hal") ? `<h2>Hoe lang mag de Speelhal per dag?</h2><div class="box">${kz("max", inst.max || 0, [[0, "Geen grens"], [5, "5 min"], [10, "10 min"], [15, "15 min"], [20, "20 min"], [30, "30 min"]])}<p class="txtp" style="margin-top:10px">Tijd die over is, blijft bewaard voor morgen.</p></div><h2>Speeltijd per nieuw level</h2><div class="box">${kz("win", k.win, [15, 30, 60, 90, 120, 180].map(x => [x, x % 60 ? x + " sec" : x / 60 + " min"]))}</div>` : ""}
<h2>Voorlezen</h2><div class="box">${kz("lees", inst.lees == null ? "" : inst.lees, [["", "Bij groep 3"], [1, "Altijd"], [0, "Alleen na tikken"]])}</div>`,
    toets: () => toetsBox(k, i) + doelBox(k, i),
    niveau: () => `<h2>Niveau</h2><div class="box">${S("auto", null, "Niveau past zich vanzelf aan", "Uit: je kind blijft in de groep die jij kiest")}<p class="txtp" style="margin:14px 0 0">Het spel schat wat ${esc(k.name)} kan: ${VAKKEN.map(v => `<b>${v.naam}</b> ${niveauTekst(k, v.id)}`).join(", ")}.</p>${velden(k)}<p class="txtp" style="margin-bottom:14px">Zet je een groep zelf anders, dan begint de schatting voor dat vak opnieuw. Monsters blijven bewaard. De iPad-tijd is een afspraak tussen jullie: deze app kan andere apps niet blokkeren.</p><button class="b" data-a="bewaar">Opslaan</button></div><h2>Startopdracht opnieuw</h2><div class="box"><p class="txtp" style="margin-bottom:12px">Bij een nieuw vak stelt het spel eerst tien vragen. Daarmee kiest het zelf de groep en het eerste level. Zijn de levels te moeilijk of te makkelijk? Zet de vragen dan hier opnieuw klaar.</p><div class="kz tv">${VAKKEN.map(v => `<button data-a="herstart" data-v="${i}|${v.id}" ${(k.st || {})[v.id] === 0 ? "disabled" : ""}>${v.naam}</button>`).join("")}</div></div><div style="margin-top:22px"><button class="b w s" data-a="wis" style="color:var(--no)">Speler verwijderen</button></div>`
  };
  show(`${kop("overzicht", esc(k.name))}<nav class="tabs otabs">${[["hoe", "Hoe gaat het"], ["aan", "Aan en uit"], ["toets", "Toets en doel"], ["niveau", "Niveau"]].map(([id, n]) => `<button data-a="blad" data-v="${i}|${id}" class="${TAB === id ? "on" : ""}">${n}</button>`).join("")}</nav><div class="pg">${blad[TAB]()}</div>`, LILA);
}
const kopieer = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); return true; } catch { return false; } };

/* ---------- toets van school ---------- */
let TF = null; // de toets die nu klaargezet wordt
const datum = d => dagVan(d).toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" });
const toetsNaam = t => `Toets ${vakVan(t.vak).naam.toLowerCase()}`;
function toetsMaak(k, terugNaar) {
  TF = { k, terug: terugNaar, vak: "t", g: k.t, on: {}, d: "" };
  show(`<header class="top"><button class="t" data-a="toets-weg">${ic("terug")}Terug</button><b style="flex:1">Toets voor ${esc(k.name)}</b></header><div class="pg" id="tst"></div>`, LILA); toetsForm();
}
function toetsForm() {
  const f = TF, D = [...Array(35)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() + i + 1); return x; }).filter(x => x.getDay() % 6).map(x => dag(x)), keuze = toetsKeuze(f.vak, f.g), n = Object.keys(f.on).filter(id => f.on[id] === 1 || f.on[id].length).length;
  const tegel = d => `<button data-a="toets-deel" data-v="${d.id}" class="${f.on[d.id] ? "on" : ""}" aria-pressed="${!!f.on[d.id]}">${ic(d.ic)}<span>${d.naam}</span></button>`, los = d => f.on[d.id] && d.set ? `<div class="box tl"><b>${d.id === "keer" || d.id === "deel" ? `Welke ${d.naam.toLowerCase()}?` : `${d.naam}: wat staat op de lijst?`}</b> <button class="b w s" data-a="toets-alles" data-v="${d.id}">${f.on[d.id].length === d.set.length ? "Alles uit" : "Alles aan"}</button><div class="kz">${d.set.map(x => `<button data-a="toets-plek" data-v="${d.id}|${x}" class="${f.on[d.id].includes(x) ? "on" : ""}" aria-pressed="${f.on[d.id].includes(x)}">${x}</button>`).join("")}</div></div>` : "";
  const koppen = [...new Set(keuze.map(d => d.kop || ""))];
  document.getElementById("tst").innerHTML = `<h1>Wanneer is de toets?</h1><div><select id="t-dag" class="tsel" aria-label="Dag van de toets"><option value="">Kies een dag</option>${D.map(d => `<option value="${d}" ${f.d === d ? "selected" : ""}>${datum(d)} (${overDagen(nogDagen(d))})</option>`).join("")}</select></div>
<h2>Welk vak?</h2><div class="kz tv">${VAKKEN.map(v => `<button data-a="toets-vak" data-v="${v.id}" class="${f.vak === v.id ? "on" : ""}">${v.naam}</button>`).join("")}</div>${f.vak === "t" ? "" : `<h2>Stof van welke groep?</h2><div class="kz tv">${GR.map(g => `<button data-a="toets-groep" data-v="${g}" class="${f.g === g ? "on" : ""}">${g}</button>`).join("")}</div>`}
<h2>Wat moet je kennen?</h2><p class="txtp" style="margin-bottom:12px">Tik aan wat op de lijst van school staat.</p>${koppen.map(kp => { const x = keuze.filter(d => (d.kop || "") === kp); return `${kp ? `<h3 class="tkop">${kp}</h3>` : ""}<div class="dt">${x.map(tegel).join("")}</div>${x.map(los).join("")}`; }).join("")}
<div style="margin-top:22px;margin-bottom:22px"><button class="b" data-a="toets-klaar" ${n && f.d ? "" : "disabled"}>${ic("speel")}Klaarzetten</button>${n && f.d ? "" : `<p class="txtp" style="margin-top:10px">${f.d ? "Tik nog aan wat er op de toets komt." : "Kies nog een dag."}</p>`}</div>`;
  document.getElementById("t-dag").addEventListener("change", e => { TF.d = e.target.value; toetsForm(); });
}
function toetsScherm(id) {
  const t = (kid.toetsen || []).find(x => x.id === id) || toetsVan(kid); if (!t) return kaartScherm();
  const n = nogDagen(t.d), af = !!t.dagen[dag()], proef = proefNu(t), L = nogDagen(t.d, t.van), D = [...Array(Math.min(L, 9) + 1)].map((_, i) => { const x = dagVan(t.d); x.setDate(x.getDate() - Math.min(L, 9) + i); return dag(x); }), laatste = (t.proef || []).slice(-1)[0];
  show(`<div class="full">${decor(3)}${terug("kaart")}<div class="mid"><div class="panel tsp"><h1>${toetsNaam(t)}</h1><p><b>${n ? `De toets is ${overDagen(n)}, op ${datum(t.d)}.` : "Vandaag is je toets. Veel succes!"}</b></p><div class="tdg">${D.map(d => `<span class="${t.dagen[d] ? "ja" : ""} ${d === dag() ? "nu" : ""} ${d === t.d ? "toets" : ""}">${d === t.d ? ic("vlag") : t.dagen[d] ? "✓" : ""}<small>${dagVan(d).toLocaleDateString("nl-NL", { weekday: "short" }).replace(".", "")}</small></span>`).join("")}</div>${laatste ? `<p>Laatste proeftoets: ${laatste.g} van de ${laatste.n} goed.</p>` : ""}<p>${af ? "Je hebt vandaag al geoefend. Goed gedaan! Nog een keer mag." : !n ? "Nog even warm worden? Doe een klein rondje." : proef ? "Tijd voor de proeftoets! Je krijgt geen hulp. Daarna zie je wat je nog kunt oefenen." : "Elke dag een klein stukje, dan onthoud je het beter."}</p><div class="row"><button class="b" data-a="toets-start" data-v="${t.id}|${proef ? 1 : 0}">${ic("speel")}${proef ? "Start de proeftoets" : "Oefenen"}</button><button class="b w s" data-a="toets-start" data-v="${t.id}|${proef ? 0 : 1}">${proef ? "Liever oefenen" : "Proeftoets"}</button></div></div></div></div>`, GROND[3]);
}
function toetsStart(v) {
  const [id, p] = v.split("|"), t = kid.toetsen.find(x => x.id === id), rij = +p ? proefRij(t) : toetsRij(t, kid.stats), c = Object.keys(kid.caught).map(Number);
  F = { i: "toets", t: 0, toets: t, proef: +p, rij, n: rij.length, foe: c.length ? pick(c) : mon(0), uit: [], gelezen: " " }; begin("toets");
}
function toetsEinde() {
  const f = F, t = f.toets, k = kid, eerst = !t.dagen[dag()], p = f.goed / f.n; F = null;
  t.dagen[dag()] = 1; if (f.proef) t.proef = (t.proef || []).concat({ d: dag(), g: f.goed, n: f.n }).slice(-10);
  k.log.push({ t: Date.now(), l: (f.proef ? "Proeftoets " : "Oefenen voor toets ") + vakVan(t.vak).naam.toLowerCase(), g: f.goed, n: f.n }); k.log = k.log.slice(-150);
  const win = eerst || p >= .7 ? k.win : 0; k.sec += win; const pak = verdien(f.goed * 10), rn = win ? reeksErbij(k) : 0; save(); setTimeout(() => meld(k), 0);
  const delen = toetsDelen(t).map(d => ({ naam: d.naam, u: f.uit.filter(x => x[0].deel === d.id) })).filter(d => d.u.length), fout = f.uit.filter(x => !x[1]).map(x => x[0]);
  toon([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .45]]); if (p >= .7) confetti(); if (rn >= RIJ) rijFeest();
  show(`<div class="full res">${decor(3)}${terug("kaart")}<div class="mid"><div class="big">${ik(k)}</div><div class="panel"><h1>${f.goed} van de ${f.n} goed!</h1><p>${f.proef ? p >= .9 ? "Je bent er klaar voor!" : p >= .7 ? "Dat gaat al goed. Wat nog fout ging, komt terug als je oefent." : "Goed dat je nu weet wat je nog kunt oefenen. Dat komt vanzelf terug." : nogDagen(t.d) > 1 ? "Klaar voor vandaag! Morgen een nieuw stukje." : "Klaar voor vandaag!"}</p>${f.proef && delen.length > 1 ? `<div class="tdl">${delen.map(d => { const g = d.u.filter(x => x[1]).length; return `<div class="log"><span>${esc(d.naam)}</span><b>${g} van de ${d.u.length}</b></div>`; }).join("")}</div>` : ""}${f.proef && fout.length ? `<div class="tdl mis"><b>Dit moest het zijn:</b>${fout.slice(0, 4).map(q => `<div class="log"><span>${q.type === "num" && (q.sum || q.post) ? `${q.pre || q.sum || ""} <b>${nl(q.ans)}</b> ${q.post || ""}` : q.type === "pick" && q.text && !q.plaat ? `${q.text} <b>${q.ans}</b>` : q.why}</span></div>`).join("")}</div>` : ""}<div class="plus pt">+ ${f.goed * 10} punten</div>${pak ? `<p>${pak}</p>` : ""}${win ? `<div class="plus hs">+ ${rn >= RIJ ? duur(win + RIJKREEG) : tijdTekst(win)} Speelhal</div>${reeksBalk(rn)}` : ""}<div class="row"><button class="b" data-a="kaart">${ic("verder")}Verder</button><button class="b w" data-a="toets" data-v="${t.id}">Nog een keer</button></div></div></div></div>`, GROND[3]);
}
const toetsBox = (k, i) => `<h2>Toets op school</h2><div class="box">${(k.toetsen || []).map(t => { const n = nogDagen(t.d), dg = Object.keys(t.dagen).length, p = (t.proef || []).slice(-1)[0]; return `<div class="log"><span>${toetsNaam(t)}: ${toetsDelen(t).map(d => esc(d.naam.toLowerCase())).join(", ")}<small>${datum(t.d)}${n >= 0 ? `, ${overDagen(n)}` : " (geweest)"}. ${dg} ${dg === 1 ? "dag" : "dagen"} geoefend.${p ? ` Laatste proeftoets: ${p.g} van de ${p.n} goed.` : ""}</small></span><button class="b w s" data-a="toets-wis" data-v="${i}|${t.id}" style="color:var(--no)">Weg</button></div>`; }).join("") || `<p class="txtp">Komt er een toets aan? Kies de dag en wat ${esc(k.name)} moet kennen. Het spel verdeelt het oefenen over de dagen.</p>`}<div style="margin-top:14px"><button class="b s" data-a="toets-nieuw" data-v="${i}">${ic("nieuw")}Toets klaarzetten</button></div></div>`;

// Een doel kiest de ouder; de opgaven komen dan vanzelf terug in de levels van dat vak.
function doelBox(k, i) {
  const nu = k.doelZ && doelVan(k.doel) ? k.doel : "", tip = kiesDoel(k), stand = d => doelOk(k, d) ? "Gehaald" : (k.dl || {})[d.id] ? `Stap ${doelStap(k, d) + 1} van de ${d.st.length}` : `${d.st.length} ${d.st.length === 1 ? "stap" : "stappen"}`;
  const tegel = d => `<button data-a="doel" data-v="${i}|${d.id}" class="${nu === d.id ? "on" : ""}" aria-pressed="${nu === d.id}">${ic(d.ic)}<span>${d.naam}<small>${stand(d)}</small></span></button>`;
  return `<h2>Extra oefenen</h2><p class="txtp" style="margin-bottom:12px">Kies iets wat ${esc(k.name)} extra moet oefenen. Dan gaan 3 van de 10 opgaven in de levels van dat vak daarover. Het wordt vanzelf moeilijker.</p>${nu ? `<div class="box"><p class="txtp"><b>Nu: ${doelVan(nu).naam}.</b> ${stand(doelVan(nu))}.</p><button class="b w s" style="margin-top:10px" data-a="doel" data-v="${i}|">Stoppen met dit doel</button></div>` : tip && !doelVan(tip).spel ? `<div class="box"><p class="txtp">Dit gaat nu het minst goed: <b>${doelVan(tip).naam}</b>.</p><button class="b s" style="margin-top:10px" data-a="doel" data-v="${i}|${tip}">Dit extra oefenen</button></div>` : ""}${mag(k, "vak", "r") ? `<h3 class="tkop">Een tafel</h3><div class="tk">${TAFELS.map(n => `<button data-a="doel" data-v="${i}|t${n}" class="${tafelKlaar(k, n) || doelOk(k, tafelDoel(n)) ? "ja" : ""} ${nu === "t" + n ? "on" : ""}" aria-label="Tafel van ${n}">${n}</button>`).join("")}</div>` : ""}${vakkenVan(k).map(v => { const x = DOELEN.filter(d => d.vak === v.id && !d.spel && d.st[0][0] <= k[v.id] + 1); return x.length ? `<h3 class="tkop">${v.naam}</h3><div class="dt">${x.map(tegel).join("")}</div>` : ""; }).join("")}`;
}

/* ---------- knoppen ---------- */
const doe = {
  koppel: async (_, b) => {
    const code = document.getElementById("f-code").value.toLowerCase().replace(/[^a-z0-9]/g, ""); if (code.length !== 8) return toast("De code heeft 8 tekens");
    b.disabled = true;
    try { const a = await fetch(API + "/koppel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) }), d = await a.json(); if (!a.ok) { b.disabled = false; return toast(a.status === 429 ? "Even wachten en dan opnieuw" : "Deze code klopt niet of is verlopen"); } db.kop = d.schrijf; save(); await Promise.all(db.kids.filter(k => k.mon != null).map(meld)); overzicht(); toast("Gekoppeld!"); }
    catch (e) { b.disabled = false; toast("Geen verbinding, probeer het straks opnieuw"); }
  },
  ontkoppel: (_, b) => { if (!b.dataset.z) { b.dataset.z = 1; b.textContent = "Echt ontkoppelen?"; return; } (db.mee ? fetch(API + "/gezin", { method: "DELETE", headers: { Authorization: "Bearer " + db.mee } }) : Promise.all(db.kids.map(k => api("DELETE", "/stand?id=" + k.id)))).catch(() => { }); delete db.kop; delete db.mee; db.kids.forEach(k => { delete k.wm; delete k.we; delete k.wmt; }); QR = false; save(); overzicht(); },
  doel: v => { const [i, id] = v.split("|"), k = db.kids[i]; if (id && !(k.doelZ && k.doel === id)) { k.doel = id; k.doelZ = 1; if (doelOk(k, doelVan(id))) delete k.dl[id]; } else { delete k.doel; delete k.doelZ; } save(); const y = scrollY; kindScherm(+i); scrollTo(0, y); }, kunnen, lastig: i => begin(+i, 1), weer: i => begin(+i),
  hoger: (_, b) => { if (!b.dataset.z) { b.dataset.z = 1; b.querySelector("b").textContent = "Tik nog een keer"; return; } kid[kid.pad] = Math.min(plafond(kid, kid.pad), kid[kid.pad] + 1); save(); meld(kid); confetti(); kaartScherm(); scrollTo(0, 0); },
  niveau: v => { const [id, d] = v.split(":"), s = rondeVan(id); if (!proef(kid)) return; Object.assign(s, nieuweRonde(), { lv: Math.max(1, s.lv + +d) }); save(); toon([[d > 0 ? 660 : 440, 0, .08]]); speluitleg(id, true); },
  hal, uitleg: id => speluitleg(id), "start-spel": id => speel(id), "toch-spelen": id => speel(id, 0, true),
  tegel, bouwhoor: () => { const w = LES.q.ans; if (stem(w)) zegWoord(w); else flitsen(w); }, "start-les": lesStart, lesw: () => leesVoor(LES.q.why), lesverder: () => { app.querySelector(".lesw").remove(); lesVraag(); },
  leesles: () => { const q = LES.q; if (q.hoor) zegWoord(q.hoor); else leesVoor(helemaal(q)); }, leesopt: v => leesVoor(v), lesflits: () => flitsen(LES.q.hoor || LES.q.flits),
  stoples: (_, b) => { const t = b.lastChild; if (b.dataset.z || !LES.nr && LES.rij.length === LESN) { LES.spel.stop(); LES = null; return kaartScherm(); } b.dataset.z = 1; t.textContent = "Echt stoppen?"; setTimeout(() => { if (document.contains(b)) { delete b.dataset.z; t.textContent = "Terug"; } }, 2500); },
  stopspel: () => speel.stop(),
  start: () => { OUD.open = OUD.wissel = 0; OUD.poort = null; start(); }, kaart: kaartScherm, dex, kluis, nieuw: () => nieuw(), overzicht,
  pad: v => { kid.pad = v; save(); kaartScherm(); },
  lees: () => { const q = F.q; leesVoor(helemaal(q)); }, leesalles: () => leesVoor(F.q.lees + " " + helemaal(F.q)), gelezen: (_, b) => { const el = document.getElementById("q"); el.classList.remove("eerst"); b.remove(); el.scrollTop = 0; }, uitlees: () => leesVoor(F.q.why), leesdit: (_, b) => leesVoor(b.parentNode.querySelector("p").textContent),
  nogeens: () => { if (F.wacht) return; if (F.q.hoor && stem(F.q.hoor)) zegWoord(F.q.hoor); else flitsen(F.q.hoor || F.q.flits); },
  groep: (v, b) => { form.groep = +v; app.querySelectorAll(".kz button").forEach(x => x.classList.toggle("on", x === b)); },
  maak: () => { const name = document.getElementById("f-name").value.trim(), g = form.groep; if (!name) return toast("Vul je naam in"); if (!g) return toast("Kies je groep"); if (form.k) { const k = form.k; k.name = name; k.gr = g; VAKKEN.forEach(v => { k[v.id] = g; }); save(); kid = k; return kaartScherm(); } db.kids.push({ id: Date.now().toString(36), name, gr: g, w38: 1, w39: 1, w44: 1, r: g, k: g, l: g, per: 0, max: 45, pad: "r", mon: null, caught: {}, maps: {}, stats: {}, cats: {}, days: {}, bon: [], log: [], min: 0, pt: 50, tot: 0, hi: {}, sl: 0, niv: {}, sec: 0, win: WINST, w60: 1, gr: g }); VAKKEN.forEach(v => { db.kids[db.kids.length - 1][v.id] = g; }); save(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); naarSpel(db.kids[db.kids.length - 1]); },
  speel: i => naarSpel(db.kids[i]),
  uitdaging: () => { kid.pad = kid.wlk.vak; save(); const n = nuLevel(); if (n < 0) kaartScherm(); else vooraf(n); },
  bonusvak: () => { const b = bonusAnder(); if (!b) return kaartScherm(); kid.pad = b; save(); const n = nuLevel(); if (n < 0) kaartScherm(); else vooraf(n); },
  bonus: v => { if (!binnen()) return ouder(); const [i, b] = v.split("|"), k = db.kids[i], y = scrollY; zetBonus(k, b); k.wt = Date.now(); save(); meld(k); kindScherm(+i); scrollTo(0, y); },
  naam: i => { if (!binnen()) return ouder(); const y = scrollY; overzicht(+i); scrollTo(0, y); const e = document.getElementById("f-naam"); e.focus(); e.setSelectionRange(99, 99); e.onkeydown = x => { if (x.key === "Enter") doe["naam-ok"](i); }; },
  "naam-ok": i => { if (!binnen()) return ouder(); const n = document.getElementById("f-naam").value.trim(), k = db.kids[i], y = scrollY; if (!n) return toast("Vul een naam in"); k.name = n; save(); meld(k); overzicht(); scrollTo(0, y); toast("Naam opgeslagen"); },
  meekijk: async (_, b) => { b.disabled = true; try { const a = await fetch(API + "/gezin", { method: "POST" }), d = await a.json(); if (!a.ok) throw 0; const [f, , s] = d.lees.split("."); db.mee = d.lees; db.kop = f + "." + s; save(); await Promise.all(db.kids.filter(k => k.mon != null).map(meld)); QR = true; overzicht(); naarQr(); } catch (e) { b.disabled = false; toast("Geen verbinding. Probeer het zo opnieuw."); } },
  filmpje: wat => { // schermvullend; na afloop of na een tik vanzelf terug
    const vh = innerWidth / innerHeight, hoog = vh > 1 && vh < 1.55; show(`<div class="flm"><video src="${wat === "ouders" ? wat : "leermonsters"}${hoog ? "-hoog" : ""}.mp4" playsinline webkit-playsinline preload="auto"></video><button class="b" hidden>${ic("speel")}Start</button></div>`, "#2b1b4d");
    const f = app.querySelector(".flm"), v = f.querySelector("video"), b = f.querySelector("button"), klaar = () => { if (document.contains(v)) { v.pause(); if (OUD.poort) naarSpel(OUD.poort, 1); else start(); } }, vul = () => { const q = innerWidth / innerHeight / (hoog ? 4 / 3 : 16 / 9); v.style.objectFit = q > .85 && q < 1.18 ? "cover" : "contain"; };
    const speel = () => { b.hidden = true; const p = v.play(); if (p && p.catch) p.catch(() => { b.hidden = false; }); };
    vul(); v.onresize = vul; v.onended = v.onerror = klaar; b.onclick = e => { e.stopPropagation(); speel(); }; f.onclick = klaar; speel();
  },
  qr: () => { QR = !QR; const y = scrollY; overzicht(); scrollTo(0, y); naarQr(); },
  "maker-terug": () => { if (kid.mon == null) { const k = kid; kid = null; nieuw(k); } else { maker.av = null; dex(); } },
  maker: () => { maker.av = null; maker(); }, deel: v => maker(+v),
  kiesdeel: v => { const nodig = DEEL[maker.tab][2][v]; if (!heeft(maker.tab, v)) return toast(maker.tab === DPAK ? `Nog ${nodig - kid.tot} punten verdienen voor ${PAK[v]}` : `Vang ${nodig} monsters om dit te krijgen`); maker.av[maker.tab] = +v; maker(maker.tab); toon([[600, 0, .08]]); },
  verras: () => { maker.av = DEEL.map((d, t) => pick(d[1].map((_, i) => i).filter(i => heeft(t, i)))); maker(maker.tab); toon([[500, 0, .08], [700, .08, .1]]); },
  klaar: () => { const eerst = kid.mon == null; kid.av = maker.av; kid.mon = "av"; maker.av = null; save(); if (eerst) confetti(); toon([[523, 0, .15], [784, .15, .3]]); kaartScherm(); },
  level: (i, b) => b.getAttribute("aria-disabled") ? toast("Vang eerst het vorige monster") : i === "arena" ? begin(i) : vooraf(+i),
  "film-verder": () => { film.nr++; scene(); }, "film-klaar": () => { if (film.i === "start") return begin("start"); kid.gezien.start = 1; kid.gezien[film.sleutel] = 1; save(); begin(film.i); }, leesballon: (_, b) => leesVoor(b.closest(".ballon").querySelector("p").textContent),
  "extra-vraag": () => { OUD.voor = kid; OUD.geef = OUD.poort = null; OUD.wissel = 0; OUD.in = ""; OUD.eerst = ""; codeScherm(); },
  "extra-min": v => { if (!binnen()) return ouder(); const [i, n] = v.split("|").map(Number), k = db.kids[i], s = Math.min(k.sec, n * 60), y = scrollY; k.sec -= s; save(); overzicht(); scrollTo(0, y); toast(`${duur(s)} eraf bij ${k.name}`); },
  "extra-terug": i => { if (!binnen()) return ouder(); const k = db.kids[i], min = extraLaatst(k), s = extraTerug(k), y = scrollY; overzicht(); scrollTo(0, y); toast(s < min * 60 ? `${duur(s)} teruggedraaid, de rest is al gespeeld` : `${min} min teruggedraaid bij ${k.name}`); },
  extra: v => { const [i, n] = v.split("|").map(Number), k = db.kids[i], geef = OUD.geef === k; if (!EXTRA.includes(n) || !geef && !binnen()) return ouder(); extraGeef(k, n); if (geef) { OUD.geef = null; kid = k; hal(); } else overzicht(); toast(`${k.name} krijgt ${n} ${n === 1 ? "minuut" : "minuten"} erbij`); },
  oefen: () => begin("arena"), weetniet: () => antwoord(NaN),
  herstart: (v, b) => { const [i, vak] = v.split("|"); zorg(db.kids[i], "st", {})[vak] = 0; save(); b.disabled = true; toast("Klaargezet. De tien vragen komen bij het volgende level."); },
  stop: () => { const b = app.querySelector(".x"); if (b.dataset.z || !F.bezig) return F = null, kaartScherm(); b.dataset.z = 1; b.lastChild.textContent = "Echt stoppen?"; if (hulp()) zegt("Echt stoppen? Tik dan nog een keer."); setTimeout(() => { if (document.contains(b)) { delete b.dataset.z; b.lastChild.textContent = "Terug"; } }, 2500); },
  cijfer: v => { if (F.wacht) return; if (v === "w") F.inp = F.inp.slice(0, -1); else if (F.inp.length < 7 && !(v === "," && (!F.q.dec || F.inp.includes(",") || !F.inp))) F.inp += v; document.getElementById("inp").textContent = F.inp || "\u00a0"; },
  ok: () => { if (F.wacht) return; if (F.q.type === "set") return antwoord(F.t); if (F.inp) antwoord(parseFloat(F.inp.replace(",", "."))); },
  toets: id => toetsScherm(id), "toets-start": toetsStart,
  "toets-nieuw": i => toetsMaak(db.kids[i], () => kindScherm(+i)), "toets-weg": () => { const f = TF; TF = null; f.terug(); },
  "toets-vak": v => { TF.vak = v; TF.g = TF.k[v]; TF.on = {}; toetsForm(); }, "toets-groep": g => { TF.g = +g; TF.on = {}; toetsForm(); },
  "toets-deel": id => { const d = toetsKeuze(TF.vak, TF.g).find(x => x.id === id); if (TF.on[id]) delete TF.on[id]; else TF.on[id] = d.set ? id === "keer" || id === "deel" ? [] : d.set.slice() : 1; toetsForm(); },
  "toets-alles": id => { const d = toetsKeuze(TF.vak, TF.g).find(x => x.id === id); TF.on[id] = TF.on[id].length === d.set.length ? [] : d.set.slice(); toetsForm(); },
  "toets-plek": v => { const [id, x] = v.split("|"), a = TF.on[id], j = a.indexOf(x); if (j < 0) a.push(x); else a.splice(j, 1); toetsForm(); },
  "toets-klaar": () => { const f = TF, on = {}; Object.keys(f.on).forEach(id => { if (f.on[id] === 1 || f.on[id].length) on[id] = f.on[id]; }); if (!f.d || !Object.keys(on).length) return; f.k.toetsen = (f.k.toetsen || []).filter(t => nogDagen(t.d) > -15).concat({ id: Date.now().toString(36), vak: f.vak, d: f.d, van: dag(), on, dagen: {}, proef: [], gez: {} }); save(); TF = null; if (kid) kaartScherm(); else f.terug(); toast("De toets staat klaar!"); },
  "toets-wis": (v, b) => { if (!b.dataset.z) { b.dataset.z = 1; b.textContent = "Zeker weten?"; return; } const [i, id] = v.split("|"), k = db.kids[i]; k.toetsen = k.toetsen.filter(t => t.id !== id); save(); kindScherm(+i); },
  kies: (v, b) => antwoord(v, b), verder: () => vraag(),
  draai: v => { if (F.wacht) return; F.t = (F.t + +v) % 720; wijzers(app.querySelector(".clk"), F.t); },
  maat: i => { kid.mon = i === "av" ? i : +i; save(); dex(); },
  bon: () => { if (kid.min < BON) return; kid.min -= BON; kid.bon.push({ t: Date.now(), min: BON, op: 0 }); save(); toon([[660, 0, .1], [880, .1, .25]]); kluis(); },
  stuur: async t => { const b = kid.bon.find(x => x.t == t), text = `${kid.name} heeft ${b.min} minuten speeltijd verdiend met Leermonsters (${wanneer(b.t)}).`; if (navigator.share) try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; } await kopieer(text, "Bericht gekopieerd, plak het in een berichtje") || toast("Laat de bon aan een ouder zien"); },
  op: t => { kid.bon.find(b => b.t == t).op = Date.now(); save(); kluis(); toast("Veel speelplezier!"); },
  proef: i => { const k = db.kids[i], s = zorg(k, "inst", {}); s.proef = s.proef ? 0 : 1; save(); const y = scrollY; kindScherm(+i); scrollTo(0, y); },
  kind: i => kindScherm(+i, "hoe"), blad: v => { const [i, b] = v.split("|"); kindScherm(+i, b); }, ouder, code: codeTik, "code-kwijt": codeKwijt, "code-nieuw": () => { if (!binnen()) return ouder(); OUD.open = 0; OUD.in = OUD.eerst = ""; OUD.wissel = 1; codeScherm(); },
  "code-later": () => { const k = OUD.poort; if (!k) return start(); OUD.poort = null; OUD.later = 1; verder(k); },
  "code-tel": async (_, b) => {
    const code = document.getElementById("f-tel").value.toLowerCase().replace(/[^a-z0-9]/g, ""); if (code.length !== 8) return toast("De code heeft acht letters en cijfers"); b.disabled = true;
    try { const a = await fetch(API + "/koppel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) }), d = await a.json(); if (!document.contains(b)) return; b.disabled = false; if (!a.ok) return toast(a.status === 429 ? "Even wachten en dan opnieuw" : "Deze code klopt niet of is verlopen"); if (d.schrijf !== db.kop) return toast("Deze code hoort bij een andere iPad"); codeKies(); }
    catch (e) { b.disabled = false; toast("Geen verbinding. Probeer het zo opnieuw."); }
  },
  "code-vraag": async (_, b) => {
    b.disabled = true; let t; try { t = await netTijd(); } catch (e) { b.disabled = false; return toast("Hier is internet voor nodig"); } if (!document.contains(b)) return;
    if (!db.kwijt) { db.kwijt = t; save(); meldAlles(); return codeKwijt(); } if (t - db.kwijt >= DAGMS) return codeKies(); b.disabled = false; toast(`Nog even wachten, tot ${wanneer(db.kwijt + DAGMS)}`);
  },
  zet: v => { const [i, w, id] = v.split("|"), k = db.kids[i], s = zorg(k, "inst", {}), nu = mag(k, w, id || null); if (w === "vak" && nu && vakkenVan(k).length < 2) return toast("Eén vak moet aan blijven"); if (id) zorg(s, w, {})[id] = nu ? 0 : 1; else s[w] = nu ? 0 : 1; save(); const y = scrollY; kindScherm(+i); scrollTo(0, y); },
  stel: v => { const [i, w, x] = v.split("|"), k = db.kids[i], s = zorg(k, "inst", {}); if (w === "win") k.win = +x; else if (x === "") delete s[w]; else s[w] = +x; save(); const y = scrollY; kindScherm(+i); scrollTo(0, y); },
  bewaar: () => { const g = id => document.getElementById("f-" + id).value, name = g("name").trim(); if (!name) return toast("Vul een naam in"); Object.assign(db.kids[form.i], { name, per: +g("per"), max: +g("max") }); VAKKEN.forEach(v => { db.kids[form.i][v.id] = +g(v.id); }); { const k = db.kids[form.i]; k.gr = k.l === 3 && (k.r > 4 || k.k > 3) ? k.r : k.l; } save(); meld(db.kids[form.i]); kindScherm(form.i); toast("Opgeslagen"); },
  wis: (_, b) => doe.weg(form.i, b),
  weg: (i, b) => { if (!b.dataset.z) { b.dataset.z = 1; const t = b.textContent; b.textContent = `Echt? Alles van ${db.kids[i].name} is dan weg`; setTimeout(() => { if (document.contains(b)) { delete b.dataset.z; b.textContent = t; } }, 3500); return; } if (db.kop) api("DELETE", "/stand?id=" + db.kids[i].id).catch(() => { }); db.kids.splice(i, 1); save(); overzicht(); toast("Speler verwijderd"); },
  geluid: () => { db.stil = !db.stil; save(); overzicht(); },
  kopie: async () => { const t = JSON.stringify({ ...db, kop: undefined }); if (!await kopieer(t, "Back-up gekopieerd. Plak hem in een notitie.")) document.getElementById("bk").innerHTML = `<p class="txtp" style="margin-top:14px">Kopieer deze tekst:</p><textarea rows="5" readonly>${esc(t)}</textarea>`; },
  terug: () => { document.getElementById("bk").innerHTML = `<p class="txtp" style="margin:14px 0 6px">Plak je back-up. Dit vervangt alles wat er nu op dit toestel staat.</p><textarea id="bktxt" rows="5"></textarea><button class="b s" data-a="zetterug" style="margin-top:10px">Vervang alles</button>`; },
  zetterug: () => { try { const d = JSON.parse(document.getElementById("bktxt").value); if (!geldig(d)) throw 0; const kop = db.kop; db = d; if (kop) db.kop = kop; else delete db.kop; bij(); save(); overzicht(); toast("Back-up teruggezet"); } catch { toast("Dit is geen geldige back-up"); } }
};
addEventListener("resize", () => setTimeout(passend, 60));
const draai = () => { const d = document.getElementById("draai"), v = verkeerd(); if (d.hidden !== v) return; d.hidden = !v; d.querySelector("b").textContent = `Draai je ${Math.min(innerWidth, innerHeight) < 600 ? "telefoon" : "iPad"}!`; if (!v && app.querySelector(".veld,.full")) scrollTo(0, 0); };
["resize", "orientationchange"].forEach(n => addEventListener(n, () => { draai(); setTimeout(draai, 150); setTimeout(draai, 600); })); draai(); // oude iPads melden de nieuwe maat soms pas later
document.addEventListener("click", stemVrij, true); setTimeout(stemBewaar, 5000);
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || Date.now() < dicht) return;
  if (hulp() && b.closest(".tabs,.top,.kz")) zegt(b.textContent.trim());
  doe[b.dataset.a](b.dataset.v, b);
});
document.addEventListener("keydown", e => {
  const v = e.key === "Backspace" ? "w" : e.key;
  if (!F || F.wacht || F.q.type !== "num") return;
  if (/^[\dw,.]$/.test(v)) doe.cijfer(v === "." ? "," : v); else if (e.key === "Enter") { e.preventDefault(); doe.ok(); }
});
{ // oude Safari kent geen "gap" in flexbox: dan vaste marges (klasse oud)
  const t = document.createElement("div"); t.style.cssText = "display:flex;flex-direction:column;gap:1px;position:absolute"; t.innerHTML = "<i></i><i></i>";
  document.body.append(t); if (t.scrollHeight !== 1) document.documentElement.classList.add("oud"); t.remove();
}
window.gestart = 1;
if (db.kids.length === 1 && db.kids[0].mon != null) { naarSpel(db.kids[0]); } else start(); // één speler: meteen beginnen
// Een app op het beginscherm blijft op de achtergrond openstaan. Na een half uur weg, of op een nieuwe dag, begint hij opnieuw: met de nieuwste versie en het welkomstfilmpje.
let weg = null; document.addEventListener("visibilitychange", () => { if (document.hidden) { weg = { t: Date.now(), d: dag() }; return; } if (weg && (Date.now() - weg.t > 18e5 || weg.d !== dag()) && app.querySelector(".who,.trail")) location.reload(); weg = null; });
// Niet inzoomen: met twee vingers of een dubbele tik viel een deel van het spel buiten beeld. Safari luistert niet naar user-scalable, vandaar ook zo.
["gesturestart", "gesturechange"].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
document.addEventListener("touchmove", e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
inhalen(); haalWens();
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && /github\.io$|leermonsters\.nl$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => { });
}
