"use strict";
// De speelhal: drie korte spelletjes op een canvas. Elk spel is een functie die {stap(dt), teken(), neer, beweeg, op} teruggeeft.
// w = {b, h, g (tekenvlak), held (plaatje), scoor(n), klaar(), toon}
const HAL = [
  { id: "vlieg", naam: "Vliegen", nodig: 1, uitleg: "Houd je vinger op het scherm om te stijgen. Laat los om te dalen. Pak sterren en ontwijk de donderwolken!", eenheid: "sterren" },
  { id: "zoek", naam: "Verstoppertje", nodig: 2, uitleg: "De monsters verstoppen zich. Vind ze allemaal! Schijn met je zaklamp op de struiken, kisten en stenen. Zie je een monster? Houd het licht er even op. Dan heb je hem!", eenheid: "gevonden" },
  { id: "bowl", naam: "Bowlen", nodig: 3, uitleg: "Veeg met je vinger omhoog om de bal te gooien. Een strike geeft 10 extra!", eenheid: "punten" },
  { id: "duik", naam: "Duikplank", nodig: 4, uitleg: "Trek je monster achteruit en laat los. De plank schiet je weg! Houd in de lucht je vinger vast om salto's te maken. Kom je in de zwemband?", eenheid: "punten" },
  { id: "snake", naam: "Snake", nodig: 5, uitleg: "Veeg omhoog, omlaag, naar links of naar rechts. Eet de hapjes en word steeds langer. Bots niet tegen jezelf!", eenheid: "punten" },
  { id: "baan", naam: "Achtbaan", nodig: 6, uitleg: "Tik om te springen. Pak sterren, spring over de gaten en houd je vast in de looping!", eenheid: "sterren" },
  { id: "rol", naam: "Knikkerbaan", nodig: 7, uitleg: "Sleep met je vinger om de bal te sturen. Blijf op de baan, pak de munten en vlieg over de schansen!", eenheid: "munten" },
  { id: "ren", naam: "Springavontuur", nodig: 8, uitleg: "Tik om te springen. Houd langer vast om hoger te springen. Pak de sterren en reis door alle werelden!", eenheid: "sterren" },
  { id: "slang", naam: "Slangenstrijd", nodig: 9, uitleg: "Sleep om je slang te sturen. Eet slangen met een kleiner getal, dan groei je. Blijf weg van slangen met een groter getal!", eenheid: "punten" },
  { id: "piloot", naam: "Piloot", nodig: 11, uitleg: "Sleep met je vinger om het vliegtuig te sturen. Vlieg door de ringen en ontwijk de luchtballonnen!", eenheid: "ringen" }
];
// Niveau 1 tot en met 10 per spel (w.n). Hoger is sneller en krapper, en bij sommige niveaus komt er iets nieuws bij.
const NIVMAX = 10, NIEUWS = {
  vlieg: { 3: "De wolken gaan bewegen", 5: "Pas op voor vuurballen" }, zoek: { 3: "De monsters sluipen weg", 5: "Je zaklamp wordt kleiner" }, bowl: { 3: "De pijl beweegt", 5: "Er schuift een muurtje voor" },
  duik: { 3: "De zwemband drijft weg", 5: "Pas op voor de meeuw" }, baan: { 3: "Twee gaten achter elkaar", 5: "Superhoge snelheid" }, ren: { 3: "Er staan stekels", 5: "Er vliegen vleermuizen" }, piloot: { 3: "De ringen bewegen", 5: "De ringen worden kleiner" },
  snake: { 3: "Er staan muurtjes", 5: "De rand is nu ook een muur" }, rol: { 3: "Er schuiven palen heen en weer", 5: "Stukken baan zonder hek" }, slang: { 3: "Grote slangen jagen op jou", 5: "Er komen snelle slangen bij" }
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
    const lamp = { x: b / 2, y: h * .6, aan: 1 }, spook = { x: -R * 2, y: h * .5, t: 0, weg: 4 }; let ronde = w.n - 1, fase = "ren", t = 0, wie = [], schrik = 0, hart = 0, tekst = "", max = 15, donker = 0, neer = false, ooit = false, raak = false; const VAST = .75; // zo lang schijnen en je hebt hem
    const kies = a => a[Math.floor(Math.random() * a.length)], over = () => wie.filter(q => !q.pop), bij = (x, y) => plek.find(q => Math.abs(q.x - x) < R * 1.25 && y > q.y - R * 1.5 && y < q.y + R * 1.1);
    const nieuw = () => {
      ronde++; fase = "ren"; t = 0; tekst = ""; hart = 0; max = Math.max(12, 24 - ronde); raak = false; const vrij = plek.slice().sort(() => Math.random() - .5); plek.forEach(p => { p.wie = null; p.leeg = 0; p.licht = 0; }); wie = [];
      for (let i = 0; i < Math.min(4, 1 + Math.ceil(ronde / 2)); i++) { const p = vrij[i], x = { img: i === 0 ? w.held : w.plaat(3 + Math.floor(Math.random() * 24)), goud: i > 0 && Math.random() < .3, p, start: i * .22, x: b / 2 + (i - 1.5) * R, y: h * .28, pop: 0, sluip: 0, van: null }; p.wie = x; wie.push(x); }
    };
    nieuw();
    let wens = null, tikken = [];
    const zoekt = () => fase === "zoek" && schrik <= 0;
    const open = druk => { // een schuilplek openmaken: meteen bij het indrukken, en ook als je de zaklamp loslaat
      if (!zoekt()) return; const x = lamp.x, y = lamp.y, s = wie.find(q => q.sluip && Math.hypot(q.van.x + (q.p.x - q.van.x) * q.sluip - x, q.van.y + (q.p.y - q.van.y) * q.sluip - y) < R * 1.4), p = s ? s.p : bij(x, y); if (!p) return;
      if (p.leeg && !s) { if (druk) { p.schud = .4; w.toon([[190, 0, .1]], "sine"); } return; }
      if (s) s.sluip = 0; // net wegsluipen telt ook
      pak(p);
    };
    const pak = p => {
      ooit = true; if (p.wie && !p.wie.pop) {
        const q = p.wie; q.pop = .01; w.scoor(q.goud ? 3 : 1); w.toon([[660, 0, .08], [990, .08, .14]]);
        if (!over().length) { fase = "klaar"; t = 0; tekst = "Allemaal gevonden!"; w.toon([[784, .2, .1], [988, .3, .1], [1318, .4, .25]]); }
      } else if (!p.wie) { p.schud = .5; p.leeg = 1; w.toon([[190, 0, .15]], "sine"); }
    };
    return {
      get fase() { return fase; }, plek, spook, lamp, // voor de test
      neer(x, y) { neer = raak = true; lamp.x = x; lamp.y = y; tikken.push({ x, y, t: 0 }); if (fase === "ren") wens = { x, y }; else open(true); }, beweeg(x, y) { if (neer) { lamp.x = x; lamp.y = y; } },
      op() {
        if (neer && fase !== "ren") open(false); neer = false;
      },
      stap(dt) {
        tikken = tikken.filter(q => (q.t += dt) < .45); if (wens && zoekt()) { lamp.x = wens.x; lamp.y = wens.y; wens = null; open(true); } // al getikt terwijl ze nog renden
        t += dt; const duur = Math.max(.75, 1.25 - ronde * .06), wil = fase === "klaar" ? 0 : fase === "ren" ? ronde === 1 ? .25 : Math.min(.75, .4 + ronde * .06) : .86; donker += (wil - donker) * Math.min(1, dt * 3.5);
        plek.forEach(p => { p.schud = Math.max(0, p.schud - dt); const aan = zoekt() && Math.hypot(p.x - lamp.x, p.y - lamp.y) < LAMP * .75; p.licht = aan ? p.licht + dt : 0; if (aan && raak && p.licht >= VAST && !p.leeg && !(p.wie && p.wie.pop)) pak(p); if (aan && p.wie && !p.wie.pop && p.licht > .35 && p.licht - dt <= .35) { p.schud = .3; w.toon([[1180, 0, .04], [1400, .06, .04]], "sine"); } });
        for (const q of wie) { if (q.pop) q.pop = Math.min(1, q.pop + dt * 4); if (q.sluip) { q.sluip = Math.min(1, q.sluip + dt / 1.1); if (q.sluip === 1) q.sluip = 0; } }
        if (schrik > 0) { schrik -= dt; return; }
        if (fase === "ren") { for (const q of wie) q.f = Math.max(0, Math.min(1, (t - .35 - q.start) / duur)); if (t > .5 + duur + wie.length * .22) { fase = "zoek"; t = 0; spook.weg = ronde < 4 ? 99 : 3; } }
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
          const f = Math.max(0, 1 - t / max), mx = b * .5 - (wie.length + 1) * R * .5, my = h * .15, mr = Math.min(b, h) * .045; g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.lineWidth = mr * .32; g.strokeStyle = f < .35 ? "#ff6b5e" : "#ffc928"; g.beginPath(); g.arc(mx, my, mr * 1.45, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke();
          for (const p of plek) if (p.licht > 0 && raak && p.wie && !p.wie.pop) { g.lineWidth = R * .16; g.lineCap = "round"; g.strokeStyle = "#ffc928"; g.beginPath(); g.arc(p.x, p.y - R * .2, R * 1.45, -Math.PI / 2, -Math.PI / 2 + Math.min(1, p.licht / VAST) * Math.PI * 2); g.stroke(); } // de kring loopt vol: nog even schijnen
          if (!ooit && ronde === w.n && schrik <= 0 && wie[0]) { // voordoen: de vinger wijst waar het eerste monster zit
            const f = (t % 1.8) / 1.8, k = Math.min(1, f * 1.6), p = wie[0].p, x = lamp.x + (p.x - lamp.x) * k, y = lamp.y + (p.y - lamp.y) * k; g.lineWidth = R * .1; g.strokeStyle = "#ffc928"; g.beginPath(); g.arc(p.x, p.y - R * .2, R * (1.3 + Math.sin(t * 5) * .1), 0, 7); g.stroke();
            g.fillStyle = "#fff"; g.strokeStyle = "#2b1b4d"; g.lineWidth = R * .07; g.beginPath(); g.moveTo(x - R * .16, y + R * .95); g.lineTo(x - R * .16, y); g.arc(x, y, R * .16, Math.PI, 0); g.lineTo(x + R * .16, y + R * .42); g.quadraticCurveTo(x + R * .75, y + R * .45, x + R * .7, y + R * .95); g.closePath(); g.fill(); g.stroke();
            kreet(g, b, h * .97, "Schijn op het monster!");
          }
        } else if (fase === "ren" && !ooit) kreet(g, b, h * .97, "Kijk goed waar ze heen gaan!");
        if (fase !== "ren") wie.forEach((q, i) => { // deze moet je vinden: donker = nog zoeken, met vinkje = gevonden
          const x = b * .5 + (i - (wie.length - 1) / 2 + .5) * R * 1.1, y = h * .15, r = R * .48; g.fillStyle = q.pop ? "#fff" : "rgba(255,255,255,.3)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); if (!q.pop) g.globalAlpha = .4; g.drawImage(q.img, x - r * .85, y - r * .85, r * 1.7, r * 1.7); g.restore();
          if (q.pop) { g.fillStyle = "#1f8a4c"; g.beginPath(); g.arc(x + r * .75, y + r * .6, r * .38, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = r * .13; g.beginPath(); g.moveTo(x + r * .57, y + r * .6); g.lineTo(x + r * .71, y + r * .74); g.lineTo(x + r * .95, y + r * .45); g.stroke(); }
        });
        for (const q of tikken) { g.lineWidth = 5 * (1 - q.t / .45) + 1; g.strokeStyle = `rgba(255,201,40,${1 - q.t / .45})`; g.beginPath(); g.arc(q.x, q.y, R * (.25 + q.t * 1.6), 0, 7); g.stroke(); } // elke tik is te zien
        if (schrik > 0) { const s = Math.min(1, (1.3 - schrik) * 6); geest(b / 2 + Math.sin(schrik * 50) * R * .08, h * .52, Math.min(b, h) * .3 * s, 1); kreet(g, b, h * .92, "BOE!"); }
        if (tekst) kreet(g, b, h * .34, tekst);
      }
    };
    function tijd() { return Date.now() / 1000; }
    function geest(x, y, r, a) {
      g.save(); g.globalAlpha = a; g.translate(x, y + Math.sin(tijd() * 3) * r * .08); g.fillStyle = "#f4f0ff"; g.beginPath(); g.moveTo(-r * .8, r); g.lineTo(-r * .8, 0); g.arc(0, 0, r * .8, Math.PI, 0); g.lineTo(r * .8, r); for (let i = 0; i < 4; i++) g.lineTo(r * (.6 - i * .4), i % 2 ? r : r * .72); g.closePath(); g.fill();
      g.fillStyle = "#2b1b4d"; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * r * .28, -r * .1, r * .12, r * .18, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(0, r * .32, r * .16, r * .22, 0, 0, 7); g.fill(); g.fillStyle = "#ffb3c7"; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * r * .52, r * .16, r * .1, 0, 7); g.fill(); } g.restore();
    }
  },

  duik(w) {
    // Trek je monster achteruit, de plank buigt mee, laat los en vlieg. Maten in de spelwereld: het water is y = 0, een monster is ongeveer 2,5 breed.
    const { b, h, g } = w, PH = 4.6, ZW = 11, TX = 0, D = Math.min(20, Math.max(9, b / h * 12)) - 1.5, zoom0 = Math.min(b / (D + 9), h / 13.5), trekmaat = Math.min(b, h) * .3, VM = Math.sqrt(ZW * (D + 2) * (D + 2) / (D + 7.7)) * 1.13; // hard genoeg om net voorbij de zwemband te komen
    let fase = "mik", t = 0, x = TX, y = PH + 1.1, vx = 0, vy = 0, hoek = 0, draai = 0, houd = false, van = null, px = 0, py = 0, na = 9, slag = 0, bonus = 0, zin = "", nr = 0, ding = {}, spat = [], roep = [], hup = 0;
    const camMik = () => [D / 2 - .6, h * .33 / zoom0, zoom0]; let [cx, cy, cu] = camMik();
    const roepen = (tx, a, c) => roep.push({ t: 0, tx, x: a, y: c });
    const spetter = (a, n, kr) => { for (let i = 0; i < n; i++) spat.push({ x: a, y: .1, vx: (Math.random() - .5) * 9 * kr, vy: (3 + Math.random() * 8) * kr, r: .07 + Math.random() * .16 }); };
    const nieuw = () => {
      nr++; fase = "mik"; t = 0; vx = vy = hoek = draai = px = py = bonus = 0; houd = false; van = null; x = TX; y = PH + 1.1;
      const ver = D * (.62 + Math.random() * .38), wal = nr % 2 === 0, A = wal ? D * .4 : D * (ver > D * .8 ? .5 : .98), top = PH + 5.5; ding = {
        ring: { x: ver, x0: ver, r: Math.max(1.15, 1.75 - w.n * .06) }, wal: wal ? { x: ver > D * .8 ? D * .55 : D * 1.05, op: 0 } : null,
        vlot: wal ? null : { x: A, los: false, st: [[-.8, .95, 0], [.8, .95, 0], [0, 2.35, 0], [0, 3.9, 1]].map(([a, c, m]) => ({ x: A + a, y: c, m, k: Math.floor(Math.random() * 18) + 3, vx: 0, vy: 0, h: 0, d: 0, los: false })) },
        ballon: [0, 1].map(i => ({ x: D * (.3 + i * .33) + Math.random() * 1.6, y: PH + 1.2 + Math.random() * 2.6, kl: ["#e0383e", "#7a45c9", "#1c9a50", "#ff8a3c"][(nr + i) % 4], weg: 0 })),
        ster: [0, 1, 2, 3, 4].map(i => { const f = (i + 1) / 6.2; return { x: TX + ver * f, y: PH + 1.5 + (top - PH) * 4 * f * (1 - f) * .85 - f * f * 3.2 }; }),
        meeuw: w.n > 4 ? { x: D * .8, y: PH + 3 + Math.random() * 3, r: -1, t: 0 } : null };
    };
    const lanceer = () => { // richting is tegengesteld aan het trekken, harder trekken is harder schieten
      const k = Math.hypot(px, py), v = 5 + (VM - 5) * k; let a = -px / k, c = py / k; if (a < .16) a = .16; if (c < -.3) c = -.3; const l = Math.hypot(a, c); return [a / l * v, c / l * v]; };
    const plank = () => fase === "mik" ? -py * 1.5 : na < 2.5 ? slag * Math.exp(-na * 2.6) * Math.cos(na * 21) : 0; // hoe ver het uiteinde doorbuigt
    const neerkomen = () => {
      const rond = hoek / (Math.PI * 2), scheef = Math.abs(rond - Math.round(rond)) * 360, salto = Math.abs(Math.round(rond)), r = ding.ring, inRing = Math.abs(x - r.x) < r.r + .25, plat = scheef > 70 && scheef < 170 || scheef >= 70 && !inRing;
      const punt = salto * 3 + (inRing ? 10 : 0) + (scheef < 30 ? 5 : plat ? 1 : 2); w.scoor(punt); fase = "nat"; t = 0; houd = false; spetter(x, plat ? 46 : 16, plat ? 1.35 : .8);
      zin = `${inRing ? "In de band! " : ""}${salto ? `${salto} ${salto === 1 ? "salto" : "salto's"}! ` : ""}${inRing ? "" : plat ? "PLAT! " : scheef < 30 ? "Perfect! " : "Plons! "}+${punt + bonus}`;
      w.toon(plat && !inRing ? [[150, 0, .12], [95, .08, .3]] : inRing ? [[523, 0, .1], [784, .1, .12], [1047, .2, .25]] : [[523, 0, .1], [784, .1, .18]], plat && !inRing ? "square" : "triangle");
    };
    const raak = (n, tx, a, c) => { bonus += n; w.scoor(n); if (tx) roepen(tx, a, c); };
    nieuw();
    return {
      neer(a, c) { if (fase === "mik") van = [a, c]; else if (fase === "lucht") { houd = true; hup = .12; } },
      beweeg(a, c) { if (fase !== "mik" || !van) return; px = (a - van[0]) / trekmaat; py = (c - van[1]) / trekmaat; const l = Math.hypot(px, py); if (l > 1) { px /= l; py /= l; } if (px > .5) px = .5; if (py < -.35) py = -.35; },
      op() { houd = false; if (fase !== "mik" || !van) return; van = null; if (Math.hypot(px, py) < .18) { px = py = 0; return; }
        [vx, vy] = lanceer(); slag = -py * 1.5 || -.4; na = 0; fase = "lucht"; t = 0; x = TX; y = PH + 1.1; hoek = 0; px = py = 0; w.toon([[170, 0, .07], [340, .05, .08], [680, .11, .16]], "sawtooth"); },
      bezig: () => fase === "lucht",
      stap(dt) {
        t += dt; na += dt; hup = Math.max(0, hup - dt); spat = spat.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= ZW * 1.4 * dt; return p.y > -.3; }); roep = roep.filter(p => (p.t += dt) < 1);
        const r = ding.ring; if (w.n > 2 && fase !== "nat") r.x = r.x0 + Math.sin(t * .9) * Math.min(2.2, .5 + w.n * .17);
        if (ding.meeuw) { const q = ding.meeuw; q.x += q.r * (1.6 + w.n * .15) * dt; if (q.x < 2.5) q.r = 1; if (q.x > D + 1) q.r = -1; q.t = Math.max(0, q.t - dt); }
        if (ding.wal) ding.wal.op = Math.max(0, ding.wal.op - dt);
        for (const q of ding.ballon) if (q.weg) q.weg += dt;
        if (ding.vlot) for (const q of ding.vlot.st) if (q.los && q.y > -2) { q.vy -= ZW * dt; const o = q.y; q.x += q.vx * dt; q.y += q.vy * dt; q.h += q.d * dt; if (o > .2 && q.y <= .2) spetter(q.x, 8, .6); }
        if (fase === "lucht") {
          vy -= ZW * dt; x += vx * dt; y += vy * dt;
          if (houd || hup) draai = 9.5; else { draai *= Math.exp(-dt * 9); const rest = Math.round(hoek / (Math.PI * 2)) * Math.PI * 2 - hoek; if (Math.abs(rest) < 1) hoek += rest * Math.min(1, dt * 7); } hoek += draai * dt;
          for (const s of ding.ster) if (!s.weg && Math.hypot(s.x - x, s.y - y) < 1.35) { s.weg = 1; raak(1); w.toon([[880 + Math.random() * 200, 0, .07]]); }
          for (const q of ding.ballon) if (!q.weg && Math.hypot(q.x - x, q.y - y) < 1.75) { q.weg = .01; vy = Math.max(vy, 0) * .4 + 7.5; raak(2, "Boing!", q.x, q.y); w.toon([[300, 0, .06], [620, .05, .14]]); }
          if (ding.meeuw && !ding.meeuw.t && Math.hypot(ding.meeuw.x - x, ding.meeuw.y - y) < 1.5) { ding.meeuw.t = 1.4; draai = 16; vy = Math.max(vy, 5); raak(2, "Krrr!", x, y); w.toon([[900, 0, .08], [700, .08, .12]], "sawtooth"); }
          if (ding.vlot) { const st = ding.vlot.st; let r2 = false; for (const q of st) if (!q.los && Math.hypot(q.x - x, q.y - y) < 1.75) { r2 = true; q.los = true; q.vx = vx * .8 + (Math.random() - .3) * 3; q.vy = 4 + Math.random() * 5; q.d = (Math.random() - .3) * 14; raak(q.m ? 5 : 2, q.m ? "Raak!" : "", q.x, q.y + 1); }
            if (r2) { for (const q of st) if (!q.los) { q.los = true; q.vx = vx * .35 + (Math.random() - .5) * 4; q.vy = 2 + Math.random() * 4; q.d = (Math.random() - .5) * 12; raak(q.m ? 5 : 2, q.m ? "Raak!" : "", q.x, q.y + 1); } vx *= .7; vy = Math.max(vy, 4.5); w.toon([[180, 0, .1], [240, .06, .1], [130, .12, .2]], "square"); } }
          if (ding.wal && !ding.wal.klaar && y < 2.2 && vy < 0 && Math.abs(ding.wal.x - x) < 2.1) { ding.wal.klaar = 1; ding.wal.op = 1.1; y = 2.2; vy = 12.5; vx = vx * .5 + (r.x - x) * .16; raak(4, "Walvis!", x, y + 2); spetter(x, 18, 1); w.toon([[110, 0, .15], [220, .1, .15], [520, .2, .25]]); }
          if (y < .5) { const s = Math.abs(vx); if (s > 9 && Math.abs(vy) < s * .75) { y = .5; vy = -vy * .5; vx *= .72; raak(1, "Ketst!", x, 1.5); spetter(x, 10, .6); w.toon([[420, 0, .06], [560, .05, .08]]); } else neerkomen(); }
        } else if (fase === "nat" && t > 1.5) nieuw();
        const m = camMik(), lucht = fase === "lucht", z = lucht || fase === "nat" ? zoom0 * 1.06 : zoom0, wx = lucht || fase === "nat" ? Math.max(m[0] - .5, x - D * .12) : m[0], laag = h * .33 / z, wy = lucht ? Math.max(laag, y - h * .2 / z) : laag, k = Math.min(1, dt * (lucht ? 5 : 3.2));
        cx += (wx - cx) * k; cy += (wy - cy) * k; cu += (z - cu) * k;
      },
      teken() {
        const u = cu, X = q => b / 2 + (q - cx) * u, Y = q => h / 2 - (q - cy) * u, W = Y(0), golf = q => Math.sin(q * 1.3 + t * 2.4) * .09;
        g.fillStyle = verloop(g, h, "#5fc3f0", "#eafaff"); g.fillRect(0, 0, b, h); g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(b * .86 - cx * 4, h * .15 + cy * 3, Math.min(b, h) * .07, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 7; i++) { const a = X(cx * .55 + i * 5.2 - 8), c = Y(cy * .5 + 7 + i * 2.3 % 5), r = u * (.6 + i % 3 * .2); g.beginPath(); g.arc(a - r, c, r * .7, 0, 7); g.arc(a, c - r * .35, r, 0, 7); g.arc(a + r, c, r * .75, 0, 7); g.fill(); }
        g.save(); g.translate(0, W - h * .8); heuvels(g, b, h * 2, cx * u * .3, h * .76, h * .035, .006, "#a9d98f"); g.restore();
        // plank en toren
        const bg = plank(), KX = X(-4.6), KY = Y(PH), TPX = X(.55), TPY = Y(PH + bg); g.fillStyle = "#e8d3a4"; g.fillRect(-9, W - u * .5, X(-2.6) + 9, h * 2); g.fillStyle = "#7d6f9c"; g.fillRect(X(-5.4), KY, u * .5, W - KY); g.fillRect(X(-3.9), KY, u * .5, W - KY); g.fillStyle = "#64577f"; for (let i = 1; i < 6; i++) g.fillRect(X(-5.2), KY + (W - KY) * i / 6, u * 1.6, u * .16);
        g.lineCap = "round"; g.lineJoin = "round"; for (const [l, kl] of [[.5, "#2b1b4d"], [.34, "#e0383e"], [.1, "#ff9a8c"]]) { g.lineWidth = u * l; g.strokeStyle = kl; g.beginPath(); g.moveTo(KX - u * .6, KY); g.lineTo(X(-3.4), KY); g.quadraticCurveTo(X(-1.4), KY + (TPY - KY) * .12, TPX, TPY); g.stroke(); }
        // vlot, walvis en band
        const v = ding.vlot; if (v) { g.fillStyle = "#a8642c"; g.fillRect(X(v.x - 2.1), Y(.35), u * 4.2, u * .45); g.fillStyle = "#7a4a2a"; for (let i = 0; i < 5; i++) g.fillRect(X(v.x - 2.1 + i * 1.02), Y(.35), u * .08, u * .45);
          for (const q of v.st) { if (q.y < -1.5) continue; g.save(); g.translate(X(q.x), Y(q.y)); g.rotate(q.h); if (q.m) g.drawImage(w.plaat(q.k), -u * .95, -u * .95, u * 1.9, u * 1.9); else { g.fillStyle = "#d98b3a"; g.fillRect(-u * .62, -u * .62, u * 1.24, u * 1.24); g.lineWidth = u * .08; g.strokeStyle = "#2b1b4d"; g.strokeRect(-u * .62, -u * .62, u * 1.24, u * 1.24); g.fillStyle = "#7d6f9c"; g.fillRect(-u * .62, -u * .4, u * 1.24, u * .16); g.fillRect(-u * .62, u * .24, u * 1.24, u * .16); } g.restore(); } }
        const q = ding.wal; if (q) { const a = X(q.x), c = Y(.15 + Math.sin(t * 1.5) * .1) - (q.op > .8 ? u * .5 : 0); g.fillStyle = "#3d6fc4"; g.beginPath(); g.ellipse(a, c, u * 2, u * 1.35, 0, Math.PI, 0); g.fill(); g.beginPath(); g.moveTo(a + u * 1.7, c); g.quadraticCurveTo(a + u * 2.7, c - u * .2, a + u * 2.6, c - u * 1.5); g.lineTo(a + u * 3.1, c - u * .95); g.lineTo(a + u * 3.6, c - u * 1.3); g.quadraticCurveTo(a + u * 3.4, c, a + u * 2.2, c + u * .3); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(a - u * 1.1, c - u * .55, u * .24, 0, 7); g.fill(); g.fillStyle = "#2b1b4d"; g.beginPath(); g.arc(a - u * 1.14, c - u * .55, u * .12, 0, 7); g.fill(); g.lineWidth = u * .09; g.strokeStyle = "#2b1b4d"; g.beginPath(); g.arc(a - u * 1.3, c - u * .3, u * .4, .3, 1.7); g.stroke();
          const sp = q.op > 0 ? 3.2 : .55 + Math.sin(t * 4) * .2; g.strokeStyle = "#c9ecff"; g.lineWidth = u * (q.op > 0 ? .5 : .2); g.beginPath(); g.moveTo(a, c - u * 1.3); g.lineTo(a, c - u * (1.3 + sp)); g.moveTo(a, c - u * (1.3 + sp)); g.quadraticCurveTo(a - u * .5, c - u * (1.8 + sp), a - u * .8, c - u * (.9 + sp)); g.moveTo(a, c - u * (1.3 + sp)); g.quadraticCurveTo(a + u * .5, c - u * (1.8 + sp), a + u * .8, c - u * (.9 + sp)); g.stroke(); }
        const r = ding.ring, ry = Y(golf(r.x)), band = (a, z) => { for (let i = 0; i < 6; i++) { const s = a + (z - a) * i / 6; g.strokeStyle = i % 2 ? "#fff" : "#ff5a4f"; g.lineWidth = u * .42; g.lineCap = "butt"; g.beginPath(); g.ellipse(X(r.x), ry, u * r.r, u * r.r * .3, 0, s, s + (z - a) / 6 + .02); g.stroke(); } };
        const buis = f => { g.strokeStyle = "#2b1b4d"; g.lineWidth = u * .54; g.beginPath(); g.ellipse(X(r.x), ry, u * r.r, u * r.r * .3, 0, f ? 0 : Math.PI, f ? Math.PI : Math.PI * 2); g.stroke(); band(f ? 0 : Math.PI, f ? Math.PI : Math.PI * 2); };
        buis(0);
        if (fase === "mik") { const op = Math.sin(t * 4) * .5; g.fillStyle = "#ffc928"; g.strokeStyle = "#2b1b4d"; g.lineWidth = 3; const a = X(r.x), c = ry - u * (1.6 + op * .4); g.beginPath(); g.moveTo(a, c); g.lineTo(a - u * .5, c - u * .7); g.lineTo(a - u * .2, c - u * .7); g.lineTo(a - u * .2, c - u * 1.4); g.lineTo(a + u * .2, c - u * 1.4); g.lineTo(a + u * .2, c - u * .7); g.lineTo(a + u * .5, c - u * .7); g.closePath(); g.fill(); g.stroke(); }
        for (const s of ding.ster) if (!s.weg) tekenSter(g, X(s.x), Y(s.y), u * .5);
        for (const q of ding.ballon) { if (q.weg > .25) continue; const a = X(q.x), c = Y(q.y + Math.sin(t * 1.6 + q.x) * .15), s = u * (1 + q.weg * 2.5); g.globalAlpha = 1 - q.weg * 3.5; g.strokeStyle = "#2b1b4d"; g.lineWidth = 2; g.beginPath(); g.moveTo(a, c + s); g.quadraticCurveTo(a + u * .3, c + s * 1.5, a, c + s * 2); g.stroke(); g.fillStyle = q.kl; g.beginPath(); g.ellipse(a, c, s, s * 1.12, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(a - s * .35, c - s * .45, s * .16, s * .28, .5, 0, 7); g.fill(); g.globalAlpha = 1; }
        if (ding.meeuw) { const q = ding.meeuw, a = X(q.x), c = Y(q.y) - (q.t ? u * Math.sin(q.t * 9) * .5 : 0), f = Math.sin(t * 9) * u * .7; g.strokeStyle = "#2b1b4d"; g.lineWidth = u * .34; g.lineCap = "round"; for (const [l, kl] of [[.36, "#2b1b4d"], [.22, "#fff"]]) { g.lineWidth = u * l; g.strokeStyle = kl; g.beginPath(); g.moveTo(a - u * 1.2, c - f); g.quadraticCurveTo(a - u * .5, c - u * .6, a, c); g.quadraticCurveTo(a + u * .5, c - u * .6, a + u * 1.2, c - f); g.stroke(); } g.fillStyle = "#fff"; g.beginPath(); g.ellipse(a, c, u * .6, u * .32, 0, 0, 7); g.fill(); g.fillStyle = "#ff8a3c"; g.beginPath(); g.moveTo(a + q.r * u * .5, c - u * .12); g.lineTo(a + q.r * u * .95, c + u * .04); g.lineTo(a + q.r * u * .5, c + u * .14); g.fill(); }
        // het monster: op de plank, in de lucht of drijvend
        const pop = (a, c, d, sx, sy) => { g.save(); g.translate(X(a), Y(c)); g.rotate(d); g.scale(sx, sy); g.drawImage(w.held, -u * 1.3, -u * 1.3, u * 2.6, u * 2.6); g.restore(); };
        if (fase === "mik") {
          const kr = Math.hypot(px, py), mx = TX + px * .9 - .1, my = PH + 1.15 + bg + (kr ? 0 : Math.abs(Math.sin(t * 3)) * .12);
          if (kr > .18) { const [a, c] = lanceer(), n = Math.max(6, 15 - w.n); for (let i = 1; i <= n; i++) { const s = i * .1; g.globalAlpha = 1 - i / (n + 4); g.fillStyle = "#fff"; g.strokeStyle = "#2b1b4d"; g.lineWidth = 2; g.beginPath(); g.arc(X(TX + a * s), Y(PH + 1.1 + c * s - ZW * s * s / 2), Math.max(4, u * (.2 - i * .006)), 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; }
          pop(mx, my, px * .5, 1 + kr * .14, 1 - kr * .2);
          if (!van && nr < 3) { const f = t * .7 % 1, a = X(TX - .2 - f * 1.5), c = Y(PH - .6 - f * 1.9); g.globalAlpha = f < .8 ? 1 : (1 - f) * 5; g.strokeStyle = "#2b1b4d"; g.fillStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(a, c, u * .55, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ffc928"; g.beginPath(); g.arc(a, c, u * .3, 0, 7); g.fill(); g.globalAlpha = 1; kreet(g, b, h * .2, "Trek achteruit!"); }
        } else if (fase === "lucht") { const r = Math.min(.22, Math.hypot(vx, vy) * .011); if (vy > 3) { g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = u * .1; g.lineCap = "round"; for (const q of [-.7, 0, .7]) { g.beginPath(); g.moveTo(X(x - vx * .09 + q * .5), Y(y - vy * .09 - q * .5)); g.lineTo(X(x - vx * .19 + q * .5), Y(y - vy * .19 - q * .5)); g.stroke(); } } pop(x, y, hoek, houd ? .86 : 1 - r * .4, houd ? .86 : 1 + r * .4); }
        else if (t > .4) pop(x, -1.3 + Math.min(1, (t - .4) * 5) * 1.5 + golf(x), Math.sin(t * 5) * .1, 1, 1);
        // water vooraan
        const wv = g.createLinearGradient(0, W, 0, W + h * .3); wv.addColorStop(0, "rgba(66,180,232,.86)"); wv.addColorStop(1, "#0b5c9a"); g.fillStyle = wv; g.beginPath(); const L = Math.max(X(-2.6), -4); g.moveTo(L, h + 9); for (let i = L; i <= b + 14; i += 14) g.lineTo(i, Y(golf((i - b / 2) / u + cx))); g.lineTo(b + 14, h + 9); g.fill(); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = Math.max(3, u * .1); g.beginPath(); for (let i = L; i <= b + 14; i += 14) { const yy = Y(golf((i - b / 2) / u + cx)); i === L ? g.moveTo(i, yy) : g.lineTo(i, yy); } g.stroke();
        buis(1); g.fillStyle = "#e6f7ff"; for (const p of spat) { g.beginPath(); g.arc(X(p.x), Y(p.y), u * p.r, 0, 7); g.fill(); }
        for (const p of roep) { g.globalAlpha = Math.min(1, (1 - p.t) * 3); g.font = `800 ${Math.round(u * .95)}px ui-rounded,"Arial Rounded MT Bold",sans-serif`; g.textAlign = "center"; g.lineWidth = 7; g.strokeStyle = "#2b1b4d"; g.fillStyle = "#fff"; g.strokeText(p.tx, X(p.x), Y(p.y + 1.2 + p.t * 1.4)); g.fillText(p.tx, X(p.x), Y(p.y + 1.2 + p.t * 1.4)); g.globalAlpha = 1; }
        if (fase === "nat") kreet(g, b, h * .3, zin);
      }
    };
  },

  ren(w) {
    // zijwaarts lopen: grond met gaten, platforms, blokken en slijmpjes. Maat: 1 = een tegel
    const { b, h, g } = w, T = Math.min(h / 9.5, b / 7), X = b * .26, GY = h * .84;
    // Een reis door vijf werelden, na de wei telkens in een andere volgorde. Elke wereld speelt anders.
    const LAND = [
      { t: "", a: "#7ec8f5", c: "#eaf8ff", h1: "#b9e0c0", h2: "#8fcf9a", g: "#a8642c", d: "#8a4f20", gras: "#5fae4b", put: "#2b1b4d" },
      { t: "Springen!", a: "#ff9ecb", c: "#fff1c9", h1: "#ffc4dd", h2: "#f79ac0", g: "#c65b93", d: "#a8447a", gras: "#ffd84d", put: "#7a2f63" },
      { t: "De maan!", a: "#120d3a", c: "#4b3a94", h1: "#4a4380", h2: "#655ca3", g: "#8d8aa8", d: "#74718f", gras: "#c9c6de", put: "#0b0826", G: 12, V: 7.6 },
      { t: "Lava!", a: "#5a1630", c: "#f08a3c", h1: "#7a2338", h2: "#56182b", g: "#4b3440", d: "#38252f", gras: "#7d5a63", put: "#ff7a1f" },
      { t: "Raket!", a: "#1f2f8f", c: "#8fd0ff", h1: "#c8dcf5", h2: "#e8f2ff", g: "#eef5ff", d: "#cfdff2", gras: "#ffffff", put: "#5b8fd0" }];
    const veer = [], vlag = [], bel = [], vonk = [], LANG = 46; let land = 0, bezig = 0, beurt = [], eind = LANG, vast = false, reus = 0, magneet = 0, roep = 0;
    const grond = [[-10, 16, 0]], plat = [], blok = [], ster = [], slijm = [];
    let vol = 16, x = 0, y = 0, vy = 0, v = 4.4, los = false, houd = 0, au = 0, t = 0, hup = 0;
    const maak = () => { while (vol < x + b / T + 14) {
      if (vol > eind) { // volgende wereld
        if (!beurt.length) beurt = [1, 2, 3, 4].sort(() => Math.random() - .5); if (beurt[0] === bezig) beurt.reverse(); bezig = beurt.shift(); eind = vol + LANG; vlag.push({ x: vol - 1, land: bezig });
        grond.push([vol, vol + 6, bezig]); bel.push({ x: vol + 4, y: 1.6, s: Math.random() < .5 ? "reus" : "magneet" }); vol += 6;
        if (bezig === 4) { const L = 42; grond.push([vol, vol + L, 4]); for (let i = 0; i < 36; i++) if (i % 9 < 7) ster.push({ x: vol + 2 + i, y: 3 + Math.sin(i / 9 * 2 * Math.PI / 2) * 2 }); for (let i = 0; i < 4 + w.n * .5; i++) slijm.push({ x: vol + 10 + i * 9, r: -1, van: i, tot: 1e9, plat: 0, vleer: 1 + Math.random() * 4 }); vol += L; eind = vol - 1; }
        continue;
      }
      if (bezig === 1) { // trampolines met een boog van sterren
        const L = 12, a = vol; grond.push([a, a + L, 1]); veer.push({ x: a + 3, in: 0 }); for (let i = 1; i < 10; i++) { const q = i * .11; ster.push({ x: a + 3 + 5.3 * q, y: 15 * q - 13.5 * q * q + .5 }); } if (Math.random() < .6) slijm.push({ x: a + 9.5, r: 1, van: a + 8.6, tot: a + L - .7, plat: 0 }); vol = a + L + (Math.random() < .5 ? 1.8 : 0); continue;
      }
      if (bezig === 3) { // eilandjes en platforms die op en neer gaan boven de lava
        const a = vol + 1.5; plat.push([a, a + 3.2, 1.2, .7, Math.random() * 6]); for (let i = 0; i < 3; i++) ster.push({ x: a + .6 + i, y: 3 }); const c = a + 4.6, L = 5 + Math.floor(Math.random() * 3); grond.push([c, c + L, 3]); if (Math.random() < .7) slijm.push({ x: c + L - 1.5, r: 1, van: c + 2.4, tot: c + L - .7, plat: 0 }); for (let i = 0; i < 2; i++) ster.push({ x: c + 1 + i, y: 1.2 }); vol = c + L; continue;
      }
      const gat = 1.6 + Math.random() * 1.1, L = 9 + Math.floor(Math.random() * 7), a = vol + gat; grond.push([a, a + L, bezig]); for (let i = 0; i < 3; i++) ster.push({ x: vol + gat * (i + .5) / 3, y: (bezig === 2 ? 3.4 : 2.3) + (i === 1 ? .35 : 0) }); if (bezig === 2) for (let i = 0; i < 4; i++) ster.push({ x: a + 2 + i, y: 4.4 + (i % 3 ? .4 : 0) });
      const k = Math.random(); if (k < .4) { const px = a + 3; plat.push([px, px + 3.4, 1.9]); for (let i = 0; i < 3; i++) ster.push({ x: px + .7 + i, y: 2.6 }); } else if (k < (w.n > 2 ? .6 : .8)) for (let i = 0; i < 3; i++) blok.push({ x: a + 3.4 + i, y: 2.7, vol: i === 1 || Math.random() < .3, hup: 0 });
      slijm.push({ x: a + L - 2.2, r: 1, van: a + L * .5, tot: a + L - .7, plat: 0 }); if (w.n > 2 && k >= .6) slijm.push({ x: a + 3.2, r: 0, van: 0, tot: 1e9, plat: 0, stek: 1 }); if (w.n > 4 && Math.random() < .5) slijm.push({ x: a + L * .5, r: -1, van: a - 6, tot: a + L, plat: 0, vleer: 1.7 }); vol = a + L; } };
    maak();
    const onder = (u, hoog) => { let z = null; for (const q of grond) if (u > q[0] - .25 && u < q[1] + .25 && hoog >= -.35) z = 0; for (const q of plat) if (u > q[0] - .3 && u < q[1] + .3 && hoog >= q[2] - (q[3] ? .3 : .02)) z = Math.max(z == null ? -9 : z, q[2]); return z; };
    const pijn = () => { if (au > 0 || reus > 0) return; au = 1.5; w.scoor(-2); w.toon([[140, 0, .25]], "sawtooth"); };
    return {
      get land() { return land; }, get x() { return x; }, get y() { return y; }, // voor de test
      neer() { vast = true; if (land === 4) return; if (!los) { vy = LAND[land].V || 9.6; los = true; houd = .24; w.toon([[330, 0, .07], [520, .05, .1]]); } }, op() { houd = 0; vast = false; },
      stap(dt) {
        t += dt; au -= dt; roep -= dt; reus -= dt; magneet -= dt; maak(); x += v * dt; v = 4.4 + Math.min(1.6, t * .03) + (w.n - 1) * .16;
        const oud = y; const D = LAND[land]; for (const q of plat) if (q[3]) q[2] = 1.2 + Math.sin(t * 1.6 + q[4]) * q[3];
        if (vlag.length && x > vlag[0].x) { land = vlag.shift().land; roep = 1.6; w.scoor(5); w.toon([[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .25]]); }
        if (land === 4) { houd = 0; vy += (vast ? 17 : -13) * dt; vy = Math.max(-5, Math.min(5, vy)); if (y > 5.8 && vy > 0) { y = 5.8; vy = 0; } } else { if (houd > 0) { houd -= dt; vy = D.V || 9.6; } vy -= (D.G || 27) * dt; } y += vy * dt;
        const z = onder(x, oud); if (z != null && y <= z && vy <= 0) { y = z; vy = 0; los = false; } else if (y < 0 || z == null || y > z + .05) los = true;
        if (y < -3) { pijn(); const q = grond.find(r => r[1] > x + 1); x = Math.max(x, q[0] + .8); y = 1.5; vy = 0; }
        for (const q of veer) { q.in = Math.max(0, q.in - dt * 3); if (Math.abs(q.x - x) < .6 && y < .4 && vy <= .1) { vy = 15; houd = 0; los = true; q.in = 1; w.toon([[300, 0, .08], [600, .07, .1], [900, .15, .14]]); } }
        for (const q of bel) if (!q.weg && Math.abs(q.x - x) < 1 && y < q.y + 1 && y + 1.5 > q.y - .5) { q.weg = 1; if (q.s === "reus") reus = 7; else magneet = 9; w.toon([[523, 0, .08], [784, .08, .08], [1175, .16, .2]]); }
        if (magneet > 0) for (const s of ster) { const dx = x - s.x, dy = y + .7 - s.y, e = Math.hypot(dx, dy); if (e < 4.5) { s.x += dx / e * dt * 13; s.y += dy / e * dt * 13; } }
        for (const s of slijm) if (reus > 0 && !s.plat && Math.abs(s.x - x) < 1.3 && (!s.vleer || y + 2.6 > s.vleer && y < s.vleer + 1)) { s.plat = .01; w.scoor(2); for (let i = 0; i < 6; i++) vonk.push({ x: s.x, y: s.vleer || .4, a: Math.random() * 4 + 1, b: Math.random() * 6 + 2, t: 0 }); w.toon([[180, 0, .1]], "square"); }
        for (const q of vonk) { q.t += dt; q.x += q.a * dt; q.y += (q.b - q.t * 14) * dt; } while (vonk.length && vonk[0].t > .8) vonk.shift();
        for (const k of blok) { k.hup = Math.max(0, k.hup - dt * 5); if (vy > 0 && Math.abs(k.x - x) < .8 && y + 1.25 > k.y && y + 1.25 < k.y + .8) { vy = -1; houd = 0; k.hup = 1; if (k.vol) { k.vol = false; w.scoor(3); w.toon([[784, 0, .07], [1047, .07, .15]]); } else w.toon([[200, 0, .06]], "square"); } }
        for (const s of ster) if (!s.weg && Math.abs(s.x - x) < .65 && s.y > y - .2 && s.y < y + 1.6) { s.weg = 1; w.scoor(1); w.toon([[880 + Math.random() * 200, 0, .07]]); }
        for (const s of slijm) { if (s.stek) { if (s.plat) continue; if (Math.abs(s.x - x) < .6 && y < .5) pijn(); continue; } if (s.vleer) { if (s.plat || s.x > x + 9) { if (s.plat) s.plat += dt; continue; } s.x -= dt * 1.4; const hv = s.vleer + Math.sin(t * 3 + s.van) * .35; if (Math.abs(s.x - x) < .65 && y < hv + .6 && y + 1.2 > hv) { if (vy < -.5 && y > hv - .1) { s.plat = .01; vy = 8.5; los = true; w.scoor(4); w.toon([[520, 0, .06], [300, .05, .1]], "square"); } else pijn(); } continue; } if (s.plat) { s.plat += dt; continue; } s.x += s.r * dt * 1.1; if (s.x > s.tot) s.r = -1; if (s.x < s.van) s.r = 1; if (Math.abs(s.x - x) < .75 && y < .75) { if (vy < -.5) { s.plat = .01; vy = 8.5; los = true; w.scoor(2); w.toon([[420, 0, .06], [240, .05, .1]], "square"); } else pijn(); } }
        while (veer.length && veer[0].x < x - 9) veer.shift(); while (bel.length && bel[0].x < x - 9) bel.shift(); while (ster.length && ster[0].x < x - 9) ster.shift(); while (blok.length && blok[0].x < x - 9) blok.shift(); while (plat.length && plat[0][1] < x - 9) plat.shift(); while (grond[0][1] < x - 9) grond.shift(); while (slijm.length && slijm[0].x < x - 9) slijm.shift();
      },
      teken() {
        const D = LAND[land], S = u => X + (u - x) * T, Y = q => GY - q * T;
        g.fillStyle = verloop(g, h, D.a, D.c); g.fillRect(0, 0, b, h);
        if (land === 2) { g.fillStyle = "#fff"; for (let i = 0; i < 45; i++) { const e = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; g.fillRect(((e * b - x * 2) % b + b) % b, i / 45 * h * .62, 2 + i % 3, 2 + i % 3); } g.fillStyle = "#5fb4f0"; g.beginPath(); g.arc(b * .78, h * .24, T * 1.2, 0, 7); g.fill(); g.fillStyle = "#7ed08a"; g.beginPath(); g.arc(b * .78 - T * .3, h * .24 - T * .2, T * .5, 0, 7); g.arc(b * .78 + T * .5, h * .24 + T * .4, T * .4, 0, 7); g.fill(); }
        g.fillStyle = land === 2 ? "rgba(255,255,255,0)" : land === 3 ? "rgba(60,20,40,.5)" : "rgba(255,255,255,.85)"; for (let i = 0; i < 5; i++) { const cx = ((i * b * .37 - x * T * .12) % (b * 1.4) + b * 1.4) % (b * 1.4) - b * .2, cy = h * (.13 + i * .11 % .3); g.beginPath(); g.arc(cx, cy, T * .4, 0, 7); g.arc(cx + T * .5, cy - T * .2, T * .5, 0, 7); g.arc(cx + T, cy, T * .38, 0, 7); g.fill(); }
        heuvels(g, b, h, x * T * .25, h * .7, h * .06, .006, D.h1); heuvels(g, b, h, x * T * .45, h * .79, h * .03, .01, D.h2); g.fillStyle = D.put; g.fillRect(0, GY + T * .7 + (land === 3 ? Math.sin(t * 3) * T * .08 : 0), b, h);
        for (const q of grond) { const a = S(q[0]), c = (q[1] - q[0]) * T; if (a > b || a + c < 0) continue; const E = LAND[q[2]]; g.fillStyle = E.g; g.fillRect(a, GY, c, h); g.fillStyle = E.d; for (let i = 0; i < c / T; i++) g.fillRect(a + (i + .3) * T, GY + T * (.6 + i % 2 * .45), T * .35, T * .16); g.fillStyle = E.gras; g.fillRect(a, GY, c, T * .32); }
        for (const q of plat) { g.fillStyle = q[3] ? "#6d5a78" : "#c98537"; g.fillRect(S(q[0]), Y(q[2]), (q[1] - q[0]) * T, T * .42); g.fillStyle = D.gras; g.fillRect(S(q[0]), Y(q[2]), (q[1] - q[0]) * T, T * .16); }
        for (const q of vlag) { const a = S(q.x); g.fillStyle = "#fff"; g.fillRect(a - T * .06, Y(5), T * .12, T * 5); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#2b1b4d" : "#ffc928"; g.fillRect(a + (i % 4) * T * .4, Y(5) + Math.floor(i / 4) * T * .4, T * .4, T * .4); if (i % 4 === 3) i++; } }
        for (const q of veer) { const a = S(q.x), d = T * (.55 - q.in * .3); g.strokeStyle = "#2b1b4d"; g.lineWidth = T * .09; g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(a + (i % 2 ? .35 : -.35) * T, GY - d * i / 4); g.stroke(); g.fillStyle = "#e0383e"; g.fillRect(a - T * .7, GY - d - T * .2, T * 1.4, T * .24); }
        for (const q of bel) if (!q.weg) { const a = S(q.x), c = Y(q.y) + Math.sin(t * 4) * T * .1; g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(a, c, T * .62, 0, 7); g.fill(); g.lineWidth = T * .07; g.strokeStyle = "#fff"; g.stroke(); if (q.s === "reus") g.drawImage(w.held, a - T * .5, c - T * .52, T, T); else hoefijzer(a, c, T * .3); }
        for (const q of vonk) { g.fillStyle = "#ffc928"; g.beginPath(); g.arc(S(q.x), Y(q.y), T * .12, 0, 7); g.fill(); }
        for (const k of blok) { const a = S(k.x) - T * .5, c = Y(k.y + 1) - k.hup * T * .2; g.fillStyle = k.vol ? "#ffc928" : "#c9a06a"; g.fillRect(a, c, T, T); g.strokeStyle = "#7a4a2a"; g.lineWidth = T * .07; g.strokeRect(a + T * .035, c + T * .035, T * .93, T * .93); if (k.vol) { sterPad(g, a + T / 2, c + T / 2, T * .28); g.fillStyle = "#fff"; g.fill(); } }
        for (const s of ster) if (!s.weg) tekenSter(g, S(s.x), Y(s.y), T * .27);
        for (const s of slijm) { if (s.plat > .5) continue; if (s.stek) { g.fillStyle = "#6d7690"; g.strokeStyle = "#2b1b4d"; g.lineWidth = 2; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(S(s.x + i * .3 - .17), GY); g.lineTo(S(s.x + i * .3), GY - T * .55); g.lineTo(S(s.x + i * .3 + .17), GY); g.fill(); g.stroke(); } continue; }
          if (s.vleer) { const a = S(s.x), c = Y(s.vleer + Math.sin(t * 3 + s.van) * .35) - T * .3 + s.plat * T * 5, f = Math.sin(t * 16) * T * .25; g.fillStyle = "#4a2f7e"; g.beginPath(); g.moveTo(a, c); g.lineTo(a - T * .75, c - T * .3 + f); g.lineTo(a - T * .4, c + T * .15); g.lineTo(a, c + T * .2); g.lineTo(a + T * .4, c + T * .15); g.lineTo(a + T * .75, c - T * .3 + f); g.fill(); g.beginPath(); g.arc(a, c, T * .28, 0, 7); g.fill(); g.fillStyle = "#ffe27a"; for (const o of [-.1, .1]) { g.beginPath(); g.arc(a + o * T, c - T * .04, T * .07, 0, 7); g.fill(); } continue; }
          const a = S(s.x), k = s.plat ? .25 : .72 + Math.sin(t * 8) * .06; g.fillStyle = "#9a6be0"; g.beginPath(); g.ellipse(a, GY - T * k * .02, T * .5, T * k, 0, Math.PI, Math.PI * 2); g.fill(); if (!s.plat) for (const o of [-.17, .17]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(a + o * T, GY - T * .36, T * .13, 0, 7); g.fill(); g.fillStyle = "#2b1b4d"; g.beginPath(); g.arc(a + (o + s.r * .04) * T, GY - T * .35, T * .065, 0, 7); g.fill(); } }
        if (roep > 0 && D.t) kreet(g, b, h * .3, D.t); if (au > 0 && Math.floor(au * 10) % 2) return; const M = T * 1.55 * (reus > 0 ? reus < 1.5 && Math.floor(reus * 8) % 2 ? 1.3 : 1.9 : 1), hop = los ? 0 : Math.abs(Math.sin(t * 11)) * T * .08; g.save(); g.translate(X, Y(y) - hop); if (land === 4) { g.fillStyle = "#ffc928"; g.beginPath(); g.moveTo(-T * .9, -T * .15); g.lineTo(-T * (vast ? 2 : 1.3) - Math.random() * T * .3, T * .08); g.lineTo(-T * .9, T * .3); g.fill(); g.fillStyle = "#e0383e"; g.beginPath(); g.moveTo(-T * .9, -T * .3); g.lineTo(T * .7, -T * .3); g.quadraticCurveTo(T * 1.6, T * .05, T * .7, T * .42); g.lineTo(-T * .9, T * .42); g.fill(); } if (magneet > 0) { g.lineWidth = T * .05; g.strokeStyle = `rgba(255,255,255,${.4 + Math.sin(t * 9) * .3})`; g.beginPath(); g.arc(0, -T * .7, T * (1.3 + t * 2 % 1), 0, 7); g.stroke(); } g.rotate(los ? -.08 : Math.sin(t * 11) * .05); g.drawImage(w.held, -M / 2, -M * .93, M, M); g.restore();
      }
    };
    function hoefijzer(a, c, r) { g.lineWidth = r * .75; g.strokeStyle = "#e0383e"; g.beginPath(); g.arc(a, c, r, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(a - r, c); g.lineTo(a - r, c - r * .7); g.moveTo(a + r, c); g.lineTo(a + r, c - r * .7); g.stroke(); g.strokeStyle = "#e8ecf5"; g.beginPath(); g.moveTo(a - r, c - r * .7); g.lineTo(a - r, c - r * 1.2); g.moveTo(a + r, c - r * .7); g.lineTo(a + r, c - r * 1.2); g.stroke(); }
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
const tel = (n, e) => `${n} ${n === 1 ? { sterren: "ster", punten: "punt", ringen: "ring", munten: "munt" }[e] || e : e}`;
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
