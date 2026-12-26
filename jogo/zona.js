'use strict';
// Zonas feitas no editor de mapas, a correr no jogo. Os ficheiros zona-<id>.json saem de mapas/passa-ao-jogo.js.
// As regras (colisões, esconderijos) estão em sim.js; aqui está só o que se vê. Chãos e paredes: os mesmos padrões do editor (mapas/editor/pagina/editor.js).
const Zona = (() => {
  const T = THREE, PI = Math.PI, HM = 1.75, geos = {}, prontas = {};
  const MP = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), MV = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }), MS = new T.MeshBasicMaterial({ side: T.DoubleSide, visible: false }), MATS = [MP, MV, MS]; // MS: malha simples que só existe na passagem das sombras (ver mapas/alivia.py)
  const soSombra = v => { MP.visible = MV.visible = !v; MS.visible = v; };
  const mcor = {}, liso = c => mcor[c] ??= new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }), tom = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k > 0 ? '#ffffff' : '#1d1438'), Math.abs(k)).getHexString();
  const lin = new Uint16Array(256).map((_, i) => { const c = i / 255; return Math.round((c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4) * 65535); });
  function geo(txt, f) { // malha das peças: ver o formato em mapas/editor/exporta.py
    const s = atob(txt), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const b = u.buffer, n = f.nv, o = n * 6 + (n % 2 ? 2 : 0), p16 = new Int16Array(b, 0, n * 3), nr = new Int8Array(b, o, n * 4), c8 = new Uint8Array(b, o + n * 4, n * 4), ix = new Uint16Array(b, o + n * 8, f.op + f.vd + f.so), P = new Float32Array(n * 3), C = new Uint16Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p16[i * 3 + k] / 1000; C[i * 3 + k] = lin[c8[i * 4 + k]]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nr, 4), 3, 0, true)); g.setAttribute('color', new T.BufferAttribute(C, 3, true)); g.setIndex(new T.BufferAttribute(ix, 1)); g.addGroup(0, f.op, 0); f.vd && g.addGroup(f.op, f.vd, 1); g.addGroup(f.op + f.vd, f.so, 2); g.computeBoundingSphere(); return g;
  }
  const carrega = id => prontas[id] ??= fetch(`zona-${id}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => { for (const k in d.bin) geos[k] ??= geo(d.bin[k], d.var[k]); delete d.bin; return ZONAS[id] = d; }).catch(e => { delete prontas[id]; throw e; });
  function varre(pts, perfis, fecha, z0 = 0) { // estica um perfil ao longo de uma linha; um grupo de cor por perfil
    const n = pts.length, pos = [], nor = [], uv = [], ac = [0], g = new T.BufferGeometry(), dir = i => { const a = pts[(i + n) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, ns = n - (fecha ? 0 : 1), N = [];
    for (let i = 0; i < n; i++) { const a = fecha || i ? dir(i - 1) : dir(0), b = fecha || i < n - 1 ? dir(i) : a; let m = [a[0] + b[0], a[1] + b[1]]; const l = Math.hypot(...m) || 1; m = [m[0] / l, m[1] / l]; const k = 1 / Math.max(.35, m[0] * a[0] + m[1] * a[1]); N.push({ m: [m[0] * k, m[1] * k], a, b, u: m, liso: a[0] * b[0] + a[1] * b[1] > .8 }); }
    for (let i = 0; i < n; i++) ac.push(ac[i] + Math.hypot(pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1])); let ini = 0; perfis.forEach((pf, gi) => { const k = pf.length;
      for (let i = 0; i < ns; i++) for (let j = 0; j < k; j++) { const A = pf[j], B = pf[(j + 1) % k], I = N[i], J = N[(i + 1) % n], p = pts[i], q = pts[(i + 1) % n]; let no = B[1] - A[1], nz = -(B[0] - A[0]); const l = Math.hypot(no, nz) || 1; no /= -l; nz /= -l; const V = (P, M, [o, z]) => [P[0] + M.m[0] * o, P[1] + M.m[1] * o, z + z0], W = (M, d) => { const u = M.liso ? M.u : d; return [u[0] * no, u[1] * no, nz]; }, v = [V(p, I, A), V(q, J, A), V(q, J, B), V(p, I, B)], w = [W(I, I.b), W(J, J.a), W(J, J.a), W(I, I.b)], uu = [[ac[i], A[1]], [ac[i + 1], A[1]], [ac[i + 1], B[1]], [ac[i], B[1]]]; for (const t of [0, 1, 2, 0, 2, 3]) { pos.push(...v[t]); nor.push(...w[t]); uv.push(...uu[t]); } }
      if (!fecha) for (const [i, s] of [[0, -1], [n - 1, 1]]) { const M = N[i], d = [M.a[1] * s, -M.a[0] * s, 0]; for (let j = 1; j < k - 1; j++) for (const t of [0, j, j + 1]) { pos.push(pts[i][0] + M.m[0] * pf[t][0], pts[i][1] + M.m[1] * pf[t][0], pf[t][1] + z0); nor.push(...d); uv.push(pf[t][0], pf[t][1]); } }
      g.addGroup(ini, pos.length / 3 - ini, gi); ini = pos.length / 3; });
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g;
  }
  const e_ = .2, PERF = [[[-e_, -.5], [-e_, HM - .16], [e_, HM - .16], [e_, -.5]], [[-e_ - .05, 0], [-e_ - .05, .2], [-e_ - .01, .25], [e_ + .01, .25], [e_ + .05, .2], [e_ + .05, 0]], [[-e_ - .03, HM - .2], [-e_ - .08, HM - .15], [-e_ - .08, HM - .05], [-e_ - .03, HM], [e_ + .03, HM], [e_ + .08, HM - .05], [e_ + .08, HM - .15], [e_ + .03, HM - .2]]];
  function bloco(w, a, r) { const s = new T.Shape(), k = w / 2 - r; s.moveTo(-k, -k - r); s.lineTo(k, -k - r); s.quadraticCurveTo(k + r, -k - r, k + r, -k); s.lineTo(k + r, k); s.quadraticCurveTo(k + r, k + r, k, k + r); s.lineTo(-k, k + r); s.quadraticCurveTo(-k - r, k + r, -k - r, k); s.lineTo(-k - r, -k); s.quadraticCurveTo(-k - r, -k - r, -k, -k - r); return new T.ExtrudeGeometry(s, { depth: a, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 4 }); }
  const PILAR = bloco(.56, HM + .5, .12), TOPO = bloco(.66, .14, .1);
  const sorte = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296);
  const ret = (x, c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
  const pintas = (x, n, c, q, s = 7, t = 2.4) => { const f = sorte(s); for (let i = 0; i < q; i++) ret(x, tom(c, i % 2 ? .13 : -.1), f() * n, f() * n, 1 + f() * t, 1 + f() * t); };
  const tabuas = (x, n, c, k, junta = -.24) => { const f = sorte(11), w = n / k; for (let i = 0; i < k; i++) { const s = (i * .37 % 1) * n; for (const m of [0, 1]) { const b = tom(c, (f() - .5) * .2), y0 = m ? s : s - n / 2; for (const d of [-n, 0, n]) { ret(x, b, i * w, y0 + d, w, n / 2); ret(x, tom(c, junta), i * w, y0 + d, w, 3); } } for (let v = 0; v < 3; v++) ret(x, tom(c, -.09), i * w + 6 + f() * (w - 14), f() * n * .5, 2, n * (.2 + f() * .3)); ret(x, tom(c, junta), i * w, 0, 3, n); } };
  const xadrez = (x, n, a, b, junta) => { const m = n / 2; ret(x, a, 0, 0, n, n); ret(x, b, 0, 0, m, m); ret(x, b, m, m, m, m); if (junta) for (const p of [0, m, n]) { ret(x, junta, p - 1.5, 0, 3, n); ret(x, junta, 0, p - 1.5, n, 3); } };
  const CHAOS = {
    '': { nome: 'Mosaico', cor: '#f3d6b6', w: 1.44, f: (x, n, c) => xadrez(x, n, tom(c, .12), c, tom(c, -.13)) },
    madeira: { nome: 'Madeira', cor: '#d9a877', w: 2.4, f: (x, n, c) => tabuas(x, n, c, 6) },
    taco: { nome: 'Taco cruzado', cor: '#b9773f', w: 1.8, f: (x, n, c) => { const m = n / 2, k = 4, f = sorte(5), l = m / k; for (const [a, b, v] of [[0, 0, 0], [m, 0, 1], [0, m, 1], [m, m, 0]]) for (let i = 0; i < k; i++) { const d = tom(c, (f() - .5) * .16), e = tom(c, -.3); v ? (ret(x, d, a + i * l, b, l, m), ret(x, e, a + i * l, b, 2, m), ret(x, e, a, b, m, 2)) : (ret(x, d, a, b + i * l, m, l), ret(x, e, a, b + i * l, m, 2), ret(x, e, a, b, 2, m)); } } },
    xadrez: { nome: 'Xadrez', cor: '#e23b34', w: 1.8, f: (x, n, c) => xadrez(x, n, '#fff4e4', c) },
    azulejo: { nome: 'Azulejo antigo', cor: '#5fa8e6', w: 1.3, f: (x, n, c) => { ret(x, '#fbf6ec', 0, 0, n, n); const m = n / 2, e = tom(c, -.35); const disco = (a, b, r, k) => { x.fillStyle = k; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }; for (const [a, b] of [[0, 0], [n, 0], [0, n], [n, n]]) { disco(a, b, n * .3, c); disco(a, b, n * .22, '#fbf6ec'); disco(a, b, n * .12, e); } for (let i = 0; i < 8; i++) { x.save(); x.translate(m, m); x.rotate(i * PI / 4); x.fillStyle = i % 2 ? c : e; x.beginPath(); x.ellipse(0, -n * .17, n * .06, n * .14, 0, 0, 7); x.fill(); x.restore(); } disco(m, m, n * .06, '#ffc629'); x.strokeStyle = tom(c, .45); x.lineWidth = 4; x.strokeRect(0, 0, n, n); } },
    pedra: { nome: 'Pedra', cor: '#a9afbb', w: 2.6, f: (x, n, c) => { ret(x, tom(c, -.25), 0, 0, n, n); const f = sorte(3), q = n / 4, L = [[0, 0, 2, 1], [2, 0, 1, 2], [3, 0, 1, 1], [0, 1, 1, 2], [1, 1, 1, 1], [3, 1, 1, 2], [1, 2, 2, 1], [0, 3, 1, 1], [1, 3, 1, 1], [2, 3, 2, 1]]; for (const [a, b, w, h] of L) { x.fillStyle = tom(c, (f() - .4) * .3); x.beginPath(); x.roundRect(a * q + 3, b * q + 3, w * q - 6, h * q - 6, 11); x.fill(); } } },
    cimento: { nome: 'Cimento', cor: '#a9afbb', w: 3, f: (x, n, c) => { ret(x, c, 0, 0, n, n); pintas(x, n, c, 420); ret(x, tom(c, -.2), 0, 0, n, 3); ret(x, tom(c, -.2), 0, 0, 3, n); } },
    alcatifa: { nome: 'Alcatifa', cor: '#e23b34', w: 1.2, f: (x, n, c) => { ret(x, c, 0, 0, n, n); pintas(x, n, c, 1500, 9, 3); for (const [a, b] of [[.25, .25], [.75, .75]]) { x.fillStyle = tom(c, .28); x.beginPath(); x.moveTo(a * n, (b - .09) * n); x.lineTo((a + .09) * n, b * n); x.lineTo(a * n, (b + .09) * n); x.lineTo((a - .09) * n, b * n); x.fill(); } } },
    riscas: { nome: 'Faixas de aviso', cor: '#ffc629', w: 1.6, f: (x, n, c) => { ret(x, c, 0, 0, n, n); x.fillStyle = '#3a3358'; for (let i = -1; i < 2; i++) { x.beginPath(); x.moveTo(i * n, 0); x.lineTo((i + .5) * n, 0); x.lineTo((i + 1.5) * n, n); x.lineTo((i + 1) * n, n); x.fill(); } } },
    relva: { nome: 'Relva', cor: '#7fbf4f', w: 2.2, f: (x, n, c) => { ret(x, c, 0, 0, n, n); const f = sorte(21); for (let i = 0; i < 520; i++) ret(x, tom(c, (f() - .5) * .45), f() * n, f() * n, 2.5, 6 + f() * 7); } },
    liso: { nome: 'Liso', cor: '#e6e8ee', w: 2, f: (x, n, c) => ret(x, c, 0, 0, n, n) },
  };
  const MUROS = {
    '': { nome: 'Lisa', cor: '#7a63c9' },
    tijolo: { nome: 'Tijolo', cor: '#c4694a', w: 1.6, a: 1, f: (x, n, c) => { ret(x, tom(c, .5), 0, 0, n, n); const f = sorte(4), h = n / 4, w = n / 2; for (let l = 0; l < 4; l++) for (let i = -1; i < 2; i++) { const d = tom(c, (f() - .5) * .28), a = i * w + (l % 2 ? w / 2 : 0); ret(x, d, a + 4, l * h + 4, w - 8, h - 8); } } },
    azulejo: { nome: 'Azulejos', cor: '#2aa3b8', w: .9, a: .9, f: (x, n, c) => { const m = n / 2; ret(x, tom(c, .72), 0, 0, n, n); for (const [a, b, k] of [[0, 0, 0], [m, 0, 1], [0, m, 1], [m, m, 0]]) { x.fillStyle = k ? '#ffffff' : c; x.beginPath(); x.roundRect(a + 4, b + 4, m - 8, m - 8, 9); x.fill(); } } },
    madeira: { nome: 'Tábuas', cor: '#a5642f', w: 1.8, a: 3.6, f: (x, n, c) => tabuas(x, n, c, 5, -.35) },
    riscas: { nome: 'Papel às riscas', cor: '#e98fb3', w: .8, a: 1, f: (x, n, c) => { ret(x, c, 0, 0, n, n); ret(x, tom(c, .55), 0, 0, n / 2, n); ret(x, tom(c, -.15), n * .72, 0, n * .06, n); } },
    chapa: { nome: 'Chapa ondulada', cor: '#9aa0b5', w: .42, a: 1, f: (x, n, c) => { for (let i = 0; i < n; i++) ret(x, tom(c, Math.sin(i / n * 2 * PI) * .32), i, 0, 1, n); } },
    vidro: { nome: 'Vidro', cor: '#2f7de0', w: 1.5, a: 1.3, z: .42, oco: 1, f: (x, n, c) => { x.clearRect(0, 0, n, n); ret(x, 'rgba(190,232,255,.2)', 0, 0, n, n); x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(n * .3, 0); x.lineTo(n * .5, 0); x.lineTo(n * .3, n); x.lineTo(n * .1, n); x.fill(); ret(x, tom(c, .25), 0, 0, n * .06, n); } },
    rede: { nome: 'Rede', cor: '#9aa0b5', w: .5, a: .5, z: .2, oco: 1, furos: 1, f: (x, n, c) => { x.clearRect(0, 0, n, n); x.strokeStyle = tom(c, .2); x.lineWidth = n * .1; for (const k of [-n, 0, n]) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + n, n); x.moveTo(k + n, 0); x.lineTo(k, n); x.stroke(); } } },
  };
  const telas = {}, padroes = {};
  const tela = (L, t, c) => telas[(L === CHAOS ? 'c' : 'm') + t + c] ??= (() => { const k = document.createElement('canvas'); k.width = k.height = 256; (L[t].f || ((x, n, q) => ret(x, q, 0, 0, n, n)))(k.getContext('2d'), 256, c); return k; })();
  function padrao(L, t, c) { if (!L[t]) t = ''; const d = L[t]; if (!d.f) return liso(c); return padroes[(L === CHAOS ? 'c' : 'm') + t + c] ??= (() => { const x = new T.CanvasTexture(tela(L, t, c)); x.wrapS = x.wrapT = T.RepeatWrapping; x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; x.repeat.set(1 / d.w, 1 / (d.a || d.w)); return new T.MeshLambertMaterial({ map: x, side: L === CHAOS ? T.FrontSide : T.DoubleSide, ...(L === CHAOS ? { depthFunc: T.AlwaysDepth } : {}), ...(d.furos ? { alphaTest: .4 } : d.oco ? { transparent: true, depthWrite: false } : {}) }); })(); }
  const corpo = (z0, z1, e) => [[-e, z0], [-e, z1], [e, z1], [e, z0]];
  function parede(o) {
    const g = new T.Group(), c = o.cor, d = MUROS[o.tipo] || MUROS[''], pd = padrao(MUROS, o.tipo, c), ms = [d.oco ? liso(c) : pd, liso(tom(c, -.28)), liso(tom(c, .3))], perfis = d.oco ? [corpo(-.5, d.z, e_), PERF[1], PERF[2]] : PERF, gr = d.oco ? .6 : 1;
    for (const t of o.t) { if (t.pts.length < 2) continue; g.add(new T.Mesh(varre(t.pts, perfis, t.fecha), ms)); if (d.oco) g.add(new T.Mesh(varre(t.pts, [corpo(d.z, HM - .18, .03)], t.fecha), [pd]));
      if (!t.fecha) for (const [q, s] of [[t.pts[0], t.ini], [t.pts[t.pts.length - 1], t.fim]]) if (s) { const a = new T.Mesh(PILAR, liso(c)), b = new T.Mesh(TOPO, ms[2]); a.position.set(q[0], q[1], -.5); b.position.set(q[0], q[1], HM - .1); a.scale.set(gr, gr, 1); b.scale.set(gr, gr, 1); g.add(a, b); } }
    g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g;
  }
  // canto redondo igual ao do editor
  const filete = (pts, R) => !R ? pts : pts.flatMap((p, i) => { const n = pts.length, a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1e-6, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1e-6, r = Math.min(R, la * .45, lb * .45), A = [p[0] + (a[0] - p[0]) / la * r, p[1] + (a[1] - p[1]) / la * r], B = [p[0] + (b[0] - p[0]) / lb * r, p[1] + (b[1] - p[1]) / lb * r]; return Array.from({ length: 8 }, (_, j) => { const t = j / 7, u = 1 - t; return [A[0] * u * u + p[0] * 2 * t * u + B[0] * t * t, A[1] * u * u + p[1] * 2 * t * u + B[1] * t * t]; }); });
  const TARJA = .16; let itens = [], D = null, rua = [], partem = []; // itens: o que pode ficar transparente (peças e paredes)
  function abre(sc, id) {
    D = ZONAS[id]; const raiz = new T.Group(); raiz.rotation.x = -PI / 2; raiz.scale.setScalar(D.u); raiz.position.set(-D.x0 * D.u, 0, D.y1 * D.u); sc.add(raiz); itens = []; const meu = m => { m.geometry.userData.meu = 1; return m; };
    D.chaos.forEach((o, i) => { // chãos por ordem, uns por cima dos outros, antes de tudo o resto
      const P = filete(o.pts, o.red ? 1 : 0), m = meu(new T.Mesh(new T.ShapeGeometry(new T.Shape(P.map(p => new T.Vector2(...p)))), padrao(CHAOS, o.tipo, o.cor))); m.receiveShadow = true; m.renderOrder = -1000 + 3 * i; raiz.add(m); // fora do ecrã não se desenha (no mapa grande são dezenas de chãos)
      const b = meu(new T.Mesh(varre(P, [[[-.04, 0], [.04, 0]]], true), new T.MeshLambertMaterial({ color: tom(o.cor, -.3), side: T.DoubleSide, depthFunc: T.AlwaysDepth }))); b.renderOrder = -999 + 3 * i; b.receiveShadow = true; raiz.add(b);
    });
    // onde a zona acaba: fita de aviso e, para lá dela, escuro
    const X0 = D.x0, X1 = D.x0 + D.w / D.u, Y1 = D.y1, Y0 = D.y1 - D.h / D.u, R = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], anel = (f, d, mat, o) => { const s = new T.Shape(f.map(p => new T.Vector2(...p))); s.holes.push(new T.Path(d.map(p => new T.Vector2(...p)))); const m = meu(new T.Mesh(new T.ShapeGeometry(s), mat)); m.renderOrder = o; raiz.add(m); };
    anel(R(X0 - 60, Y0 - 60, X1 + 60, Y1 + 60), R(X0 - TARJA, Y0 - TARJA, X1 + TARJA, Y1 + TARJA), new T.MeshBasicMaterial({ color: '#2a1a4a', transparent: true, opacity: .62, depthWrite: false, depthTest: false }), -900); anel(R(X0 - TARJA, Y0 - TARJA, X1 + TARJA, Y1 + TARJA), R(X0, Y0, X1, Y1), padrao(CHAOS, 'riscas', '#ffc629'), -899);
    D.pecas.forEach((p, i) => { const m = new T.Mesh(geos[p.f], MATS); m.position.set(p.x, p.y, p.z || 0); m.rotation.z = p.r; m.scale.setScalar(p.e); m.castShadow = m.receiveShadow = true; raiz.add(m); if (p.oculta) m.visible = false; itens.push({ ms: [m], polis: D.polis.filter(q => q.i === i), esc: D.esc.findIndex(q => q.i === i), k: 1, e: p.e }); });
    partem = D.esc.map((q, k) => (q.cai >= 0 || q.salta) && { k, fica: q.fica, em: itens[q.i], chao: itens[q.cai]?.ms[0], tampa: itens[q.tampa]?.ms[0], abre: 0, t: 1 }).filter(Boolean); for (const q of partem) { q.em.ms[0].rotation.order = 'ZXY'; if (q.tampa) q.em.ms.push(q.tampa); }
    rua = (D.transito || []).map(q => { const m = new T.Mesh(geos[q.f], MATS); m.rotation.z = q.d > 0 ? 0 : PI; m.castShadow = m.receiveShadow = true; raiz.add(m); return m; });
    D.muros.forEach((w, i) => { const g = parede(w); g.traverse(m => { if (m.isMesh && ![PILAR, TOPO].includes(m.geometry)) meu(m); }); raiz.add(g); const ms = []; g.traverse(m => m.isMesh && ms.push(m)); itens.push({ ms, polis: D.polis.filter(q => q.muro === i), esc: -1, k: 1 }); });
    for (const t of itens) if (t.polis.length) t.b = [0, 1, 2, 3].map(k => Math[k < 2 ? 'min' : 'max'](...t.polis.map(q => q.b[k])));
  }
  const TAN = Math.tan(CFG.camara.inclina * Math.PI / 180);
  const porta = (m, k) => { // k = 1: material de todos; menos: cópia só desta peça, a desaparecer
    if (k > .99) { if (m.fora) m.material = m.fora; return; } if (!m.fora) m.fora = m.material; if (!m.meus) m.meus = [].concat(m.fora).map(q => { if (q === MS) return q; const c = q.clone(); c.base = q.transparent ? q.opacity : 1; c.transparent = true; return c; }); m.material = Array.isArray(m.fora) ? m.meus : m.meus[0]; for (const q of m.meus) if (q !== MS) q.opacity = q.base * k;
  };
  // o que tapa quem joga fica transparente, e também o esconderijo onde há alguém que se vê
  // carros que andam na rua: a posição vem das regras
  function anda(L, t) { rua.forEach((m, i) => { const q = L[i]; m.position.set(D.x0 + q.x / D.u, D.y1 - q.y / D.u, q.vel ? .02 + Math.sin(t * 17 + i) * .012 : 0); }); }
  // tampa do contentor: abre pela dobradiça de trás quando alguém salta para dentro ou para fora, e bate ao fechar
  const DOBRA = [.55, 1.38];
  function tampa(q, E, dt) {
    const quer = E.quem?.pulinho || E.abana > .06 && !E.levou ? 1 : 0; if (q.abre === quer && !quer) return; q.abre = quer ? Math.min(1, q.abre + dt / .1) : Math.max(0, q.abre - dt / .16);
    const m = q.tampa, b = q.em.ms[0], e = q.em.e, a = -1.75 * Math.sin(q.abre * PI / 2), C = Math.cos(a), S = Math.sin(a), [h, z] = DOBRA, dy = (h - (h * C - z * S)) * e, dz = (z - (h * S + z * C)) * e, r = b.rotation.z;
    m.rotation.order = 'ZXY'; m.rotation.x = a; m.position.set(b.position.x - Math.sin(r) * dy, b.position.y + Math.cos(r) * dy, b.position.z + dz);
  }
  // tendas, cortinas e caixas: com um golpe caem num instante e fica o pano (ou o cartão) no chão; quando se remontam, voltam a subir. t: 1 de pé, 0 no chão
  function cai(g, dt) {
    for (const q of partem) {
      const E = g.m.esc[q.k], quer = E.partido ? 0 : 1; if (q.tampa) tampa(q, E, dt); if (E.salta && quer && (E.abana > 0 || q.mexe)) { const s = q.em.ms[0], k = Math.max(0, E.abana), e = q.em.e, v = Math.sin(g.t * 46) * k; q.mexe = k > 0; s.rotation.x = v * .28; s.rotation.y = v * .22; s.scale.set(e * (1 + v * .12), e * (1 + v * .12), e * (1 - Math.abs(v) * .22)); } /* abana quando alguém entra, sai ou lhe acerta */ if (q.t === quer) continue; q.t = quer ? Math.min(1, q.t + dt / .35) : Math.max(0, q.t - dt / .16); const m = q.em.ms[0], c = q.chao, e = q.em.e;
      m.visible = q.t > 0; m.scale.set(e * (1 + (1 - q.t) * .15), e * (1 + (1 - q.t) * .15), e * Math.max(.06, q.t * q.t)); c.visible = q.t < (q.fica ? 1 : .7); c.scale.setScalar(q.fica ? e : e * (1 - q.t * .5)); if (q.t < 1) m.rotation.x = m.rotation.y = 0; // o vaso fica sempre inteiro
    }
  }
  function desenha(g, dt) {
    if (partem.length) cai(g, dt);
    if (rua.length) anda(g.m.transito, g.t);
    const me = g.me, x = me.x, y = me.y; for (const t of itens) {
      if (t.k === 1 && t.b && (x < t.b[0] - 60 || x > t.b[2] + 60 || y < t.b[1] - 260 || y > t.b[3] + 60) && !(t.esc >= 0)) continue; // longe de quem joga não tapa nada
      let k = 1; if (me.alive) for (const q of t.polis) if (cortaPoli(q, x, y, x, y + Math.max(0, q.h - 45) / TAN, 12)) { k = .3; break; }
      if (t.esc >= 0) for (const p of g.ps) if (p.alive && p.esc === t.esc && (p === me || visible(g, me, p))) { k = .42; break; }
      if (t.k === k) continue; t.k += (k - t.k) * (1 - Math.exp(-14 * dt)); if (Math.abs(t.k - k) < .02) t.k = k; for (const m of t.ms) porta(m, t.k);
    }
  }
  const carro = () => geos[D.carro].clone().rotateX(-PI / 2).scale(D.u * 1.2, D.u * 1.2, D.u * 1.2);
  return { carrega, abre, desenha, carro, soSombra, MATS, get itens() { return itens; } };
})();
