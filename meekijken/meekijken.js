"use strict";
// Meekijkpagina voor de ouder. De geheime sleutel staat in de link zelf (na #), zodat hij ook op het beginscherm blijft werken.
{
const app = document.getElementById("app"), KEY = "leermonsters.meekijk";
let sleutel = /^[a-z0-9]{12}\.[a-z0-9]{32}\.[a-z0-9]{32}$/.test(location.hash.slice(1)) ? location.hash.slice(1) : "", spelers = null, fout = "", code = "", keer = 0;
try { if (sleutel) localStorage.setItem(KEY, sleutel); else sleutel = localStorage.getItem(KEY) || ""; } catch (e) { }
const adres = () => { if (sleutel) history.replaceState(null, "", "#" + sleutel); }; adres();
const api = async (m, pad) => { const a = await fetch(API + pad, { method: m, headers: sleutel ? { Authorization: "Bearer " + sleutel } : {} }), d = await a.json(); if (!a.ok) { const e = new Error(d.fout); e.status = a.status; throw e; } return d; };
function teken() {
  const open = [...app.querySelectorAll("details[open]")].map(e => e.dataset.id);
  if (!sleutel) { app.innerHTML = `<div class="pg"><h1>Meekijken</h1><p class="txtp" style="margin-bottom:18px">Zie op je eigen telefoon wat je kinderen in Leermonsters leren. Van elk kind worden de voornaam, het niveau en de resultaten online bewaard. Alleen wie jouw geheime link heeft, kan ze zien.</p><button class="b" data-a="nieuw">Beginnen</button>${fout ? `<p class="txtp" style="margin-top:14px">${fout}</p>` : ""}</div>`; return; }
  const lijst = spelers ? spelers.slice().sort((a, b) => a.name.localeCompare(b.name)) : [];
  app.innerHTML = `<div class="pg"><h1>Wat leren ze?</h1><p class="txtp" style="margin-bottom:18px">${fout || (spelers ? "Wordt vanzelf bijgewerkt na elk level." : "Ophalen…")}</p>${lijst.map(k => { const d = k.days[dag()]; return `<details data-id="${esc(k.id)}" ${open.includes(k.id) || lijst.length === 1 && !open.length ? "open" : ""}><summary>${monster(k.mon === "av" ? k.av || [0, 0, 0, 0, 0, 0] : MON[k.mon] ? k.mon : 0, k.goud)}<div><h2>${esc(k.name)}</h2><small>${d && d.n ? `Vandaag ${+d.n} opgaven, ${Math.round(d.ok / d.n * 100)}% goed` : "Vandaag nog niet geoefend"}</small><small>${+k.gevangen} ${+k.gevangen === 1 ? "monster" : "monsters"}${+k.min ? `, ${+k.min} minuten iPad-tijd gespaard` : ""}</small></div></summary><p class="txtp">${samenvatting(k)} Niveau: rekenen groep ${+k.r}, klok groep ${+k.k}, lezen groep ${+k.l}.</p>${rapport(k)}</details>`; }).join("")}${spelers && !lijst.length ? `<div class="box"><p class="txtp">Er is nog geen iPad gekoppeld. Maak hieronder een code en vul die op elke iPad in.</p></div>` : ""}
<h2>iPad koppelen</h2><div class="box">${code ? `<div class="code">${code.slice(0, 4)}-${code.slice(4)}</div><p class="txtp" style="margin-top:8px">Open op de iPad Leermonsters, tik op het startscherm op Voor ouders en vul deze code in bij "Meekijken op een telefoon". Hij werkt 24 uur, op al je iPads. Na het koppelen duurt het ongeveer een minuut tot je hier iets ziet.</p>` : `<button class="b s" data-a="code">Maak een code</button>`}</div>
<h2>Jouw geheime link</h2><div class="box"><p class="txtp">Zet deze pagina op je beginscherm (Deel, dan Zet op beginscherm), dan raak je hem niet kwijt. Deel de link alleen met wie mag meekijken.</p><div class="row" style="justify-content:flex-start;margin-top:10px"><button class="b s" data-a="kopie">Link kopiëren</button><button class="b s" data-a="wis" style="background:var(--soft);box-shadow:0 5px 0 #cfc5e2;color:var(--no)">Alles online wissen</button></div></div></div>`;
}
async function haal() {
  if (!sleutel || document.hidden) return; const nr = ++keer;
  try { const d = await api("GET", "/stand"); if (nr !== keer) return; spelers = d.spelers; fout = ""; }
  catch (e) { fout = e.status === 401 ? "Deze link werkt niet meer." : "Geen verbinding. Ik probeer het zo opnieuw."; }
  const w = app.querySelector("[data-z]"); if (!w) teken();
}
const doe = {
  nieuw: async b => { b.disabled = true; try { sleutel = (await api("POST", "/gezin")).lees; try { localStorage.setItem(KEY, sleutel); } catch (e) { } adres(); spelers = []; fout = ""; code = (await api("POST", "/code")).code; } catch (e) { fout = "Dat lukte niet. Controleer je internet en probeer het opnieuw."; } teken(); },
  code: async b => { b.disabled = true; try { code = (await api("POST", "/code")).code; } catch (e) { fout = "Een code maken lukte niet. Probeer het zo opnieuw."; } teken(); },
  kopie: async b => { try { await navigator.clipboard.writeText(location.href); b.textContent = "Gekopieerd"; } catch (e) { b.textContent = "Kopieer de link uit de adresbalk"; } },
  wis: async b => { if (!b.dataset.z) { b.dataset.z = 1; b.textContent = "Echt alles wissen?"; setTimeout(() => { if (document.contains(b)) teken(); }, 4000); return; } try { await api("DELETE", "/gezin"); sleutel = ""; spelers = null; code = ""; fout = ""; try { localStorage.removeItem(KEY); } catch (e) { } history.replaceState(null, "", location.pathname); } catch (e) { fout = "Wissen lukte niet. Probeer het opnieuw."; } teken(); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) doe[b.dataset.a](b); });
document.addEventListener("visibilitychange", haal); let tel = 0; setInterval(() => { if (++tel % 10 === 0 || code && !(spelers && spelers.length)) haal(); }, 30000);
teken(); haal();
}
