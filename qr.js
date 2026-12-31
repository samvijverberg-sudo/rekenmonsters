"use strict";
// QR-code als svg, zonder hulp van buiten: bytes, foutcorrectie L, versie 1 tot en met 15.
function qrSvg(tekst) {
  const EC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22], BL = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6], data = Array.from(unescape(encodeURIComponent(tekst)), c => c.charCodeAt(0));
  const ruw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v > 6) r -= 36; } return r; }, cap = v => Math.floor(ruw(v) / 8) - EC[v] * BL[v];
  let v = 1; while (v < 16 && cap(v) * 8 < 4 + (v < 10 ? 8 : 16) + data.length * 8) v++; if (v > 15) return "";
  // bits
  const bits = [], zetB = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }; zetB(4, 4); zetB(data.length, v < 10 ? 8 : 16); data.forEach(x => zetB(x, 8));
  zetB(0, Math.min(4, cap(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0); const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(""), 2)); for (let p = 236; D.length < cap(v); p ^= 253) D.push(p);
  // foutcorrectie
  const maal = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 285; z ^= (y >>> i & 1) * x; } return z; }, deler = []; for (let i = 0; i < EC[v]; i++) deler.push(i === EC[v] - 1 ? 1 : 0);
  let w = 1; for (let i = 0; i < EC[v]; i++) { for (let j = 0; j < EC[v]; j++) { deler[j] = maal(deler[j], w); if (j + 1 < EC[v]) deler[j] ^= deler[j + 1]; } w = maal(w, 2); }
  const totaal = Math.floor(ruw(v) / 8), kort = BL[v] - totaal % BL[v], len = Math.floor(totaal / BL[v]), blok = []; let k = 0;
  for (let i = 0; i < BL[v]; i++) { const d = D.slice(k, k + len - EC[v] + (i < kort ? 0 : 1)); k += d.length; const r = deler.map(() => 0); d.forEach(b => { const f = b ^ r.shift(); r.push(0); deler.forEach((c, j) => { r[j] ^= maal(c, f); }); }); if (i < kort) d.push(-1); blok.push(d.concat(r)); }
  const uit = []; for (let i = 0; i < blok[0].length; i++) blok.forEach(b => { if (b[i] >= 0) uit.push(b[i]); });
  // tekenen
  const N = v * 4 + 17, M = [], F = []; for (let i = 0; i < N; i++) { M.push(new Array(N).fill(0)); F.push(new Array(N).fill(0)); }
  const vast = (x, y, a) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = a ? 1 : 0; F[y][x] = 1; } };
  for (let i = 0; i < N; i++) { vast(6, i, i % 2 === 0); vast(i, 6, i % 2 === 0); }
  [[3, 3], [N - 4, 3], [3, N - 4]].forEach(([x, y]) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.max(Math.abs(a), Math.abs(b)); vast(x + a, y + b, d !== 2 && d !== 4); } });
  if (v > 1) { const n = Math.floor(v / 7) + 2, stap = Math.ceil((N - 13) / (n * 2 - 2)) * 2, P = [6]; for (let p = N - 7; P.length < n; p -= stap) P.splice(1, 0, p); P.forEach((x, i) => P.forEach((y, j) => { if (!(i === 0 && j === 0 || i === 0 && j === n - 1 || i === n - 1 && j === 0)) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) vast(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1); })); }
  const vorm = m => { const d = 1 << 3 | m; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 1335; const b = (d << 10 | r) ^ 21522, q = i => b >>> i & 1; for (let i = 0; i <= 5; i++) vast(8, i, q(i)); vast(8, 7, q(6)); vast(8, 8, q(7)); vast(7, 8, q(8)); for (let i = 9; i < 15; i++) vast(14 - i, 8, q(i)); for (let i = 0; i < 8; i++) vast(N - 1 - i, 8, q(i)); for (let i = 8; i < 15; i++) vast(8, N - 15 + i, q(i)); vast(8, N - 8, 1); };
  vorm(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 7973; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); vast(a, c, b >>> i & 1); vast(c, a, b >>> i & 1); } }
  let n = 0; for (let r = N - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let z = 0; z < N; z++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? N - 1 - z : z; if (!F[y][x] && n < uit.length * 8) { M[y][x] = uit[n >>> 3] >>> 7 - (n & 7) & 1; n++; } } }
  // het masker met de minste storende patronen
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const wissel = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && !MASK[m](x, y)) M[y][x] ^= 1; };
  const straf = () => { let s = 0, zw = 0; const rij = l => { const t = l.join(""); (t.match(/0{5,}|1{5,}/g) || []).forEach(q => { s += q.length - 2; }); for (let i = 0; i + 11 <= N; i++) { const q = t.substr(i, 11); if (q === "10111010000" || q === "00001011101") s += 40; } }; for (let y = 0; y < N; y++) { rij(M[y]); rij(M.map(r => r[y])); for (let x = 0; x < N; x++) { zw += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; } } return s + Math.floor(Math.abs(zw * 20 - N * N * 10) / (N * N)) * 10; };
  let best = 0, min = 1e9; for (let m = 0; m < 8; m++) { wissel(m); vorm(m); const s = straf(); if (s < min) { min = s; best = m; } wissel(m); } wissel(best); vorm(best);
  let pad = ""; M.forEach((r, y) => r.forEach((a, x) => { if (a) pad += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="0 0 ${N + 8} ${N + 8}" shape-rendering="crispEdges" role="img" aria-label="QR-code"><rect width="${N + 8}" height="${N + 8}" fill="#fff"/><path d="${pad}" fill="#000"/></svg>`;
}
