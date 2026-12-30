'use strict';
// Geometria partilhada pelo editor e por verifica.js: linhas das paredes, portas que as abrem e peças que não se atravessam.
// `ind` é o índice de pecas/indice.json por id. Contorno de cada variante: `hu`, visto de cima e convexo.
const COLIDE = (() => {
  const FOLGA = .03, MEIA = .25;
  const inf = (ind, o) => { const d = ind[o.p]; return d ? d.v[Math.min(o.v || 0, d.v.length - 1)] : { cx: [-.5, -.5, .5, .5], h: 1.3 }; };
  const cls = (ind, o) => ind[o.p]?.classe || 'enfeite', fechado = o => !!(o.muro || o.fecha);
  function filete(pts, R, fecha) { // cantos redondos
    if (!R) return pts.map(p => [...p]); const out = [], n = pts.length;
    pts.forEach((p, i) => { if (!fecha && (!i || i === n - 1)) return out.push([...p]); const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1e-6, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1e-6, r = Math.min(R, la * .45, lb * .45), A = [p[0] + (a[0] - p[0]) / la * r, p[1] + (a[1] - p[1]) / la * r], B = [p[0] + (b[0] - p[0]) / lb * r, p[1] + (b[1] - p[1]) / lb * r]; for (let j = 0; j <= 7; j++) { const t = j / 7, u = 1 - t; out.push([A[0] * u * u + p[0] * 2 * t * u + B[0] * t * t, A[1] * u * u + p[1] * 2 * t * u + B[1] * t * t]); } });
    return out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-3);
  }
  const linhaMuro = o => filete(o.pts, o.red ? 1 : 0, fechado(o));
  function trocos(ind, mapa, o) { // tira à parede o sítio das portas
    const f = fechado(o), P = linhaMuro(o), ps = mapa.pecas.filter(p => cls(ind, p) === 'porta'), out = []; let at = null; if (f) P.push(P[0]);
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1]; let vivos = [[0, 1]];
      for (const p of ps) { const q = inf(ind, p), c = Math.cos(p.r), s = Math.sin(p.r), L = v => [(v[0] - p.x) * c + (v[1] - p.y) * s, -(v[0] - p.x) * s + (v[1] - p.y) * c], A = L(a), B = L(b), H = [(q.cx[2] - q.cx[0]) / 2 * (p.e || 1) - .2, .9]; let t0 = 0, t1 = 1; for (let k = 0; k < 2; k++) { const d = B[k] - A[k]; if (Math.abs(d) < 1e-9) { if (Math.abs(A[k]) > H[k]) t1 = -1; continue; } const u = (-H[k] - A[k]) / d, v = (H[k] - A[k]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t1 > t0) vivos = vivos.flatMap(([x, y]) => [[x, Math.min(y, t0)], [Math.max(x, t1), y]].filter(z => z[1] - z[0] > 1e-4)); }
      const pt = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (const [x, y] of vivos) { if (x === 0 && at) at.pts.push(pt(y)); else out.push(at = { pts: [pt(x), pt(y)], ini: x === 0 && i === 0, fim: false }); if (y < 1) at = null; } if (!vivos.length) at = null;
    }
    if (at) at.fim = true;
    if (f && out.length) { const u = out[out.length - 1], v = out[0]; if (u.fim && v.ini) { if (u === v) { u.pts.pop(); return [{ pts: u.pts, fecha: true }]; } u.pts.push(...v.pts.slice(1)); u.fim = false; out.shift(); } out.forEach(q => q.ini = q.fim = false); }
    return out;
  }
  const muros = mapa => [...mapa.muros, ...mapa.chaos.filter(c => c.muro)];
  function contorno(ind, o) { const f = inf(ind, o), e = o.e || 1, c = Math.cos(o.r || 0), s = Math.sin(o.r || 0), h = f.hu || [[f.cx[0], f.cx[1]], [f.cx[2], f.cx[1]], [f.cx[2], f.cx[3]], [f.cx[0], f.cx[3]]]; return h.map(([x, y]) => [o.x + (x * c - y * s) * e, o.y + (x * s + y * c) * e]); }
  const caixa = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  const longe = (a, b) => a[0] >= b[2] || b[0] >= a[2] || a[1] >= b[3] || b[1] >= a[3];
  function choque(A, B) { // menor empurrão que tira A de cima de B, ou null
    let m = 1e9, v = null; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-6) continue; const nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const k of A) { const d = k[0] * nx + k[1] * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const k of B) { const d = k[0] * nx + k[1] * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } const x = b1 - a0, y = a1 - b0; if (Math.min(x, y) <= FOLGA) return null; if (x < m) { m = x; v = [nx * x, ny * x]; } if (y < m) { m = y; v = [-nx * y, -ny * y]; } } return v;
  }
  function pedacos(ind, mapa, w) { const L = []; for (const t of trocos(ind, mapa, w)) { const P = t.fecha ? [...t.pts, t.pts[0]] : t.pts; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const x = -(b[1] - a[1]) / l * MEIA, y = (b[0] - a[0]) / l * MEIA; L.push([[a[0] + x, a[1] + y], [a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y]]); }
    if (!t.fecha) for (const [q, s] of [[t.pts[0], t.ini], [t.pts[t.pts.length - 1], t.fim]]) if (s) { const k = .33 * (['vidro', 'rede'].includes(w.muro ? w.mt : w.tipo) ? .6 : 1); L.push([[q[0] - k, q[1] - k], [q[0] + k, q[1] - k], [q[0] + k, q[1] + k], [q[0] - k, q[1] + k]]); } } return L; }
  const junto = (a, b) => { const s = [a, b]; if (s.includes('chao')) return false; if (s.includes('parede')) return a === b; if (a === 'boneco' && b === 'esconde' || b === 'boneco' && a === 'esconde') return false; return true; }; // que classes chocam entre si
  const contraMuro = c => !['porta', 'parede', 'chao'].includes(c);
  function obstaculos(ind, mapa, o) { const c = cls(ind, o), L = []; for (const q of mapa.pecas) if (q !== o && junto(c, cls(ind, q))) { const P = contorno(ind, q); L.push({ o: q, P, b: caixa(P) }); } if (contraMuro(c)) for (const w of muros(mapa)) for (const P of pedacos(ind, mapa, w)) L.push({ o: w, P, b: caixa(P) }); return L; }
  const bate = (ind, o, obs) => { const P = contorno(ind, o), b = caixa(P); return obs.filter(q => !longe(b, q.b) && choque(P, q.P)); };
  function encaixa(ind, o, obs, alcance = 2) { // devolve [x, y] livre perto de o, ou null
    const t = { ...o }; const livre = () => !bate(ind, t, obs).length;
    for (let i = 0; i < 14; i++) { const P = contorno(ind, t), b = caixa(P); let m = null, k = 0; for (const q of obs) { if (longe(b, q.b)) continue; const v = choque(P, q.P); if (v) { const l = Math.hypot(...v); if (l > k) { k = l; m = v; } } } if (!m) return Math.hypot(t.x - o.x, t.y - o.y) <= alcance ? [t.x, t.y] : null; t.x += m[0] * (1 - FOLGA * .5 / k); t.y += m[1] * (1 - FOLGA * .5 / k); }
    for (let r = .25; r <= alcance; r += .25) { const n = Math.max(8, Math.round(r * 14)); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; t.x = o.x + Math.cos(a) * r; t.y = o.y + Math.sin(a) * r; if (livre()) return [t.x, t.y]; } } return null;
  }
  function muroBate(ind, mapa, w) { const L = pedacos(ind, mapa, w).map(P => ({ P, b: caixa(P) })), r = []; for (const o of mapa.pecas) { if (!contraMuro(cls(ind, o))) continue; const P = contorno(ind, o), b = caixa(P); if (L.some(q => !longe(b, q.b) && choque(P, q.P))) r.push(o); } return r; }
  return { inf, cls, fechado, filete, linhaMuro, trocos, muros, contorno, caixa, longe, choque, obstaculos, bate, encaixa, muroBate, contraMuro };
})();
if (typeof module !== 'undefined') module.exports = COLIDE;
