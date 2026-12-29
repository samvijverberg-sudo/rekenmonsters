"use strict";
// Watergevecht: twee spelers op één scherm, elk met sommen op het eigen niveau. Goed geeft een harde straal, fout even geen water.
const WATERTIJD = 90;
const samenPast = q => pastLes(q) && !q.hoor && !q.flits && !q.lees && !q.html && !q.kaart && q.type !== "kaart";
const samenBron = x => { let n = 0; for (let i = 0; i < 16; i++) if (samenPast(x.g())) n++; return n > 3 && { l: x.l, g() { let q, i = 0; do q = x.g(); while (!samenPast(q) && ++i < 80); return q; } }; };
function samenRij(levels, gehaald, stats) { // wat al gehaald is (de laatste zes) plus het eerste nieuwe onderdeel
  const l = levels.map((x, i) => ({ x, ok: gehaald[i] })).filter(y => !y.x.boss && !y.x.mix && !y.x.src[0].tekst), past = y => samenBron(y.x.src[0]);
  let uit = l.filter(y => y.ok).slice(-6).map(past).filter(Boolean); const nieuw = l.filter(y => !y.ok); let nodig = Math.max(1, 2 - uit.length);
  for (const y of nieuw) { if (!nodig) break; const b = past(y); if (b) { uit.push(b); nodig--; } }
  return uit.length ? dagMix(uit, 40, stats) : [];
}
// o = {spelers: [{svg, rij, naam}, …], toon, antwoord(wie, q, goed), klaar(uitslag)}; uitslag = {s, goed: [n, n]}
function startWater(el, o) {
  const c = el.querySelector("canvas"), g = c.getContext("2d"), b = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); c.width = b * dpr; c.height = h * dpr; g.scale(dpr, dpr);
  const klokje = el.querySelector(".watt"), R = Math.min(h * .3, b * .1), grond = h * .86, X = [b * .13, b * .87], P = o.spelers.map((p, i) => ({ ...p, i, img: beeldVan(p.svg), el: el.querySelectorAll(".wp")[i], goed: 0, stoot: 0, stil: 0, nat: 0, wacht: true, rij: p.rij.slice() }));
  let s = 0, doel = 0, rest = WATERTIJD, vorig = 0, uit = false, begin = 1.8, slot = 0, spat = [], sec = -1;
  const vraag = p => {
    p.q = p.rij.shift() || p.q; const q = p.q, op = q.type === "num" ? keuzes(q, 4) : shuffle(q.opts), som = q.type === "num" && (q.sum || q.post) ? `<div class="sum">${q.post ? `${q.pre || ""} … ${q.post}` : q.sum}</div>` : ""; p.wacht = false;
    p.el.innerHTML = `<div class="wv ${q.clock != null ? "mk" : ""}">${q.clock != null ? klok(q.clock) : ""}<div>${q.text ? `<div class="txt">${q.text}</div>` : ""}${som}${q.digi ? `<div class="digi">${q.digi}</div>` : ""}${q.plaat ? `<div class="plaat">${q.plaat}</div>` : ""}${q.groot ? `<div class="word">${q.groot}</div>` : ""}${q.zin ? `<div class="zin">${q.zin}</div>` : ""}</div></div><div class="wo">${op.map(x => `<button data-w="${esc2(x)}">${x}</button>`).join("")}</div>`;
  };
  const esc2 = t => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const kies = (p, knop) => {
    if (p.wacht || uit || slot || begin > 0) return; p.wacht = true; const q = p.q, juist = q.type === "num" ? nl(q.ans) : String(q.ans), goed = knop.dataset.w === juist; o.antwoord(p.i, q, goed);
    if (goed) { p.goed++; p.stoot = .8; knop.classList.add("good"); const kant = p.i ? -1 : 1; doel = Math.max(-1, Math.min(1, doel + kant * (doel * kant < -.15 ? .2 : .14))); o.toon([[600 + p.i * 80, 0, .09], [900 + p.i * 80, .07, .12]]); } // wie achterstaat, duwt iets harder
    else { p.stil = 2.2; knop.classList.add("bad"); [...p.el.querySelectorAll("[data-w]")].forEach(x => x.dataset.w === juist && x.classList.add("good")); p.rij.splice(3, 0, q); o.toon([[230, 0, .16]], "sine"); }
    setTimeout(() => { if (!uit && !slot) vraag(p); }, goed ? 420 : 2200);
  };
  const tik = e => { [].forEach.call(e.changedTouches || [e], t => { const k = t.target.closest && t.target.closest("[data-w]"), p = k && P.find(x => x.el.contains(k)); if (p) { e.preventDefault(); kies(p, k); } }); };
  el.addEventListener("ontouchstart" in window ? "touchstart" : "mousedown", tik, { passive: false }); // geen click: twee kinderen tikken tegelijk
  const einde = () => { if (uit) return; uit = true; o.klaar({ s, goed: P.map(p => p.goed) }); };
  const straal = (p, x1, y1) => { // van de slang naar het midden, met een boogje
    if (p.stil > 0) return; const k = p.i ? -1 : 1, x0 = X[p.i] + k * R * 1.05, y0 = grond - R * .75, d = R * (.2 + Math.max(0, p.stoot) * .3), top = Math.min(y0, y1) - h * .16;
    for (const [w, kl] of [[d, "#2f9be0"], [d * .5, "#a8e2ff"]]) { g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = kl; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, top, x1, y1); g.stroke(); }
  };
  const frame = nu => {
    if (uit || !document.contains(c)) { uit = true; return; } if (verkeerd()) { vorig = 0; return requestAnimationFrame(frame); }
    const dt = Math.min(.04, (nu - (vorig || nu)) / 1000), t = nu / 1000; vorig = nu;
    if (begin > 0) { begin -= dt; if (begin <= 0) P.forEach(vraag); } else if (!slot) rest -= dt;
    s += (doel - s) * Math.min(1, dt * 4); P.forEach(p => { p.stoot = Math.max(0, p.stoot - dt); p.stil = Math.max(0, p.stil - dt); });
    if (!slot && (Math.abs(doel) >= 1 && Math.abs(s) > .96 || rest <= 0)) { slot = .01; P.forEach(p => { p.wacht = true; }); o.toon([[523, 0, .12], [659, .12, .12], [784, .24, .3]]); }
    if (slot) { slot += dt; if (slot > 2.6) return einde(); }
    const win = slot && Math.abs(s) > .03 ? s > 0 ? 0 : 1 : -1, n = Math.max(0, Math.ceil(rest)); if (n !== sec) { sec = n; klokje.textContent = n; }
    g.fillStyle = verloop(g, h, "#8edcf2", "#e9f8ff"); g.fillRect(0, 0, b, h); heuvels(g, b, h, 60, h * .6, h * .05, .006, "#b5dfa0"); heuvels(g, b, h, 260, h * .74, h * .04, .008, "#86c765"); g.fillStyle = "#5fae4b"; g.fillRect(0, grond, b, h);
    const mx = b / 2 + s * b * .3, my = grond - R * .95;
    P.forEach(p => { const k = p.i ? -1 : 1, x = X[p.i], tril = p.stoot > 0 ? Math.sin(t * 60) * 2 : 0, nat = win === 1 - p.i; schim(g, x, grond + R * .05, R * .9);
      g.save(); g.translate(x + tril, grond); if (p.i) g.scale(-1, 1); const spr = win === p.i ? Math.abs(Math.sin(t * 7)) * R * .5 : 0; if (p.img.complete && p.img.naturalWidth) g.drawImage(p.img, -R, -R * 1.95 - spr, R * 2, R * 2); g.restore();
      if (nat) { g.fillStyle = "rgba(47,155,224,.45)"; g.beginPath(); g.ellipse(x, grond - R * .9, R * 1.15, R * 1.2, 0, 0, 7); g.fill(); }
      g.lineWidth = R * .3; g.lineCap = "round"; g.strokeStyle = "#e0383e"; g.beginPath(); g.moveTo(x + k * R * .55, grond - R * .5); g.lineTo(x + k * R * 1.05, grond - R * .75); g.stroke(); });
    if (begin <= 0) {
      const ex = win < 0 ? mx : X[1 - win], ey = win < 0 ? my : grond - R * 1.2; P.forEach(p => { if (win < 0 || win === p.i) straal(p, ex, ey); });
      if (spat.length < 90) for (let i = 0; i < 3; i++) spat.push({ x: ex, y: ey, vx: (Math.random() - .5) * b * .3, vy: -Math.random() * h * .9, r: 2 + Math.random() * R * .11 });
      if (win < 0) { g.fillStyle = "#d9f3ff"; g.beginPath(); g.arc(mx, my, R * (.34 + Math.sin(t * 20) * .04), 0, 7); g.fill(); }
    }
    g.fillStyle = "#4fb4ee"; spat = spat.filter(q => { q.vy += h * 2.4 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); return q.y < h; });
    if (begin > 0) kreet(g, b, h * .4, begin > .7 ? "Klaar?" : "Spuiten!"); else if (win >= 0) kreet(g, b, h * .3, `${P[win].naam} wint!`); else if (slot) kreet(g, b, h * .3, "Gelijk!");
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame); return { stop() { uit = true; } };
}
