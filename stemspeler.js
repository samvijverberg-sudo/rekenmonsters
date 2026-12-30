"use strict";
// Voorgelezen zinnen als geluidsbestand (map stem/, gemaakt met een computerstem). stemlijst.js zegt welke zinnen er zijn.
// Zinnen met getallen die er niet heel in staan, worden gelijmd uit stukken. De stem van het toestel zelf gebruiken we niet: die klonk te digitaal.
const STEMKAS = "rekenmonsters-stem1"; // eigen opslag: blijft staan bij een nieuwe versie van de app
const stemSleutel = z => { z = z.toLowerCase().replace(/[^a-z0-9éëïöüè]+/g, " ").trim(); let h = 5381; for (let i = 0; i < z.length; i++) h = (h * 33 ^ z.charCodeAt(i)) >>> 0; return h.toString(36); };
const STEMSET = new Set(typeof STEMLIJST === "string" ? STEMLIJST.split(" ") : []);
const stemStuk = (z, uit) => { const s = stemSleutel(z); if (STEMSET.has(s)) { uit.push(s); return true; } return false; };
function stemGetal(n, uit) { // 347 = driehonderd + zevenenveertig
  if (n <= 100 || n < 1000 && n % 100 === 0 || n === 1000) return stemStuk(String(n), uit);
  if (n > 1000) return n < 1e6 && (n < 2000 || stemGetal(Math.floor(n / 1000), uit)) && stemStuk("1000", uit) && (!(n % 1000) || stemGetal(n % 1000, uit));
  return stemStuk(String(Math.floor(n / 100) * 100), uit) && stemGetal(n % 100, uit);
}
function stemZin(z) { // de hele zin, anders gelijmd uit stukken tekst en getallen; lukt dat niet, dan null
  let uit = []; if (stemStuk(z, uit)) return uit;
  for (const d of z.split(/(\d+(?:\.\d{3})*(?:,\d+)?)/)) {
    if (!/[a-z0-9]/i.test(d)) continue;
    if (/^\d/.test(d)) { const [h, k] = d.replace(/\./g, "").split(","); if (!stemGetal(+h, uit)) return null; if (k) { if (!stemStuk("komma", uit)) return null; for (const c of k.length < 3 && k[0] !== "0" ? [k] : k) if (!stemGetal(+c, uit)) return null; } }
    else if (!stemStuk(d, uit)) return null;
  }
  return uit;
}
// losse leeswoorden: "Het woord is: kip.", rustig gesproken; daar knippen we niets uit, anders vallen zachte letters weg
const stemWoord = w => { const s = "v" + stemSleutel(w); return STEMSET.has(s) ? (stemHeel[s] = 1, s) : ""; }, stemHeel = {};
function stemRij(t) { const uit = []; (String(t).match(/(?:[^.!?…]|[.](?=\d))+[.!?…]*/g) || []).forEach(z => { if (/[a-z0-9]/i.test(z)) { const r = stemZin(z); if (r) { if (uit.length) uit.push(""); uit.push(...r); } else if (window.stemMist) stemMist(z.trim()); } }); return uit; } // "" is een korte stilte
const luid = new Audio(); let stemBeurt = 0, stemOpen = false;
const stemUrl = {}, stemHaal = s => stemUrl[s] || (stemUrl[s] = fetch(`stem/${s}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { delete stemUrl[s]; throw e; }));
function stemStop() { stemBeurt++; try { luid.pause(); } catch (e) { } }
// iOS speelt pas geluid af na een tik: speel bij de eerste tik iets stils
function stemVrij() { if (stemOpen) return; stemOpen = true; luid.src = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA=="; const p = luid.play(); if (p && p.catch) p.catch(() => { stemOpen = false; }); }
function stemLos(rij, beurt) { // noodweg: stukje voor stukje
  let i = 0;
  const mis = () => { if (beurt === stemBeurt) { i++; volgende(); } }; // stukje niet te halen: ga door met het volgende
  const volgende = () => {
    if (beurt !== stemBeurt || i >= rij.length) return;
    if (!rij[i]) { i++; setTimeout(volgende, 220); return; }
    stemHaal(rij[i]).then(u => { if (beurt !== stemBeurt) return; luid.onended = () => { i++; volgende(); }; luid.src = u; const p = luid.play(); if (p && p.catch) p.catch(e => { if (e.name !== "AbortError") mis(); }); if (rij[i + 1]) stemHaal(rij[i + 1]).catch(() => { }); }).catch(mis);
  };
  volgende();
}
// Stukken aan elkaar zetten zonder gaten: stilte eraf, lange stiltes binnenin korter, en alles als één geluid afspelen.
const STILTE = { stuk: .03, zin: .16, binnen: .1 }, stemPcm = {}; let stemCtx = null; // seconden
function stemKnip(d, sr, heel) {
  if (heel) return d;
  const h = Math.round(sr / 100), n = Math.floor(d.length / h), e = []; let top = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * h; j < i * h + h; j++) s += d[j] * d[j]; e.push(Math.sqrt(s / h)); top = Math.max(top, e[i]); }
  const luidt = e.map(x => x > top * .04), van = luidt.indexOf(true), tot = luidt.lastIndexOf(true); if (van < 0) return new Float32Array(0);
  const deel = []; let a = Math.max(0, van - 3), stil = 0; const max = Math.round(STILTE.binnen * 100);
  for (let i = van; i <= tot; i++) { if (!luidt[i]) { stil++; continue; } if (stil > max) { deel.push([a, i - stil + (max >> 1)]); a = i - (max - (max >> 1)); } stil = 0; }
  deel.push([a, Math.min(n, tot + 4)]);
  const f = Math.round(sr * .006), uit = new Float32Array(deel.reduce((s, x) => s + (x[1] - x[0]) * h, 0)); let p = 0;
  deel.forEach(([b, c]) => { const l = (c - b) * h; for (let i = 0; i < l; i++) uit[p + i] = d[b * h + i] * Math.min(1, i / f, (l - 1 - i) / f); p += l; });
  return uit;
}
const stemPiep = s => stemPcm[s] || (stemPcm[s] = fetch(`stem/${s}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ja, nee) => { stemCtx = stemCtx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100); stemCtx.decodeAudioData(b, ja, nee); })).then(b => stemKnip(b.getChannelData(0), b.sampleRate, stemHeel[s])).catch(e => { delete stemPcm[s]; throw e; }));
async function stemPlak(rij) { // geeft { d: geluid, sr }
  const st = await Promise.all(rij.map(s => s ? stemPiep(s) : null)), sr = 44100, stuk = Math.round(STILTE.stuk * sr), zin = Math.round(STILTE.zin * sr), d = new Float32Array(st.reduce((n, x) => n + (x ? x.length + stuk : zin), 0)); let p = 0;
  st.forEach(x => { if (x) { d.set(x, p); p += x.length + stuk; } else p += zin; });
  const ks = Object.keys(stemPcm); if (ks.length > 80) ks.slice(0, 40).forEach(k => delete stemPcm[k]); // geheugen van oude iPads sparen
  return { d, sr };
}
function stemWav({ d, sr }) {
  const v = new DataView(new ArrayBuffer(44 + d.length * 2)), t = (o, s) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  t(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); t(8, "WAVE"); t(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
  return new Blob([v.buffer], { type: "audio/wav" });
}
let stemNu = "";
function stemSpeel(rij) {
  const beurt = ++stemBeurt; if (!rij.length) return;
  stemPlak(rij).then(x => {
    if (beurt !== stemBeurt) return;
    if (stemNu) URL.revokeObjectURL(stemNu); stemNu = URL.createObjectURL(stemWav(x)); luid.onended = null; luid.src = stemNu;
    const p = luid.play(); if (p && p.catch) p.catch(() => { });
  }).catch(() => { if (beurt === stemBeurt) stemLos(rij, beurt); });
}
async function stemBewaar() { // rustig op de achtergrond, zodat de stem het ook zonder internet doet
  try { const k = await caches.open(STEMKAS), oud = await k.keys(), al = new Set(oud.map(r => r.url.split("/").pop())); for (const r of oud) if (!STEMSET.has(r.url.split("/").pop().replace(".mp3", ""))) await k.delete(r); const ruim = navigator.storage && navigator.storage.estimate, max = ruim && (await navigator.storage.estimate()).quota > 2e8 ? 1e9 : 4500; let n = 0; // oude iPads geven maar ongeveer 50 MB: bewaar daar alleen de basis, die vooraan in de lijst staat
    for (const s of STEMSET) if (n++ < max && !al.has(s + ".mp3")) await k.add(`stem/${s}.mp3`); } catch (e) { }
}
