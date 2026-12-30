"use strict";
// Drie extra spellen voor de Speelhal: Knikkerbaan (bal op een zwevende baan), Slangenstrijd en de ouderwetse Snake. Zelfde afspraken als in spelletjes.js.
Object.assign(SPEL, {
  rol(w) {
    // De baan is een rij punten in 3D, steeds 1 stap uit elkaar. u is hoe ver de bal van het midden ligt, s hoe ver hij is.
    const { b, h, g } = w, m = Math.min(b, h), F = m * (b > h ? .95 : .82), HOR = h * .3, ZW = 15, R = .62, P = [], EER = 2.1;
    let kop = 0, px = 0, py = 0, pz = 0, vorigK = 0, eerst = 0, s = 6, u = 0, du = 0, y = 0, vy = 0, v = 6, los = false, val = 0, au = 0, t = 0, vast = null, rol = 0, gas = 0, gelijk = 0, munten = 0, blij = [], roep = null, zwak = false, dtg = .016, magneet = 0, th = 0, land = 0;
    // Bij elke poort begint een nieuwe wereld. l = lucht (vier kleuren), p = plank licht/donker, r = rand, z = zijkant, n = nerf, h = hek
    const volgende = reis([1, 2, 3, 4]), LAND = [
      { l: ["#1c9fe0", "#8bdcf8", "#d9f5ff", "#a7dcf4"], p: ["#eeb878", "#e8ae6b"], r: "#b9793c", z: ["#1c6f9f", "#2380b3", "#17608b"], n: "150,92,40", h: ["#ffc928", "#3a2d55"], st: "120,186,222" },
      { t: "Nacht!", l: ["#0d0a35", "#2c2272", "#5a3f9e", "#2a1f63"], p: ["#3c3f8f", "#343781"], r: "#4dffd2", z: ["#1f1d55", "#292668", "#17154a"], n: "120,255,220", h: ["#ff5fd2", "#4dffd2"], st: "90,70,170" },
      { t: "Snoepland!", l: ["#ff9ecb", "#ffc9e2", "#fff1d6", "#ffd6ea"], p: ["#fff4f8", "#ffd3e6"], r: "#ff6fa8", z: ["#c94f8f", "#dd62a2", "#b0407b"], n: "255,120,170", h: ["#ffffff", "#ff4f7f"], st: "255,150,200" },
      { t: "IJsland!", l: ["#5aa9e6", "#bfe4fa", "#f4fbff", "#d3ecfa"], p: ["#dff4ff", "#c5e8fa"], r: "#7cc0e6", z: ["#4a8fc0", "#5aa3d4", "#3d7dab"], n: "90,160,210", h: ["#ffffff", "#2378d8"], st: "150,200,235" },
      { t: "Lava!", l: ["#3c0f26", "#a8323a", "#ff9a4a", "#ff6a2a"], p: ["#6d5563", "#5d4854"], r: "#ff8a1f", z: ["#3a2530", "#472e3b", "#2c1b25"], n: "255,150,60", h: ["#ffc928", "#c22d33"], st: "90,30,50" }];
    const punt = o => { const k = vorigK += (o.k - vorigK) * .3; kop += k; px += Math.sin(kop); pz += Math.cos(kop); py += o.hel || 0; const q = Object.assign({ w: EER, rail: 1, d: [], th }, o, { x: px, y: py, z: pz, kop, kr: k }), l = P[P.length - 1]; if (l && !l.gat && !q.gat) q.w = l.w + Math.max(-.16, Math.min(.16, q.w - l.w)); P.push(q); }; // breedte verandert geleidelijk
    const rij = (n, o, d) => { for (let i = 0; i < n; i++) punt(Object.assign({ k: 0, hel: -.05 }, typeof o === "function" ? o(i) : o, { d: d ? d(i) || [] : [] })); };
    const munt = q => ({ s: "m", u: q });
    const soorten = reis(["bocht", "slinger", "schans", "kegels", "snel", "spring", w.n > 2 ? "paal" : "slinger", "smal"]); // elk soort stuk komt voor voordat er een terugkomt
    let nr = 0; const stuk = () => {
      nr++; const z = Math.random() < .5 ? -1 : 1, open = w.n > 4 && nr % 3 === 0 ? 0 : 1, kz = nr % 4 === 0 ? "poort" : nr < 2 ? "bocht" : soorten();
      if (kz === "bocht") rij(24, i => ({ k: z * .085 * Math.sin(Math.PI * (i + 1) / 25), rail: open }), i => i % 2 && i > 3 && i < 20 ? [munt(z * .9)] : 0);
      else if (kz === "slinger") rij(38, i => ({ k: .12 * z * Math.sin(i / 38 * Math.PI * 4), rail: open }), i => i % 3 === 1 ? [munt(-z * Math.sin(i / 38 * Math.PI * 4) * 1.2)] : 0);
      else if (kz === "schans") { rij(5, { hel: 0 }); rij(5, i => ({ hel: .16 + i * .07, rail: 0, sch: 1 })); rij(5, i => ({ hel: -.2, gat: 1, rail: 0 }), i => [{ s: "m", u: 0, hoog: 1.6 }]); rij(10, { hel: -.12, w: 2.7 }); }
      else if (kz === "snel") rij(22, { hel: -.12 }, i => i === 3 ? [{ s: "g", u: 0 }] : i > 6 && i % 2 ? [munt(Math.sin(i * .5) * 1.1)] : 0);
      else if (kz === "paal") rij(26, i => ({ k: .03 * z, rail: open }), i => i % 9 === 6 ? [{ s: "p", u: 0, f: i, sn: 1.2 + w.n * .12 }] : i % 9 === 2 ? [munt(i % 2 ? 1 : -1)] : 0);
      else if (kz === "smal") { rij(4, i => ({ w: EER - i * .22, rail: 0 })); rij(14, i => ({ k: .05 * Math.sin(i * .7) * z, w: 1.25, rail: 0 }), i => i % 2 ? [munt(0)] : 0); rij(4, i => ({ w: 1.25 + i * .22, rail: 0 })); }
      else if (kz === "kegels") rij(20, { hel: -.08 }, i => i > 6 && i < 11 ? Array.from({ length: i - 6 }, (_, j) => ({ s: "k", u: (j - (i - 7) / 2) * .85 })) : i === 16 ? [munt(-1), munt(1)] : 0);
      else if (kz === "spring") rij(24, { hel: -.03, w: 2.5 }, i => { if (i === 4) return [{ s: "v", u: 0 }]; const q = (i - 4.5) / 12; return q > .05 && q < 1 ? [{ s: "m", u: 0, hoog: 14.4 * q * (1 - q) }] : 0; });
      else { rij(6, {}); th = volgende(); rij(6, {}, i => i === 0 ? [{ s: "f", u: 0 }] : i === 5 ? [{ s: "b", u: 0 }] : 0); }
      rij(5, {}); };
    rij(18, { hel: 0 }); const vul = () => { while (P.length < s - eerst + 90) stuk(); while (s - eerst > 14) { P.shift(); eerst++; } };
    vul(); const bij = q => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(q - eerst))), f = Math.max(0, Math.min(1, q - eerst - i)), a = P[i], c = P[i + 1], M = (x, z) => x + (z - x) * f; return { x: M(a.x, c.x), y: M(a.y, c.y), z: M(a.z, c.z), kop: M(a.kop, c.kop), w: M(a.w, c.w), gat: a.gat, rail: a.rail, kr: a.kr, hel: c.y - a.y }; };
    let cam = bij(s); y = cam.y;
    const terugzet = () => { let i = Math.floor(s - eerst); while (P[i] && (P[i].gat || P[i].sch || !P[i].rail || P[i + 1] && P[i + 1].gat)) { i++; if (i > P.length - 6) stuk(); } s = i + eerst + .5; u = du = 0; vast = null; y = bij(s).y + 2; vy = 0; v = 5; los = true; val = 0; au = 1.6; w.scoor(-2); };
    const wolk2 = Array.from({ length: 9 }, (_, i) => [i * 1.9, .02 + i * .37 % .5, .5 + i * .23 % .7]), toren = Array.from({ length: 22 }, (_, i) => [i * .92 + i % 3 * .16, .1 + i * .29 % .22, .05 + i * .17 % .07]);
    return {
      get land() { return land; }, get val() { return val; }, zet(a) { du = a; }, get volgt() { const i = Math.floor(s - eerst) + 3; for (let j = i; j < i + 4; j++) { const d = P[j] && P[j].d.find(q => !q.weg && q.s !== "p"); if (d) return d.u; } return 0; }, // voor de test
      neer(a) { vast = [a, du]; }, beweeg(a) { if (vast) du = Math.max(-3.4, Math.min(3.4, vast[1] + (a - vast[0]) / m * 7.5)); }, op() { vast = null; },
      stap(dt) {
        t += dt; dtg += (dt - dtg) * .03; if (dtg > .027 && t > 1.5) zwak = true; au -= dt; gas = Math.max(0, gas - dt); magneet -= dt; vul(); const wil = (7.4 + w.n * .45 + Math.min(3, t * .05)) * (gas ? 1.55 : 1); v += (wil - v) * Math.min(1, dt * 1.8);
        const o = bij(s), hel0 = o.hel; if (!val) { s += v * dt; rol += v * dt / R; } const c = bij(s), dr = -c.kr * v * (los ? 0 : 1.15) * dt; du += dr; if (vast) vast[1] += dr; u += (du - u) * Math.min(1, dt * 11);
        const rand = c.w - .3; if (c.rail && !los && Math.abs(u) > rand) { const z = Math.sign(u); u = z * rand; if (Math.abs(du) > rand + .5) du = z * (rand + .5); if (gelijk <= 0) { gelijk = .35; w.toon([[190, 0, .05]], "square"); } } gelijk -= dt;
        if (val) { val += dt; vy -= ZW * dt; y += vy * dt; if (val > 1) terugzet(); }
        else if (los) { vy -= ZW * dt; y += vy * dt; if (!c.gat && y <= c.y && y > c.y - 1.1 && Math.abs(u) < c.w + .25) { los = false; y = c.y; if (vy < -4) w.toon([[120, 0, .08]]); vy = 0; } else if (y < c.y - 1.2) { val = .01; w.toon([[400, 0, .12], [250, .12, .15], [130, .26, .3]], "sine"); } }
        else if (c.gat) { los = true; vy = Math.max(4.6, hel0 * v * 1.05); w.toon([[330, 0, .08], [500, .07, .1], [700, .15, .12]]); }
        else { y = c.y; if (!c.rail && Math.abs(u) > c.w + .12) { val = .01; vy = 0; w.toon([[400, 0, .12], [250, .12, .15], [130, .26, .3]], "sine"); } }
        if (!val) for (let i = Math.max(0, Math.floor(s - eerst) - 1); i < s - eerst + 1.2; i++) for (const d of P[i].d) { if (d.s === "k" && d.weg) { d.weg += dt; continue; } if (d.weg) continue; const uu = d.s === "p" ? Math.sin(t * d.sn + d.f) * 1.3 : d.u, a = Math.hypot(i + eerst - s, uu - u);
          if (d.s === "m" && a < (magneet > 0 ? 3.4 : 1.05) && Math.abs(y - P[i].y - (d.hoog || 0)) < 1.9) { d.weg = 1; munten++; w.scoor(1); blij.push({ t: 0, u }); w.toon([[880 + munten % 5 * 90, 0, .06], [1320 + munten % 5 * 90, .05, .08]]); }
          else if (d.s === "g" && !los && a < 1.5) { d.weg = 1; gas = 1.8; w.toon([[300, 0, .1], [600, .08, .1], [900, .16, .16]], "sawtooth"); }
          else if (d.s === "k" && !los && a < .95) { d.weg = .01; d.kant = uu < u ? -1 : 1; w.scoor(1); w.toon([[500 + Math.random() * 300, 0, .06]], "square"); }
          else if (d.s === "v" && !los && Math.abs(i + eerst - s) < .9 && Math.abs(u) < 1.6) { d.weg = .01; vy = ZW * 6 / v; vy = Math.min(9.5, Math.max(6, vy)); los = true; y += .1; w.toon([[300, 0, .08], [600, .07, .1], [900, .15, .14]]); }
          else if (d.s === "b" && a < 1.3) { d.weg = 1; magneet = 9; w.toon([[523, 0, .08], [784, .08, .08], [1175, .16, .2]]); }
          else if (d.s === "f" && Math.abs(i + eerst - s) < .8) { d.weg = 1; land = P[i].th; w.scoor(5); roep = [1.6, LAND[land].t]; w.toon([[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .25]]); }
          else if (d.s === "p" && a < .95 && au <= 0 && !los) { au = 1.2; v = -4.5; gas = 0; w.scoor(-1); w.toon([[150, 0, .2]], "sawtooth"); } }
        blij = blij.filter(q => (q.t += dt) < .5); if (roep) { roep[0] -= dt; if (roep[0] <= 0) roep = null; }
        const kijk = bij(s + 2.2), n = Math.min(1, dt * 5); cam.kop += (kijk.kop - cam.kop) * n; const cy = val ? cam.y : c.y; cam.y += (cy - cam.y) * Math.min(1, dt * (val ? 0 : 7));
      },
      teken() {
        const o = bij(s), S = Math.sin(cam.kop), C = Math.cos(cam.kop), AF = b > h ? 5.6 : 6.6, KX = o.x - S * AF, KZ = o.z - C * AF, KY = cam.y + 3.5;
        const pr = (x, yy, z) => { const dx = x - KX, dz = z - KZ, d = dx * S + dz * C; if (d < .55) return null; const f = F / d; return [b / 2 + (dx * C - dz * S) * f, HOR + (KY - yy) * f, f, d]; };
        const opB = (p, a, hy) => pr(p.x + Math.cos(p.kop) * a, p.y + hy, p.z - Math.sin(p.kop) * a);
        const lucht = g.createLinearGradient(0, 0, 0, h); const Q = LAND[land]; [0, .36, .6, 1].forEach((q, i) => lucht.addColorStop(q, Q.l[i])); g.fillStyle = lucht; g.fillRect(0, 0, b, h); if (land === 1) sterrenlucht(g, b, h, cam.kop * F * 5);
        const rond = a => { a = (a - cam.kop) % 20; if (a < -10) a += 20; if (a > 10) a -= 20; return b / 2 + a * F * .55; }; // stad en wolken draaien mee met de bocht
        for (const [a, hg, br] of toren) { const x = rond(a), W = br * m * 1.5, Y = HOR + h * .16 - hg * h * .95, v2 = g.createLinearGradient(0, Y, 0, HOR + h * .34); if (x < -W * 2 || x > b + W * 2) continue; v2.addColorStop(0, `rgba(${Q.st},.85)`); v2.addColorStop(1, `rgba(${Q.st},0)`); g.fillStyle = v2; g.fillRect(x - W / 2, Y, W, h * .34 + hg * h); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(x - W / 2, Y, W * .28, h * .2); g.fillStyle = land === 1 ? "rgba(255,226,122,.8)" : "rgba(255,255,255,.3)"; for (let i = 0; i < 4; i++) g.fillRect(x - W * .1, Y + W * (.3 + i * .5), W * .45, W * .16); }
        for (const [a, hg, r] of wolk2) { const x = rond(a), y2 = hg < .28 ? hg * HOR * 2.4 : HOR + h * hg, q = m * .055 * r; g.fillStyle = land === 1 || land === 4 ? `rgba(255,255,255,.14)` : `rgba(255,255,255,${hg < .28 ? .9 : .6})`; g.beginPath(); g.arc(x - q, y2, q * .7, 0, 7); g.arc(x, y2 - q * .35, q, 0, 7); g.arc(x + q, y2, q * .75, 0, 7); g.fill(); }
        const vlak = (kl, a, c, d, e) => { g.fillStyle = kl; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineTo(e[0], e[1]); g.fill(); };
        const bal = () => {
          const c = Math.cos(o.kop), z = Math.sin(o.kop), p = pr(o.x + c * u, y + R, o.z - z * u); if (!p) return; const r = R * p[2], x = p[0], Y = p[1];
          if (!val && !o.gat) { const q = pr(o.x + c * u, o.y, o.z - z * u); if (q) { const af = Math.min(1, Math.max(0, y - o.y) / 3); g.fillStyle = `rgba(43,27,77,${.34 - af * .2})`; g.beginPath(); g.ellipse(q[0], q[1] + r * .05, r * (1 - af * .3), r * .3, 0, 0, 7); g.fill(); } }
          if (magneet > 0) { g.strokeStyle = `rgba(255,255,255,${.5 + Math.sin(t * 9) * .3})`; g.lineWidth = r * .08; g.beginPath(); g.arc(x, Y, r * (1.2 + t * 1.5 % .6), 0, 7); g.stroke(); }
          if (gas > 0) { g.fillStyle = `rgba(150,255,90,${.35 + Math.sin(t * 30) * .1})`; g.beginPath(); g.arc(x, Y, r * 1.3, 0, 7); g.fill(); }
          if (au > 0 && Math.floor(au * 9) % 2) return;
          const v3 = g.createRadialGradient(x - r * .3, Y - r * .4, r * .1, x, Y, r); v3.addColorStop(0, "#ffffff"); v3.addColorStop(.55, "#d6f4ff"); v3.addColorStop(1, "#5bb6e6"); g.fillStyle = v3; g.beginPath(); g.arc(x, Y, r, 0, 7); g.fill();
          g.save(); g.beginPath(); g.arc(x, Y, r, 0, 7); g.clip(); g.translate(x, Y); g.rotate(Math.max(-.5, Math.min(.5, (du - u) * .5))); // banden rollen over de bal
          for (let i = 0; i < 5; i++) { const a = (rol + i * Math.PI * 2 / 5) % (Math.PI * 2), q = Math.cos(a); if (Math.sin(a) < -.05) continue; g.strokeStyle = i % 5 === 0 ? "#ff5a4f" : "#2378d8"; g.lineWidth = r * .17 * Math.max(.25, Math.sin(a)); g.beginPath(); g.ellipse(0, 0, r * 1.02, Math.abs(q) * r + .1, 0, q > 0 ? Math.PI : 0, q > 0 ? Math.PI * 2 : Math.PI); g.stroke(); }
          g.drawImage(w.held, -r * .74, -r * .78 + Math.abs(Math.sin(rol)) * r * .06, r * 1.48, r * 1.48); g.restore();
          g.strokeStyle = "#2b1b4d"; g.lineWidth = Math.max(2, r * .06); g.beginPath(); g.arc(x, Y, r, 0, 7); g.stroke(); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(x - r * .42, Y - r * .56, r * .24, r * .12, -.6, 0, 7); g.fill();
        };
        const i0 = Math.floor(s - eerst), ver = Math.min(P.length - 2, i0 + (zwak ? 36 : 62)); let balKlaar = false; if (val && y < o.y - .5 && Math.abs(u) > 1) { bal(); balKlaar = true; }
        for (let i = ver; i >= Math.max(0, i0 - 9); i--) {
          const p = P[i], q = P[i + 1], j = i + eerst; g.globalAlpha = Math.min(1, (ver - i) / (zwak ? 9 : 16));
          if (!q.gat && !p.gat) {
            const a = opB(p, -p.w, 0), c = opB(p, p.w, 0), d = opB(q, q.w, 0), e = opB(q, -q.w, 0); if (a && c && d && e) {
              const a2 = opB(p, -p.w, -.85), c2 = opB(p, p.w, -.85), d2 = opB(q, q.w, -.85), e2 = opB(q, -q.w, -.85), K = LAND[p.th], donker = K.z[j % 2];
              if (a2 && e2) vlak(donker, a, e, e2, a2); if (c2 && d2) vlak(donker, c, d, d2, c2); if (i === 0 || P[i - 1].gat) vlak(K.z[2], a, c, c2, a2); if (P[i + 2] && P[i + 2].gat && d2) vlak(K.z[2], e, d, d2, e2);
              const e1 = [e[0], e[1] - .7], d1 = [d[0], d[1] - .7]; vlak(p.sch ? j % 2 ? "#ff9a2e" : "#ffc928" : K.p[j % 4 < 2 ? 0 : 1], a, c, d1, e1);
              const L = (f, br, kl) => { const mm = (x, z, f2) => [x[0] + (z[0] - x[0]) * f2, x[1] + (z[1] - x[1]) * f2]; vlak(kl, mm(a, c, f), mm(a, c, f + br), mm(e1, d1, f + br), mm(e1, d1, f)); };
              if (!p.sch) { L(0, .09, K.r); L(.91, .09, K.r); if (!zwak && i - i0 < 26) for (const f of [.24, .41, .6, .77]) L(f + Math.sin(j * .35 + f * 9) * .012, .012, `rgba(${K.n},.42)`); }
              if (gas > 0 && i <= i0 && i > i0 - 6) L(Math.max(0, .5 + u / p.w / 2 - .13), .26, `rgba(140,255,80,${.5 - (i0 - i) * .08})`);
              if (p.rail) for (const z of [-1, 1]) { const k = opB(p, z * p.w, .42), l = opB(q, z * q.w, .42); if (!k || !l) continue; g.lineCap = "round"; g.strokeStyle = "rgba(43,27,77,.9)"; g.lineWidth = Math.max(2, k[2] * .22); g.beginPath(); g.moveTo(k[0], k[1]); g.lineTo(l[0], l[1]); g.stroke(); g.lineCap = "butt"; g.strokeStyle = K.h[j % 2]; g.lineWidth = Math.max(1.4, k[2] * .17); g.stroke(); if (j % 2) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = k[2] * .04; g.beginPath(); g.moveTo(k[0], k[1] - k[2] * .045); g.lineTo(l[0], l[1] - l[2] * .045); g.stroke(); } }
            }
          }
          for (const d of p.d) { if (d.weg && d.s !== "f" && d.s !== "v" && d.s !== "k") continue;
            if (d.s === "m") { const k = opB(p, d.u, (d.hoog || 0) + .62); if (!k) continue; const r = k[2] * .36, f = Math.abs(Math.cos(t * 3.4 + j * .5)); g.fillStyle = "#8a5a00"; g.beginPath(); g.ellipse(k[0] + r * .1, k[1], Math.max(r * .12, r * f), r, 0, 0, 7); g.fill(); g.fillStyle = "#ffc928"; g.beginPath(); g.ellipse(k[0], k[1], Math.max(r * .1, r * f), r, 0, 0, 7); g.fill(); g.fillStyle = "#ffe88a"; g.beginPath(); g.ellipse(k[0], k[1], r * f * .62, r * .62, 0, 0, 7); g.fill(); }
            else if (d.s === "k") { if (d.weg > .6) continue; const e = d.weg || 0, k = opB(p, d.u + (d.kant || 0) * e * 4, e * 5 - e * e * 6); if (!k) continue; const r = k[2] * .17; g.save(); g.translate(k[0], k[1]); g.rotate(e * 9 * (d.kant || 1)); g.fillStyle = "#fff"; g.strokeStyle = "#2b1b4d"; g.lineWidth = Math.max(1, r * .16); g.beginPath(); g.moveTo(-r * .7, 0); g.bezierCurveTo(-r * 1.9, -r * 2.6, -r * .5, -r * 3.4, -r * .6, -r * 4.4); g.bezierCurveTo(-r * .9, -r * 6, r * .9, -r * 6, r * .6, -r * 4.4); g.bezierCurveTo(r * .5, -r * 3.4, r * 1.9, -r * 2.6, r * .7, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e0383e"; g.fillRect(-r * .6, -r * 4.2, r * 1.2, r * .5); g.restore(); }
            else if (d.s === "v") { const k = opB(p, 0, d.weg ? .1 : .3); if (!k) continue; g.fillStyle = "#2b1b4d"; g.beginPath(); g.ellipse(k[0], k[1] + k[2] * .16, k[2] * 1.5, k[2] * .5, 0, 0, 7); g.fill(); g.fillStyle = "#e0383e"; g.beginPath(); g.ellipse(k[0], k[1], k[2] * 1.5, k[2] * .5, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(k[0], k[1], k[2] * .95, k[2] * .3, 0, 0, 7); g.fill(); }
            else if (d.s === "b") { const k = opB(p, 0, 1); if (k) bolletje(g, k[0], k[1], k[2] * .7, "magneet"); }
            else if (d.s === "g") { for (let n = 0; n < 3; n++) { const p1 = P[i + n], p2 = P[i + n + 1], k = opB(p1, -1, .02), l = opB(p1, 1, .02), z = opB(p2, 0, .02), k2 = opB(p2, -1, .02), l2 = opB(p2, 1, .02), z2 = P[i + n + 2] && opB(P[i + n + 2], 0, .02); if (!k || !z2) continue; g.fillStyle = Math.floor(t * 8 + 3 - n) % 3 ? "#58d63a" : "#c8ff7a"; g.beginPath(); g.moveTo(k[0], k[1]); g.lineTo(z[0], z[1]); g.lineTo(l[0], l[1]); g.lineTo(l2[0], l2[1]); g.lineTo(z2[0], z2[1]); g.lineTo(k2[0], k2[1]); g.fill(); } }
            else if (d.s === "p") { const uu = Math.sin(t * d.sn + d.f) * 1.3, k = opB(p, uu, 0), l = opB(p, uu, 1.7); if (!k || !l) continue; const r = k[2] * .42; g.fillStyle = "rgba(43,27,77,.3)"; g.beginPath(); g.ellipse(k[0], k[1], r * 1.3, r * .4, 0, 0, 7); g.fill(); const H = k[1] - l[1]; for (let n = 0; n < 5; n++) { g.fillStyle = n % 2 ? "#fff" : "#e0383e"; g.fillRect(k[0] - r, k[1] - H * (n + 1) / 5, r * 2, H / 5 + 1); } g.fillStyle = "rgba(43,27,77,.2)"; g.fillRect(k[0] + r * .35, l[1], r * .65, H); g.fillStyle = "#ff7a70"; g.beginPath(); g.ellipse(l[0], l[1], r, r * .35, 0, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = "#2b1b4d"; g.strokeRect(k[0] - r, l[1], r * 2, H); }
            else if (d.s === "f") { const k = opB(p, -p.w - .1, 0), l = opB(p, p.w + .1, 0), z = opB(p, -p.w - .1, 4), z2 = opB(p, p.w + .1, 4); if (!k || !z2) continue; g.lineWidth = k[2] * .3; g.lineCap = "round"; g.strokeStyle = "#7a45c9"; g.beginPath(); g.moveTo(k[0], k[1]); g.lineTo(z[0], z[1]); g.lineTo(z2[0], z2[1]); g.lineTo(l[0], l[1]); g.stroke(); const N = 12, H = k[2] * .45, B = (z2[0] - z[0]) / N; for (let n = 0; n < N * 2; n++) { g.fillStyle = (n + Math.floor(n / N)) % 2 ? "#fff" : "#2b1b4d"; g.fillRect(z[0] + n % N * B, z[1] + (n < N ? 0 : H), B + 1, H + 1); } } }
          if (!balKlaar && i < i0) { g.globalAlpha = 1; bal(); balKlaar = true; }
        }
        g.globalAlpha = 1; for (const q of blij) { const p = pr(o.x + Math.cos(o.kop) * q.u, y + R * 2.4 + q.t * 2, o.z - Math.sin(o.kop) * q.u); if (!p) continue; g.globalAlpha = 1 - q.t * 2; tekenSter(g, p[0], p[1], p[2] * .3); } g.globalAlpha = 1;
        if (gas > 0) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * .52 + t * 3 % .5, r1 = m * (.5 + (t * 2 + i * .3) % .4); g.beginPath(); g.moveTo(b / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1); g.lineTo(b / 2 + Math.cos(a) * r1 * 1.25, h / 2 + Math.sin(a) * r1 * 1.25); g.stroke(); } }
        if (roep) kreet(g, b, h * .24, roep[1]);
      }
    };
  },

  slang(w) {
    // Van bovenaf. Iedere slang heeft een getal: kleiner dan jij mag je eten, groter eet jou.
    const { b, h, g } = w, m = Math.min(b, h), Z = m / 760, VELD = 1500, KL = [["#ff7a70", "#c22d33"], ["#ffb347", "#d06a10"], ["#c79bff", "#7a45c9"], ["#ff9fd0", "#c23a86"], ["#8fd0ff", "#1f6fd0"], ["#ffe066", "#c99a00"]];
    let t = 0, wil = null, vinger0 = null, au = 1.5, hap = [], roep = [], cx = 0, cy = 0, ster = 0, magneet = 0, turbo = 0;
    // Vier landen naast elkaar: gras, strand, sneeuw en snoep. In de bellen zitten krachten.
    const GROND = [["#9bd672", "#8fcc66"], ["#f3dfa6", "#ecd596"], ["#eaf5fd", "#dcecf8"], ["#ffd3e6", "#ffc4dc"]], waar = (x, y) => (x < 0 ? 0 : 1) + (y < 0 ? 0 : 2);
    const dik = q => 17 + Math.min(34, Math.sqrt(q.p) * 3.1), lang = q => Math.round(6 + Math.min(26, Math.sqrt(q.p) * 2.1));
    const maak = (x, y, p, i) => { const q = { x, y, p, a: Math.random() * 6.3, i, spoor: [], kl: KL[i % KL.length], k: 3 + (i * 7) % 40 % 36, t: Math.random() * 3 }; for (let j = 0; j < 260; j++) q.spoor.push([x - Math.cos(q.a) * j * 5, y - Math.sin(q.a) * j * 5]); return q; };
    const ik = maak(0, 0, 5, 1), S = []; ik.kl = ["#8be8a0", "#1c9a50"]; let nr = 0;
    const plek = () => { let x, y, i = 0; do { x = (Math.random() - .5) * VELD * 1.8; y = (Math.random() - .5) * VELD * 1.8; } while (Math.hypot(x - ik.x, y - ik.y) < 620 && ++i < 20); return [x, y]; };
    const bel = [0, 1, 2, 3, 4, 5].map(i => ({ s: ["ster", "magneet", "turbo"][i % 3], x: Math.cos(i * 1.05) * (i < 3 ? 420 : 1000), y: Math.sin(i * 1.05) * (i < 3 ? 420 : 1000) }));
    const nieuw = () => { const [x, y] = plek(), klein = S.filter(q => q.p < ik.p).length < 6, f = klein ? .25 + Math.random() * .6 : 1.25 + Math.random() * (1 + w.n * .08); let p = Math.max(1, Math.round(ik.p * f)); if (p === ik.p) p += klein && p > 1 ? -1 : 1; const q = maak(x, y, p, ++nr); q.snel = w.n > 4 && nr % 4 === 0; S.push(q); };
    for (let i = 0; i < 11; i++) nieuw(); const koning = () => { const q = S[S.length - 1]; q.p = Math.round(ik.p * 2.5) + 8; q.kroon = 1; q.kl = ["#ffe066", "#d08a00"]; q.x = -Math.sign(ik.x || 1) * 900; q.y = -Math.sign(ik.y || 1) * 900; q.spoor.forEach((e, j) => { e[0] = q.x - Math.cos(q.a) * j * 5; e[1] = q.y - Math.sin(q.a) * j * 5; }); }; koning(); /* de koning draagt een kroon; met een ster kun je hem altijd eten */ const stip = Array.from({ length: 90 }, () => [...plek(), Math.floor(Math.random() * 6)]); for (let i = 0; i < 16; i++) { stip[i][0] = Math.cos(i) * (150 + i * 18); stip[i][1] = Math.sin(i) * (150 + i * 18); }
    const loop = (q, v, dt) => { q.x += Math.cos(q.a) * v * dt; q.y += Math.sin(q.a) * v * dt; const e = q.spoor[0], l = Math.hypot(q.x - e[0], q.y - e[1]); for (let i = 5; i <= l; i += 5) q.spoor.unshift([e[0] + (q.x - e[0]) * i / l, e[1] + (q.y - e[1]) * i / l]); if (q.spoor.length > 420) q.spoor.length = 420; };
    const draai = (q, a, f) => { let d = (a - q.a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; q.a += Math.max(-f, Math.min(f, d)); };
    const lid = (q, i) => q.spoor[Math.min(q.spoor.length - 1, Math.round(i * dik(q) * .9 / 5))], strooi = q => { for (let i = 1; i < lang(q); i += 3) { const [x, y] = lid(q, i); hap.push({ x, y, t: 0, kl: q.kl[0] }); } };
    return {
      neer(a, c) { vinger0 = [a, c]; }, op() { vinger0 = null; },
      beweeg(a, c) { if (!vinger0) return; const dx = a - vinger0[0], dy = c - vinger0[1], l = Math.hypot(dx, dy); if (l > 14) { wil = Math.atan2(dy, dx); if (l > 60) { vinger0[0] = a - dx / l * 60; vinger0[1] = c - dy / l * 60; } } },
      get ik() { return ik; }, get S() { return S; }, bel, stip, get ster() { return ster; }, stuur(a) { wil = a; }, // voor de test
      status: () => `Jouw getal: ${ik.p}`,
      stap(dt) {
        t += dt; au -= dt; ster -= dt; magneet -= dt; turbo -= dt; hap = hap.filter(q => (q.t += dt) < .7); roep = roep.filter(q => (q.t += dt) < 1.1);
        if (wil != null) draai(ik, wil, 6.5 * dt); if (Math.abs(ik.x) > VELD || Math.abs(ik.y) > VELD) { ik.x = Math.max(-VELD, Math.min(VELD, ik.x)); ik.y = Math.max(-VELD, Math.min(VELD, ik.y)); } loop(ik, (235 + w.n * 6) * (turbo > 0 ? 1.6 : 1), dt);
        for (const q of bel) if (Math.hypot(q.x - ik.x, q.y - ik.y) < dik(ik) + 34) { if (q.s === "ster") ster = 7; else if (q.s === "magneet") magneet = 10; else turbo = 6; roep.push({ x: q.x, y: q.y, t: 0, tx: q.s === "ster" ? "Eet iedereen!" : q.s === "turbo" ? "Turbo!" : "Magneet!" }); [q.x, q.y] = plek(); w.toon([[523, 0, .08], [784, .08, .08], [1175, .16, .2]]); }
        if (magneet > 0) for (const q of stip) { const dx = ik.x - q[0], dy = ik.y - q[1], e = Math.hypot(dx, dy); if (e < 300) { q[0] += dx / e * 480 * dt; q[1] += dy / e * 480 * dt; } }
        for (const q of stip) if (Math.hypot(q[0] - ik.x, q[1] - ik.y) < dik(ik) + 16) { [q[0], q[1]] = plek(); ik.p++; w.scoor(1); w.toon([[620 + ik.p % 6 * 60, 0, .05]]); }
        for (const q of S) {
          q.t -= dt; const dx = ik.x - q.x, dy = ik.y - q.y, af = Math.hypot(dx, dy), sterk = q.p > ik.p && ster <= 0; if (q.t < 0) { q.t = .8 + Math.random() * 2; q.doel = q.a + (Math.random() - .5) * 2.4; }
          if (Math.abs(q.x) > VELD - 80 || Math.abs(q.y) > VELD - 80) q.doel = Math.atan2(-q.y, -q.x); else if (sterk && w.n > 2 && af < 420 && au <= 0) q.doel = Math.atan2(dy, dx); else if (!sterk && af < 230) q.doel = Math.atan2(-dy, -dx);
          if (q.doel != null) draai(q, q.doel, (sterk ? 1.5 + w.n * .1 : 2.4) * dt); loop(q, (sterk ? 120 + w.n * 8 : 125) * (q.snel ? 1.35 : 1), dt);
        }
        for (let n = S.length - 1; n >= 0; n--) { const q = S[n], rs = dik(ik) + dik(q); if (Math.hypot(q.x - ik.x, q.y - ik.y) > 900) { if (Math.hypot(q.x - ik.x, q.y - ik.y) > 2100 && !q.kroon) { S.splice(n, 1); nieuw(); } continue; }
          let raak = false; for (let i = 0; i < lang(q) && !raak; i++) { const [x, y] = i ? lid(q, i) : [q.x, q.y]; raak = Math.hypot(x - ik.x, y - ik.y) < rs * .82; }
          if (raak && (q.p < ik.p || ster > 0)) { S.splice(n, 1); strooi(q); const er = Math.max(1, Math.ceil(Math.min(q.p, ik.p) / 2)); ik.p += er; w.scoor(q.kroon ? 10 : 3); roep.push({ x: q.x, y: q.y, t: 0, tx: q.kroon ? "Koning! +10" : `+${er}` }); w.toon([[300, 0, .06], [500, .05, .06], [760, .1, .12]], "square"); nieuw(); if (q.kroon) koning(); }
          else if (q.p > ik.p && au <= 0 && (raak && Math.hypot(q.x - ik.x, q.y - ik.y) < rs * .95 || (() => { for (let i = 2; i < lang(ik); i++) { const [x, y] = lid(ik, i); if (Math.hypot(x - q.x, y - q.y) < rs * .7) return true; } })())) { strooi(ik); au = 2.4; ik.p = Math.max(3, Math.ceil(ik.p * .6)); w.scoor(-3); roep.push({ x: ik.x, y: ik.y, t: 0, tx: "Au!" }); w.toon([[220, 0, .12], [140, .1, .25]], "sawtooth"); }
        }
        const k = Math.min(1, dt * 6); cx += (ik.x + Math.cos(ik.a) * 70 - cx) * k; cy += (ik.y + Math.sin(ik.a) * 70 - cy) * k;
      },
      teken() {
        const zz = Z * (1.12 - Math.min(.3, Math.sqrt(ik.p) * .018)), X = x => b / 2 + (x - cx) * zz, Y = y => h / 2 + (y - cy) * zz, zicht = (x, y, r) => X(x) > -r && X(x) < b + r && Y(y) > -r && Y(y) < h + r;
        g.fillStyle = "#2f8fc4"; g.fillRect(0, 0, b, h); g.fillStyle = "#f0d9a0"; g.fillRect(X(-VELD - 60), Y(-VELD - 60), (VELD * 2 + 120) * zz, (VELD * 2 + 120) * zz); g.save(); g.beginPath(); g.rect(X(-VELD - 20), Y(-VELD - 20), (VELD * 2 + 40) * zz, (VELD * 2 + 40) * zz); g.clip(); for (let i = 0; i < 4; i++) { const x1 = i % 2 ? Math.max(0, X(0)) : 0, x2 = i % 2 ? b : Math.min(b, X(0)), y1 = i > 1 ? Math.max(0, Y(0)) : 0, y2 = i > 1 ? h : Math.min(h, Y(0)); if (x2 > x1 && y2 > y1) { g.fillStyle = GROND[i][0]; g.fillRect(x1, y1, x2 - x1, y2 - y1); } }
        const T = 170, x0 = Math.floor((cx - b / 2 / zz) / T), y0 = Math.floor((cy - h / 2 / zz) / T); for (let i = 0; i <= b / T / zz + 1; i++) for (let j = 0; j <= h / T / zz + 1; j++) { const p = x0 + i, q = y0 + j; if ((p + q) % 2) { g.fillStyle = GROND[waar(p, q)][1]; g.fillRect(X(p * T), Y(q * T), T * zz + 1, T * zz + 1); } }
        for (let i = 0; i <= b / T / zz + 1; i++) for (let j = 0; j <= h / T / zz + 1; j++) { const p = x0 + i, q = y0 + j, r = Math.abs((p * 73 ^ q * 151) % 7), a = X(p * T + 40 + r * 11), c = Y(q * T + 90 - r * 9), L = waar(p, q); if (L && r < 3) versier(L, r, a, c, zz); else if (L) continue; else if (r < 2) { g.fillStyle = r ? "#fff" : "#ffd6ea"; for (let n = 0; n < 5; n++) { g.beginPath(); g.arc(a + Math.cos(n * 1.257) * 8 * zz, c + Math.sin(n * 1.257) * 8 * zz, 6 * zz, 0, 7); g.fill(); } g.fillStyle = "#ffc928"; g.beginPath(); g.arc(a, c, 5 * zz, 0, 7); g.fill(); } else if (r === 3) { g.strokeStyle = "#6fb04c"; g.lineWidth = 5 * zz; g.lineCap = "round"; g.beginPath(); g.moveTo(a, c); g.lineTo(a - 7 * zz, c - 14 * zz); g.moveTo(a, c); g.lineTo(a + 7 * zz, c - 15 * zz); g.stroke(); } } g.restore();
        for (const [x, y, k] of stip) if (zicht(x, y, 20)) { const a = X(x), c = Y(y) + Math.sin(t * 4 + x) * 3 * zz, r = 12 * zz; g.fillStyle = "rgba(43,27,77,.2)"; g.beginPath(); g.ellipse(a, Y(y) + 13 * zz, r * .9, r * .35, 0, 0, 7); g.fill(); g.fillStyle = KL[k][1]; g.beginPath(); g.arc(a, c, r, 0, 7); g.fill(); g.fillStyle = KL[k][0]; g.beginPath(); g.arc(a - r * .12, c - r * .14, r * .78, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(a - r * .35, c - r * .4, r * .22, 0, 7); g.fill(); }
        const slang = (q, mij) => {
          const r = dik(q) * zz, n = lang(q); if (!zicht(q.x, q.y, r * n * 2)) return; if (mij && au > 0 && Math.floor(au * 8) % 2) return;
          const L = []; for (let i = n; i > 0; i--) { const [x, y] = lid(q, i); L.push([X(x), Y(y), r * (i > n - 4 ? .45 + (n - i) * .13 : .96), i]); }
          g.fillStyle = "rgba(43,27,77,.2)"; for (const [x, y, z] of L) { g.beginPath(); g.arc(x + r * .12, y + r * .35, z, 0, 7); g.fill(); }
          g.fillStyle = "#2b1b4d"; for (const [x, y, z] of L) { g.beginPath(); g.arc(x, y, z + Math.max(2, r * .1), 0, 7); g.fill(); }
          const bont = mij && ster > 0 && (ster > 1.5 || Math.floor(ster * 8) % 2); for (const [x, y, z, i] of L) { g.fillStyle = bont ? `hsl(${Math.round(t * 400 + i * 30) % 360},90%,60%)` : q.kl[1]; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill(); g.fillStyle = Math.floor(i / 2) % 2 ? q.kl[0] : "#fff6df"; g.beginPath(); g.arc(x - z * .06, y - z * .12, z * .78, 0, 7); g.fill(); }
          const x = X(q.x), y = Y(q.y), K = r * 1.62; g.fillStyle = "#2b1b4d"; g.beginPath(); g.arc(x, y, r * 1.22, 0, 7); g.fill(); g.fillStyle = q.kl[0]; g.beginPath(); g.arc(x, y, r * 1.1, 0, 7); g.fill(); g.save(); g.translate(x, y - r * .15); g.rotate(Math.sin(t * 7 + q.i) * .08); g.drawImage(mij ? w.held : w.plaat(q.k), -K, -K, K * 2, K * 2); if (q.kroon) { g.fillStyle = "#ffc928"; g.strokeStyle = "#2b1b4d"; g.lineWidth = Math.max(1.5, r * .08); g.beginPath(); for (const [a, c] of [[-.7, -.95], [-.8, -1.75], [-.35, -1.35], [0, -1.9], [.35, -1.35], [.8, -1.75], [.7, -.95]]) g.lineTo(a * r, c * r); g.closePath(); g.fill(); g.stroke(); } g.restore();
        };
        for (const q of bel) if (zicht(q.x, q.y, 60)) bolletje(g, X(q.x), Y(q.y) + Math.sin(t * 3) * 4, (32 + Math.sin(t * 5) * 2) * zz, q.s);
        if (magneet > 0 || turbo > 0) { g.lineWidth = 5 * zz; g.strokeStyle = turbo > 0 ? "rgba(255,138,31,.8)" : `rgba(255,255,255,${.5 + Math.sin(t * 9) * .3})`; g.beginPath(); g.arc(X(ik.x), Y(ik.y), (dik(ik) * 1.6 + t * 90 % 60) * zz, 0, 7); g.stroke(); }
        S.slice().sort((p, q) => p.p - q.p).forEach(q => slang(q)); slang(ik, 1);
        const label = (q, kl) => { const r = dik(q) * zz, s = Math.max(17, Math.min(34, r * .95)), x = X(q.x), y = Y(q.y) - r * (q.kroon ? 3 : 2.1); if (!zicht(q.x, q.y, 60)) return; g.font = `800 ${s}px ui-rounded,"Arial Rounded MT Bold",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const B = g.measureText(q.p).width + s * .9, H = s * 1.35; g.fillStyle = "#2b1b4d"; g.beginPath(); g.arc(x - B / 2 + H / 2, y, H / 2 + 3, 1.57, 4.71); g.arc(x + B / 2 - H / 2, y, H / 2 + 3, 4.71, 1.57); g.fill(); g.fillStyle = kl; g.beginPath(); g.arc(x - B / 2 + H / 2, y, H / 2, 1.57, 4.71); g.arc(x + B / 2 - H / 2, y, H / 2, 4.71, 1.57); g.fill(); g.fillStyle = "#fff"; g.fillText(q.p, x, y + s * .06); g.textBaseline = "alphabetic"; };
        S.forEach(q => label(q, q.p < ik.p || ster > 0 ? "#1c7f44" : "#c8322f")); label(ik, "#1f6fd0");
        for (const q of hap) { g.globalAlpha = 1 - q.t / .7; g.fillStyle = q.kl; g.beginPath(); g.arc(X(q.x + (ik.x - q.x) * q.t), Y(q.y + (ik.y - q.y) * q.t), 13 * zz * (1 - q.t), 0, 7); g.fill(); } g.globalAlpha = 1;
        g.textAlign = "center"; g.lineJoin = "round"; for (const q of roep) { g.globalAlpha = Math.min(1, (1.1 - q.t) * 3); g.font = `800 ${Math.round(44 * Z + 10)}px ui-rounded,"Arial Rounded MT Bold",sans-serif`; g.lineWidth = 8; g.strokeStyle = "#2b1b4d"; g.fillStyle = "#ffc928"; g.strokeText(q.tx, X(q.x), Y(q.y) - 40 - q.t * 50); g.fillText(q.tx, X(q.x), Y(q.y) - 40 - q.t * 50); } g.globalAlpha = 1;
        if (wil == null) kreet(g, b, h * .28, "Sleep om te sturen!");
      }
    };
    function versier(L, r, a, c, z) { // 1 strand, 2 sneeuw, 3 snoep
      const rond = (kl, x, y, s) => { g.fillStyle = kl; g.beginPath(); g.arc(a + x * z, c + y * z, s * z, 0, 7); g.fill(); };
      if (L === 1) { if (r) { rond("#ffb08a", 0, 0, 11); g.strokeStyle = "#e07a55"; g.lineWidth = 2 * z; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(a, c + 10 * z); g.lineTo(a + x * z, c - 9 * z); g.stroke(); } } else { sterPad(g, a, c, 15 * z); g.fillStyle = "#ff8a5c"; g.fill(); } }
      else if (L === 2) { if (r) { g.strokeStyle = "#a9cfe8"; g.lineWidth = 3 * z; g.lineCap = "round"; for (let i = 0; i < 3; i++) { const q = i * 1.047; g.beginPath(); g.moveTo(a - Math.cos(q) * 14 * z, c - Math.sin(q) * 14 * z); g.lineTo(a + Math.cos(q) * 14 * z, c + Math.sin(q) * 14 * z); g.stroke(); } } else { rond("#c3d8e8", 2, 4, 17); rond("#fff", 0, 0, 16); rond("#fff", 0, -17, 11); rond("#2b1b4d", -4, -19, 2); rond("#2b1b4d", 4, -19, 2); rond("#ff8a1f", 0, -14, 3); } }
      else if (r) { rond("#ff5f9a", 0, 0, 12); rond("#fff", 0, 0, 7); rond("#ff5f9a", 0, 0, 3.5); } else { g.fillStyle = "#fff"; g.fillRect(a - 2.5 * z, c, 5 * z, 26 * z); rond("#7a45c9", 0, 0, 15); rond("#c79bff", 0, 0, 9); rond("#7a45c9", 0, 0, 4); }
    }
  },

  snake(w) {
    // Zoals op een oude telefoon: groen schermpje, dikke blokjes.
    const { b, h, g } = w, boven = 84, bw = b * .95, bh = h - boven - 34, c = Math.max(15, Math.floor(Math.min(bw / (b > h ? 24 : 15), bh / (b > h ? 15 : 22)))), N = Math.floor((bw - 24) / c), M = Math.floor((bh - 24) / c), X0 = Math.round((b - N * c) / 2), Y0 = Math.round(boven + (h - boven - 14 - M * c) / 2), KL = [["#1f2f14", "#a9bf5a"], ["#12304a", "#8cc7ea"], ["#4a1235", "#f2a6cd"], ["#4a2608", "#f5bd62"], ["#7dffc0", "#14213a"], ["#2e1a55", "#c4acf0"]]; let IN = KL[0][0], BG = KL[0][1], veld = 0, feest = [], poort = [], roep = 0;
    let S, r, vol, tijd = 0, eten, kever = null, hapjes = 0, au = 0, van = null, geveegd = false, wacht = 0, t = 0;
    const muur = [], isMuur = (x, y) => muur.some(q => q[0] === x && q[1] === y), vrij = () => { let p, i = 0; do p = [Math.floor(Math.random() * N), Math.floor(Math.random() * M)]; while ((S.some(q => q[0] === p[0] && q[1] === p[1]) || isMuur(...p) || eten && eten[0] === p[0] && eten[1] === p[1] || poort.some(q => q[0] === p[0] && q[1] === p[1]) || feest.some(q => q[0] === p[0] && q[1] === p[1])) && ++i < 200); return p; };
    const bouw = () => { // elk veld heeft een andere kleur, en andere muurtjes of een poort
      muur.length = 0; poort = []; feest = []; const zet = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= N || y >= M || isMuur(x, y)) return; if (S && (S.some(q => q[0] === x && q[1] === y) || Math.abs(x - S[0][0]) + Math.abs(y - S[0][1]) < 7)) return; muur.push([x, y]); };
      const L = Math.max(3, Math.floor(N * .22)), a = Math.floor(N * .22), z = Math.floor(M * .27), v = veld % 5;
      if (w.n > 2) { if (v === 0) for (let i = 0; i < L; i++) { zet(a + i, z); zet(N - 1 - a - i, M - 1 - z); }
        else if (v === 1) for (const x of [.25, .75]) for (const y of [.25, .75]) for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) zet(N * x - 1 + p, M * y - 1 + q);
        else if (v === 2) for (let i = 0; i < Math.floor(M * .4); i++) { zet(N * .3, i); zet(N * .68, M - 1 - i); }
        else if (v === 3) for (let i = 0; i < Math.min(N, M) * .3; i++) { zet(N * .2 + i, M * .2 + i); zet(N * .8 - i, M * .8 - i); }
        else for (let i = 0; i < L; i++) { zet(N * .5, M * .5 - L / 2 + i); zet(N * .5 - L / 2 + i, M * .5); } }
      if (S && veld % 2) { poort = [vrij()]; let q, i = 0; do q = vrij(); while (Math.abs(q[0] - poort[0][0]) + Math.abs(q[1] - poort[0][1]) < N * .4 && ++i < 60); poort.push(q); } };
    const begin = () => { const y = Math.floor(M / 2); S = [0, 1, 2, 3].map(i => [Math.floor(N / 2) - i, y]); r = [1, 0]; vol = []; wacht = .7; }; begin(); bouw(); eten = vrij();
    const stuur = d => { const l = vol.length ? vol[vol.length - 1] : r; if (d[0] === -l[0] && d[1] === -l[1] || d[0] === l[0] && d[1] === l[1] || vol.length > 2) return; vol.push(d); };
    return {
      get veld() { return veld; }, get kop() { return S[0]; }, get lijf() { return S; }, get eten() { return eten; }, get poort() { return poort; }, isMuur, stuur, N, M, get r() { return r; }, // voor de test
      neer(x, y) { van = [x, y]; geveegd = false; },
      beweeg(x, y) { if (!van) return; const dx = x - van[0], dy = y - van[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; stuur(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); van = [x, y]; geveegd = true; },
      op(x, y) { if (van && !geveegd) { const kx = X0 + (S[0][0] + .5) * c, ky = Y0 + (S[0][1] + .5) * c; stuur(r[0] ? [0, y > ky ? 1 : -1] : [x > kx ? 1 : -1, 0]); } van = null; }, // alleen tikken mag ook: hij draait naar je vinger
      stap(dt) {
        t += dt; roep -= dt; au = Math.max(0, au - dt); if (feest.length && (feest.t -= dt) <= 0) feest = []; if (kever && (kever.t -= dt) <= 0) kever = null; if (wacht > 0) { wacht -= dt; return; }
        tijd += dt * (4.6 + w.n * .75); if (tijd < 1) return; tijd = 0; if (vol.length) r = vol.shift(); let x = S[0][0] + r[0], y = S[0][1] + r[1]; const uit = x < 0 || y < 0 || x >= N || y >= M;
        if (uit && w.n < 5) { x = (x + N) % N; y = (y + M) % M; }
        const po = poort.findIndex(q => q[0] === x && q[1] === y); if (po >= 0) { [x, y] = poort[1 - po]; w.toon([[400, 0, .08], [800, .06, .12]], "sine"); }
        if (uit && w.n > 4 || isMuur(x, y) || S.some((q, i) => i < S.length - 1 && q[0] === x && q[1] === y)) { w.scoor(-3); w.toon([[196, 0, .12], [147, .12, .12], [98, .24, .25]], "square"); au = 1.4; kever = null; begin(); bouw(); eten = vrij(); return; }
        S.unshift([x, y]); if (x === eten[0] && y === eten[1]) { w.scoor(1); hapjes++; w.toon([[988, 0, .05], [1319, .05, .07]], "square"); if (hapjes % 7 === 0) { veld++; [IN, BG] = KL[veld % KL.length]; kever = null; roep = 1.4; bouw(); w.scoor(3); w.toon([[523, 0, .08], [659, .08, .08], [784, .16, .08], [1047, .24, .2]], "square"); } eten = vrij(); if (hapjes % 7 === 3) { const p = vrij(); kever = { x: p[0], y: p[1], t: 8, s: ["kever", "schaar", "feest"][Math.floor(hapjes / 7) % 3] }; } }
        else if (feest.some(q => q[0] === x && q[1] === y)) { const tt = feest.t; feest = feest.filter(q => q[0] !== x || q[1] !== y); feest.t = tt; w.scoor(1); S.pop(); w.toon([[1175, 0, .06]], "square"); }
        else if (kever && Math.abs(kever.x - x) < 1 && kever.y === y) { const s = kever.s; kever = null; if (s === "schaar") { w.scoor(3); S.length = Math.max(4, Math.ceil(S.length / 2)); } else if (s === "feest") { w.scoor(1); for (let i = 0; i < 8; i++) feest.push(vrij()); feest.t = 10; } else w.scoor(5); w.toon([[784, 0, .06], [988, .06, .06], [1319, .12, .06], [1568, .18, .12]], "square"); } else S.pop();
      },
      teken() {
        g.fillStyle = verloop(g, h, "#46568a", "#232c4d"); g.fillRect(0, 0, b, h); const p = 13, kader = (d, r2, kl) => { const x = X0 - d, y = Y0 - d, W = N * c + d * 2, H = M * c + d * 2; g.fillStyle = kl; g.beginPath(); g.moveTo(x + r2, y); g.arcTo(x + W, y, x + W, y + H, r2); g.arcTo(x + W, y + H, x, y + H, r2); g.arcTo(x, y + H, x, y, r2); g.arcTo(x, y, x + W, y, r2); g.fill(); }; kader(p + 9, 26, "#141a30"); kader(p, 16, "#c9d6a0"); kader(4, 4, IN); g.fillStyle = BG; g.fillRect(X0, Y0, N * c, M * c);
        g.globalAlpha = .06; g.fillStyle = IN; for (let i = 0; i < N; i++) for (let j = i % 2; j < M; j += 2) g.fillRect(X0 + i * c, Y0 + j * c, c, c); g.globalAlpha = 1;
        const e = Math.max(1, c * .06), blok = (x, y, kl = IN) => { g.fillStyle = kl; g.fillRect(X0 + x * c + e, Y0 + y * c + e, c - e * 2, c - e * 2); }, pix = (x, y, lijn, kl = IN) => { const k = c / lijn.length; g.fillStyle = kl; lijn.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] === "#") g.fillRect(X0 + x * c + i * k, Y0 + y * c + j * k, k + .5, k + .5); }); };
        for (const [x, y] of muur) { blok(x, y); g.fillStyle = BG; g.fillRect(X0 + x * c + c * .3, Y0 + y * c + c * .3, c * .4, c * .4); }
        if (!(au > 0 && Math.floor(au * 8) % 2)) S.forEach((q, i) => { blok(q[0], q[1]); const v = S[i - 1]; if (v && Math.abs(v[0] - q[0]) + Math.abs(v[1] - q[1]) === 1) { g.fillRect(X0 + Math.min(v[0], q[0]) * c + (v[0] !== q[0] ? c / 2 : e), Y0 + Math.min(v[1], q[1]) * c + (v[1] !== q[1] ? c / 2 : e), v[0] !== q[0] ? c : c - e * 2, v[1] !== q[1] ? c : c - e * 2); }
          if (!i) { g.fillStyle = BG; const k = c * .2; for (const z of [-1, 1]) g.fillRect(X0 + (q[0] + .5) * c + r[0] * c * .16 + (r[1] ? z * c * .22 : 0) - k / 2, Y0 + (q[1] + .5) * c + r[1] * c * .16 + (r[0] ? z * c * .22 : 0) - k / 2, k, k); } });
        for (const q of S.slice(1)) { g.globalAlpha = .28; g.fillStyle = BG; g.fillRect(X0 + (q[0] + .36) * c, Y0 + (q[1] + .36) * c, c * .28, c * .28); g.globalAlpha = 1; }
        if (Math.floor(t * 4) % 6) pix(eten[0], eten[1], ["...#...", "..#....", ".##.##.", "#######", "#######", ".#####.", "..#.#.."]);
        for (const [x, y] of feest) pix(x, y, [".......", "...#...", "..###..", ".#####.", "..###..", "...#...", "......."]);
        for (const [x, y] of poort) { const q = X0 + (x + .5) * c, z = Y0 + (y + .5) * c; g.strokeStyle = IN; g.lineWidth = c * .13; for (const f of [.75, .42]) { g.beginPath(); g.arc(q, z, c * f, t * 4 + f * 9, t * 4 + f * 9 + 4.6); g.stroke(); } }
        if (roep > 0 && Math.floor(roep * 6) % 3) { g.font = `800 ${Math.min(52, b * .08)}px "Courier New",monospace`; g.textAlign = "center"; g.fillStyle = IN; g.fillText(`Veld ${veld + 1}!`, b / 2, Y0 + M * c * .2); }
        if (kever) { pix(kever.x, kever.y, kever.s === "schaar" ? ["#.....#", "##...##", ".##.##.", "..###..", ".##.##.", "#.#.#.#", ".#...#."] : kever.s === "feest" ? ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", ".#...#."] : ["#..#..#", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "#..#..#"]); g.fillStyle = IN; g.fillRect(X0, Y0 + M * c - 6, N * c * kever.t / 8, 6); }
        if (t < 2.4) { g.font = `800 ${Math.min(46, b * .07)}px "Courier New",monospace`; g.textAlign = "center"; g.fillStyle = IN; g.fillText("Veeg om te sturen", b / 2, Y0 + M * c * .24); }
      }
    };
  }
});
