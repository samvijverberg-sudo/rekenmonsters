"use strict";
// De speelhal: drie korte spelletjes op een canvas. Elk spel is een functie die {stap(dt), teken(), neer, beweeg, op} teruggeeft.
// w = {b, h, g (tekenvlak), held (plaatje), scoor(n), klaar(), toon}
const HAL = [
  { id: "vlieg", naam: "Vliegen", nodig: 1, uitleg: "Houd je vinger op het scherm om te stijgen. Laat los om te dalen. Pak sterren en ontwijk de donderwolken!", eenheid: "sterren" },
  { id: "bowl", naam: "Bowlen", nodig: 3, uitleg: "Veeg met je vinger omhoog om de bal te gooien. Je krijgt vijf beurten van twee ballen. Een strike geeft 10 extra!", eenheid: "punten" },
  { id: "baan", naam: "Achtbaan", nodig: 6, uitleg: "Tik om te springen. Pak sterren, spring over de gaten en houd je vast in de looping!", eenheid: "sterren" }
];
const SPEELDUUR = 60;
function sterPad(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function tekenSter(g, x, y, r) { sterPad(g, x, y, r); g.fillStyle = "#ffc928"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#2b1b4d"; g.stroke(); }
function verloop(g, h, a, b) { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, a); v.addColorStop(1, b); return v; }
function heuvels(g, b, h, x, y, a, f, kl) { g.fillStyle = kl; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= b + 20; i += 20) g.lineTo(i, y + Math.sin((i + x) * f) * a + Math.sin((i + x) * f * 2.3) * a * .4); g.lineTo(b + 20, h); g.fill(); }

const SPEL = {
  vlieg(w) {
    const { b, h, g } = w, m = Math.min(b, h), R = m * .075, X = b * .24;
    let y = h * .45, vy = 0, houd = false, x = 0, t = 0, dingen = [], vol = 0, au = 0;
    return {
      tijd: SPEELDUUR, neer() { houd = true; }, op() { houd = false; },
      stap(dt) {
        t += dt; const snel = m * (.42 + t * .003); x += snel * dt; au -= dt;
        vy += (houd ? -1.5 : 1.25) * h * dt; vy = Math.max(-h * .62, Math.min(h * .62, vy)); y += vy * dt;
        if (y < R) { y = R; vy = 0; } if (y > h * .9 - R) { y = h * .9 - R; vy = 0; }
        while (vol < x + b * 1.3) { // sterren in boogjes, af en toe een wolk
          vol += m * .55; const cy = h * (.18 + Math.random() * .52);
          if (Math.random() < .36 && vol > b * 1.2) dingen.push({ x: vol, y: cy, wolk: 1, r: m * .085 });
          else for (let i = 0; i < 4; i++) dingen.push({ x: vol + i * m * .1, y: cy + Math.sin(i / 3 * Math.PI) * -m * .07, r: m * .032 });
        }
        dingen = dingen.filter(d => {
          const dx = d.x - x - X, dy = d.y - y; if (d.x < x - m * .3) return false;
          if (Math.hypot(dx, dy) < R * .85 + d.r * .85) { if (!d.wolk) { w.scoor(1); w.toon([[880 + Math.random() * 200, 0, .08]]); return false; } if (au < 0) { au = 1.4; vy = h * .3; w.scoor(-3); w.toon([[140, 0, .25]], "sawtooth"); } }
          return true;
        });
      },
      teken() {
        g.fillStyle = verloop(g, h, "#6fd0f2", "#e6f7ff"); g.fillRect(0, 0, b, h);
        g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(b * .82, h * .16, m * .09, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 6; i++) { const cx = ((i * b * .31 - x * .25) % (b * 1.5) + b * 1.5) % (b * 1.5) - b * .2, cy = h * (.1 + i * .13 % .5); g.beginPath(); g.arc(cx, cy, m * .05, 0, 7); g.arc(cx + m * .06, cy - m * .025, m * .06, 0, 7); g.arc(cx + m * .13, cy, m * .045, 0, 7); g.fill(); }
        heuvels(g, b, h, x * .3, h * .8, h * .05, .006, "#b5dfa0"); heuvels(g, b, h, x * .6, h * .87, h * .035, .009, "#86c765"); heuvels(g, b, h, x, h * .94, h * .015, .013, "#5fae4b");
        for (const d of dingen) {
          const dx = d.x - x; if (dx > b + 60) continue;
          if (!d.wolk) { tekenSter(g, dx, d.y, d.r); continue; }
          g.fillStyle = "#54506e"; g.beginPath(); g.arc(dx - d.r * .7, d.y, d.r * .6, 0, 7); g.arc(dx, d.y - d.r * .3, d.r * .8, 0, 7); g.arc(dx + d.r * .7, d.y, d.r * .6, 0, 7); g.fill();
          g.fillStyle = "#ffc928"; g.beginPath(); g.moveTo(dx, d.y + d.r * .3); g.lineTo(dx - d.r * .35, d.y + d.r); g.lineTo(dx, d.y + d.r * .9); g.lineTo(dx - d.r * .15, d.y + d.r * 1.5); g.lineTo(dx + d.r * .4, d.y + d.r * .7); g.lineTo(dx + d.r * .05, d.y + d.r * .75); g.fill();
        }
        g.save(); g.translate(X, y); g.rotate(vy / h * .5);
        g.fillStyle = "#e0383e"; g.fillRect(-R * 1.45, -R * .3, R * .55, R * 1.1); if (houd) { g.fillStyle = "#ff9a2e"; g.beginPath(); g.moveTo(-R * 1.42, R * .8); g.lineTo(-R * 1.17, R * (1.5 + Math.random() * .5)); g.lineTo(-R * .92, R * .8); g.fill(); }
        if (au < 0 || Math.floor(au * 10) % 2) g.drawImage(w.held, -R * 1.35, -R * 1.45, R * 2.7, R * 2.7); g.restore();
      }
    };
  },

  bowl(w) {
    // baan van bovenaf: x van -1 tot 1, z van 0 (speler) tot 6 (achterwand); getekend met perspectief
    const { b, h, g } = w, BR = .17, PR = .085, breed = Math.min(b * .46, h * .4);
    const p = (x, z) => { const s = 1 / (1 + z * .27); return [b / 2 + x * breed * s, h * .19 + h * .71 * (s - .38) / .62, s]; };
    let kegels, bal, beurt = 1, worp = 1, wacht = 0, start = null, mik = 0, bericht = "", vorige = 0;
    const zet = () => { kegels = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) kegels.push({ x: (i - r / 2) * .4, z: 4.6 + r * .33, vx: 0, vz: 0, om: 0 }); vorige = 0; };
    const klaarleggen = () => { bal = { x: 0, z: .1, vx: 0, vz: 0, rol: 0, los: 0 }; mik = 0; };
    zet(); klaarleggen();
    const over = () => kegels.filter(k => !k.om).length;
    const bots = (a, c, ra, rc, ma, mc) => {
      const dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz); if (d >= ra + rc || !d) return false;
      const nx = dx / d, nz = dz / d, v = (a.vx - c.vx) * nx + (a.vz - c.vz) * nz; if (v > 0) { const j = 1.75 * v / (1 / ma + 1 / mc); a.vx -= j / ma * nx; a.vz -= j / ma * nz; c.vx += j / mc * nx; c.vz += j / mc * nz; }
      const o = ra + rc - d; c.x += nx * o; c.z += nz * o; return v > .1;
    };
    return {
      status: () => `Beurt ${beurt} van 5, bal ${worp}`,
      neer(x, y) { if (!bal.los && !wacht) start = [x, y]; },
      beweeg(x, y) { if (start) mik = Math.max(-.32, Math.min(.32, (x - start[0]) / Math.max(60, start[1] - y) * .45)); },
      op(x, y) { if (!start) return; const d = start[1] - y; if (d > 30) { bal.los = 1; bal.vz = 4.2 + Math.min(1.6, d / h * 3); bal.vx = mik * bal.vz * .62; w.toon([[90, 0, .5]], "sine"); } start = null; },
      stap(dt) {
        if (wacht) { wacht -= dt; if (wacht > 0) return; wacht = 0; bericht = ""; if (worp === 2 || !over()) { if (beurt === 5) return w.klaar(); beurt++; worp = 1; zet(); } else { worp = 2; kegels = kegels.filter(k => !k.om); vorige = 0; } return klaarleggen(); }
        if (!bal.los) return;
        for (let n = 0; n < 4; n++) {
          const q = dt / 4; bal.x += bal.vx * q; bal.z += bal.vz * q; bal.rol += q * 9;
          if (Math.abs(bal.x) > 1 && !bal.goot && bal.z < 4.4) { bal.goot = 1; bal.vx = 0; bal.x = Math.sign(bal.x) * 1.12; }
          for (const k of kegels) { if (!bal.goot && bal.z < 6.4 && bots(bal, k, BR, PR, 5, 1) && !k.om) { k.om = .01; w.toon([[500 + Math.random() * 300, 0, .06]], "square"); } k.x += k.vx * q; k.z += k.vz * q; k.vx *= 1 - 1.6 * q; k.vz *= 1 - 1.6 * q; if (k.om) k.om = Math.min(1, k.om + q * 4); else if (Math.hypot(k.vx, k.vz) > .15) k.om = .01; }
          for (let i = 0; i < kegels.length; i++) for (let j = 0; j < kegels.length; j++) if (i !== j && kegels[i].om && bots(kegels[i], kegels[j], PR * 1.25, PR, 1, 1) && !kegels[j].om) kegels[j].om = .01;
        }
        bal.t = (bal.t || 0) + dt;
        if (bal.z > 7.4 && bal.t > 1.9 || bal.t > 5) { const om = kegels.length - over(); w.scoor(om); bericht = !over() ? worp === 1 ? "Strike! +10" : "Spare! +5" : om ? `${om} om!` : "Mis!"; if (!over()) { w.scoor(worp === 1 ? 10 : 5); w.toon([[523, 0, .12], [784, .12, .12], [1047, .24, .3]]); } wacht = 1.5; bal.los = 0; }
      },
      teken() {
        g.fillStyle = verloop(g, h, "#3a1f6e", "#6a3fa8"); g.fillRect(0, 0, b, h);
        const vlak = (x1, x2, z1, z2, kl) => { const q = [p(x1, z1), p(x2, z1), p(x2, z2), p(x1, z2)]; g.fillStyle = kl; g.beginPath(); q.forEach(c => g.lineTo(c[0], c[1])); g.fill(); };
        g.fillStyle = "#ffc928"; for (let i = 0; i < 9; i++) { g.globalAlpha = .35; g.beginPath(); g.arc(b * (i + .5) / 9, h * .04, 7, 0, 7); g.fill(); } g.globalAlpha = 1;
        vlak(-1.28, 1.28, -.6, 6.6, "#2b1b4d"); vlak(-1, 1, -.6, 6.6, "#e9b56b"); for (let i = -4; i < 5; i += 2) vlak(i * .2, i * .2 + .2, -.6, 6.6, "#dfa455");
        for (const i of [-.6, -.3, 0, .3, .6]) { const z = 2.6 - Math.abs(i) * 1.2; vlak(i - .035, i + .035, z, z + .3, "#b5651d"); }
        if (!bal.los && !wacht) { const a = p(0, .5), c = p(mik * 2.4, 3.2); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6; g.setLineDash([4, 14]); g.lineCap = "round"; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); g.setLineDash([]); }
        const alles = kegels.filter(k => k.z < 7).map(k => ({ z: k.z, k })); if (bal.z < 6.6) alles.push({ z: bal.z });
        alles.sort((a, c) => c.z - a.z).forEach(({ k }) => {
          if (k) { const [x, y, s] = p(k.x, k.z), r = breed * s * .15; g.save(); g.translate(x, y); g.rotate(k.om * 1.5 * (k.vx < 0 ? -1 : 1)); g.globalAlpha = 1 - Math.max(0, k.om - .8) * 2; g.fillStyle = "#fff"; g.strokeStyle = "#2b1b4d"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-r * .4, 0); g.bezierCurveTo(-r * 1.1, -r * 1.7, -r * .3, -r * 2, -r * .35, -r * 2.7); g.bezierCurveTo(-r * .55, -r * 3.7, r * .55, -r * 3.7, r * .35, -r * 2.7); g.bezierCurveTo(r * .3, -r * 2, r * 1.1, -r * 1.7, r * .4, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e0383e"; g.fillRect(-r * .38, -r * 2.55, r * .76, r * .28); g.restore(); }
          else { const [x, y, s] = p(bal.x, bal.z), r = breed * s * BR * 1.15; g.save(); g.translate(x, y - r * .8); g.fillStyle = "rgba(43,27,77,.3)"; g.beginPath(); g.ellipse(0, r * .85, r, r * .3, 0, 0, 7); g.fill(); g.rotate(bal.los ? bal.rol : 0); g.fillStyle = "#1f6fe0"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.drawImage(w.held, -r * .85, -r * .95, r * 1.7, r * 1.7); g.restore(); }
        });
        if (bericht) { g.font = `800 ${Math.min(64, b * .12)}px ui-rounded,"Arial Rounded MT Bold",sans-serif`; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#2b1b4d"; g.fillStyle = "#ffc928"; g.lineJoin = "round"; g.strokeText(bericht, b / 2, h * .5); g.fillText(bericht, b / 2, h * .5); }
      }
    };
  },

  baan(w) {
    const { b, h, g } = w, m = Math.min(b, h), S = m / 500, KX = b * .3, LR = 105; // wereldmaat: 500 eenheden = korte kant
    const kaal = x => Math.sin(x * .0042) * 70 + Math.sin(x * .0091 + 1) * 34, loop = [], gat = [], sterrenlijst = [];
    let vol = 900, x = 0, v = 300, hoog = 0, vy = 0, los = false, hoek = -1, inLoop = null, t = 0, au = 0, cy = 0;
    const baanY = u => { let y = kaal(u); for (const l of loop) { const d = Math.abs(u - l) / 330; if (d < 1) { const q = d * d * (3 - 2 * d); y = y * q + kaal(l) * (1 - q); } } return y; };
    const inGat = u => gat.find(q => u > q[0] && u < q[1]);
    const maak = () => { while (vol < x + b / S + 900) { const s = Math.random(); if (s < .3) { loop.push(vol + 330); vol += 760; } else if (s < .62) { gat.push([vol, vol + 105]); for (let i = 0; i < 3; i++) sterrenlijst.push({ x: vol + 10 + i * 42, y: 95 + (i === 1 ? 14 : 0) }); vol += 520; } else { const hg = Math.random() < .5 ? 38 : 105; for (let i = 0; i < 5; i++) sterrenlijst.push({ x: vol + i * 52, y: hg }); vol += 480; } } };
    maak(); cy = baanY(0);
    const plek = () => { if (inLoop != null) { const y = baanY(inLoop); return [inLoop + Math.sin(hoek) * LR, y - LR + Math.cos(hoek) * LR, -hoek]; } const a = los ? 0 : Math.atan2(baanY(x + 8) - baanY(x - 8), 16); return [x, baanY(x) - hoog, a]; };
    return {
      tijd: SPEELDUUR,
      neer() { if (!los && inLoop == null) { los = true; vy = 430; w.toon([[330, 0, .08], [500, .06, .1]]); } },
      stap(dt) {
        t += dt; au -= dt; maak();
        if (inLoop != null) { hoek += v / LR * dt * .95; if (hoek >= Math.PI * 2) { x = inLoop + 2; inLoop = null; w.scoor(2); w.toon([[660, 0, .08], [880, .08, .15]]); } return; }
        const helling = (baanY(x + 8) - baanY(x - 8)) / 16, doel = 300 + Math.min(110, t * 2);
        v += (los ? 0 : helling * 420) * dt + (doel - v) * .8 * dt; v = Math.max(190, Math.min(560, v));
        const oud = x, y0 = baanY(x); x += v * dt;
        if (los) { hoog += baanY(x) - y0 + vy * dt; vy -= 1050 * dt; if (hoog <= 0 && !inGat(x)) { hoog = 0; los = false; } else if (hoog < -220) val(); }
        else if (inGat(x)) { los = true; vy = 0; }
        const l = loop.find(q => oud < q && x >= q); if (l != null && !los) { inLoop = l; hoek = 0; x = l; }
        for (const s of sterrenlijst) if (!s.weg && Math.abs(s.x - x) < 36 && Math.abs(s.y - hoog - 34) < 48) { s.weg = 1; w.scoor(1); w.toon([[880 + Math.random() * 200, 0, .08]]); }
        while (sterrenlijst.length && sterrenlijst[0].x < x - 900) sterrenlijst.shift(); while (loop.length && loop[0] < x - 1500) loop.shift(); while (gat.length && gat[0][1] < x - 1200) gat.shift();
        function val() { const q = inGat(x); x = q ? q[1] + 25 : x; hoog = 0; los = false; vy = 0; v = 220; au = 1.4; w.scoor(-3); w.toon([[140, 0, .3]], "sawtooth"); }
      },
      teken() {
        const [px, py, a] = plek(); cy += ((inLoop != null ? baanY(inLoop) : baanY(x)) - cy) * .08;
        const X = u => KX + (u - (inLoop != null ? inLoop : x)) * S, Y = u => h * .62 + (u - cy) * S, u0 = (inLoop != null ? inLoop : x) - KX / S - 30, u1 = u0 + b / S + 60;
        g.fillStyle = verloop(g, h, "#ff9d6b", "#ffe2a6"); g.fillRect(0, 0, b, h);
        g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(b * .75, h * .22, m * .11, 0, 7); g.fill();
        heuvels(g, b, h, x * .15, h * .72, h * .05, .006, "#e98a86"); heuvels(g, b, h, x * .3, h * .84, h * .04, .009, "#b85c86");
        g.strokeStyle = "#7a4a8c"; g.lineWidth = 5 * S; g.beginPath(); for (let u = Math.ceil(u0 / 90) * 90; u < u1; u += 90) if (!inGat(u)) { g.moveTo(X(u), Y(baanY(u))); g.lineTo(X(u), h); } g.stroke();
        for (const [kl, d, o] of [["#2b1b4d", 14, 4], ["#e0383e", 8, 0]]) { g.strokeStyle = kl; g.lineWidth = d * S; g.lineCap = "round"; g.beginPath(); let pen = false; for (let u = u0; u < u1; u += 9) { if (inGat(u)) { pen = false; continue; } pen ? g.lineTo(X(u), Y(baanY(u)) + o * S) : g.moveTo(X(u), Y(baanY(u)) + o * S); pen = true; } g.stroke(); for (const l of loop) if (l > u0 - 200 && l < u1 + 200) { g.beginPath(); g.arc(X(l), Y(baanY(l) - LR), LR * S, 0, 7); g.stroke(); } }
        for (const s of sterrenlijst) if (!s.weg && s.x > u0 && s.x < u1) tekenSter(g, X(s.x), Y(baanY(s.x) - s.y), 15 * S);
        if (au > 0 && Math.floor(au * 10) % 2) return;
        g.save(); g.translate(X(px), Y(py)); g.rotate(a); g.drawImage(w.held, -36 * S, -92 * S, 72 * S, 72 * S);
        g.fillStyle = "#1f6fe0"; g.beginPath(); g.moveTo(-40 * S, -38 * S); g.lineTo(44 * S, -38 * S); g.quadraticCurveTo(48 * S, -10 * S, 30 * S, -10 * S); g.lineTo(-32 * S, -10 * S); g.closePath(); g.fill(); g.fillStyle = "#ffc928"; g.fillRect(-38 * S, -30 * S, 80 * S, 6 * S);
        g.fillStyle = "#2b1b4d"; for (const q of [-20, 22]) { g.beginPath(); g.arc(q * S, -8 * S, 8 * S, 0, 7); g.fill(); } g.restore();
      }
    };
  }
};

// Start een spel in element el. svg = tekst van het monster. klaar(score) wordt één keer aangeroepen.
function startSpel(id, el, svg, toon, klaar) {
  const c = el.querySelector("canvas"), st = el.querySelector(".stand"), g = c.getContext("2d"), held = new Image();
  const b = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = b * dpr; c.height = h * dpr; g.scale(dpr, dpr);
  held.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" '));
  let score = 0, uit = false, vorig = 0, rest;
  const w = { b, h, g, held, toon, scoor: n => { score = Math.max(0, score + n); }, klaar: () => { if (!uit) { uit = true; klaar(score); } } }, s = SPEL[id](w); rest = s.tijd;
  const plek = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const doe = (n, e) => { if (s[n] && !uit) s[n](...plek(e)); };
  if (window.PointerEvent) { c.addEventListener("pointerdown", e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) { } doe("neer", e); }); c.addEventListener("pointermove", e => doe("beweeg", e)); c.addEventListener("pointerup", e => doe("op", e)); c.addEventListener("pointercancel", e => doe("op", e)); }
  else { const o = { passive: false }; for (const [t, n] of [["touchstart", "neer"], ["touchmove", "beweeg"], ["touchend", "op"], ["touchcancel", "op"]]) c.addEventListener(t, e => { e.preventDefault(); doe(n, e.changedTouches[0]); }, o); }
  const frame = nu => {
    if (uit || !document.contains(c)) { uit = true; return; }
    const dt = Math.min(.04, (nu - (vorig || nu)) / 1000); vorig = nu;
    s.stap(dt); if (uit) return; if (rest != null) { rest -= dt; if (rest <= 0) return w.klaar(); }
    if (held.complete && held.naturalWidth) s.teken();
    const txt = `${score} ${HAL.find(x => x.id === id).eenheid}. ${s.status ? s.status() : `Nog ${Math.ceil(rest)} seconden`}`; if (st.textContent !== txt) st.textContent = txt;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
