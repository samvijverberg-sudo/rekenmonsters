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
// losse leeswoorden: "Het woord is: kip."
const stemWoord = w => { const s = "w" + stemSleutel(w); return STEMSET.has(s) ? s : ""; };
function stemRij(t) { const uit = []; (String(t).match(/(?:[^.!?…]|[.](?=\d))+[.!?…]*/g) || []).forEach(z => { if (/[a-z0-9]/i.test(z)) { const r = stemZin(z); if (r) { if (uit.length) uit.push(""); uit.push(...r); } else if (window.stemMist) stemMist(z.trim()); } }); return uit; } // "" is een korte stilte
const luid = new Audio(); let stemBeurt = 0, stemOpen = false;
const stemUrl = {}, stemHaal = s => stemUrl[s] || (stemUrl[s] = fetch(`stem/${s}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { delete stemUrl[s]; throw e; }));
function stemStop() { stemBeurt++; try { luid.pause(); } catch (e) { } }
// iOS speelt pas geluid af na een tik: speel bij de eerste tik iets stils
function stemVrij() { if (stemOpen) return; stemOpen = true; luid.src = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA=="; const p = luid.play(); if (p && p.catch) p.catch(() => { stemOpen = false; }); }
function stemSpeel(rij) {
  const beurt = ++stemBeurt; let i = 0;
  const mis = () => { if (beurt === stemBeurt) { i++; volgende(); } }; // stukje niet te halen: ga door met het volgende
  const volgende = () => {
    if (beurt !== stemBeurt || i >= rij.length) return;
    if (!rij[i]) { i++; setTimeout(volgende, 220); return; }
    stemHaal(rij[i]).then(u => { if (beurt !== stemBeurt) return; luid.onended = () => { i++; volgende(); }; luid.src = u; const p = luid.play(); if (p && p.catch) p.catch(e => { if (e.name !== "AbortError") mis(); }); if (rij[i + 1]) stemHaal(rij[i + 1]).catch(() => { }); }).catch(mis);
  };
  volgende();
}
async function stemBewaar() { // rustig op de achtergrond, zodat de stem het ook zonder internet doet
  try { const k = await caches.open(STEMKAS), al = new Set((await k.keys()).map(r => r.url.split("/").pop())); for (const s of STEMSET) if (!al.has(s + ".mp3")) await k.add(`stem/${s}.mp3`); } catch (e) { }
}
