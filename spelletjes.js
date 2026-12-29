"use strict";
// De speelhal: drie korte spelletjes op een canvas. Elk spel is een functie die {stap(dt), teken(), neer, beweeg, op} teruggeeft.
// w = {b, h, g (tekenvlak), held (plaatje), scoor(n), klaar(), toon}
const HAL = [
  { id: "vlieg", naam: "Vliegen", nodig: 1, uitleg: "Houd je vinger op het scherm om te stijgen. Laat los om te dalen. Pak sterren en ontwijk de donderwolken!", eenheid: "sterren" },
  { id: "zoek", naam: "Verstoppertje", nodig: 2, uitleg: "Kijk waar de monsters zich verstoppen. Dan gaat het licht uit! Druk op de plek waar ze zitten, of schijn met je zaklamp. Pas op voor het spook!", eenheid: "gevonden" },
  { id: "bowl", naam: "Bowlen", nodig: 3, uitleg: "Veeg met je vinger omhoog om de bal te gooien. Een strike geeft 10 extra!", eenheid: "punten" },
  { id: "duik", naam: "Duikplank", nodig: 4, uitleg: "Tik als het balkje groen is, dan spring je hoog. Houd in de lucht je vinger vast om salto's te maken. Laat op tijd los, zodat je recht in het water komt!", eenheid: "punten" },
  { id: "baan", naam: "Achtbaan", nodig: 6, uitleg: "Tik om te springen. Pak sterren, spring over de gaten en houd je vast in de looping!", eenheid: "sterren" },
  { id: "ren", naam: "Springavontuur", nodig: 8, uitleg: "Tik om te springen. Houd langer vast om hoger te springen. Spring op de slijmpjes, stoot tegen de blokken en pak de sterren!", eenheid: "sterren" },
  { id: "piloot", naam: "Piloot", nodig: 11, uitleg: "Sleep met je vinger om het vliegtuig te sturen. Vlieg door de ringen en ontwijk de luchtballonnen!", eenheid: "ringen" }
];
// Niveau 1 tot en met 10 per spel (w.n). Hoger is sneller en krapper, en bij sommige niveaus komt er iets nieuws bij.
const NIVMAX = 10, NIEUWS = {
  vlieg: { 3: "De wolken gaan bewegen", 5: "Pas op voor vuurballen" }, zoek: { 3: "De monsters sluipen weg", 5: "Je zaklamp wordt kleiner" }, bowl: { 3: "De pijl beweegt", 5: "Er schuift een muurtje voor" },
  duik: { 3: "Je krijgt opdrachten", 5: "Het balkje gaat veel sneller" }, baan: { 3: "Twee gaten achter elkaar", 5: "Superhoge snelheid" }, ren: { 3: "Er staan stekels", 5: "Er vliegen vleermuizen" }, piloot: { 3: "De ringen bewegen", 5: "De ringen worden kleiner" }
};
const nieuwsVan = (id, n) => NIEUWS[id][n] || "Sneller en lastiger";
function sterPad(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function tekenSter(g, x, y, r) { sterPad(g, x, y, r); g.fillStyle = "#ffc928"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#2b1b4d"; g.stroke(); }
function verloop(g, h, a, b) { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, a); v.addColorStop(1, b); return v; }
function kreet(g, b, y, t) { g.font = `800 ${Math.min(60, b / t.length * 1.6)}px ui-rounded,"Arial Rounded MT Bold",sans-serif`; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#2b1b4d"; g.fillStyle = "#ffc928"; g.lineJoin = "round"; g.strokeText(t, b / 2, y); g.fillText(t, b / 2, y); }
function heuvels(g, b, h, x, y, a, f, kl) { g.fillStyle = kl; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= b + 20; i += 20) g.lineTo(i, y + Math.sin((i + x) * f) * a + Math.sin((i + x) * f * 2.3) * a * .4); g.lineTo(b + 20, h); g.fill(); }

const SPEL = {
  vlieg(w) {
    const { b, h, g } = w, m = Math.min(b, h), R = m * .075, X = b * .24;
    let y = h * .45, vy = 0, houd = false, x = 0, t = 0, dingen = [], vol = 0, au = 0;
    return {
      neer() { houd = true; }, op() { houd = false; },
      stap(dt) {
        t += dt; const snel = m * (.42 + Math.min(t, 60) * .003) * (1 + (w.n - 1) * .075); x += snel * dt; au -= dt;
        vy += (houd ? -1.5 : 1.25) * h * dt; vy = Math.max(-h * .62, Math.min(h * .62, vy)); y += vy * dt;
        if (y < R) { y = R; vy = 0; } if (y > h * .9 - R) { y = h * .9 - R; vy = 0; }
        while (vol < x + b * 1.3) { // sterren in boogjes, af en toe een wolk
          vol += m * .55; const cy = h * (.18 + Math.random() * .52);
          if (Math.random() < .36 + w.n * .02 && vol > b * 1.2) { dingen.push({ x: vol, y: cy, y0: cy, wolk: 1, golf: w.n > 2 ? h * .1 : 0, r: m * .085 }); if (w.n > 4 && Math.random() < .5) dingen.push({ x: vol + b * .5, y: h * (.15 + Math.random() * .6), wolk: 1, vuur: 1, r: m * .045 }); }
          else for (let i = 0; i < 4; i++) dingen.push({ x: vol + i * m * .1, y: cy + Math.sin(i / 3 * Math.PI) * -m * .07, r: m * .032 });
        }
        dingen = dingen.filter(d => {
          if (d.golf) d.y = d.y0 + Math.sin(t * 2 + d.x) * d.golf; if (d.vuur && d.x < x + b * 1.4) d.x -= m * .3 * dt;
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
          if (d.vuur) { for (const [q, kl] of [[1.5, "#ffc928"], [1, "#f0562a"]]) { g.fillStyle = kl; g.beginPath(); g.moveTo(dx + d.r * 3 * q, d.y); g.lineTo(dx, d.y - d.r * q); g.lineTo(dx, d.y + d.r * q); g.fill(); g.beginPath(); g.arc(dx, d.y, d.r * q, 0, 7); g.fill(); } continue; }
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
    let kegels, bal, worp = 1, wacht = 0, start = null, mik = 0, bericht = "", vorige = 0, klok = 0;
    const slinger = () => w.n > 2 ? Math.sin(klok * (1.4 + w.n * .12)) * .16 : 0, muurX = () => Math.sin(klok * (.9 + w.n * .08)) * .72, MB = .24;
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
      status: () => `Bal ${worp}`, bezig: () => bal.los || wacht,
      neer(x, y) { if (!bal.los && !wacht) start = [x, y]; },
      beweeg(x, y) { if (start) mik = Math.max(-.32, Math.min(.32, (x - start[0]) / Math.max(60, start[1] - y) * .45)); },
      op(x, y) { if (!start) return; const d = start[1] - y; if (d > 30) { bal.los = 1; bal.vz = 4.2 + Math.min(1.6, d / h * 3); bal.vx = (mik + slinger()) * bal.vz * .62; w.toon([[90, 0, .5]], "sine"); } start = null; },
      stap(dt) {
        klok += dt;
        if (wacht) { wacht -= dt; if (wacht > 0) return; wacht = 0; bericht = ""; if (worp === 2 || !over()) { worp = 1; zet(); } else { worp = 2; kegels = kegels.filter(k => !k.om); vorige = 0; } return klaarleggen(); }
        if (!bal.los) return;
        for (let n = 0; n < 4; n++) {
          const q = dt / 4; bal.x += bal.vx * q; bal.z += bal.vz * q; bal.rol += q * 9;
          if (Math.abs(bal.x) > 1 && !bal.goot && bal.z < 4.4) { bal.goot = 1; bal.vx = 0; bal.x = Math.sign(bal.x) * 1.12; }
          if (w.n > 4 && !bal.goot && bal.z > 2.55 && bal.z < 2.8 && Math.abs(bal.x - muurX()) < MB + BR) { bal.goot = 1; bal.vx = 0; bal.x = (bal.x < muurX() ? -1 : 1) * 1.12; w.toon([[130, 0, .2]], "square"); }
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
        if (!bal.los && !wacht) { const a = p(0, .5), c = p((mik + slinger()) * 2.4, 3.2); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6; g.setLineDash([4, 14]); g.lineCap = "round"; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); g.setLineDash([]); }
        const alles = kegels.filter(k => k.z < 7).map(k => ({ z: k.z, k })); if (bal.z < 6.6) alles.push({ z: bal.z }); if (w.n > 4) alles.push({ z: 2.68, muur: 1 });
        alles.sort((a, c) => c.z - a.z).forEach(({ k, muur }) => {
          if (muur) { const q = muurX(), a = p(q - MB, 2.68), c = p(q + MB, 2.68), hg = breed * a[2] * .3; g.fillStyle = "#e0383e"; g.fillRect(a[0], a[1] - hg, c[0] - a[0], hg); g.fillStyle = "#fff"; for (let i = 0; i < 2; i++) g.fillRect(a[0] + (c[0] - a[0]) * (.12 + i * .5), a[1] - hg, (c[0] - a[0]) * .24, hg); g.strokeStyle = "#2b1b4d"; g.lineWidth = 3; g.strokeRect(a[0], a[1] - hg, c[0] - a[0], hg); return; }
          if (k) { const [x, y, s] = p(k.x, k.z), r = breed * s * .15; g.save(); g.translate(x, y); g.rotate(k.om * 1.5 * (k.vx < 0 ? -1 : 1)); g.globalAlpha = 1 - Math.max(0, k.om - .8) * 2; g.fillStyle = "#fff"; g.strokeStyle = "#2b1b4d"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-r * .4, 0); g.bezierCurveTo(-r * 1.1, -r * 1.7, -r * .3, -r * 2, -r * .35, -r * 2.7); g.bezierCurveTo(-r * .55, -r * 3.7, r * .55, -r * 3.7, r * .35, -r * 2.7); g.bezierCurveTo(r * .3, -r * 2, r * 1.1, -r * 1.7, r * .4, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e0383e"; g.fillRect(-r * .38, -r * 2.55, r * .76, r * .28); g.restore(); }
          else { const [x, y, s] = p(bal.x, bal.z), r = breed * s * BR * 1.15; g.save(); g.translate(x, y - r * .8); g.fillStyle = "rgba(43,27,77,.3)"; g.beginPath(); g.ellipse(0, r * .85, r, r * .3, 0, 0, 7); g.fill(); g.rotate(bal.los ? bal.rol : 0); g.fillStyle = "#1f6fe0"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.drawImage(w.held, -r * .85, -r * .95, r * 1.7, r * 1.7); g.restore(); }
        });
        if (bericht) kreet(g, b, h * .5, bericht);
      }
    };
  },

  baan(w) {
    const { b, h, g } = w, m = Math.min(b, h), S = m / 500, KX = b * .3, LR = 105; // wereldmaat: 500 eenheden = korte kant
    const kaal = x => Math.sin(x * .0042) * 70 + Math.sin(x * .0091 + 1) * 34, loop = [], gat = [], sterrenlijst = [];
    let vol = 900, x = 0, v = 300, hoog = 0, vy = 0, los = false, hoek = -1, inLoop = null, t = 0, au = 0, cy = 0;
    const baanY = u => { let y = kaal(u); for (const l of loop) { const d = Math.abs(u - l) / 330; if (d < 1) { const q = d * d * (3 - 2 * d); y = y * q + kaal(l) * (1 - q); } } return y; };
    const inGat = u => gat.find(q => u > q[0] && u < q[1]);
    const maak = () => { while (vol < x + b / S + 900) { const s = Math.random(); if (s < .3) { loop.push(vol + 330); vol += 760; } else if (s < .62 && w.n > 2 && Math.random() < .5) { for (const o of [0, 520]) { gat.push([vol + o, vol + o + 105]); sterrenlijst.push({ x: vol + o + 52, y: 109 }); } vol += 1050; } else if (s < .62) { gat.push([vol, vol + 105 + w.n * 4]); for (let i = 0; i < 3; i++) sterrenlijst.push({ x: vol + 10 + i * 42, y: 95 + (i === 1 ? 14 : 0) }); vol += 520; } else { const hg = Math.random() < .5 ? 38 : 105; for (let i = 0; i < 5; i++) sterrenlijst.push({ x: vol + i * 52, y: hg }); vol += 480; } } };
    maak(); cy = baanY(0);
    const plek = () => { if (inLoop != null) { const y = baanY(inLoop); return [inLoop + Math.sin(hoek) * LR, y - LR + Math.cos(hoek) * LR, -hoek]; } const a = los ? 0 : Math.atan2(baanY(x + 8) - baanY(x - 8), 16); return [x, baanY(x) - hoog, a]; };
    return {
      neer() { if (!los && inLoop == null) { los = true; vy = 430; w.toon([[330, 0, .08], [500, .06, .1]]); } },
      stap(dt) {
        t += dt; au -= dt; maak();
        if (inLoop != null) { hoek += v / LR * dt * .95; if (hoek >= Math.PI * 2) { x = inLoop + 2; inLoop = null; w.scoor(2); w.toon([[660, 0, .08], [880, .08, .15]]); } return; }
        const helling = (baanY(x + 8) - baanY(x - 8)) / 16, doel = 300 + Math.min(110, t * 2) + (w.n - 1) * 13 + (w.n > 4 ? 25 : 0);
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
  },

  zoek(w) {
    // verstoppertje in het donker: druk op een schuilplek of sleep de zaklamp. Pas op voor het spook!
    const { b, h, g } = w, breed = b > h, kol = breed ? 4 : 2, rij = breed ? 2 : 4, m = Math.min(b / kol, h * .74 / rij), R = m * .38, LAMP = Math.min(b, h) * (w.n > 4 ? .27 - (w.n - 4) * .012 : .27);
    const plek = []; for (let r = 0; r < rij; r++) for (let k = 0; k < kol; k++) plek.push({ x: b * (k + .5 + (r % 2 ? .08 : -.08)) / kol, y: h * .36 + h * .6 * (r + .35) / rij, soort: (r * 3 + k) % 3, schud: 0, wie: null, leeg: 0, licht: 0 });
    const lamp = { x: b / 2, y: h * .6, aan: 1 }, spook = { x: -R * 2, y: h * .5, t: 0, weg: 4 }; let ronde = w.n - 1, fase = "ren", t = 0, wie = [], schrik = 0, hart = 0, tekst = "", max = 15, donker = 0, neer = false, ooit = false;
    const kies = a => a[Math.floor(Math.random() * a.length)], over = () => wie.filter(q => !q.pop), bij = (x, y) => plek.find(q => Math.abs(q.x - x) < R * 1.25 && y > q.y - R * 1.5 && y < q.y + R * 1.1);
    const nieuw = () => {
      ronde++; fase = "ren"; t = 0; tekst = ""; hart = 0; max = Math.max(9, 16 - ronde * .8); const vrij = plek.slice().sort(() => Math.random() - .5); plek.forEach(p => { p.wie = null; p.leeg = 0; p.licht = 0; }); wie = [];
      for (let i = 0; i < Math.min(4, 1 + Math.ceil(ronde / 2)); i++) { const p = vrij[i], x = { img: i === 0 ? w.held : w.plaat(3 + Math.floor(Math.random() * 24)), goud: i > 0 && Math.random() < .3, p, start: i * .22, x: b / 2 + (i - 1.5) * R, y: h * .28, pop: 0, sluip: 0, van: null }; p.wie = x; wie.push(x); }
    };
    nieuw();
    let wens = null, tikken = [];
    const zoekt = () => fase === "zoek" && schrik <= 0;
    const open = druk => { // een schuilplek openmaken: meteen bij het indrukken, en ook als je de zaklamp loslaat
      if (!zoekt()) return; const x = lamp.x, y = lamp.y, s = wie.find(q => q.sluip && Math.hypot(q.van.x + (q.p.x - q.van.x) * q.sluip - x, q.van.y + (q.p.y - q.van.y) * q.sluip - y) < R * 1.4), p = s ? s.p : bij(x, y); if (!p) return;
      if (p.leeg && !s) { if (druk) { p.schud = .4; w.toon([[190, 0, .1]], "sine"); } return; } ooit = true;
      if (s) s.sluip = 0; // net wegsluipen telt ook
      if (p.wie && !p.wie.pop) {
        const q = p.wie; q.pop = .01; w.scoor(q.goud ? 3 : 1); w.toon([[660, 0, .08], [990, .08, .14]]);
        if (!over().length) { fase = "klaar"; t = 0; tekst = "Allemaal gevonden!"; w.toon([[784, .2, .1], [988, .3, .1], [1318, .4, .25]]); }
      } else if (!p.wie) { p.schud = .5; p.leeg = 1; w.toon([[190, 0, .15]], "sine"); }
    };
    return {
      get fase() { return fase; }, plek, spook, lamp, // voor de test
      neer(x, y) { neer = true; lamp.x = x; lamp.y = y; tikken.push({ x, y, t: 0 }); if (fase === "ren") wens = { x, y }; else open(true); }, beweeg(x, y) { if (neer) { lamp.x = x; lamp.y = y; } },
      op() {
        if (neer && fase !== "ren") open(false); neer = false;
      },
      stap(dt) {
        tikken = tikken.filter(q => (q.t += dt) < .45); if (wens && zoekt()) { lamp.x = wens.x; lamp.y = wens.y; wens = null; open(true); } // al getikt terwijl ze nog renden
        t += dt; const duur = Math.max(.75, 1.25 - ronde * .06), wil = fase === "klaar" ? 0 : fase === "ren" ? ronde === 1 ? .25 : Math.min(.75, .4 + ronde * .06) : .95; donker += (wil - donker) * Math.min(1, dt * 3.5);
        plek.forEach(p => { p.schud = Math.max(0, p.schud - dt); const aan = zoekt() && Math.hypot(p.x - lamp.x, p.y - lamp.y) < LAMP * .75; p.licht = aan ? p.licht + dt : 0; if (aan && p.wie && !p.wie.pop && p.licht > .35 && p.licht - dt <= .35) { p.schud = .3; w.toon([[1180, 0, .04], [1400, .06, .04]], "sine"); } });
        for (const q of wie) { if (q.pop) q.pop = Math.min(1, q.pop + dt * 4); if (q.sluip) { q.sluip = Math.min(1, q.sluip + dt / 1.1); if (q.sluip === 1) q.sluip = 0; } }
        if (schrik > 0) { schrik -= dt; return; }
        if (fase === "ren") { for (const q of wie) q.f = Math.max(0, Math.min(1, (t - .35 - q.start) / duur)); if (t > .5 + duur + wie.length * .22) { fase = "zoek"; t = 0; spook.weg = ronde === 1 ? 99 : 2; } }
        else if (fase === "zoek") {
          const rest = max - t; hart -= dt; if (rest < 6 && hart <= 0) { hart = rest < 3 ? .42 : .8; w.toon([[72, 0, .09], [60, .13, .09]], "sine"); } // hartslag
          if (rest <= 0) { fase = "weg"; t = 0; tekst = "Ontsnapt!"; w.toon([[330, 0, .15], [247, .15, .3]], "sine"); return; }
          if (ronde > 2 && Math.random() < dt * .22) { const q = kies(over().filter(z => !z.sluip)), naar = kies(plek.filter(p => !p.wie && Math.hypot(p.x - lamp.x, p.y - lamp.y) > LAMP)); if (q && naar && q.p.licht === 0) { q.van = q.p; q.p.wie = null; naar.wie = q; naar.leeg = 0; q.p = naar; q.sluip = .01; } } // een monster sluipt naar een andere plek
          if (spook.weg > 0) { spook.weg -= dt; if (spook.weg <= 0) { spook.kant = Math.random() < .5 ? 1 : -1; spook.x = spook.kant > 0 ? -R : b + R; spook.y = h * (.35 + Math.random() * .5); spook.t = 0; w.toon([[420, 0, .25], [360, .2, .3]], "sine"); } }
          else { spook.t += dt; spook.x += spook.kant * b * (.13 + Math.min(ronde, 8) * .012) * dt; spook.y += Math.cos(spook.t * 1.7) * h * .1 * dt; if (spook.x < -R * 1.5 || spook.x > b + R * 1.5) spook.weg = 2 + Math.random() * 2;
            if (Math.hypot(spook.x - lamp.x, spook.y - lamp.y) < R * 1.25) { schrik = 1.3; neer = false; spook.weg = 3; w.toon([[620, 0, .12], [180, .1, .5]], "sawtooth"); } }
        } else if (t > 1.1) nieuw();
      },
      teken() {
        g.fillStyle = verloop(g, h, "#8edcf2", "#fdf3c4"); g.fillRect(0, 0, b, h); heuvels(g, b, h, 40, h * .26, h * .03, .006, "#b5dfa0"); heuvels(g, b, h, 200, h * .34, h * .02, .008, "#86c765");
        const poppetje = (q, x, y, s) => { if (q.goud) { g.fillStyle = "rgba(255,201,40,.55)"; g.beginPath(); g.arc(x, y - R * .75 * s, R * 1.05 * s, 0, 7); g.fill(); } g.drawImage(q.img, x - R * s, y - R * 1.7 * s, R * 2 * s, R * 2 * s); };
        for (const p of plek) {
          const q = p.wie, dx = p.schud ? Math.sin(p.schud * 40) * R * .1 : 0;
          if (q && q.pop) poppetje(q, p.x, p.y - R * .75 * Math.sin(q.pop * Math.PI / 2), .95);
          else if (q && !q.sluip && p.licht > .35) poppetje(q, p.x + R * .25, p.y - R * .42 * Math.min(1, (p.licht - .35) * 5), .85); // gluurt er net bovenuit
          else if (q && fase === "weg") poppetje(q, p.x, p.y - R * .75 - t * h * .5, .95);
          g.fillStyle = "rgba(43,27,77,.18)"; g.beginPath(); g.ellipse(p.x, p.y + R * .72, R * 1.15, R * .2, 0, 0, 7); g.fill();
          g.save(); g.translate(p.x + dx, p.y); if (p.leeg) g.globalAlpha = .45;
          if (p.soort === 0) { g.fillStyle = "#3f8a3a"; for (const [a, c, e] of [[-.6, .2, .55], [.6, .2, .55], [0, -.15, .75], [0, .35, .6]]) { g.beginPath(); g.arc(a * R, c * R, e * R, 0, 7); g.fill(); } g.fillStyle = "#5aa848"; for (const [a, c, e] of [[-.62, .12, .4], [.5, .12, .4], [-.08, -.25, .55]]) { g.beginPath(); g.arc(a * R, c * R, e * R, 0, 7); g.fill(); } }
          else if (p.soort === 1) { g.fillStyle = "#a8642c"; g.fillRect(-R * .9, -R * .75, R * 1.8, R * 1.5); g.strokeStyle = "#7a4a2a"; g.lineWidth = R * .12; g.strokeRect(-R * .84, -R * .69, R * 1.68, R * 1.38); g.beginPath(); g.moveTo(-R * .8, -R * .65); g.lineTo(R * .8, R * .65); g.moveTo(R * .8, -R * .65); g.lineTo(-R * .8, R * .65); g.stroke(); }
          else { g.fillStyle = "#8b98b3"; g.beginPath(); g.moveTo(-R * 1.1, R * .75); g.quadraticCurveTo(-R * 1.1, -R * .7, -R * .2, -R * .85); g.quadraticCurveTo(R * 1.1, -R * .7, R * 1.1, R * .75); g.fill(); g.fillStyle = "#b9c3d6"; g.beginPath(); g.moveTo(-R * .85, R * .3); g.quadraticCurveTo(-R * .8, -R * .55, -R * .2, -R * .65); g.quadraticCurveTo(R * .2, -R * .2, -R * .85, R * .3); g.fill(); }
          g.restore();
        }
        if (fase === "ren") for (const q of wie) { const f = q.f || 0; if (f >= 1) continue; const x = q.x + (q.p.x - q.x) * f, y = q.y + R + (q.p.y - q.y - R * .3) * f - Math.abs(Math.sin(f * 14)) * R * .25; poppetje(q, x, y, .95 - f * .25); }
        // het donker, met een gat waar de zaklamp schijnt
        const kl = a => `rgba(14,10,44,${a.toFixed(3)})`;
        if (fase === "zoek" && schrik <= 0) { const v = g.createRadialGradient(lamp.x, lamp.y, LAMP * .35, lamp.x, lamp.y, LAMP); v.addColorStop(0, "rgba(255,236,150,.16)"); v.addColorStop(.7, kl(donker * .3)); v.addColorStop(1, kl(donker)); g.fillStyle = v; } else g.fillStyle = kl(schrik > 0 ? .96 : donker);
        g.fillRect(0, 0, b, h);
        const ogen = (x, y, s) => { if (Math.floor(tijd() * 1.3 + x) % 5 === 0) return; for (const d of [-1, 1]) { g.fillStyle = "#fff6b8"; g.beginPath(); g.ellipse(x + d * s, y, s * .62, s * .8, 0, 0, 7); g.fill(); g.fillStyle = "#1b1140"; g.beginPath(); g.arc(x + d * s, y, s * .32, 0, 7); g.fill(); } };
        if (fase === "zoek") {
          for (const q of wie) if (q.sluip) ogen(q.van.x + (q.p.x - q.van.x) * q.sluip, q.van.y + (q.p.y - q.van.y) * q.sluip - Math.abs(Math.sin(q.sluip * 15)) * R * .2, R * .14);
            else if (!q.pop && !q.p.licht && (t + q.x) % 4 < .7) ogen(q.p.x, q.p.y - R * .6, R * .13); // heel even zie je ogen
          if (spook.weg <= 0) geest(spook.x, spook.y, R * .8, .75);
          const f = Math.max(0, 1 - t / max), mx = b * .5, my = h * .13, mr = Math.min(b, h) * .045; g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.lineWidth = mr * .32; g.strokeStyle = f < .35 ? "#ff6b5e" : "#ffc928"; g.beginPath(); g.arc(mx, my, mr * 1.45, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke();
          if (!ooit && ronde === w.n && schrik <= 0) kreet(g, b, h * .97, "Druk op een schuilplek!");
        } else if (fase === "ren" && !ooit) kreet(g, b, h * .97, "Kijk goed waar ze heen gaan!");
        for (const q of tikken) { g.lineWidth = 5 * (1 - q.t / .45) + 1; g.strokeStyle = `rgba(255,201,40,${1 - q.t / .45})`; g.beginPath(); g.arc(q.x, q.y, R * (.25 + q.t * 1.6), 0, 7); g.stroke(); } // elke tik is te zien
        if (schrik > 0) { const s = Math.min(1, (1.3 - schrik) * 6); geest(b / 2 + Math.sin(schrik * 50) * R * .08, h * .52, Math.min(b, h) * .3 * s, 1); kreet(g, b, h * .92, "BOE!"); }
        if (tekst) kreet(g, b, h * .2, tekst);
      }
    };
    function tijd() { return Date.now() / 1000; }
    function geest(x, y, r, a) {
      g.save(); g.globalAlpha = a; g.translate(x, y + Math.sin(tijd() * 3) * r * .08); g.fillStyle = "#f4f0ff"; g.beginPath(); g.moveTo(-r * .8, r); g.lineTo(-r * .8, 0); g.arc(0, 0, r * .8, Math.PI, 0); g.lineTo(r * .8, r); for (let i = 0; i < 4; i++) g.lineTo(r * (.6 - i * .4), i % 2 ? r : r * .72); g.closePath(); g.fill();
      g.fillStyle = "#2b1b4d"; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * r * .28, -r * .1, r * .12, r * .18, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(0, r * .32, r * .16, r * .22, 0, 0, 7); g.fill(); g.fillStyle = "#ffb3c7"; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * r * .52, r * .16, r * .1, 0, 7); g.fill(); } g.restore();
    }
  },

  duik(w) {
    const { b, h, g } = w, m = Math.min(b, h), R = m * .1, PX = b * .3, PY = h * .3, WY = h * .8;
    let fase = "wacht", t = 0, x = PX, y = PY, vy = 0, hoek = 0, houd = false, kracht = 0, zin = "", taak = 0, plons = [], spat = 0;
    const VAL = h * 1.15; // zwaartekracht past bij de hoogte van het scherm
    const opnieuw = () => { fase = "wacht"; t = 0; x = PX; y = PY; vy = 0; hoek = 0; houd = false; taak = w.n > 2 ? 1 + Math.floor(Math.random() * 2) : 0; }, SN = 3.2 * (1 + (w.n - 1) * .09) * (w.n > 4 ? 1.2 : 1);
    opnieuw();
    return {
      neer() { if (fase === "wacht" && t > .15) { kracht = 1 - Math.abs(Math.sin(t * SN)); fase = "lucht"; vy = -h * (.42 + .4 * kracht); w.toon([[260 + kracht * 300, 0, .12], [420 + kracht * 400, .08, .15]]); t = 0; } else if (fase === "lucht") houd = true; },
      op() { houd = false; },
      stap(dt) {
        t += dt; spat = Math.max(0, spat - dt); plons = plons.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += h * 1.6 * dt; return p.y < h; });
        if (fase === "lucht") {
          vy += VAL * dt; y += vy * dt; x += b * .16 * dt; if (houd) hoek += 9.5 * dt; else { const rest = Math.round(hoek / (Math.PI * 2)) * Math.PI * 2 - hoek; if (Math.abs(rest) < .5) hoek += rest * Math.min(1, dt * 6); }
          if (y > WY) {
            const rond = hoek / (Math.PI * 2), fout = Math.abs(rond - Math.round(rond)) * 360, salto = Math.round(rond), gelukt = taak && salto === taak && fout < 70, punt = (fout < 28 ? 5 : fout < 70 ? 2 : 1) + (fout < 70 ? salto * 3 : salto) + (gelukt ? 6 : 0);
            w.scoor(punt); zin = gelukt ? `Opdracht gelukt! +${punt}` : (salto ? `${salto} ${salto === 1 ? "salto" : "salto's"}. ` : "") + (fout < 28 ? "Perfect!" : fout < 70 ? "Goed!" : "Plons!") + ` +${punt}`; fase = "nat"; t = 0; houd = false; spat = 1;
            for (let i = 0; i < (fout < 28 ? 10 : 26); i++) plons.push({ x, y: WY, vx: (Math.random() - .5) * b * .4, vy: -h * (.25 + Math.random() * (fout < 28 ? .25 : .55)), r: m * (.008 + Math.random() * .012) });
            w.toon(fout < 28 ? [[523, 0, .1], [784, .1, .12], [1047, .2, .2]] : [[150, 0, .25]], fout < 28 ? "triangle" : "sine");
          }
        } else if (fase === "nat" && t > 1.15) opnieuw();
      },
      teken() {
        g.fillStyle = verloop(g, h, "#8edcf2", "#f2fbff"); g.fillRect(0, 0, b, h); g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(b * .84, h * .2, m * .08, 0, 7); g.fill();
        heuvels(g, b, h, 90, h * .66, h * .04, .006, "#b5dfa0"); g.fillStyle = "#e8d3a4"; g.fillRect(0, h * .74, b, h * .26);
        g.fillStyle = verloop(g, h, "#6fd0f2", "#0b5c9a"); g.fillRect(PX * .8, WY - 4, b, h);
        g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= b; i += 12) { const yy = WY + Math.sin(i * .03 + t * 3) * (3 + spat * 9); i ? g.lineTo(PX * .8 + i, yy) : g.moveTo(PX * .8, yy); } g.stroke();
        g.fillStyle = "#64577f"; g.fillRect(PX * .3, PY + R * .3, R * .45, h); g.fillStyle = "#e0383e"; const door = fase === "wacht" ? Math.sin(t * 6.4) * R * .08 : 0; g.beginPath(); g.moveTo(PX * .2, PY); g.lineTo(PX + R * .9, PY + door); g.lineTo(PX + R * .9, PY + R * .22 + door); g.lineTo(PX * .2, PY + R * .3); g.fill();
        if (fase !== "nat") { g.save(); g.translate(x, y - R * .95); g.rotate(hoek); if (houd) g.scale(.88, .88); g.drawImage(w.held, -R * 1.1, -R * 1.1, R * 2.2, R * 2.2); g.restore(); }
        g.fillStyle = "#e6f7ff"; for (const p of plons) { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
        if (fase === "wacht") { const B = Math.min(260, b * .5), bx = b / 2 - B / 2 + b * .1, by = h * .13 + 20, q = Math.sin(t * SN); g.fillStyle = "#2b1b4d"; g.fillRect(bx - 5, by - 5, B + 10, 34); g.fillStyle = "#d8423c"; g.fillRect(bx, by, B, 24); g.fillStyle = "#ffc928"; g.fillRect(bx + B * .22, by, B * .56, 24); g.fillStyle = "#3fbf66"; g.fillRect(bx + B * .38, by, B * .24, 24); g.fillStyle = "#fff"; g.fillRect(bx + B / 2 + q * B / 2 - 4, by - 9, 8, 42); }
        if (fase === "nat") kreet(g, b, h * .42, zin); else if (taak) { const z = `Maak ${taak} ${taak === 1 ? "salto" : "salto's"}`; g.font = '800 26px ui-rounded,"Arial Rounded MT Bold",sans-serif'; g.textAlign = "center"; g.fillStyle = "#2b1b4d"; g.fillText(z, b * .6, h * .13 + 84); }
      }
    };
  },

  ren(w) {
    // zijwaarts lopen: grond met gaten, platforms, blokken en slijmpjes. Maat: 1 = een tegel
    const { b, h, g } = w, T = Math.min(h / 9.5, b / 7), X = b * .26, GY = h * .84;
    const grond = [[-10, 16]], plat = [], blok = [], ster = [], slijm = [];
    let vol = 16, x = 0, y = 0, vy = 0, v = 4.4, los = false, houd = 0, au = 0, t = 0, hup = 0;
    const maak = () => { while (vol < x + b / T + 14) {
      const gat = 1.6 + Math.random() * 1.1, L = 9 + Math.floor(Math.random() * 7), a = vol + gat; grond.push([a, a + L]); for (let i = 0; i < 3; i++) ster.push({ x: vol + gat * (i + .5) / 3, y: 2.3 + (i === 1 ? .35 : 0) });
      const k = Math.random(); if (k < .4) { const px = a + 3; plat.push([px, px + 3.4, 1.9]); for (let i = 0; i < 3; i++) ster.push({ x: px + .7 + i, y: 2.6 }); } else if (k < (w.n > 2 ? .6 : .8)) for (let i = 0; i < 3; i++) blok.push({ x: a + 3.4 + i, y: 2.7, vol: i === 1 || Math.random() < .3, hup: 0 });
      slijm.push({ x: a + L - 2.2, r: 1, van: a + L * .5, tot: a + L - .7, plat: 0 }); if (w.n > 2 && k >= .6) slijm.push({ x: a + 3.2, r: 0, van: 0, tot: 1e9, plat: 0, stek: 1 }); if (w.n > 4 && Math.random() < .5) slijm.push({ x: a + L * .5, r: -1, van: a - 6, tot: a + L, plat: 0, vleer: 1.7 }); vol = a + L; } };
    maak();
    const onder = (u, hoog) => { let z = null; for (const q of grond) if (u > q[0] - .25 && u < q[1] + .25 && hoog >= -.35) z = 0; for (const q of plat) if (u > q[0] - .3 && u < q[1] + .3 && hoog >= q[2] - .02) z = Math.max(z == null ? -9 : z, q[2]); return z; };
    const pijn = () => { if (au > 0) return; au = 1.5; w.scoor(-2); w.toon([[140, 0, .25]], "sawtooth"); };
    return {
      neer() { if (!los) { vy = 9.6; los = true; houd = .24; w.toon([[330, 0, .07], [520, .05, .1]]); } }, op() { houd = 0; },
      stap(dt) {
        t += dt; au -= dt; maak(); x += v * dt; v = 4.4 + Math.min(1.6, t * .03) + (w.n - 1) * .16;
        const oud = y; if (houd > 0) { houd -= dt; vy = 9.6; } vy -= 27 * dt; y += vy * dt;
        const z = onder(x, oud); if (z != null && y <= z && vy <= 0) { y = z; vy = 0; los = false; } else if (y < 0 || z == null || y > z + .05) los = true;
        if (y < -3) { pijn(); const q = grond.find(r => r[1] > x + 1); x = Math.max(x, q[0] + .8); y = 1.5; vy = 0; }
        for (const k of blok) { k.hup = Math.max(0, k.hup - dt * 5); if (vy > 0 && Math.abs(k.x - x) < .8 && y + 1.25 > k.y && y + 1.25 < k.y + .8) { vy = -1; houd = 0; k.hup = 1; if (k.vol) { k.vol = false; w.scoor(3); w.toon([[784, 0, .07], [1047, .07, .15]]); } else w.toon([[200, 0, .06]], "square"); } }
        for (const s of ster) if (!s.weg && Math.abs(s.x - x) < .65 && s.y > y - .2 && s.y < y + 1.6) { s.weg = 1; w.scoor(1); w.toon([[880 + Math.random() * 200, 0, .07]]); }
        for (const s of slijm) { if (s.stek) { if (Math.abs(s.x - x) < .6 && y < .5) pijn(); continue; } if (s.vleer) { if (s.plat || s.x > x + 9) { if (s.plat) s.plat += dt; continue; } s.x -= dt * 1.4; const hv = s.vleer + Math.sin(t * 3 + s.van) * .35; if (Math.abs(s.x - x) < .65 && y < hv + .6 && y + 1.2 > hv) { if (vy < -.5 && y > hv - .1) { s.plat = .01; vy = 8.5; los = true; w.scoor(4); w.toon([[520, 0, .06], [300, .05, .1]], "square"); } else pijn(); } continue; } if (s.plat) { s.plat += dt; continue; } s.x += s.r * dt * 1.1; if (s.x > s.tot) s.r = -1; if (s.x < s.van) s.r = 1; if (Math.abs(s.x - x) < .75 && y < .75) { if (vy < -.5) { s.plat = .01; vy = 8.5; los = true; w.scoor(2); w.toon([[420, 0, .06], [240, .05, .1]], "square"); } else pijn(); } }
        while (ster.length && ster[0].x < x - 9) ster.shift(); while (blok.length && blok[0].x < x - 9) blok.shift(); while (plat.length && plat[0][1] < x - 9) plat.shift(); while (grond[0][1] < x - 9) grond.shift(); while (slijm.length && slijm[0].x < x - 9) slijm.shift();
      },
      teken() {
        const S = u => X + (u - x) * T, Y = q => GY - q * T;
        g.fillStyle = verloop(g, h, "#7ec8f5", "#eaf8ff"); g.fillRect(0, 0, b, h); g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 5; i++) { const cx = ((i * b * .37 - x * T * .12) % (b * 1.4) + b * 1.4) % (b * 1.4) - b * .2, cy = h * (.13 + i * .11 % .3); g.beginPath(); g.arc(cx, cy, T * .4, 0, 7); g.arc(cx + T * .5, cy - T * .2, T * .5, 0, 7); g.arc(cx + T, cy, T * .38, 0, 7); g.fill(); }
        heuvels(g, b, h, x * T * .25, h * .7, h * .06, .006, "#b9e0c0"); heuvels(g, b, h, x * T * .45, h * .79, h * .03, .01, "#8fcf9a");
        for (const q of grond) { const a = S(q[0]), c = (q[1] - q[0]) * T; if (a > b || a + c < 0) continue; g.fillStyle = "#a8642c"; g.fillRect(a, GY, c, h); g.fillStyle = "#8a4f20"; for (let i = 0; i < c / T; i++) g.fillRect(a + (i + .3) * T, GY + T * (.6 + i % 2 * .45), T * .35, T * .16); g.fillStyle = "#5fae4b"; g.fillRect(a, GY, c, T * .32); }
        for (const q of plat) { g.fillStyle = "#c98537"; g.fillRect(S(q[0]), Y(q[2]), (q[1] - q[0]) * T, T * .42); g.fillStyle = "#5fae4b"; g.fillRect(S(q[0]), Y(q[2]), (q[1] - q[0]) * T, T * .16); }
        for (const k of blok) { const a = S(k.x) - T * .5, c = Y(k.y + 1) - k.hup * T * .2; g.fillStyle = k.vol ? "#ffc928" : "#c9a06a"; g.fillRect(a, c, T, T); g.strokeStyle = "#7a4a2a"; g.lineWidth = T * .07; g.strokeRect(a + T * .035, c + T * .035, T * .93, T * .93); if (k.vol) { sterPad(g, a + T / 2, c + T / 2, T * .28); g.fillStyle = "#fff"; g.fill(); } }
        for (const s of ster) if (!s.weg) tekenSter(g, S(s.x), Y(s.y), T * .27);
        for (const s of slijm) { if (s.plat > .5) continue; if (s.stek) { g.fillStyle = "#6d7690"; g.strokeStyle = "#2b1b4d"; g.lineWidth = 2; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(S(s.x + i * .3 - .17), GY); g.lineTo(S(s.x + i * .3), GY - T * .55); g.lineTo(S(s.x + i * .3 + .17), GY); g.fill(); g.stroke(); } continue; }
          if (s.vleer) { const a = S(s.x), c = Y(s.vleer + Math.sin(t * 3 + s.van) * .35) - T * .3 + s.plat * T * 5, f = Math.sin(t * 16) * T * .25; g.fillStyle = "#4a2f7e"; g.beginPath(); g.moveTo(a, c); g.lineTo(a - T * .75, c - T * .3 + f); g.lineTo(a - T * .4, c + T * .15); g.lineTo(a, c + T * .2); g.lineTo(a + T * .4, c + T * .15); g.lineTo(a + T * .75, c - T * .3 + f); g.fill(); g.beginPath(); g.arc(a, c, T * .28, 0, 7); g.fill(); g.fillStyle = "#ffe27a"; for (const o of [-.1, .1]) { g.beginPath(); g.arc(a + o * T, c - T * .04, T * .07, 0, 7); g.fill(); } continue; }
          const a = S(s.x), k = s.plat ? .25 : .72 + Math.sin(t * 8) * .06; g.fillStyle = "#9a6be0"; g.beginPath(); g.ellipse(a, GY - T * k * .02, T * .5, T * k, 0, Math.PI, Math.PI * 2); g.fill(); if (!s.plat) for (const o of [-.17, .17]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(a + o * T, GY - T * .36, T * .13, 0, 7); g.fill(); g.fillStyle = "#2b1b4d"; g.beginPath(); g.arc(a + (o + s.r * .04) * T, GY - T * .35, T * .065, 0, 7); g.fill(); } }
        if (au > 0 && Math.floor(au * 10) % 2) return; const M = T * 1.55, hop = los ? 0 : Math.abs(Math.sin(t * 11)) * T * .08; g.save(); g.translate(X, Y(y) - hop); g.rotate(los ? -.08 : Math.sin(t * 11) * .05); g.drawImage(w.held, -M / 2, -M * .93, M, M); g.restore();
      }
    };
  },

  piloot(w) {
    // van achteren gezien: het vliegtuig stuurt, de ringen komen op je af
    const { b, h, g } = w, m = Math.min(b, h), F = m * .9, ding = [];
    let x = 0, y = 0, dx = 0, dy = 0, los = null, t = 0, z = 0, au = 0, blij = 0, vol = 14, rx = 0, ry = 0;
    const maxX = b / m * .62, maxY = .5, RG = w.n > 4 ? 1 - (w.n - 4) * .045 : 1;
    const maak = () => { while (vol < z + 60) { vol += 7.5; rx = Math.max(-maxX * .9, Math.min(maxX * .9, rx + (Math.random() - .5) * 1.1)); ry = Math.max(-.4, Math.min(.42, ry + (Math.random() - .5) * .7)); ding.push({ z: vol, x: rx, y: ry }); if (vol > 40 && Math.random() < .45) ding.push({ z: vol + 3.6, x: rx + (Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .3), y: ry * .5, ballon: ["#e0383e", "#7a45c9", "#2378d8", "#1c9a50"][Math.floor(Math.random() * 4)] }); } };
    maak();
    return {
      neer(a, c) { los = [a, c, dx, dy]; }, beweeg(a, c) { if (los) { dx = Math.max(-maxX, Math.min(maxX, los[2] + (a - los[0]) / m * 1.7)); dy = Math.max(-maxY, Math.min(maxY, los[3] + (c - los[1]) / m * 1.7)); } }, op() { los = null; },
      stap(dt) {
        t += dt; au -= dt; blij -= dt; z += (6.5 + Math.min(3.5, t * .07) + (w.n - 1) * .4) * dt; if (w.n > 2) for (const d of ding) if (!d.ballon) { if (d.x0 == null) d.x0 = d.x; d.x = d.x0 + Math.sin(t * 1.3 + d.z) * .16; } maak(); x += (dx - x) * Math.min(1, dt * 7); y += (dy - y) * Math.min(1, dt * 7);
        for (let i = ding.length - 1; i >= 0; i--) { const d = ding[i]; if (d.z - z > 1) continue; ding.splice(i, 1); const a = Math.hypot(d.x - x, d.y - y); if (d.ballon) { if (a < .27) { au = 1.3; w.scoor(-1); w.toon([[140, 0, .25]], "sawtooth"); } } else if (a < .34 * RG) { w.scoor(1); blij = .35; w.toon([[784, 0, .07], [1175, .07, .14]]); } }
      },
      teken() {
        const H = h * .46, cx = x * .55, cy = y * .55, kantel = (dx - x) * .35; g.save(); g.translate(b / 2, h / 2); g.rotate(-kantel * .3); g.scale(1.12, 1.12); g.translate(-b / 2, -h / 2);
        g.fillStyle = verloop(g, H, "#3f9be8", "#d9f1ff"); g.fillRect(-b, -h, b * 3, H + h); g.fillStyle = verloop(g, h, "#9ad07c", "#4c9a3c"); g.fillRect(-b, H, b * 3, h * 2);
        g.fillStyle = "#8fb3c9"; g.beginPath(); g.moveTo(-b, H); for (let i = -6; i < 16; i++) g.lineTo((i + .5) * b * .11 - x * m * .16, H - (i % 2 ? h * .035 : h * .085)); g.lineTo(b * 2, H); g.fill();
        g.fillStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < 14; i += 1) { const a = 2 * i - (z * 1.4 % 4) + 1.2; if (a < .5) continue; if (i % 2) continue; const y1 = H + h * .55 / a, y2 = H + h * .55 / (a + 1.6); g.fillRect(-b, y2, b * 3, y1 - y2); }
        ding.slice().sort((p, q) => q.z - p.z).forEach(d => {
          const s = 1 / (d.z - z), X = b / 2 + (d.x - cx) * F * s, Y = H + (d.y - cy) * F * s; if (d.z - z < .75) return; const k = F * s; g.globalAlpha = Math.min(1, (60 - (d.z - z)) / 12);
          if (d.ballon) { g.fillStyle = d.ballon; g.beginPath(); g.arc(X, Y - k * .05, k * .2, 0, 7); g.fill(); g.beginPath(); g.moveTo(X - k * .17, Y + k * .05); g.lineTo(X + k * .17, Y + k * .05); g.lineTo(X + k * .05, Y + k * .2); g.lineTo(X - k * .05, Y + k * .2); g.fill(); g.fillStyle = "#fff"; g.globalAlpha *= .4; g.fillRect(X - k * .03, Y - k * .25, k * .06, k * .42); g.globalAlpha = 1; g.fillStyle = "#7a4a2a"; g.fillRect(X - k * .05, Y + k * .24, k * .1, k * .07); }
          else { g.strokeStyle = "#2b1b4d"; g.lineWidth = k * .085; g.beginPath(); g.arc(X, Y, k * .32 * RG, 0, 7); g.stroke(); g.strokeStyle = "#ffc928"; g.lineWidth = k * .055; g.stroke(); }
          g.globalAlpha = 1;
        }); g.restore();
        if (au > 0 && Math.floor(au * 10) % 2) return; const P = m * .1; g.save(); g.translate(b / 2 + (x - cx) * F, H + (y - cy) * F); g.rotate(kantel * 1.6); const S = blij > 0 ? 1.08 : 1; g.scale(S, S);
        g.fillStyle = "#c22d33"; g.beginPath(); g.ellipse(0, P * .25, P * 1.75, P * .17, 0, 0, 7); g.fill(); g.fillStyle = "#e0383e"; g.beginPath(); g.arc(0, P * .2, P * .5, 0, 7); g.fill(); g.drawImage(w.held, -P * .72, -P * 1.12, P * 1.44, P * 1.44); g.fillStyle = "#e0383e"; g.beginPath(); g.arc(0, P * .38, P * .5, -.15, Math.PI + .15); g.fill(); g.fillStyle = "#ffc928"; g.fillRect(-P * .62, P * .3, P * 1.24, P * .1); g.fillStyle = "#1f6fe0"; g.beginPath(); g.moveTo(-P * .07, P * .3); g.lineTo(P * .07, P * .3); g.lineTo(P * .1, P * .85); g.lineTo(-P * .1, P * .85); g.fill(); g.fillStyle = "#c22d33"; g.fillRect(-P * .6, P * .68, P * 1.2, P * .12); g.restore();
      }
    };
  }
};

const beeldVan = svg => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" ')); return i; };
function aanraak(c, f) { // f("neer" | "beweeg" | "op", x, y); iOS 12 kent alleen aanraak-events
  let actief = null; // alleen de laatst neergezette vinger telt, zodat een handpalm of tweede vinger niets verstoort
  const doe = (n, e) => { const id = e.pointerId != null ? e.pointerId : e.identifier; if (n === "neer") actief = id; else if (id !== actief) return; if (n === "op") actief = null; const r = c.getBoundingClientRect(); f(n, e.clientX - r.left, e.clientY - r.top); };
  if (window.PointerEvent) { c.addEventListener("pointerdown", e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) { } doe("neer", e); }); c.addEventListener("pointermove", e => doe("beweeg", e)); c.addEventListener("pointerup", e => doe("op", e)); c.addEventListener("pointercancel", e => doe("op", e)); }
  else { const p = { passive: false }; for (const [t, n] of [["touchstart", "neer"], ["touchmove", "beweeg"], ["touchend", "op"], ["touchcancel", "op"]]) c.addEventListener(t, e => { e.preventDefault(); [].forEach.call(e.changedTouches, x => doe(n, x)); }, p); }
}
const tel = (n, e) => `${n} ${n === 1 ? { sterren: "ster", punten: "punt", ringen: "ring" }[e] || e : e}`;
// Tablets: alleen liggend. Een webapp mag het draaien niet blokkeren, dus staat het spel stil en vraagt een scherm om terug te draaien.
// Op een telefoon mag staand ook, maar niet draaien midden in een spel: het speelveld zou dan uitrekken.
const vinger = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
const verkeerd = () => { const staand = innerHeight > innerWidth, c = document.querySelector(".veld canvas"); return vinger && Math.min(innerWidth, innerHeight) >= 600 && staand || !!c && c.height > c.width !== staand; };
// Start een spel in element el. o = {svg, plaat(n) (tekst van een ander monster), toon, tijd (seconden), tik(rest), klaar(score, rest)}. Geeft een functie terug om te stoppen.
function startSpel(id, el, o) {
  const c = el.querySelector("canvas"), st = el.querySelector(".stand"), g = c.getContext("2d");
  const b = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = b * dpr; c.height = h * dpr; g.scale(dpr, dpr);
  const held = beeldVan(o.svg), album = {};
  let score = 0, uit = false, vorig = 0, rest = o.tijd, vol = Math.ceil(rest);
  const eind = () => { if (!uit) { uit = true; o.klaar(score, Math.max(0, Math.round(rest))); } };
  const w = { b, h, g, held, n: o.niveau || 1, toon: o.toon, plaat: n => album[n] = album[n] || beeldVan(o.plaat(n)), scoor: n => { score = Math.max(0, score + n); } }, s = SPEL[id](w), eenheid = HAL.find(x => x.id === id).eenheid;
  aanraak(c, (n, x, y) => { if (s[n] && !uit) s[n](x, y); });
  const frame = nu => {
    if (uit || !document.contains(c)) { uit = true; return; }
    if (verkeerd()) { vorig = 0; return requestAnimationFrame(frame); }
    const dt = Math.min(.04, (nu - (vorig || nu)) / 1000); vorig = nu; rest -= dt;
    s.stap(dt); if (rest <= 0 && !(rest > -5 && s.bezig && s.bezig())) return eind(); // een bal die rolt mag nog uitrollen
    try { if (held.complete && held.naturalWidth) s.teken(); } catch (e) { if (e.name !== "InvalidStateError") throw e; } // plaatje nog niet klaar
    const sec = Math.max(0, Math.ceil(rest)); if (sec !== vol) { vol = sec; o.tik(sec); }
    const txt = `${tel(score, eenheid)}. ${s.status && b > 600 ? s.status() + ". " : ""}Nog ${sec} sec`; if (st.textContent !== txt) st.textContent = txt;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return eind;
}
