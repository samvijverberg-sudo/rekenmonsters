"use strict";
// Leerspellen: dezelfde opgaven als in de levels, maar je vliegt, zoekt, stuitert of gooit naar het antwoord.
// Overal hetzelfde idee: sleep om te mikken (het antwoord licht op), laat los om te kiezen. Er is dus nooit haast.
const LEER = [
  { id: "ballon", naam: "Vlieg naar het antwoord", uitleg: "Sleep omhoog of omlaag tot de goede ballon oplicht. Laat los, dan vlieg je erheen!" },
  { id: "boemerang", naam: "Boemerang", uitleg: "Sleep om te mikken op het monster met het goede antwoord. Laat los, dan gooi je de boemerang!" },
  { id: "zoekles", naam: "Zoek het antwoord", uitleg: "De monsters komen steeds even tevoorschijn. Tik op het monster met het goede antwoord!" },
  { id: "stuiter", naam: "Stuiterbal", uitleg: "Sleep de bal onder het goede antwoord. Laat los, dan stuiter je omhoog. Hoe hoog kom jij?" },
  { id: "blokken", naam: "Stoot het blok", uitleg: "Sleep je monster onder het blok met het goede antwoord. Laat los, dan springt het ertegenaan!" },
  { id: "lijn", naam: "Parachute", pad: "r", uitleg: "Waar hoort het getal op de lijn? Sleep de parachute naar de goede plek. Laat los om te landen!" },
  { id: "bouw", naam: "Woordtrein", pad: "l", uitleg: "Luister en kijk naar het plaatje. Tik de klanken in de goede volgorde, dan rijdt de trein weg!" },
  { id: "ringen", naam: "Vliegles", uitleg: "Stuur je vliegtuig voor de ring met het goede antwoord. Laat los, dan vlieg je erdoorheen!" },
  { id: "water", naam: "Watergevecht", uitleg: "Spuit het monster van de steiger! Sleep naar de kraan met het goede antwoord en laat los." }
];
// past deze vraag in een leerspel? Alleen korte antwoorden en geen lange teksten.
const pastLes = q => !q.lijn && q.type !== "bouw" && ( q.type === "num" || q.type === "pick" && !q.lees && !q.html && q.opts.length > 1 && q.opts.every(o => String(o).length <= (/^Topo/.test(q.cat) ? 19 : 16)));
function keuzes(q, n) { // het goede antwoord met n - 1 andere, door elkaar
  if (q.type === "pick") return shuffle([q.ans, ...shuffle(q.opts.filter(o => o !== q.ans)).slice(0, n - 1)]);
  const a = q.ans, d = (String(Math.round(a * 1000) / 1000).split(".")[1] || "").length, e = Math.pow(10, -d), rond = a % 100 === 0 && a > 100 ? 100 : a % 10 === 0 && a > 10 ? 10 : 1, uit = [a];
  const stap = shuffle([1, -1, 2, -2, 10, -10].map(x => x * (rond > 1 && Math.abs(x) > 9 ? rond / 2 : rond) * e));
  if (a >= 12 && a < 100 && !d) { const om = a % 10 * 10 + Math.floor(a / 10); if (om !== a && om > 9) stap.unshift(om - a); }
  const kt = /^(\d+)x(\d+)$/.exec(q.key); if (kt) stap.unshift(...shuffle([+kt[1], -kt[1], +kt[2], -kt[2]]).slice(0, 2)); // een keer te veel of te weinig is de echte vergissing
  for (const s of stap.concat([3 * e, 4 * e, 5 * e])) { const x = Math.round((a + s) * 1000) / 1000; if (uit.length < n && x >= 0 && !uit.includes(x)) uit.push(x); }
  return shuffle(uit).map(nl);
}
function bord(g, x, y, bm, hm, t, aan, kl) { // wit bordje met het antwoord
  t = String(t); const beeld = !/[\w\d]/.test(t), f = s => `800 ${s}px ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif`; let r = [t], s = Math.min(hm * .72, 58);
  const past = () => { g.font = f(s); return Math.max(...r.map(z => g.measureText(z).width)) <= bm * .88; };
  if (!past() && t.includes(" ")) { const w = t.split(" "); let best = 1, len = 99; for (let i = 1; i < w.length; i++) { const l = Math.max(w.slice(0, i).join(" ").length, w.slice(i).join(" ").length); if (l < len) { len = l; best = i; } } r = [w.slice(0, best).join(" "), w.slice(best).join(" ")]; s = Math.min(s, hm * .42); }
  while (!past() && s > 9) s -= 1;
  const br = Math.min(bm, Math.max(hm, ...r.map(z => g.measureText(z).width + s * .9))), k = Math.min(16, hm * .3), l = x - br / 2, o = y - hm / 2;
  const vorm = dy => { g.beginPath(); g.moveTo(l + k, o + dy); g.arcTo(l + br, o + dy, l + br, o + hm + dy, k); g.arcTo(l + br, o + hm + dy, l, o + hm + dy, k); g.arcTo(l, o + hm + dy, l, o + dy, k); g.arcTo(l, o + dy, l + br, o + dy, k); g.closePath(); };
  vorm(hm * .09); g.fillStyle = "rgba(43,27,77,.35)"; g.fill(); vorm(0); g.fillStyle = kl || (aan ? "#ffe27a" : "#fff"); g.fill(); g.lineWidth = aan ? 5 : 3; g.strokeStyle = "#2b1b4d"; g.stroke();
  g.fillStyle = "#2b1b4d"; g.textAlign = "center"; g.textBaseline = "middle"; r.forEach((z, i) => g.fillText(z, x, y + (i - (r.length - 1) / 2) * s * 1.05 + s * (beeld ? .08 : .04))); g.textBaseline = "alphabetic";
}
const glad = f => f * f * (3 - 2 * f), grens = (a, x, z) => Math.max(a, Math.min(z, x));
function wolk(g, x, y, r, k = "rgba(255,255,255,.9)") { g.fillStyle = k; g.beginPath(); g.arc(x - r, y, r * .7, 0, 7); g.arc(x, y - r * .35, r, 0, 7); g.arc(x + r, y, r * .75, 0, 7); g.closePath(); g.rect(x - r, y, r * 2, r * .7); g.fill(); }
function schim(g, x, y, r, a = .22) { g.fillStyle = `rgba(43,27,77,${a})`; g.beginPath(); g.ellipse(x, y, r, r * .24, 0, 0, 7); g.fill(); }
function bol(g, x, y, r, a, z) { const v = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); v.addColorStop(0, a); v.addColorStop(1, z); g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

// Elk spel krijgt s = {b, h, g, held, plaat(n), top (onderkant van de vraag), opts, mik, fase, i, juist, t, tijd, nr, x, y}
// fase: "in" (nieuwe antwoorden komen), "kies", "gaat" (onderweg naar i), "goed", "fout". waar(x, y) geeft het antwoord onder de vinger, of -1.
const LESSPEL = {
  ballon: { n: 3, gaat: .55,
    waar: (s, x, y) => grens(0, Math.floor((y - s.top) / ((s.h * .94 - s.top) / s.opts.length)), s.opts.length - 1),
    teken(s) {
      const { b, h, g, top, tijd } = s, n = s.opts.length, L = (h * .94 - top) / n, R = Math.min(L * .4, b * .14), M = Math.min(b * .13, L * .4, 90), py = i => top + L * (i + .5) + Math.sin(tijd * 1.6 + i * 2) * L * .04;
      g.fillStyle = verloop(g, h, "#58bdf0", "#e9f8ff"); g.fillRect(0, 0, b, h); bol(g, b * .85, h * .12, Math.min(b, h) * .1, "#fffbe0", "#ffe58a");
      for (let i = 0; i < 6; i++) wolk(g, ((i * b * .29 - tijd * (14 + i * 6)) % (b * 1.4) + b * 1.4) % (b * 1.4) - b * .15, h * (.14 + i * .29 % .7), 18 + i % 3 * 12, "rgba(255,255,255,.75)");
      heuvels(g, b, h, tijd * 30, h * .88, h * .03, .006, "#a9d98f"); heuvels(g, b, h, tijd * 60, h * .94, h * .02, .009, "#6cb653");
      const af = s.fase === "in" ? (1 - glad(s.f)) * b * .5 : 0, bx = b * .74, doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i;
      if (s.fase !== "in" || s.nr === 0) s.vy = s.vy == null ? h / 2 : s.vy; const wil = doel >= 0 ? py(doel) : (s.y || top + L * n / 2); s.vy = s.vy == null ? wil : s.vy + (wil - s.vy) * .16;
      s.opts.forEach((o, i) => {
        const weg = s.fase === "goed" && i === s.i, x = bx + af, y = py(i), kl = [["#ff8a80", "#d8323a"], ["#7ec3ff", "#1f6fd0"], ["#8fe0a0", "#1c9a50"], ["#c7a3f5", "#7a45c9"]][i % 4]; if (weg) return;
        g.globalAlpha = s.fase === "fout" && i !== s.juist ? .35 : 1; g.strokeStyle = "#2b1b4d"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + R); g.quadraticCurveTo(x + 8, y + R * 1.25, x - 4, y + R * 1.5); g.stroke();
        bol(g, x, y, R * (doel === i ? 1.1 : 1), kl[0], kl[1]); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(x - R * .4, y - R * .55, R * .2, R * .12, -.6, 0, 7); g.fill(); bord(g, x, y, R * 1.95, R * .8, o, s.fase === "fout" ? i === s.juist : doel === i); g.globalAlpha = 1;
      });
      const f = s.fase === "gaat" ? glad(s.f) : s.fase === "goed" ? 1 - glad(s.f) : s.fase === "fout" ? Math.max(0, .8 - s.f * 1.6) : 0, hx = b * .2 + (bx - b * .2 - R * .7) * f;
      g.save(); g.translate(hx, s.vy); g.rotate(s.fase === "fout" ? Math.sin(s.f * 20) * .25 : f * .15); g.fillStyle = "#e0383e"; g.fillRect(-M * 1.1, -M * .25, M * .42, M * .8); g.fillStyle = "#ff9a2e"; g.beginPath(); g.moveTo(-M * 1.06, M * .55); g.lineTo(-M * .89, M * (.85 + Math.random() * .3 + f * .5)); g.lineTo(-M * .72, M * .55); g.fill(); g.drawImage(s.held, -M, -M * 1.05, M * 2, M * 2); g.restore();
      s.knal = [bx, py(Math.max(0, s.i))];
    } },
  boemerang: { n: 4, gaat: .6,
    plek: (s, i) => { const n = s.opts.length, breed = s.b > s.h, H = s.h - s.top; return breed ? [s.b * (i + .5) / n, s.top + H * (.34 + (i % 2 ? .12 : 0))] : [s.b * (i % 2 ? .73 : .27), s.top + H * (.18 + Math.floor(i / 2) * .3 + (i % 2 ? .05 : 0))]; },
    waar(s, x, y) { let k = 0, d = 1e9; s.opts.forEach((_, i) => { const p = this.plek(s, i), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; k = i; } }); return k; },
    teken(s) {
      const { b, h, g, top, tijd } = s, R = Math.min(b / (b > h ? 9.5 : 5.2), (h - top) * .15), T = Math.max(46, b / 14), PX = b / 2, PY = h - R * 1.15;
      g.fillStyle = "#f2c98a"; g.fillRect(0, 0, b, h); g.fillStyle = "#ebbd78"; for (let y = 0, r = 0; y < h; y += T, r++) for (let x = r % 2 ? T : 0; x < b; x += T * 2) g.fillRect(x, y, T, T); // houten vloer van bovenaf
      g.fillStyle = "#c98a45"; g.fillRect(0, 0, b, top * .6); g.fillStyle = "#a56a2f"; g.fillRect(0, top * .6, b, 10);
      for (const [x, y, r] of [[.05, .97, .5], [.95, .95, .6], [.98, .62, .35], [.02, .6, .4]]) { schim(g, b * x + 6, h * y + R * r * .8, R * r * 1.2); bol(g, b * x, h * y, R * r, "#8fd873", "#3f9440"); }
      const doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i;
      if (doel >= 0 && s.fase === "kies") { const p = this.plek(s, doel); g.setLineDash([4, 16]); g.lineCap = "round"; g.lineWidth = 9; g.strokeStyle = "rgba(43,27,77,.45)"; g.beginPath(); g.moveTo(PX, PY); g.quadraticCurveTo((PX + p[0]) / 2 + R * 1.4, (PY + p[1]) / 2, p[0], p[1]); g.stroke(); g.setLineDash([]); }
      s.opts.forEach((o, i) => {
        const p = this.plek(s, i), hop = Math.abs(Math.sin(tijd * 4 + i * 1.7)) * R * .1, raak = s.fase === "goed" && i === s.i, k = s.fase === "in" ? glad(s.f) : raak ? Math.max(0, 1 - s.f * 1.4) : 1; if (k <= 0) return;
        schim(g, p[0], p[1] + R * .85, R * k); g.save(); g.globalAlpha = s.fase === "fout" && i !== s.juist ? .4 : 1; g.translate(p[0], p[1] - hop); if (raak) g.rotate(s.f * 9); g.scale(k, k); g.drawImage(s.plaat(3 + (s.nr * 5 + i * 7) % 24), -R, -R * 1.15, R * 2, R * 2); g.restore();
        if (!raak) { g.globalAlpha = s.fase === "fout" && i !== s.juist ? .4 : 1; bord(g, p[0], p[1] + R * .72, Math.min(R * 2.4, b / (b > h ? 4.2 : 2.1)), R * .74, o, s.fase === "fout" ? i === s.juist : doel === i); g.globalAlpha = 1; }
      });
      schim(g, PX, PY + R * .95, R * 1.05); g.drawImage(s.held, PX - R * 1.1, PY - R * 1.2, R * 2.2, R * 2.2);
      let bx = PX + R * 1.05, by = PY + R * .1, dr = -.5; if (s.fase === "gaat" || s.fase === "goed" || s.fase === "fout") { const p = this.plek(s, s.i), heen = s.fase === "gaat", f = heen ? glad(s.f) : 1 - glad(Math.min(1, s.f * 1.3)), z = heen ? 1 : -1; bx = PX + (p[0] - PX) * f + Math.sin(f * Math.PI) * R * 1.4 * z; by = PY + (p[1] - PY) * f; dr = tijd * 22; }
      g.save(); g.translate(bx, by); g.rotate(dr); g.lineCap = g.lineJoin = "round"; for (const [k, l] of [["#2b1b4d", .42], ["#ffc928", .28]]) { g.strokeStyle = k; g.lineWidth = R * l; g.beginPath(); g.moveTo(-R * .42, R * .3); g.quadraticCurveTo(0, -R * .42, R * .42, R * .3); g.stroke(); } g.restore();
      s.knal = this.plek(s, Math.max(0, s.i));
    } },
  zoekles: { n: 4, gaat: .15,
    rooster: s => { const breed = s.b > s.h, k = breed ? 4 : 2, r = breed ? 2 : 3; return { k, r, n: k * r, H: (s.h - s.top) / r, B: s.b / k, R: Math.min(s.b / k * .36, (s.h - s.top) / r * .3) }; },
    plek(s, j) { const q = this.rooster(s), rij = Math.floor(j / q.k); return [q.B * (j % q.k + .5 + (rij % 2 ? .06 : -.06)), s.top + q.H * (rij + .64)]; },
    nieuw(s) { const q = this.rooster(s); s.zit = shuffle([...Array(q.n).keys()]).slice(0, s.opts.length); s.kloks = s.opts.map((_, i) => -.5 * i); },
    op: (s, i) => { const c = 4.6, u = ((s.kloks[i] % c) + c) % c; return s.kloks[i] < 0 ? 0 : u < .3 ? u / .3 : u < 2.9 ? 1 : u < 3.2 ? (3.2 - u) / .3 : 0; }, // 2,6 seconden boven, even weg, dan op een andere plek
    stap(s, dt) { if (s.fase === "kies" || s.fase === "in") s.opts.forEach((_, i) => { const c = 4.6, voor = Math.floor(s.kloks[i] / c); s.kloks[i] += dt; if (s.kloks[i] > 0 && Math.floor(s.kloks[i] / c) !== voor && voor >= 0) { const vrij = [...Array(this.rooster(s).n).keys()].filter(j => !s.zit.includes(j)); if (vrij.length) s.zit[i] = pick(vrij); } }); },
    waar(s, x, y) { const R = this.rooster(s).R; return s.opts.findIndex((_, i) => { const p = this.plek(s, s.zit[i]); return this.op(s, i) > .4 && Math.abs(p[0] - x) < R * 1.35 && y > p[1] - R * 2.3 && y < p[1] + R * .9; }); },
    teken(s) {
      const { b, h, g, top } = s, q = this.rooster(s), R = q.R, doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i;
      g.fillStyle = verloop(g, h, "#7fd3f3", "#fdf3c4"); g.fillRect(0, 0, b, h); bol(g, b * .88, top * .5, 40, "#fffbe0", "#ffe58a"); wolk(g, b * .15, top * .7, 26);
      for (let r = 0; r < q.r; r++) { heuvels(g, b, h, r * 170, top + q.H * (r + .34), q.H * .05, .007, ["#a9d98f", "#86c765", "#6cb653"][r + 3 - q.r]);
        for (let c = 0; c < q.k; c++) { const j = r * q.k + c, p = this.plek(s, j), i = s.zit.indexOf(j);
          if (i >= 0) { const juistOp = s.fase === "fout" && i === s.juist, u = juistOp ? 1 : s.fase === "goed" && i !== s.i ? Math.max(0, this.op(s, i) - s.f * 3) : this.op(s, i), y = p[1] - R * 1.5 * u - (s.fase === "goed" && i === s.i ? Math.sin(s.f * Math.PI) * R * .6 : 0);
            if (u > 0) { g.globalAlpha = s.fase === "fout" && !juistOp ? .5 : 1; g.drawImage(s.plaat(3 + (s.nr * 5 + i * 7) % 24), p[0] - R, y - R * .95, R * 2, R * 2); bord(g, p[0], y + R * .52, q.B * .82, R * .66, s.opts[i], s.fase === "fout" ? juistOp : doel === i); g.globalAlpha = 1; } }
          schim(g, p[0], p[1] + R * .78, R * 1.3);
          for (const [x, y, e, a, z] of [[-.7, .3, .55, "#5fb553", "#357a33"], [.7, .3, .55, "#5fb553", "#357a33"], [0, .18, .72, "#79c863", "#3f8a3a"], [-.3, .5, .45, "#8bd674", "#4c9a40"], [.35, .5, .42, "#8bd674", "#4c9a40"]]) bol(g, p[0] + x * R, p[1] + y * R, e * R, a, z);
          if (j % 3 === 0) for (const [x, y] of [[-.5, .15], [.2, .05], [.6, .4]]) { g.fillStyle = "#ff8fb3"; g.beginPath(); g.arc(p[0] + x * R, p[1] + y * R, R * .08, 0, 7); g.fill(); } } }
      const p = s.i >= 0 ? this.plek(s, s.zit[s.i]) : [0, 0]; s.knal = [p[0], p[1] - R];
    } },
  stuiter: { n: 3, gaat: .75,
    waar: (s, x) => grens(0, Math.floor(x / (s.b / s.opts.length)), s.opts.length - 1),
    teken(s) {
      const { b, h, g, top, tijd } = s, n = s.opts.length, B = b / n, V = h * .88, P = top + (h - top) * .36, R = Math.min(b * .085, (h - top) * .11, 58), dy = V - P, doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i;
      const om = s.fase === "goed" ? glad(grens(0, (s.f - .3) / .7, 1)) : 0, hoog = Math.min(1, (s.nr + om) / s.n), kl = (a, z) => `rgb(${a.map((v, i) => Math.round(v + (z[i] - v) * hoog)).join()})`; // van weiland naar de ruimte
      g.fillStyle = verloop(g, h, kl([88, 189, 240], [24, 16, 64]), kl([233, 248, 255], [110, 70, 170])); g.fillRect(0, 0, b, h);
      g.fillStyle = `rgba(255,255,255,${Math.max(0, hoog - .35)})`; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(i * 97 % b, (i * 61 + (s.nr + om) * 40) % h, 1 + i % 3, 0, 7); g.fill(); }
      const zak = (s.nr + om) * dy * .35; for (let i = 0; i < 7; i++) wolk(g, (i * b * .31 + tijd * 8) % (b * 1.2) - b * .1, (i * h * .19 + zak) % (h * 1.2) - h * .1, 16 + i % 3 * 10, `rgba(255,255,255,${.8 - hoog * .6})`);
      if (hoog < .45) { heuvels(g, b, h, 40, h * .8 + zak, h * .04, .006, "#a9d98f"); heuvels(g, b, h, 200, h * .87 + zak, h * .03, .009, "#6cb653"); }
      const plank = (x, y, w2, vol, a) => { g.globalAlpha = a; g.fillStyle = "rgba(43,27,77,.25)"; g.fillRect(x - w2 / 2 + 5, y + 8, w2, R * .5); g.fillStyle = "#8a4f20"; g.fillRect(x - w2 / 2, y, w2, R * .5); g.fillStyle = vol ? "#ffc928" : "#5fae4b"; g.fillRect(x - w2 / 2, y, w2, R * .2); g.globalAlpha = 1; };
      plank(b / 2, V + om * dy, b * (s.nr ? .98 : 1.2), 0, 1);
      s.opts.forEach((o, i) => { const x = B * (i + .5), op = s.fase === "in" ? glad(s.f) : 1, kapot = s.fase === "fout" && i === s.i, y = P + om * dy + (kapot ? s.f * s.f * h * .6 : 0) - (1 - op) * h * .15, a = op * (s.fase === "goed" && i !== s.i ? 1 - om : s.fase === "fout" && i !== s.juist ? .5 : 1), br = B * .86 + (s.fase === "goed" && i === s.i ? (b - B * .86) * om : 0);
        plank(s.fase === "goed" && i === s.i ? x + (b / 2 - x) * om : x, y, br, doel === i, a); if (!(s.fase === "goed" && i === s.i && s.f > .3)) { g.globalAlpha = a; bord(g, x, y + R * 1.15, B * .84, R * .95, o, s.fase === "fout" ? i === s.juist : doel === i); g.globalAlpha = 1; } });
      const wx = doel >= 0 ? B * (doel + .5) : b / 2; s.bx = s.bx == null ? wx : s.bx + (wx - s.bx) * .18; let y = V - R - Math.abs(Math.sin(tijd * 4.2)) * R * .9;
      if (s.fase === "gaat") { const f = s.f, H = dy + R * 2.2; y = V - R - (f < .62 ? Math.sin(f / .62 * Math.PI / 2) * H : dy + (H - dy) * Math.cos((f - .62) / .38 * Math.PI / 2)); } else if (s.fase === "goed") y = P - R + om * dy - Math.abs(Math.sin(s.f * 7)) * R * .7 * (1 - om); else if (s.fase === "fout") y = P - R + Math.min(dy, s.f * s.f * dy * 1.8);
      schim(g, s.bx, V + om * dy + 3, R * .9, .25); const pl = Math.max(0, 1 - Math.abs(V - R - y) / (R * .25)) * .12; g.save(); g.translate(s.bx, y + R * pl); g.scale(1 + pl, 1 - pl); bol(g, 0, 0, R, "#ff9fb0", "#d8323a"); g.save(); g.beginPath(); g.arc(0, 0, R * .94, 0, 7); g.clip(); g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(-R, -R * .12, R * 2, R * .24); g.restore(); g.drawImage(s.held, -R * .78, -R * .85, R * 1.56, R * 1.56); g.restore();
      g.font = "800 20px ui-rounded,system-ui,sans-serif"; g.textAlign = "left"; g.fillStyle = hoog > .5 ? "#fff" : "#2b1b4d"; g.fillText(`${s.nr * 10} meter hoog`, 18, h - 16); s.knal = [B * (Math.max(0, s.i) + .5), P];
    } },
  blokken: { n: 3, gaat: .45,
    waar: (s, x) => grens(0, Math.floor(x / (s.b / s.opts.length)), s.opts.length - 1),
    teken(s) {
      const { b, h, g, top, tijd } = s, n = s.opts.length, B = b / n, G = h * .86, M = Math.min(B * .3, (h - top) * .15), K = Math.min(B * .78, (h - top) * .26), Y = top + (h - top) * .26, doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i, loop = s.nr * b * .5 + (s.fase === "goed" ? glad(grens(0, (s.f - .5) * 2, 1)) * b * .5 : 0);
      g.fillStyle = verloop(g, h, "#5fb9f2", "#fff1d6"); g.fillRect(0, 0, b, h); for (let i = 0; i < 5; i++) wolk(g, ((i * b * .37 - loop * .15) % (b * 1.4) + b * 1.4) % (b * 1.4) - b * .15, h * (.2 + i * .17 % .4), 20 + i % 3 * 10);
      heuvels(g, b, h, loop * .3, h * .7, h * .07, .005, "#b5e0b0"); heuvels(g, b, h, loop * .6, h * .79, h * .04, .008, "#86cf80");
      g.fillStyle = "#b06a30"; g.fillRect(0, G, b, h); g.fillStyle = "#935320"; for (let i = 0; i < b / 60 + 2; i++) for (const r of [0, 1]) g.fillRect(((i * 70 + r * 35 - loop) % (b + 140) + b + 140) % (b + 140) - 70, G + 32 + r * 28, 30, 10); g.fillStyle = "#58ad45"; g.fillRect(0, G, b, 18); g.fillStyle = "#83d468"; g.fillRect(0, G, b, 7);
      s.opts.forEach((o, i) => { const x = B * (i + .5), raak = i === s.i && (s.fase === "goed" || s.fase === "fout"), y = Y - (raak ? Math.sin(Math.min(1, s.f * 4) * Math.PI) * M * .4 : 0) - (s.fase === "in" ? (1 - glad(s.f)) * h * .4 : 0), op = s.fase === "goed" && raak, br = K * 1.12, hg = K * .72, licht = s.fase === "fout" ? i === s.juist : doel === i;
        g.globalAlpha = s.fase === "fout" && i !== s.juist ? .45 : 1; g.fillStyle = "#8a4f1c"; g.fillRect(x - br / 2, y - hg / 2 + 8, br, hg); g.fillStyle = op ? "#cfa877" : licht ? "#ffd84f" : "#f3a93c"; g.fillRect(x - br / 2, y - hg / 2, br, hg); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x - br / 2, y - hg / 2, br, 7); g.lineWidth = 4; g.strokeStyle = "#2b1b4d"; g.strokeRect(x - br / 2, y - hg / 2, br, hg + 8); g.fillStyle = "#8a4f1c"; for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(x + p * (br / 2 - 11), y + q * (hg / 2 - 11), 3.5, 0, 7); g.fill(); }
        bord(g, x, y, br * .84, hg * .62, o, licht); g.globalAlpha = 1; if (op) for (let j = 0; j < 3; j++) tekenSter(g, x + (j - 1) * M * .8, y - hg / 2 - Math.sin(Math.min(1, s.f * 1.3) * Math.PI) * M * 1.7 - 14, M * .3); });
      const wx = doel >= 0 ? B * (doel + .5) : b / 2; s.bx = s.bx == null ? wx : s.bx + (wx - s.bx) * .16; const loopt = Math.abs(wx - s.bx) > 4 || s.fase === "goed" && s.f > .5, sp = Y + K * .36 + 8 + M * 1.7, f = s.fase === "gaat" ? Math.sin(s.f * Math.PI / 2) : s.fase === "goed" || s.fase === "fout" ? Math.max(0, 1 - Math.pow(s.f * 2.4, 2)) : 0, y = G - (G - sp) * f - (loopt && !f ? Math.abs(Math.sin(tijd * 14)) * M * .12 : 0);
      schim(g, s.bx, G + 6, M * .8 * (1 - f * .4)); g.save(); g.translate(s.bx, y); g.rotate(loopt && !f ? Math.sin(tijd * 14) * .08 : 0); g.drawImage(s.held, -M, -M * 1.83, M * 2, M * 2); g.restore(); s.knal = [B * (Math.max(0, s.i) + .5), Y - K * .4];
    } },
  lijn: { n: 1, gaat: .9,
    vak: s => [s.b * .08, s.b * .92, s.h * .82], // begin, eind en hoogte van de lijn
    waar(s, x) { const [a, z] = this.vak(s); s.px = grens(a, x, z); return 0; },
    oordeel(s) { const [a, z] = this.vak(s), w = (s.px - a) / (z - a) * s.q.lijn, marge = s.q.lijn === 20 ? 1.2 : s.q.lijn * .07; s.gelegd = w; return Math.abs(w - s.q.ans) <= marge; },
    nieuw(s) { s.px = s.sx = null; },
    teken(s) {
      const { b, h, g, top, tijd, q } = s, [a, z, Y] = this.vak(s), M = Math.min(b * .085, (h - top) * .12, 62), na = s.fase === "goed" || s.fase === "fout";
      g.fillStyle = verloop(g, h, "#4fb3f0", "#eaf9ff"); g.fillRect(0, 0, b, h); bol(g, b * .88, h * .14, 44, "#fffbe0", "#ffe58a"); for (let i = 0; i < 5; i++) wolk(g, (i * b * .27 + tijd * 9) % (b * 1.2) - b * .1, h * (.16 + i * .19 % .45), 18 + i % 3 * 10, "rgba(255,255,255,.8)");
      heuvels(g, b, h, 60, Y - h * .05, h * .03, .006, "#a9d98f"); g.fillStyle = "#6cb653"; g.fillRect(0, Y, b, h); g.fillStyle = "#8bd674"; g.fillRect(0, Y, b, 8);
      g.fillStyle = "#2b1b4d"; g.fillRect(a, Y + 10, z - a, 8); const delen = q.lijn === 20 ? 20 : 10;
      for (let i = 0; i <= delen; i++) { const x = a + (z - a) * i / delen, groot = i === 0 || i === delen || i === delen / 2; if (groot || q.lijn === 20 && i % 5 === 0) g.fillRect(x - 3, Y + 2, 6, 24); else if (q.lijn === 20) g.fillRect(x - 1.5, Y + 8, 3, 12); }
      bord(g, a + 6, Y + h * .09, 90, 40, "0"); bord(g, z - 10, Y + h * .09, 110, 40, nl(q.lijn));
      const wil = s.px == null ? b / 2 : s.px; s.sx = s.sx == null ? wil : s.sx + (wil - s.sx) * .2; const hang = top + M * 2.4 + 10 + Math.sin(tijd * 2) * 6, f = s.fase === "gaat" ? s.f : na ? 1 : 0, y = hang + (Y - M * .75 - hang) * f, sw = na ? 0 : Math.sin(tijd * 2.2) * .07;
      if (s.fase === "kies" && s.mik >= 0) { g.setLineDash([3, 12]); g.lineWidth = 5; g.lineCap = "round"; g.strokeStyle = "rgba(43,27,77,.4)"; g.beginPath(); g.moveTo(s.sx, y + M); g.lineTo(s.sx, Y); g.stroke(); g.setLineDash([]); }
      if (na) { const x = a + (z - a) * q.ans / q.lijn, u = glad(Math.min(1, s.f * 2)); g.fillStyle = "#2b1b4d"; g.fillRect(x - 3, Y - 70 * u, 6, 70 * u + 12); g.fillStyle = "#e0383e"; g.beginPath(); g.moveTo(x, Y - 72 * u); g.lineTo(x + 40, Y - 58 * u); g.lineTo(x, Y - 44 * u); g.fill(); bord(g, grens(70, x, b - 70), Y + h * .09, 130, 44, q.t, true); }
      schim(g, s.sx, Y + 8, M * (.5 + f * .4)); g.save(); g.translate(s.sx, y); g.rotate(sw); if (!na) { g.strokeStyle = "#2b1b4d"; g.lineWidth = 2.5; for (const i of [-1, -.35, .35, 1]) { g.beginPath(); g.moveTo(i * M * 1.25, -M * 1.35); g.lineTo(i * M * .3, -M * .3); g.stroke(); } for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#fff" : "#e0383e"; g.beginPath(); g.moveTo(0, -M * 2.6); g.quadraticCurveTo((i - 2.5) * M * .62, -M * 2.5, (i - 2.5) * M * .52, -M * 1.3); g.quadraticCurveTo((i - 2) * M * .52, -M * 1.5, (i - 1.5) * M * .52, -M * 1.3); g.quadraticCurveTo((i - 1.5) * M * .62, -M * 2.5, 0, -M * 2.6); g.fill(); } }
      g.drawImage(s.held, -M, -M * 1.05 - (s.fase === "goed" ? Math.abs(Math.sin(s.f * 9)) * M * .4 : 0), M * 2, M * 2); g.restore(); s.knal = [s.sx, Y - M];
    } },
  ringen: { n: 3, gaat: .7,
    waar: (s, x) => grens(0, Math.floor(x / (s.b / s.opts.length)), s.opts.length - 1),
    teken(s) {
      const { b, h, g, top, tijd } = s, n = s.opts.length, B = b / n, H = top + (h - top) * .42, R = Math.min(B * .38, (h - top) * .2), P = Math.min(b * .13, (h - top) * .13), doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i, wx = doel >= 0 ? B * (doel + .5) : b / 2; s.bx = s.bx == null ? wx : s.bx + (wx - s.bx) * .13; const kantel = grens(-.4, (wx - s.bx) / b * 1.6, .4);
      g.save(); g.translate(b / 2, h / 2); g.rotate(-kantel * .25); g.scale(1.15, 1.15); g.translate(-b / 2, -h / 2); g.fillStyle = verloop(g, H, "#2f8fe4", "#e4f5ff"); g.fillRect(-b, -h, b * 3, H + h); const v = g.createLinearGradient(0, H, 0, h); v.addColorStop(0, "#b7df9a"); v.addColorStop(1, "#4c9a3c"); g.fillStyle = v; g.fillRect(-b, H, b * 3, h * 2);
      for (let i = 0; i < 5; i++) wolk(g, (i * b * .3 + tijd * 6) % (b * 1.3) - b * .15, top * .6 + i * 37 % (H - top * .6) * .7, 14 + i % 3 * 9, "rgba(255,255,255,.85)");
      g.fillStyle = "#93b9cf"; g.beginPath(); g.moveTo(-b, H); for (let i = -8; i < 18; i++) g.lineTo((i + .5) * b * .1 - (s.bx - b / 2) * .15, H - (i % 2 ? h * .03 : h * .08)); g.lineTo(b * 2, H); g.fill();
      const v2 = s.fase === "gaat" || s.fase === "goed" ? 9 : 3; s.weg = (s.weg || 0) + v2 / 60; g.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 10; i++) { const a = i * 2 - s.weg % 2 + .4; if (a < .35) continue; const y1 = H + h * .5 / a, y2 = H + h * .5 / (a + 1); g.fillRect(-b, y2, b * 3, y1 - y2); } g.restore();
      const teken = (o, i) => { const mij = i === s.i, d = mij && s.fase === "gaat" ? glad(s.f) : mij && s.fase === "goed" ? 1 + s.f * 1.6 : 0, sch = (s.fase === "in" ? .2 + .8 * glad(s.f) : 1) * (1 + d * 1.1), x0 = B * (i + .5), x = x0, y = H + Math.sin(tijd * 1.8 + i * 2) * 6 + d * R * .5, r = R * sch; g.globalAlpha = s.fase === "goed" ? mij ? Math.max(0, 1 - s.f * 1.6) : Math.max(0, 1 - s.f * 2) : s.fase === "fout" && i !== s.juist ? .35 : 1;
        for (const [k, l] of [["#2b1b4d", .24], [doel === i ? "#ffc928" : "#ff8a3c", .16], ["rgba(255,255,255,.55)", .04]]) { g.strokeStyle = k; g.lineWidth = r * l; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } if (!(mij && s.fase === "goed")) bord(g, x, y, r * 1.7, r * .72, o, s.fase === "fout" ? i === s.juist : doel === i); g.globalAlpha = 1; };
      s.opts.forEach(teken); const f = s.fase === "gaat" ? glad(s.f) : s.fase === "goed" ? 1 - glad(s.f) : s.fase === "fout" ? Math.max(0, 1 - s.f * 2) : 0, py = h - P * 1.5 + (H + R * .6 - h + P * 1.5) * f, k = 1 - f * .35;
      schim(g, s.bx, h - P * .25, P * 1.3 * k, .2); g.save(); g.translate(s.bx, py + Math.sin(tijd * 2.4) * 4); g.rotate(kantel + (s.fase === "fout" ? Math.sin(s.f * 22) * .2 : 0)); g.scale(k, k); g.fillStyle = "#b3262c"; g.beginPath(); g.ellipse(0, P * .27, P * 1.8, P * .17, 0, 0, 7); g.fill(); g.fillStyle = "#e0383e"; g.beginPath(); g.ellipse(0, P * .22, P * 1.75, P * .1, 0, 0, 7); g.fill(); bol(g, 0, P * .2, P * .52, "#ff8b80", "#d0303a"); g.drawImage(s.held, -P * .72, -P * 1.12, P * 1.44, P * 1.44); g.fillStyle = "#d8343b"; g.beginPath(); g.arc(0, P * .38, P * .5, -.15, Math.PI + .15); g.fill(); g.fillStyle = "#ffc928"; g.fillRect(-P * .62, P * .3, P * 1.24, P * .1); g.fillStyle = "#b3262c"; g.fillRect(-P * .6, P * .68, P * 1.2, P * .13); g.fillStyle = "#1f6fe0"; g.fillRect(-P * .08, P * .34, P * .16, P * .5); g.restore();
      s.knal = [B * (Math.max(0, s.i) + .5), H];
    } },
  // Watergevecht tegen het monster van dit level: elk goed antwoord spuit het verder van de steiger, bij het laatste valt het in het water.
  water: { n: 3, gaat: .5,
    waar: (s, x) => grens(0, Math.floor(x / (s.b / s.opts.length)), s.opts.length - 1),
    teken(s) {
      const { b, h, g, top, tijd } = s, n = s.opts.length, B = b / n, KY = h - Math.min(h * .13, 86), G = KY - Math.min(h * .12, 74), R = Math.min((G - top) * .4, b * .12), doel = s.fase === "kies" || s.fase === "in" ? s.mik : s.i, rand = b * .84, goed = s.fase === "goed", fout = s.fase === "fout";
      const f = goed ? glad(Math.min(1, s.f * 1.5)) : 0, stap = (rand - b * .42) / s.n, mx = b * .42 + stap * (s.nr + (goed ? f : 0)) + R * .2, laatste = goed && s.nr + 1 >= s.n, val = laatste ? Math.max(0, s.f - .45) / .55 : 0, X = b * .13, sx = X + R * 1.12, sy = G - R * .82;
      g.fillStyle = verloop(g, h, "#7fd3f5", "#effbff"); g.fillRect(0, 0, b, h); bol(g, b * .9, top + R * .4, R * .32, "#fffbe0", "#ffe58a"); for (let i = 0; i < 4; i++) wolk(g, (i * b * .33 + tijd * 8) % (b * 1.3) - b * .1, top + (G - top) * (.1 + i * .13 % .3), 16 + i % 3 * 9);
      heuvels(g, b, h, 60, G - R * .5, h * .03, .006, "#b5dfa0"); g.fillStyle = verloop(g, h, "#4fb4ee", "#0b5c9a"); g.fillRect(0, G + R * .28, b, h); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= b; i += 14) { const y = G + R * .3 + Math.sin(i * .04 + tijd * 3) * 4; i ? g.lineTo(i, y) : g.moveTo(i, y); } g.stroke();
      g.fillStyle = "#8a4f20"; for (let i = 0; i < 5; i++) g.fillRect(rand * (i + .4) / 5, G, 14, h); g.fillStyle = "#c98537"; g.fillRect(0, G, rand + R * .1, R * .2); g.fillStyle = "#a8642c"; for (let i = 0; i < 14; i++) g.fillRect((rand + R * .1) * i / 14, G, 3, R * .2);
      // het monster
      const vij = s.plaat(s.foe == null ? 5 : s.foe), nat = goed ? Math.sin(s.f * 40) * R * .06 : 0, boos = fout && s.f < .7 ? Math.sin(s.f * 30) * .06 : 0; schim(g, mx, G + 5, R * .8 * (1 - val), .2);
      g.save(); g.translate(mx + nat + val * R * 1.3, G - R * .9 - (laatste ? Math.sin(Math.min(1, val * 1.2) * Math.PI) * R * .9 - val * R * 3 : 0)); g.rotate(goed ? .12 * Math.sin(s.f * Math.PI) + val * 5 : boos); g.drawImage(vij, -R, -R, R * 2, R * 2); g.restore();
      // jij, met de slang vanaf de gekozen kraan
      const kx = doel >= 0 ? B * (doel + .5) : X; g.lineWidth = R * .2; g.lineCap = "round"; g.strokeStyle = "#7d1d28"; g.beginPath(); g.moveTo(kx, KY - 20); g.bezierCurveTo(kx, G + R * .5, X - R * .2, G + R * .7, X - R * .1, G - R * .5); g.stroke(); g.lineWidth = R * .13; g.strokeStyle = "#e0383e"; g.stroke();
      const spr = goed ? Math.abs(Math.sin(s.f * 8)) * R * .18 : 0; schim(g, X, G + 5, R * .85, .2); g.drawImage(s.held, X - R, G - R * 1.9 - spr, R * 2, R * 2); g.lineWidth = R * .3; g.strokeStyle = "#2b1b4d"; g.beginPath(); g.moveTo(X + R * .4, sy + R * .24); g.lineTo(sx, sy); g.stroke(); g.lineWidth = R * .2; g.strokeStyle = "#ffc928"; g.stroke();
      const straal = (x0, y0, x1, y1, d, p) => { const c = Math.min(y0, y1) - R * .55, k = [x0 + (x1 - x0) * p, 0]; for (const [w, kl] of [[d, "#2f9be0"], [d * .5, "#c2ecff"]]) { g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = kl; g.beginPath(); for (let i = 0; i <= 14; i++) { const q = p * i / 14, x = x0 + (x1 - x0) * q, y = (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * c + q * q * y1; i ? g.lineTo(x, y) : g.moveTo(x, y); k[1] = y; } g.stroke(); } return k; };
      const spat = (x, y, n) => { g.fillStyle = "#4fb4ee"; for (let i = 0; i < n; i++) { const a = i * 2.4 + tijd * 9, r = R * (.25 + (i * .37 + tijd * 3) % 1 * .75); g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, R * (.05 + i % 3 * .025), 0, 7); g.fill(); } };
      if (s.fase === "gaat") { if (s.i === s.juist) straal(sx, sy, mx - R * .5, G - R, R * .32, glad(s.f)); else { g.fillStyle = "#4fb4ee"; for (let i = 0; i < 4; i++) { const q = (s.f * 2 + i / 4) % 1; g.beginPath(); g.arc(sx + q * R * .3, sy + q * q * R * .8, R * .07, 0, 7); g.fill(); } } }
      else if (goed && !val) { straal(sx, sy, mx - R * .5, G - R, R * (.5 - s.f * .2), 1); spat(mx - R * .5, G - R, 16); }
      else if (fout && s.f < .75) { straal(mx - R * .6, G - R * .7, X + R * .3, G - R * 1.2, R * .3, Math.min(1, s.f * 4)); if (s.f > .25) spat(X + R * .2, G - R * 1.2, 14); }
      if (val > .75) spat(mx + R * 1.4, G + R * .4, 20);
      // de kranen met de antwoorden
      s.opts.forEach((o, i) => { const x = B * (i + .5), aan = s.fase === "fout" ? i === s.juist : doel === i, bh = Math.min(66, h - KY + 4), bw = Math.min(B * .88, 260); g.globalAlpha = (fout && i !== s.juist ? .45 : 1) * (s.fase === "in" ? glad(s.f) : 1); g.fillStyle = aan ? "#e0383e" : "#7d6f9c"; g.fillRect(x - 9, KY - 26, 18, 30); g.save(); g.translate(x, KY - 28); g.rotate(aan ? s.tijd * 5 : 0); g.fillRect(-20, -4, 40, 8); g.fillRect(-4, -12, 8, 24); g.restore(); bord(g, x, KY + bh * .3, bw, bh * .92, o, aan); g.globalAlpha = 1; });
      s.knal = [mx, G - R];
    } }
};
// Start een leerspel in el. o = {svg, plaat, toon, n, top(), klaar op antwoord: kies(label) => goed?}. Geeft {vraag(labels, juist, nr), stop()}.
function startLes(id, el, o) {
  const c = el.querySelector("canvas"), g = c.getContext("2d"), L = LESSPEL[id], b = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = b * dpr; c.height = h * dpr; g.scale(dpr, dpr); const held = beeldVan(o.svg), album = {};
  const s = { b, h, g, held, plaat: n => { const i = album[n] = album[n] || beeldVan(o.plaat(n)); return i.complete && i.naturalWidth ? i : held; }, top: 0, opts: [], mik: -1, fase: "leeg", i: -1, juist: -1, f: 0, tijd: 0, nr: 0, n: o.n, foe: o.foe };
  let uit = false, vorig = 0, duurF = 1, vast = false, vonk = []; const zet = (fase, d) => { s.fase = fase; duurF = d; s.f = 0; };
  aanraak(c, (n, x, y) => {
    if (uit || s.fase !== "kies" && s.fase !== "in") return; s.x = x; s.y = y;
    if (n === "op") { if (vast && s.fase === "kies" && s.mik >= 0) { s.i = s.mik; if (L.oordeel) s.juist = L.oordeel(s) ? 0 : 9; zet("gaat", L.gaat); o.toon([[300, 0, .08], [460, .07, .12]]); } vast = false; return; }
    if (n === "neer") vast = true; if (!vast) return; const m = y < s.top - 10 ? -1 : L.waar(s, x, y); if (m !== s.mik && m >= 0) o.toon([[520 + m * 60, 0, .05]]); s.mik = m;
  });
  const frame = nu => {
    if (uit || !document.contains(c)) { uit = true; return; }
    if (verkeerd()) { vorig = 0; return requestAnimationFrame(frame); }
    const dt = Math.min(.04, (nu - (vorig || nu)) / 1000); vorig = nu; s.tijd += dt; s.f = Math.min(1, s.f + dt / duurF);
    if (s.opts.length) {
      if (L.stap) L.stap(s, dt);
      if (s.f >= 1) {
        if (s.fase === "in") zet("kies", 1);
        else if (s.fase === "gaat") { const goed = s.i === s.juist; zet(goed ? "goed" : "fout", goed ? 1.05 : .9); if (goed) for (let i = 0; i < 22; i++) vonk.push({ x: s.knal[0], y: s.knal[1], vx: (Math.random() - .5) * 520, vy: -Math.random() * 480, r: 6 + Math.random() * 9, t: 1 }); o.kies(L.oordeel && !goed ? null : s.opts[s.i]); }
        else if (s.fase === "goed") { s.fase = "rust"; o.verder(); } else if (s.fase === "fout") { s.f = .999; if (!s.gemeld) { s.gemeld = 1; o.uitleg(); } }
      }
      if (s.fase !== "rust" && held.complete && held.naturalWidth) { g.globalAlpha = 1; L.teken(s); vonk = vonk.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.t -= dt; if (p.t > 0) { g.globalAlpha = Math.min(1, p.t * 2); tekenSter(g, p.x, p.y, p.r); g.globalAlpha = 1; } return p.t > 0; }); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return { vraag(opts, juist, nr, q) { s.q = q; s.top = o.top(); s.opts = opts; s.juist = opts.indexOf(juist); s.nr = nr; s.mik = -1; s.i = -1; s.gemeld = 0; vast = false; if (L.nieuw) L.nieuw(s); zet("in", .5); }, stop() { uit = true; }, s };
}
