"use strict";
// Meekijkpagina voor de ouder. De geheime sleutels staan in de link zelf (na #), zodat ze ook op het beginscherm blijven werken.
// Elke iPad die zelf een QR-code maakt, heeft een eigen sleutel. Deze pagina bewaart ze allemaal, met een komma ertussen.
{
const app = document.getElementById("app"), KEY = "leermonsters.meekijk", GOED = /^[a-z0-9]{12}\.[a-z0-9]{32}\.[a-z0-9]{32}$/;
const lees = s => String(s || "").split(",").filter(x => GOED.test(x));
let sleutels = lees(location.hash.slice(1)), spelers = null, fout = "", code = "", ipads = null, keer = 0, qr = false, erbij = 0;
const bewaar = () => { try { if (sleutels.length) localStorage.setItem(KEY, sleutels.join(",")); else localStorage.removeItem(KEY); } catch (e) { } history.replaceState(null, "", location.pathname + (sleutels.length ? "#" + sleutels.join(",") : "")); };
const voeg = nieuw => { let oud = []; try { oud = lees(localStorage.getItem(KEY)); } catch (e) { } const n = nieuw.filter(x => !oud.includes(x)).length; sleutels = oud.concat(nieuw).filter((x, i, a) => a.indexOf(x) === i); if (n && oud.length) erbij = 1; bewaar(); };
voeg(sleutels);
const api = async (m, pad, sl, body) => { const h = sl ? { Authorization: "Bearer " + sl } : {}; if (body) h["Content-Type"] = "application/json"; const a = await fetch(API + pad, { method: m, headers: h, body: body && JSON.stringify(body) }), d = await a.json(); if (!a.ok) { const e = new Error(d.fout); e.status = a.status; throw e; } return d; };
const KLEUR = { r: "#6a45c9", k: "#e08a00", l: "#1c8a4b", t: "#2378d8" }; // vast per vak, nagerekend op kleurenblindheid
const bonusKeuze = k => k.wens && k.wens.t > (k.t || 0) ? k.wens.b : k.b || "auto", bonusNu = k => { const b = bonusKeuze(k); return b === "uit" ? "" : b === "auto" ? k.b === "auto" ? k.bn || "" : "" : b; };
// Speeltijd erbij of eraf. We bewaren het totaal (m) sinds begin e; de iPad verwerkt alleen het verschil. Ook op de telefoon bewaard, want online loopt een minuut achter.
const WEN = KEY + ".tijd", eigen = (() => { try { return JSON.parse(localStorage.getItem(WEN)) || {}; } catch (e) { return {}; } })(), wacht = {};
const tijdVan = k => { const o = eigen[k.id], w = k.wens && Number.isInteger(k.wens.m) ? k.wens : null; return o && (!w || o.mt >= w.mt) ? o : w; };
const klaar = k => k.we ? k.wm || 0 : 0, onderweg = k => { const w = tijdVan(k); return w ? w.m - (k.we === w.e ? klaar(k) : 0) : 0; };
const mmss = s => s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ""}`;
function speeltijd(k) {
  const o = onderweg(k), s = Math.max(0, (k.sec || 0) + o), id = esc(k.id);
  return `<div class="spt"><div><b>${ic("tijd")}${mmss(s)} speeltijd</b><small>${o ? `${o > 0 ? "+" : "−"} ${mmss(Math.abs(o))} is onderweg naar de iPad` : "Zoals het laatst op de iPad stond"}</small></div><div class="pm">${[-5, -1, 1, 5].map(n => `<button data-a="tijd" data-v="${id}|${n}" aria-label="${Math.abs(n)} ${Math.abs(n) === 1 ? "minuut" : "minuten"} ${n < 0 ? "eraf" : "erbij"}" class="${n < 0 ? "min" : ""}" ${n < 0 && s < 1 ? "disabled" : ""}>${n < 0 ? "−" : "+"}${Math.abs(n)}</button>`).join("")}</div></div>`;
}
const vakken = k => VAKKEN.filter(v => (k.vk || {})[v.id]).map(v => { const x = k.vk[v.id]; return { v, n: x[0], ok: x[1], sinds: x[2], klaar: x[3], van: x[4] }; });
const sindsTekst = x => x.sinds === 0 ? "vandaag" : x.sinds === 1 ? "gisteren" : x.sinds < 14 ? `${x.sinds} dagen terug` : x.sinds === 99 ? "even geleden" : "nog nooit";
function ring(x, bon) { // cirkel: hoeveel levels van deze groep al gehaald zijn
  const o = 2 * Math.PI * 26, p = x.van ? x.klaar / x.van : 0, id = x.v.id;
  return `<div class="vk"><div class="rg" role="img" aria-label="${x.v.naam}: ${x.klaar} van ${x.van} levels gehaald"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="#e6dff2" stroke-width="7"/>${p ? `<circle cx="32" cy="32" r="26" fill="none" stroke="${KLEUR[id]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(o * p).toFixed(1)} ${o.toFixed(1)}" transform="rotate(-90 32 32)"/>` : ""}</svg><b>${Math.round(p * 100)}%</b>${bon ? "<i>+1</i>" : ""}</div><strong>${x.v.naam}</strong><small class="${x.sinds > 4 && x.sinds !== 99 ? "stil" : ""}">${sindsTekst(x)}</small></div>`;
}
function verdeling(V) { // waar gaat de tijd naartoe
  const s = V.reduce((a, x) => a + x.n, 0), D = V.filter(x => x.n).sort((a, b) => b.n - a.n); if (!s) return `<p class="kl">Nog niets geoefend in de laatste 7 dagen.</p>`;
  return `<div class="vd"><b>Meest gedaan deze week</b><div class="st">${D.map(x => `<i style="flex:${x.n};background:${KLEUR[x.v.id]}"></i>`).join("")}</div><div class="lg">${D.map(x => `<span><i style="background:${KLEUR[x.v.id]}"></i>${x.v.naam} ${Math.round(x.n / s * 100)}%</span>`).join("")}</div></div>`;
}
function advies(k, V) { // één zin, en een knop als er een vak blijft liggen
  const b = bonusNu(k); if (b) return `<p class="kl">${ic("tijd")}${vakVan(b).naam} geeft nu 1 minuut extra per level.</p>`;
  const max = Math.max(0, ...V.map(x => x.n)), z = V.filter(x => max >= 10 && x.n < max / 4 && x.klaar < x.van).sort((a, c) => a.n - c.n || c.sinds - a.sinds)[0];
  return z ? `<div class="adv"><span>${z.v.naam} blijft wat liggen.</span><button class="b s" data-a="bonus" data-v="${esc(k.id)}|${z.v.id}">Geef 1 minuut extra</button></div>` : "";
}
function kaartje(k, open) {
  const d = k.days[dag()], V = vakken(k), nu = bonusKeuze(k), zw = Object.entries(k.cats || {}).filter(c => c[1][0] >= 5 && c[1][1] / c[1][0] < .7).map(c => kortCat(c[0])).slice(0, 3), b = bonusNu(k);
  return `<section class="kd"><div class="kk">${monster(k.mon === "av" ? k.av || [0, 0, 0, 0, 0, 0] : MON[k.mon] ? k.mon : 0, k.goud)}<div><h2>${esc(k.name)}</h2><small>${d && d.n ? `Vandaag ${+d.n} opgaven, ${Math.round(d.ok / d.n * 100)}% goed` : "Vandaag nog niet geoefend"}</small></div></div>${speeltijd(k)}
${V.length ? `<div class="vs">${V.map(x => ring(x, b === x.v.id)).join("")}</div>${verdeling(V)}${advies(k, V)}` : `<p class="kl">De cirkels komen er zodra ${esc(k.name)} weer een level speelt.</p>`}
<details data-id="${esc(k.id)}" ${open ? "open" : ""}><summary>Meer</summary>${V.length ? `<h3>Stimuleren</h3><p class="kl">Dit vak geeft 1 minuut extra speeltijd per nieuw level.</p><div class="kz">${[["auto", "Vanzelf"], ...V.map(x => [x.v.id, x.v.naam]), ["uit", "Uit"]].map(([x, n]) => `<button data-a="bonus" data-v="${esc(k.id)}|${x}" class="${nu === x ? "on" : ""}">${n}</button>`).join("")}</div>` : ""}${zw.length ? `<h3>Nu lastig</h3><p class="kl">${esc(zw.join(", "))}</p>` : ""}${k.log.length ? `<h3>Laatst gespeeld</h3>${k.log.slice(-4).reverse().map(x => `<div class="log"><span>${esc(x.l)}</span><b>${+x.g} van ${+x.n}</b></div>`).join("")}` : ""}<h3>Alles per onderdeel</h3><div class="rap">${rapport({ cats: k.cats, days: k.days, log: [] })}</div></details></section>`;
}
const samen = n => n.length > 1 ? n.slice(0, -1).join(", ") + " en " + n[n.length - 1] : n[0] || "";
const namen = f => esc(samen((spelers || []).filter(f).map(k => k.name).sort()));
function codeNieuws() { // is er op een iPad een nieuwe oudercode gekozen of aangevraagd? Twee weken te zien
  const r = [], al = {}; (spelers || []).forEach(k => [["ca", "is een nieuwe oudercode aangevraagd", "Was jij dat niet? Typ op die iPad je gewone code bij Voor ouders, dan stopt het."], ["ct", "is een oudercode gekozen", "Was jij dat niet? Maak hieronder een nieuwe bij Oudercode vergeten."]].forEach(([v, wat, dan]) => { const t = k[v]; if (!t || Date.now() - t > 14 * 864e5 || al[v + t]) return; al[v + t] = 1; r.push(`<p class="tip">Op de iPad van ${namen(x => x[v] === t)} ${wat}: ${wanneer(t)}. ${dan}</p>`); }));
  return r.join("");
}
function teken() {
  const open = [...app.querySelectorAll("details[open]")].map(e => e.dataset.id);
  if (!sleutels.length) { app.innerHTML = `<div class="pg"><h1>Meekijken</h1><p class="txtp">Zie op je telefoon wat je kinderen in Leermonsters leren.</p><ol class="txtp"><li>Open Leermonsters op de iPad.</li><li>Tik op <b>Voor ouders</b> en ga naar <b>Meekijken op je telefoon</b>.</li><li>Tik op <b>Maak een QR-code</b> en scan die met de camera van je telefoon.</li></ol><p class="kl">Lukt scannen niet? <button class="ln" data-a="nieuw">Begin met een code</button></p>${fout ? `<p class="txtp">${fout}</p>` : ""}</div>`; return; }
  const lijst = spelers ? spelers.slice().sort((a, b) => a.name.localeCompare(b.name)) : [];
  app.innerHTML = `<div class="pg"><h1>Meekijken</h1>${erbij ? `<p class="tip">iPad toegevoegd. Staat deze pagina al op je beginscherm? Zet hem er dan opnieuw op, dan staan alle iPads erin.</p>` : ""}${fout || !spelers ? `<p class="kl">${fout || "Ophalen…"}</p>` : ""}${codeNieuws()}${lijst.map(k => kaartje(k, open.includes(k.id))).join("")}${spelers && !lijst.length ? `<p class="txtp">Nog geen kinderen te zien. Na het koppelen duurt het ongeveer een minuut.</p>` : ""}
${lijst.length ? `<p class="kl">De cirkel laat zien hoeveel levels van de groep gehaald zijn. Tik op Meer om te zien wat goed gaat en wat lastig is.</p>` : ""}
<details class="dl" data-id="_ipad" ${code || open.includes("_ipad") ? "open" : ""}><summary>iPad toevoegen</summary><p class="kl">Maak op de iPad een QR-code: Voor ouders, dan Meekijken op je telefoon. Scan die met je telefoon.</p><p class="kl">Of met een code, zonder scannen:</p>${code ? `<div class="code">${code.slice(0, 4)}-${code.slice(4)}</div><p class="kl">Vul hem op de iPad in bij "Ik heb een code van mijn telefoon". Hij werkt 24 uur, op al je iPads.</p>` : `<button class="b s" data-a="code">Maak een code</button>`}</details>
<details class="dl" data-id="_verg" ${ipads || open.includes("_verg") ? "open" : ""}><summary>Oudercode vergeten</summary><p class="kl">Tik op de iPad op Voor ouders, dan op Code vergeten. Vul daar deze code in. Daarna kies je een nieuwe oudercode.</p>${ipads ? ipads.map(x => `${ipads.length > 1 ? `<p class="kl"><b>iPad van ${namen(k => k.sl === x.s) || "een ander kind"}</b></p>` : ""}<div class="code">${x.c.slice(0, 4)}-${x.c.slice(4)}</div>`).join("") : `<button class="b s" data-a="vergeten">Maak een code</button>`}</details>
<details class="dl" data-id="_deel" ${open.includes("_deel") ? "open" : ""}><summary>Delen, beginscherm en wissen</summary><p class="kl">Zet deze pagina op je beginscherm (Deel, dan Zet op beginscherm), dan heb je hem altijd bij de hand.</p><p class="kl">Wil iemand anders ook meekijken? Laat die deze QR-code scannen.</p>${qr ? qrSvg(location.href) : ""}<div class="row" style="justify-content:flex-start"><button class="b s" data-a="qr">${qr ? "QR-code sluiten" : "QR-code"}</button><button class="b s" data-a="kopie">Link kopiëren</button><button class="b s wis" data-a="wis">Alles online wissen</button></div></details></div>`;
}
async function haal() {
  if (!sleutels.length || document.hidden) return; const nr = ++keer;
  const r = await Promise.all(sleutels.map(s => api("GET", "/stand", s).then(d => d.spelers.map(k => (k.sl = s, k)), e => e))); if (nr !== keer) return;
  const ok = r.filter(Array.isArray); if (ok.length) { const oud = spelers || []; spelers = [].concat(...ok); fout = ""; spelers.forEach(k => { const o = oud.find(x => x.id === k.id); if (o && o.wens && o.wens.t > (k.wens ? k.wens.t : 0)) k.wens = o.wens; }); /* een keuze van net is online soms nog niet te zien */ }
  else fout = r.every(e => e.status === 401) ? "Deze link werkt niet meer. Maak op de iPad een nieuwe QR-code." : "Geen verbinding. Ik probeer het zo opnieuw.";
  if (!app.querySelector("[data-z]")) teken();
}
const doe = {
  nieuw: async b => { b.disabled = true; try { sleutels = [(await api("POST", "/gezin")).lees]; bewaar(); spelers = []; fout = ""; code = (await api("POST", "/code", sleutels[0])).code; } catch (e) { fout = "Dat lukte niet. Controleer je internet en probeer het opnieuw."; } teken(); },
  code: async b => { b.disabled = true; code = ""; for (const s of sleutels) try { code = (await api("POST", "/code", s)).code; break; } catch (e) { } if (!code) fout = "Een code maken lukte niet. Probeer het zo opnieuw."; teken(); },
  vergeten: async b => { b.disabled = true; const r = []; for (const s of sleutels) try { r.push({ s, c: (await api("POST", "/code", s)).code }); } catch (e) { } ipads = r.length ? r : null; if (!r.length) toast("Dat lukte niet. Probeer het zo opnieuw."); teken(); },
  bonus: async b => { const [id, v] = b.dataset.v.split("|"), k = spelers.find(x => x.id === id); b.disabled = true; try { k.wens = (await api("PUT", "/wens", k.sl, { id, b: v, ...(t => t ? { m: t.m, e: t.e } : {})(tijdVan(k)) })).wens; fout = ""; toast("Opgeslagen. De iPad neemt het over zodra er weer gespeeld wordt."); } catch (e) { toast("Dat lukte niet. Probeer het zo opnieuw."); } teken(); },
  tijd: b => { // even wachten met versturen: een paar keer tikken is samen één bericht
    const [id, n] = b.dataset.v.split("|"), k = spelers.find(x => x.id === id), w = tijdVan(k), s = Math.max(0, (k.sec || 0) + onderweg(k)), d = Math.max(-s, n * 60); if (!d) return;
    if (!w || k.we && k.we !== w.e && !onderweg(k)) eigen[id] = { m: d, e: Date.now(), mt: Date.now() }; else eigen[id] = { m: w.m + d, e: w.e, mt: Date.now() };
    const zet = () => { try { localStorage.setItem(WEN, JSON.stringify(eigen)); } catch (e) { } }; zet(); teken(); const vorig = wacht[id] && wacht[id].oud, oud = wacht[id] ? vorig : w; if (wacht[id]) clearTimeout(wacht[id].t);
    wacht[id] = { oud, t: setTimeout(async () => { delete wacht[id]; const nu = eigen[id]; try { const r = (await api("PUT", "/wens", k.sl, { id, m: nu.m, e: nu.e, b: k.wens && Date.now() - k.wens.t < 18e4 ? k.wens.b : undefined })).wens, kk = spelers.find(x => x.id === id); if (kk) kk.wens = r; if (eigen[id] === nu) eigen[id] = { m: r.m, e: r.e, mt: r.mt }; toast("Verstuurd. Het komt binnen als Leermonsters open staat op de iPad."); } catch (e) { if (eigen[id] === nu) { if (oud) eigen[id] = oud; else delete eigen[id]; } toast("Dat lukte niet. Probeer het zo opnieuw."); } zet(); teken(); }, 1200) };
  },
  qr: () => { qr = !qr; teken(); },
  kopie: async b => { try { await navigator.clipboard.writeText(location.href); b.textContent = "Gekopieerd"; } catch (e) { b.textContent = "Kopieer de link uit de adresbalk"; } },
  wis: async b => { if (!b.dataset.z) { b.dataset.z = 1; b.textContent = "Echt alles wissen?"; setTimeout(() => { if (document.contains(b)) teken(); }, 4000); return; } const over = []; for (const s of sleutels) try { await api("DELETE", "/gezin", s); } catch (e) { if (e.status !== 401) over.push(s); } sleutels = over; code = ""; spelers = over.length ? spelers : null; fout = over.length ? "Wissen lukte niet. Probeer het opnieuw." : ""; bewaar(); teken(); }
};
function toast(t) { document.querySelectorAll(".toast").forEach(e => e.remove()); const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3500); }
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) doe[b.dataset.a](b); });
addEventListener("hashchange", () => { const n = lees(location.hash.slice(1)); if (n.some(x => !sleutels.includes(x))) { voeg(n); teken(); haal(); } });
document.addEventListener("visibilitychange", haal); let tel = 0; setInterval(() => { if (++tel % 10 === 0 || (spelers || []).some(onderweg) || !(spelers && spelers.length)) haal(); }, 30000);
teken(); haal();
}
