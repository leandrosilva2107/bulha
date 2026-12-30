'use strict';
// Editor de mapas. Coordenadas como no Blender: x para a direita, y para o fundo, z para cima; 1 unidade = 100 do jogo.
// Mapa: {v, id, nome, m, chaos:[{pts,cor,red,tipo?,muro,mt?}], muros:[{pts,cor,red,tipo?}] (sem tipo: mosaico no chão, lisa na parede; muro é a cor da parede à volta e mt o tipo dela), pecas:[{p,v,x,y,r,e}]}. Peças novas entram só por pecas/indice.json.
{
const $ = i => document.getElementById(i), T = THREE, ALT = 1.2, HM = 1.75, PI = Math.PI;
const h = (t, p = {}, ...k) => { const e = document.createElement(t); for (const a in p) a === 'on' ? e.addEventListener('click', p.on) : a === 'txt' ? e.textContent = p.txt : a === 'svg' ? e.innerHTML = `<svg viewBox="0 0 24 24">${p.svg}</svg>` : a in e && a !== 'role' ? e[a] = p[a] : e.setAttribute(a, p[a]); e.append(...k); return e; };
const num = (x, d = 1) => x.toFixed(d).replace('.', ',').replace(/,0$/, '');
const CORES_CHAO = ['#f3d6b6', '#d8ecaa', '#bce1f8', '#fdda95', '#c9c0e7', '#fdccdc', '#bfe8dc', '#e6e8ee', '#d9a877', '#b9773f', '#7d4f2e', '#a9afbb', '#5d6373', '#c4553a', '#e23b34', '#5fa8e6', '#7fbf4f'];
const CORES_MURO = ['#7a63c9', '#2f7de0', '#2aa3b8', '#4fae3d', '#f58a2c', '#e23b34', '#e98fb3', '#9aa0b5', '#a5642f', '#c4694a', '#f1e6d6', '#ffc629', '#f4f8fc', '#4a4266'];
const CLASSE = { tapa: 'Tapa quem está atrás', parte: 'Desaparece com tiros', 'aos-poucos': 'Parte-se aos poucos', mexe: 'Tapa, mas os tiros empurram-na', perde: 'Tapa sempre; os tiros só fazem saltar uns itens', esconde: 'Dá para esconder', procura: 'Abre-se', abre: 'Abre-se', enfeite: 'Enfeite', boneco: 'Só para comparar', porta: 'Encosta a uma parede e abre-a', parede: 'Fica por cima da parede', chao: 'No chão' };
let MINIS = {}, IND = {}, LISTA = [], mapa = null, cam = { x: 0, y: 0, D: 30 }, sel = null, canto = -1, iman = true, cima = false, anda = null;

// ---------- cena ----------
const cv = $('cv'); let ren;
try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('dica').textContent = 'Este navegador não consegue mostrar 3D. Experimenta abrir no Chrome.'; $('dica').className = 'on'; throw e; }
let PR = Math.min(devicePixelRatio || 1, 2); ren.setPixelRatio(PR); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
const cena = new T.Scene(), raiz = new T.Group(), camara = new T.PerspectiveCamera(30.5, 1, 1, 700); cena.background = new T.Color('#1d1438'); raiz.rotation.x = -PI / 2; cena.add(raiz, new T.HemisphereLight('#f3efff', '#cbb6e0', 2.1));
const sol = new T.DirectionalLight('#ffe9c9', 2.3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; cena.add(sol, sol.target);
const MP = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), MV = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }), MATS = [MP, MV];
const MT = MP.clone(); MT.transparent = true; MT.opacity = .32; const MATST = [MT, MV];
const mcor = {}, liso = c => mcor[c] ??= new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
const tom = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k > 0 ? '#ffffff' : '#1d1438'), Math.abs(k)).getHexString();
let pedido = 0; const pede = () => { if (!pedido && !anda) pedido = requestAnimationFrame(t => { pedido = 0; mede(t); desenha(); }); };
let tAnt = 0, lentos = 0; const mede = t => { const d = t - tAnt; tAnt = t; if (d > 250 || PR <= 1) return; lentos = d > 40 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 12) { lentos = 0; PR = Math.max(1, PR - .5); ren.setPixelRatio(PR); tam(); } }; // telemóvel lento: menos pontos no ecrã
let sombraPed = true; const sombra = () => { sombraPed = true; pede(); };
const vista = () => poeCamara(cam.x, cam.y, cam.D, cima ? 1.5 : .98, cam.a || 0);
function poeCamara(x, y, D, inc, a = 0) { const c = Math.cos(inc) * D, s = Math.sin(inc) * D; camara.position.set(x + Math.sin(a) * c, s, -y + Math.cos(a) * c); camara.up.set(0, 1, 0); const pe = Math.max(1, D * .35); if (Math.abs(camara.near - pe) > .01) { camara.near = pe; camara.updateProjectionMatrix(); } camara.lookAt(x, 0, -y); camara.updateMatrixWorld(); }
function desenha() {
  if (!anda) vista(); $('agulha').style.transform = `rotate(${-(cam.a || 0)}rad)`;
  if (sombraPed && mapa) { sombraPed = false; const b = limites(), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 2; sol.target.position.set(cx, 0, -cy); sol.position.set(cx - r * .5, r * 1.25 + 5, -cy - r * -.28); const s = sol.shadow.camera; s.left = s.bottom = -r; s.right = s.top = r; s.near = .1; s.far = r * 3 + 12; s.updateProjectionMatrix(); sol.target.updateMatrixWorld(); ren.shadowMap.needsUpdate = true; }
  ren.render(cena, camara); if (!anda) poePegas();
}
function limites() { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const v = (x, y) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }; for (const o of [...mapa.chaos, ...mapa.muros]) for (const p of o.pts) v(p[0], p[1]); for (const o of mapa.pecas) v(o.x, o.y); return a > c ? [-6, -4, 6, 4] : [a, b, c, d]; }
const tam = () => { const r = cv.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; ren.setSize(r.width, r.height, false); const virou = (camara.aspect > 1.2) !== (r.width / r.height > 1.2); camara.aspect = r.width / r.height; camara.updateProjectionMatrix(); if (!anda) { virou && mapa && verTudo(); desenha(); } }; const obs = new ResizeObserver(tam); obs.observe(cv.parentElement);
function verTudo() { const b = limites(), t = Math.tan(15.25 * PI / 180), w = b[2] - b[0] + 3, d = b[3] - b[1] + 4; cam = { a: 0, x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, D: Math.min(250, Math.max(12, w / 2 / t / camara.aspect, d / 2 / t * .95)) }; if (camara.aspect < 1) cam.y += cam.D * .07; pede(); }

// ---------- peças ----------
const geos = {}, lin = new Uint16Array(256).map((_, i) => { const c = i / 255; return Math.round((c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4) * 65535); });
const pacs = {}, pacote = k => pacs[k] ??= fetch(`pecas/${k}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(e => { delete pacs[k]; throw e; });
function geo(f) {
  const id = f.f; return geos[id] ??= pacote(f.k).then(p => { const s = atob(p[id]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); delete p[id]; return u.buffer; }).then(b => {
    const n = f.nv; let o = 0; const p16 = new Int16Array(b, 0, n * 3); o = n * 6 + (n % 2 ? 2 : 0); const nr = new Int8Array(b, o, n * 4), c8 = new Uint8Array(b, o + n * 4, n * 4), ix = new Uint32Array(b, o + n * 8, f.op + f.vd), P = new Float32Array(n * 3), C = new Uint16Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p16[i * 3 + k] / 1000; C[i * 3 + k] = lin[c8[i * 4 + k]]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nr, 4), 3, 0, true)); g.setAttribute('color', new T.BufferAttribute(C, 3, true)); g.setIndex(new T.BufferAttribute(ix, 1)); g.addGroup(0, f.op, 0); f.vd && g.addGroup(f.op, f.vd, 1); g.computeBoundingSphere(); g.computeBoundingBox(); return geos[id].g = g;
  }).catch(e => { delete geos[id]; dica('Não consegui carregar uma peça. Vê a ligação à internet.'); throw e; });
}
const inf = o => COLIDE.inf(IND, o), cls = o => COLIDE.cls(IND, o), tres = new Map();
const CUBO = new T.BoxGeometry(1, 1, 1);
function poe3(m, o) { m.position.set(o.x, o.y, cls(o) === 'parede' ? HM : 0); m.rotation.z = o.r || 0; m.scale.setScalar(o.e || 1); }
function fazPeca(o) {
  const g = new T.Group(), f = inf(o); poe3(g, o); const com = q => { g.clear(); const m = new T.Mesh(q, MATS); m.castShadow = true; m.receiveShadow = true; g.add(m); };
  const p = IND[o.p] ? geo(f) : null; if (p && geos[f.f].g) com(geos[f.f].g); else { const c = new T.Mesh(CUBO, liso('#b9a6ec')); c.scale.set(f.cx[2] - f.cx[0], f.cx[3] - f.cx[1], f.h); c.position.set((f.cx[0] + f.cx[2]) / 2, (f.cx[1] + f.cx[3]) / 2, f.h / 2); g.add(c); p?.then(q => { com(q); sombra(); }).catch(() => {}); }
  return g;
}
const { filete, fechado, linhaMuro } = COLIDE, todosMuros = () => COLIDE.muros(mapa), troços = o => COLIDE.trocos(IND, mapa, o);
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
// ---------- padrões de chão e de parede: cada um desenha um quadrado que se repete a cada `w` por `a` unidades ----------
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
function amostra(L, t, c, lado = 120) { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = k.height = lado; k.className = 'fig'; const s = tela(L, t, c), muro = L === MUROS; x.beginPath(); x.roundRect(4, 4, lado - 8, lado - 8, 16); x.clip(); if (muro) { ret(x, L[t].oco ? '#cfe3ee' : c, 0, 0, lado, lado); const q = lado * (t === 'tijolo' ? .62 : t === 'madeira' ? 1.4 : .42); for (let a = 0; a < lado; a += q) for (let b = 0; b < lado; b += q) x.drawImage(s, a, b, q, q); ret(x, tom(c, .3), 0, 0, lado, lado * .2); ret(x, tom(c, -.28), 0, lado * .86, lado, lado); } else x.drawImage(s, 0, 0, lado, lado); return k; }
const corpo = (z0, z1, e) => [[-e, z0], [-e, z1], [e, z1], [e, z0]];
function fazMuro(o) {
  const g = new T.Group(), c = o.muro ? o.muro : o.cor, t0 = (o.muro ? o.mt : o.tipo) || '', d = MUROS[t0] || MUROS[''], pd = padrao(MUROS, t0, c), ms = [d.oco ? liso(c) : pd, liso(tom(c, -.28)), liso(tom(c, .3))], perfis = d.oco ? [corpo(-.5, d.z, e_), PERF[1], PERF[2]] : PERF, gr = d.oco ? .6 : 1;
  for (const t of troços(o)) { if (t.pts.length < 2) continue; const m = new T.Mesh(varre(t.pts, perfis, t.fecha), ms); m.castShadow = m.receiveShadow = true; g.add(m);
    if (d.oco) { const v = new T.Mesh(varre(t.pts, [corpo(d.z, HM - .18, .03)], t.fecha), [pd]); v.castShadow = !!d.furos; g.add(v); }
    if (!t.fecha) for (const [q, s] of [[t.pts[0], t.ini], [t.pts[t.pts.length - 1], t.fim]]) if (s) { const a = new T.Mesh(PILAR, liso(c)), b = new T.Mesh(TOPO, ms[2]); a.position.set(q[0], q[1], -.5); b.position.set(q[0], q[1], HM - .1); a.scale.set(gr, gr, 1); b.scale.set(gr, gr, 1); a.castShadow = b.castShadow = true; a.receiveShadow = true; g.add(a, b); } }
  return g;
}
const matChao = (c, t) => padrao(CHAOS, t, c);
const linhaChao = o => filete(o.pts, o.red ? 1 : 0, true);
function fazChao(o) {
  const g = new T.Group(), P = linhaChao(o), z = .01 * (mapa.chaos.indexOf(o) + 1), s = new T.Shape(P.map(p => new T.Vector2(...p))), m = new T.Mesh(new T.ShapeGeometry(s), matChao(o.cor, o.tipo)); m.position.z = z; m.receiveShadow = true;
  const f = new T.Mesh(varre(P, [[[-.05, -.5], [-.05, z + .003], [.05, z + .003], [.05, -.5]]], true), [liso(tom(o.cor, -.3))]); f.receiveShadow = true; f.renderOrder = -1000 + 2 * mapa.chaos.indexOf(o); m.renderOrder = f.renderOrder + 1; /* chãos por ordem, uns por cima dos outros, antes de tudo o resto */ g.add(m, f); if (o.muro) g.add(fazMuro(o)); return g;
}
const FAZ = { pecas: fazPeca, muros: fazMuro, chaos: fazChao }, limpa3 = g => g.traverse(m => { if (m.geometry && ![CUBO, PILAR, TOPO].includes(m.geometry) && !Object.values(geos).some(q => q.g === m.geometry)) m.geometry.dispose(); });
function refaz(t, o) { const v = tres.get(o); if (v) { raiz.remove(v); limpa3(v); } const g = FAZ[t](o); tres.set(o, g); raiz.add(g); sombra(); }
function tira(o) { const v = tres.get(o); if (v) { raiz.remove(v); limpa3(v); tres.delete(o); } sombra(); }
function refazTudo() { for (const o of [...tres.keys()]) tira(o); for (const t in FAZ) for (const o of mapa[t]) refaz(t, o); marca(); }
const refazMuros = () => { for (const o of mapa.muros) refaz('muros', o); for (const o of mapa.chaos) o.muro && refaz('chaos', o); };

// ---------- escolher e pegas ----------
let anel = null; const MANEL = new T.MeshBasicMaterial({ color: '#ffc629', depthTest: false, transparent: true, side: T.DoubleSide });
const caixaPeca = (o, m = 0) => { const f = inf(o), e = o.e || 1, c = Math.cos(o.r), s = Math.sin(o.r), [a, b, d, g] = [f.cx[0] * e - m, f.cx[1] * e - m, f.cx[2] * e + m, f.cx[3] * e + m]; return [[a, b], [d, b], [d, g], [a, g]].map(([x, y]) => [o.x + x * c - y * s, o.y + x * s + y * c]); };
function marca() {
  if (anel) { raiz.remove(anel); anel.geometry.dispose(); anel = null; } if (!sel) return pede(); const o = sel.o, L = sel.t === 'pecas' ? filete(caixaPeca(o, .12), .2, true) : sel.t === 'muros' ? linhaMuro(o) : linhaChao(o);
  const w = sel.t === 'pecas' ? .05 : .07; anel = new T.Mesh(varre(L, [[[-w, .03], [-w, .04], [w, .04], [w, .03]]], sel.t !== 'muros'), MANEL); anel.renderOrder = 9; if (sel.t === 'pecas' && cls(o) === 'parede') anel.position.z = HM; if (sel.t === 'muros') anel.position.z = HM; raiz.add(anel); pede();
}
const v3 = new T.Vector3(), ecra = (x, y, z = 0) => { v3.set(x, z, -y).project(camara); const r = cv.clientWidth, a = cv.clientHeight; return [(v3.x + 1) / 2 * r, (1 - v3.y) / 2 * a]; };
let pegas = [];
function fazPegas() {
  const box = $('pegas'); box.replaceChildren(); pegas = []; if (!sel) return; const o = sel.o;
  const p = (onde, cl, tx, inicio, rotulo) => { const i = h('i'); tx.startsWith('<') ? i.innerHTML = tx : i.textContent = tx; const e = h('div', { className: 'pega ' + cl, title: rotulo }, i); box.append(e); const q = { e, onde }; pegas.push(q); let ar = null;
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); e.setPointerCapture(ev.pointerId); ar = { x: ev.clientX, y: ev.clientY, mexeu: false, g: chao(ev), ...inicio() }; });
    e.addEventListener('pointermove', ev => { if (!ar) return; if (!ar.mexeu && Math.hypot(ev.clientX - ar.x, ev.clientY - ar.y) < 6) return; ar.mexeu = true; const g = chao(ev); g && ar.g && ar.mexe(g[0] - ar.g[0], g[1] - ar.g[1], g); });
    const fim = ev => { if (!ar) return; const a = ar; ar = null; if (!a.mexeu && ev.type === 'pointerup') a.toca?.(); else { a.fim?.(); grava(); } }; e.addEventListener('pointerup', fim); e.addEventListener('pointercancel', fim); };
  const rec = () => { refaz(sel.t, o); marca(); painel(); };
  if (sel.t === 'pecas') { p(() => { const f = inf(o), e = o.e || 1, d = Math.max(.9, -f.cx[1] * e + .75); return [o.x + Math.sin(o.r) * d, o.y - Math.cos(o.r) * d, 0]; }, 'grande', '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2M20 3v5h-5"/></svg>', () => { const L = obst(o), p0 = [o.x, o.y]; return { mexe: (dx, dy, g) => { let r = Math.atan2(g[0] - p0[0], -(g[1] - p0[1])); const q = Math.round(r / (PI / 4)) * PI / 4; if (iman) r = Math.abs(r - q) < .1 ? q : Math.round(r / (PI / 36)) * PI / 36; const a = [o.x, o.y, o.r]; [o.x, o.y] = p0; o.r = r; if (!cabe(o, L, .9)) [o.x, o.y, o.r] = a; poe3(tres.get(o), o); marca(); }, fim: () => { sombra(); if (cls(o) === 'porta') refazMuros(); } }; }, 'Rodar'); }
  else {
    const n = o.pts.length, f = sel.t === 'chaos', z = f ? 0 : HM;
    for (let i = 0; i < n; i++) p(() => [...o.pts[i], z], i === canto ? 'on' : '', '', () => { const a = [...o.pts[i]], ja = muroCom(sel.t, o); canto = i; for (const [k, q] of pegas.entries()) k < n && q.e.classList.toggle('on', k === i); return { mexe: (x, y) => { mexeMuro(sel.t, o, ja, () => { o.pts = o.pts.map((q, k) => k === i ? [enc(a[0] + x), enc(a[1] + y)] : q); }) && rec(); }, toca: () => painel() }; }, 'Canto');
    for (let i = 0; i < n - (f ? 0 : 1); i++) { const j = (i + 1) % n; p(() => [(o.pts[i][0] + o.pts[j][0]) / 2, (o.pts[i][1] + o.pts[j][1]) / 2, z], 'lado', '+', () => { const ja = muroCom(sel.t, o), a = [...o.pts[i]], b = [...o.pts[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return { mexe: (x, y) => { const d = enc(x * nx + y * ny); mexeMuro(sel.t, o, ja, () => { o.pts = o.pts.map((q, k) => k === i ? [arr(a[0] + nx * d), arr(a[1] + ny * d)] : k === j ? [arr(b[0] + nx * d), arr(b[1] + ny * d)] : q); }) && rec(); }, toca: () => { o.pts.splice(i + 1, 0, [arr((a[0] + b[0]) / 2), arr((a[1] + b[1]) / 2)]); canto = i + 1; rec(); fazPegas(); poePegas(); grava(); dica('Canto novo. Arrasta a bola vermelha.'); } }; }, 'Lado'); }
    if (f) { const cen = () => { const b = centro(o); return [b[0], b[1], 0]; }; p(cen, 'grande', '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>', () => { const a = o.pts.map(q => [...q]), ja = muroCom(sel.t, o); return { mexe: (x, y) => { x = enc(x); y = enc(y); mexeMuro(sel.t, o, ja, () => { o.pts = a.map(q => [arr(q[0] + x), arr(q[1] + y)]); }) && rec(); } }; }, 'Mover o chão'); }
  }
}
function poePegas() { for (const q of pegas) { const [x, y] = ecra(...q.onde()); q.e.style.transform = `translate(${x}px,${y}px)`; } }
const arr = x => Math.round(x * 100) / 100, enc = x => iman ? Math.round(x * 4) / 4 : arr(x);
const caixaPts = P => { const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, centro = o => { const b = caixaPts(o.pts); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
function escolhe(t, o) { sel = o ? { t, o } : null; canto = -1; marca(); painel(); fazPegas(); poePegas(); }
const ray = new T.Raycaster(), nd = new T.Vector2(), mi = new T.Matrix4(), rl = new T.Ray(), bx = new T.Box3(), hit = new T.Vector3();
function mira(ev) { const r = cv.getBoundingClientRect(); nd.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(nd, camara); }
function chao(ev) { mira(ev); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -1e-3) return null; const t = -o.y / d.y; return [o.x + d.x * t, -(o.z + d.z * t)]; }
function bateCaixa(o, raio, m = .05) { const g = tres.get(o); if (!g) return 0; g.updateWorldMatrix(true, false); mi.copy(g.matrixWorld).invert(); rl.copy(raio).applyMatrix4(mi); const f = inf(o); bx.min.set(f.cx[0] - m, f.cx[1] - m, 0); bx.max.set(f.cx[2] + m, f.cx[3] + m, f.h); return rl.intersectBox(bx, hit) ? hit.applyMatrix4(g.matrixWorld).distanceTo(raio.origin) : 0; }
const dentro = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
function apanha(ev) {
  mira(ev); let m = 1e9, r = null; for (const o of mapa.pecas) { const d = bateCaixa(o, ray.ray); if (d && d < m) { m = d; r = ['pecas', o]; } }
  for (const o of mapa.muros) { const q = ray.intersectObject(tres.get(o), true)[0]; if (q && q.distance < m) { m = q.distance; r = ['muros', o]; } } if (r) return r;
  const g = chao(ev); if (g) for (let i = mapa.chaos.length - 1; i >= 0; i--) if (dentro(linhaChao(mapa.chaos[i]), ...g)) return ['chaos', mapa.chaos[i]]; return null;
}
function encosta(o) { // portas e tabuletas agarram-se à parede mais perto
  const c = cls(o); if (c !== 'porta' && c !== 'parede') return; let m = 1.3, r = null; for (const w of todosMuros()) { const P = linhaMuro(w); fechado(w) && P.push(P[0]); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((o.x - a[0]) * dx + (o.y - a[1]) * dy) / (dx * dx + dy * dy || 1))), x = a[0] + dx * t, y = a[1] + dy * t, d = Math.hypot(o.x - x, o.y - y); if (d < m) { m = d; r = [x, y, Math.atan2(dy, dx)]; } } }
  if (r) { o.x = arr(r[0]); o.y = arr(r[1]); let g = r[2]; while (g > PI / 2 + .01) g -= PI; while (g <= -PI / 2 + .01) g += PI; o.r = g; }
}
// Nada se atravessa: a peça desliza à volta do que encontra. O que já se cruzava antes não prende (mapas antigos).
const obst = o => { const L = COLIDE.obstaculos(IND, mapa, o), ja = new Set(COLIDE.bate(IND, o, L).map(q => q.o)); return L.filter(q => !ja.has(q.o)); }, todosObst = o => COLIDE.obstaculos(IND, mapa, o);
const cabe = (o, L, alc) => { if (!COLIDE.contraMuro(cls(o))) return !COLIDE.bate(IND, o, L).length; const p = COLIDE.encaixa(IND, o, L, alc); if (!p) return false; o.x = arr(p[0]); o.y = arr(p[1]); return true; };
function levaPeca(o, x, y, L) { const a = [o.x, o.y, o.r]; o.x = enc(x); o.y = enc(y); encosta(o); if (!cabe(o, L, 2)) [o.x, o.y, o.r] = a; poe3(tres.get(o), o); if (cls(o) === 'porta') refazMuros(); marca(); }
const temMuro = (t, o) => t === 'muros' || !!o.muro, muroCom = (t, o) => temMuro(t, o) ? COLIDE.muroBate(IND, mapa, o) : [];
const CAMINHO = 'Há uma peça no caminho desta parede.';
function mexeMuro(t, o, ja, f) { const a = o.pts; f(); if (muroCom(t, o).some(q => !ja.includes(q))) { o.pts = a; dica(CAMINHO); return false; } return true; }
const pts = new Map(); let gesto = null;
cv.addEventListener('pointerdown', ev => { if (!mapa) return; cv.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, ev); if (ev.button === 2 || ev.button === 1) { gesto = { modo: 'gira', mexeu: true, x: ev.clientX, a: cam.a || 0 }; return; }
  if (pts.size === 1) { gesto = { x: ev.clientX, y: ev.clientY, g: chao(ev), mexeu: false, modo: 'pan' }; if (sel && sel.t !== 'chaos') { const o = sel.o; mira(ev); if (sel.t === 'pecas' ? bateCaixa(o, ray.ray, .2) : ray.intersectObject(tres.get(o), true).length) { gesto.modo = 'leva'; if (sel.t === 'pecas') { gesto.a = [o.x, o.y]; gesto.L = obst(o); } else { gesto.a = o.pts.map(p => [...p]); gesto.L = muroCom(sel.t, o); } } } }
  else if (pts.size === 2) { if (gesto?.modo === 'leva' && gesto.mexeu) { fimLeva(); } const [a, b] = [...pts.values()]; const m = { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }; gesto = { modo: 'pinca', mexeu: true, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, D: cam.D, a: cam.a || 0, t: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), g: chao(m) }; } });
function puxa(g, ev) { vista(); const n = chao(ev); if (n && g) { const b = limites(); cam.x = Math.max(b[0] - 5, Math.min(b[2] + 5, cam.x + g[0] - n[0])); cam.y = Math.max(b[1] - 5, Math.min(b[3] + 5, cam.y + g[1] - n[1])); } pede(); }
function fimLeva() { sombra(); painel(); grava(); }
cv.addEventListener('pointermove', ev => { if (!pts.has(ev.pointerId) || !gesto) return; pts.set(ev.pointerId, ev);
  if (gesto.modo === 'gira') { cam.a = gesto.a - (ev.clientX - gesto.x) * .006; return pede(); }
  if (gesto.modo === 'pinca') { const [a, b] = [...pts.values()]; if (!b) return; cam.D = Math.max(6, Math.min(260, gesto.D * gesto.d / (Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1))); let t = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) - gesto.t; t = Math.atan2(Math.sin(t), Math.cos(t)); if (gesto.gira == null && Math.abs(t) > .17) gesto.gira = Math.sign(t) * .17; if (gesto.gira != null) cam.a = gesto.a + t - gesto.gira; return puxa(gesto.g, { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }); }
  if (!gesto.mexeu && Math.hypot(ev.clientX - gesto.x, ev.clientY - gesto.y) < 8) return; gesto.mexeu = true;
  if (gesto.modo === 'leva' && sel) { const g = chao(ev); if (!g || !gesto.g) return; const dx = g[0] - gesto.g[0], dy = g[1] - gesto.g[1], o = sel.o; if (sel.t === 'pecas') levaPeca(o, gesto.a[0] + dx, gesto.a[1] + dy, gesto.L); else { const x = enc(dx), y = enc(dy); if (mexeMuro('muros', o, gesto.L, () => o.pts = gesto.a.map(p => [arr(p[0] + x), arr(p[1] + y)]))) { refaz('muros', o); marca(); } } }
  else puxa(gesto.g, ev); });
const larga = ev => { if (!pts.delete(ev.pointerId) || !gesto) return; const g = gesto; if (g.modo === 'pinca') { if (pts.size === 1) { const p = [...pts.values()][0]; gesto = { modo: 'pan', mexeu: true, g: chao(p) }; } else gesto = null; return guardaCam(); } gesto = null;
  if (g.mexeu) return g.modo === 'leva' ? fimLeva() : guardaCam(); if (ev.type !== 'pointerup') return; const r = apanha(ev); if (sel) { if (!r || r[0] === 'chaos' || r[1] === sel.o) return r?.[1] === sel.o ? 0 : escolhe(); } if (r) { escolhe(...r); ensina(r[0]); } };
cv.addEventListener('pointerup', larga); cv.addEventListener('pointercancel', larga);
cv.addEventListener('contextmenu', ev => ev.preventDefault());
cv.addEventListener('wheel', ev => { ev.preventDefault(); const g = chao(ev); cam.D = Math.max(6, Math.min(260, cam.D * Math.exp(ev.deltaY * .0012))); puxa(g, ev); }, { passive: false });
const ENS = { pecas: 'Arrasta para mover. A bola amarela roda.', muros: 'Puxa as bolas brancas para esticar. Toca num + para dobrar.', chaos: 'Puxa os lados com o + para aumentar. Toca num + para criar um canto.' }, visto = {}; const ensina = t => { if (!visto[t]) { visto[t] = 1; dica(ENS[t], 4500); } };
let td; function dica(t, ms = 2600) { const d = $('dica'); d.textContent = t; d.className = 'on'; clearTimeout(td); td = setTimeout(() => d.className = '', ms); }

// ---------- paleta ----------
const ESP = 'Chão', PAR = 'Paredes', fig = (d, c) => `<svg class="fig" viewBox="0 0 78 78" style="stroke:none">${d.replaceAll('C1', c).replaceAll('C2', tom(c, .3)).replaceAll('C3', tom(c, -.28))}</svg>`, FC = '#f0b878', FM = '#7a63c9';
const rect = (w, d) => [[-w, -d], [w, -d], [w, d], [-w, d]];
const FORMAS = [
  { nome: 'Chão', t: 'chaos', svg: fig('<path d="M14 24h50l8 32H6z" fill="C1"/><path d="M6 56h66v6H6zM39 24v32M10 40h58" fill="C3" stroke="C3" stroke-width="2"/>', FC), o: () => ({ pts: rect(3, 2), cor: '#bce1f8', red: 1 }) },
  { nome: 'Chão redondo', t: 'chaos', svg: fig('<ellipse cx="39" cy="44" rx="33" ry="19" fill="C3"/><ellipse cx="39" cy="39" rx="33" ry="19" fill="C1"/>', FC), o: () => ({ pts: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [arr(Math.cos(i * PI / 4) * 3), arr(Math.sin(i * PI / 4) * 2.5)]), cor: '#d8ecaa', red: 1 }) },
  { nome: 'Sala com parede', t: 'chaos', svg: fig('<path d="M12 18h54l6 40H6z" fill="C1"/><path d="M18 26h42l4 24H14z" fill="#f0b878"/><path d="M6 58h66v9H6z" fill="C3"/>', FM), o: () => ({ pts: rect(4, 3), cor: '#c9c0e7', red: 1, muro: '#7a63c9' }) },
  { nome: 'Parede', t: 'muros', svg: fig('<path d="M8 28h62v26H8z" fill="C1"/><path d="M6 22h66v9H6z" fill="C2"/><path d="M6 50h66v6H6z" fill="C3"/>', FM), o: () => ({ pts: [[-2, 0], [2, 0]], cor: '#7a63c9', red: 1 }) },
  { nome: 'Parede em curva', t: 'muros', svg: fig('<path d="M14 62V40q0-16 16-16h36" fill="none" stroke="C3" stroke-width="16"/><path d="M14 56V36q0-14 16-14h36" fill="none" stroke="C2" stroke-width="12"/>', FM), o: () => ({ pts: [[-2, -2], [-2, 1], [2, 1]], cor: '#7a63c9', red: 1 }) },
  { nome: 'Parede em U', t: 'muros', svg: fig('<path d="M14 62V34q0-12 12-12h26q12 0 12 12v28" fill="none" stroke="C3" stroke-width="14"/><path d="M14 57V31q0-11 12-11h26q12 0 12 11v26" fill="none" stroke="C2" stroke-width="10"/>', FM), o: () => ({ pts: [[-2, -2], [-2, 1], [2, 1], [2, -2]], cor: '#7a63c9', red: 1 }) },
  ...Object.entries(CHAOS).filter(q => q[0]).map(([tipo, d]) => ({ nome: d.nome, t: 'chaos', tela: () => amostra(CHAOS, tipo, d.cor), o: () => ({ pts: rect(3, 2), cor: d.cor, red: 1, tipo }) })),
  ...Object.entries(MUROS).filter(q => q[0]).map(([tipo, d]) => ({ nome: d.nome, t: 'muros', tela: () => amostra(MUROS, tipo, d.cor), o: () => ({ pts: [[-2, 0], [2, 0]], cor: d.cor, red: 1, tipo }) }))];
let sec = ESP; const secDe = d => d.seccao;
const COR0 = CORES_CHAO[0];
function abreEspaco(t, o) { if (!muroCom(t, o).length) return; const a = o.pts; for (let r = 1; r < 14; r++) for (let i = 0; i < 12; i++) { const x = Math.cos(i * PI / 6) * r, y = Math.sin(i * PI / 6) * r; o.pts = a.map(p => [arr(p[0] + enc(x)), arr(p[1] + enc(y))]); if (!muroCom(t, o).length) return; } o.pts = a; }
function nova(q, em) { let o, t; const c = em || [cam.x, cam.y]; if (q.id) { t = 'pecas'; const [x, y] = c; o = { p: q.id, v: q.v0 || 0, x: enc(x), y: enc(y), r: 0, e: 1 }; }
  else { t = q.t; o = q.o(); o.pts = o.pts.map(p => [arr(p[0] + enc(c[0])), arr(p[1] + enc(c[1]))]); }
  if (t === 'pecas') { encosta(o); cabe(o, todosObst(o), 14); } else abreEspaco(t, o); mapa[t].push(o); refaz(t, o); if (t === 'pecas') { poe3(tres.get(o), o); if (cls(o) === 'porta') refazMuros(); } return [t, o]; }
function paleta() {
  const ss = [ESP, PAR]; if (LISTA.some(d => d.seccao === 'Bonecos')) ss.push('Bonecos'); for (const d of LISTA) if (!d.oculta && !ss.includes(secDe(d))) ss.push(secDe(d));
  $('seccoes').replaceChildren(...ss.map(s => { const b = h('button', { txt: s, role: 'tab', 'aria-selected': s === sec, on: () => { sec = s; paleta(); $('pecas').scrollTo(0, 0); } }); return b; }));
  const its = [...FORMAS.filter(q => sec === (q.t === 'chaos' ? ESP : PAR)), ...LISTA.filter(d => secDe(d) === sec && !d.oculta)];
  $('pecas').replaceChildren(...its.map(q => { const b = h('button', { title: q.nome }); if (q.svg) b.innerHTML = q.svg; else if (q.tela) b.append(q.tela()); else b.append(h('img', { src: MINIS[q.id] || '', alt: '', loading: 'lazy', draggable: false })); b.append(h('span', { txt: q.nome }));
    let a = null, saltou = 0; b.addEventListener('click', () => { if (Date.now() - saltou < 400) return; const [t, o] = nova(q); escolhe(t, o); grava(); ensina(t); });
    b.addEventListener('pointerdown', ev => { a = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; });
    b.addEventListener('pointermove', ev => { if (!a || ev.pointerId !== a.id) return; const dx = ev.clientX - a.x, dy = ev.clientY - a.y, lado = innerWidth > innerHeight && innerHeight <= 620; if (!a.o) { if (lado ? dx > -14 || Math.abs(dy) > -dx : dy > -14 || Math.abs(dx) > -dy) return; b.setPointerCapture(a.id); const g = chao(ev); if (!g) return; const [t, o] = nova(q, g); a.o = o; a.t = t; a.g = g; a.p = o.pts?.map(p => [...p]); escolhe(t, o); return; }
      const g = chao(ev); if (!g) return; if (a.t === 'pecas') levaPeca(a.o, ...g, a.L ??= todosObst(a.o)); else { const x = enc(g[0] - a.g[0]), y = enc(g[1] - a.g[1]); if (mexeMuro(a.t, a.o, a.ja ??= muroCom(a.t, a.o), () => { a.o.pts = a.p.map(p => [arr(p[0] + x), arr(p[1] + y)]); })) { refaz(a.t, a.o); marca(); } } });
    const fim = ev => { if (a?.o) { saltou = Date.now(); const r = $('vista').getBoundingClientRect(); if (ev.clientY > r.bottom || ev.clientX > r.right) { apaga(a.t, a.o); } else { sombra(); grava(); ensina(a.t); } } a = null; }; b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', fim); return b; }));
}
function apaga(t, o) { mapa[t].splice(mapa[t].indexOf(o), 1); tira(o); if (t === 'pecas' && cls(o) === 'porta') refazMuros(); escolhe(); grava(); }

// ---------- painel do que está escolhido ----------
const I = { esq: '<path d="M4 12a8 8 0 1 0 3-6.2M4 3v5h5"/>', dir: '<path d="M20 12a8 8 0 1 1-3-6.2M20 3v5h-5"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', dup: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>', lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', canto: '<path d="M5 20V12a7 7 0 0 1 7-7h8"/>', tira: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>', muro: '<path d="M4 6h16v12H4zM4 12h16M12 6v6M8 12v6M16 12v6"/>', cima: '<path d="m12 4 8 5-8 5-8-5zM4 14l8 5 8-5"/>', lapis: '<path d="m5 19 1-4L16 5l3 3L9 18z"/>' };
const bt = (t, i, on, p = {}) => { const b = h('button', { svg: I[i], on, ...p }); b.append(h('span', { txt: t })); return b; }, cor = (c, at, on) => { const b = h('button', { className: 'cor', 'aria-pressed': at, 'aria-label': 'Cor ' + c, on }); b.style.background = c; return b; }, linha = (...k) => h('div', { className: 'ops' }, ...k);
const uni = a => [...new Set(a)];
let verMuro = false;
function painel() {
  const s = $('sel'); $('paleta').hidden = !!sel; s.hidden = !sel; if (!sel) return; const { t, o } = sel, ant = [...s.querySelectorAll('.ops')].map(e => e.scrollLeft); let nome, info; const L = [], muda = f => () => { const a = { ...o }, L = t === 'pecas' ? obst(o) : muroCom(t, o); f(); if (t === 'pecas' ? !cabe(o, L, 1.6) : muroCom(t, o).some(q => !L.includes(q))) { for (const k in o) if (!(k in a)) delete o[k]; Object.assign(o, a); dica(t === 'pecas' ? 'Não cabe aqui. Afasta primeiro o que está à volta.' : CAMINHO); return painel(); } refaz(t, o); if (t === 'pecas' && cls(o) === 'porta') refazMuros(); marca(); fazPegas(); painel(); pede(); grava(); };
  const dup = bt('Duplicar', 'dup', () => { const c = JSON.parse(JSON.stringify(o)); if (t === 'pecas') { const f = inf(o), w = (f.cx[2] - f.cx[0]) * (o.e || 1) + .02, p = (f.cx[3] - f.cx[1]) * (o.e || 1) + .02, L = todosObst(c).concat(COLIDE.obstaculos(IND, { pecas: [o], muros: [], chaos: [] }, c)), cs = Math.cos(o.r), sn = Math.sin(o.r); let ok = false; for (const [x, y] of [[w, 0], [-w, 0], [0, -p], [0, p]]) { c.x = arr(o.x + x * cs - y * sn); c.y = arr(o.y + x * sn + y * cs); encosta(c); if (ok = !COLIDE.bate(IND, c, L).length) break; } if (!ok) cabe(c, L, 14); } else { c.pts = c.pts.map(p => [p[0] + 1, p[1] - 1]); abreEspaco(t, c); } mapa[t].push(c); refaz(t, c); if (t === 'pecas') { poe3(tres.get(c), c); if (cls(c) === 'porta') refazMuros(); } escolhe(t, c); grava(); }), lix = h('button', { className: 'ic apaga', svg: I.lixo, 'aria-label': 'Apagar', on: () => { apaga(t, o); dica('Apagado. Podes desfazer com a seta.'); } });
  if (t === 'pecas') {
    const d = IND[o.p] || { nome: 'Peça', v: [inf(o)], classe: '' }, f = inf(o), e = o.e || 1, B = x => num(x / ALT); nome = d.nome; info = `${d.classe === 'boneco' ? '' : `Altura ${B(f.h * e)}×, largura ${B((f.cx[2] - f.cx[0]) * e)}× o boneco. `}${CLASSE[d.classe] || ''}`;
    const roda = k => muda(() => o.r = Math.round((o.r + k * PI / 12) * 1e4) / 1e4), esc = k => muda(() => { const m = d.classe === 'boneco' ? .5 : d.classe === 'parede' ? .5 : Math.min(1, 1.25 / f.h), n = Math.max(m, Math.min(2.5, Math.round((e + k * .1) * 100) / 100)); if (n === e) dica(k < 0 ? 'Mais pequeno ficava a meia altura, mais baixo do que o boneco.' : 'Já está no máximo.'); o.e = n; });
    L.push(linha(bt('Rodar', 'esq', roda(1)), bt('Rodar', 'dir', roda(-1)), bt('Menor', 'menos', esc(-1)), bt('Maior', 'mais', esc(1)), dup));
    const at = d.v[Math.min(o.v || 0, d.v.length - 1)], ts = uni(d.v.map(q => q.tam)), cs = uni(d.v.map(q => q.cor)), vai = (a, b) => muda(() => { const i = d.v.findIndex(q => q.tam === a && q.cor === b); if (i >= 0) o.v = i; }); const op = []; if (ts.length > 1) op.push(...ts.map(q => h('button', { className: 'chip', txt: q, 'aria-pressed': q === at.tam, on: vai(q, at.cor) }))); if (cs.length > 1) op.push(...cs.map(q => cor(q, q === at.cor, vai(at.tam, q)))); if (op.length) L.push(linha(...op));
  } else {
    const f = t === 'chaos', b = caixaPts(o.pts), w = b[2] - b[0], p = b[3] - b[1]; let l = 0; for (let i = 1; i < o.pts.length; i++) l += Math.hypot(o.pts[i][0] - o.pts[i - 1][0], o.pts[i][1] - o.pts[i - 1][1]); nome = f ? 'Chão' : 'Parede'; info = f ? `Largura ${num(w / ALT)}×, fundo ${num(p / ALT)}× o boneco` : `Comprimento ${num(l / ALT)}×, altura ${num(HM / ALT)}× o boneco`;
    const esc = k => muda(() => { const c = centro(o), F = q => Math.max(.1, (q + k) / (q || 1)), fx = w > 1.5 || k > 0 && w > .1 ? F(w) : 1, fy = p > 1.5 || k > 0 && p > .1 ? F(p) : 1; if (f || o.pts.length > 2) o.pts = o.pts.map(q => [arr(c[0] + (q[0] - c[0]) * fx), arr(c[1] + (q[1] - c[1]) * fy)]); else { const n = Math.max(.5, l + k) / (l || 1); o.pts = o.pts.map(q => [arr(c[0] + (q[0] - c[0]) * n), arr(c[1] + (q[1] - c[1]) * n)]); } });
    const a = [bt('Menor', 'menos', esc(-1)), bt('Maior', 'mais', esc(1))]; if (f) a.push(bt('Parede à volta', 'muro', muda(() => { o.muro = o.muro ? 0 : CORES_MURO[0]; }), { 'aria-pressed': !!o.muro }), bt('Pôr por cima', 'cima', () => { mapa.chaos.push(...mapa.chaos.splice(mapa.chaos.indexOf(o), 1)); for (const q of mapa.chaos) refaz('chaos', q); grava(); }));
    a.push(bt('Cantos redondos', 'canto', muda(() => { o.red = o.red ? 0 : 1; }), { 'aria-pressed': !!o.red }), bt('Tirar canto', 'tira', muda(() => { o.pts = o.pts.filter((q, i) => i !== canto); canto = -1; }), { disabled: canto < 0 || o.pts.length <= (f ? 3 : 2) }), dup); L.push(linha(...a));
    const m = !f || o.muro && verMuro, LT = m ? MUROS : CHAOS, ct = f && m ? 'mt' : 'tipo', cc = f && m ? 'muro' : 'cor', tipo = LT[o[ct]] ? o[ct] || '' : '';
    const abas = f && o.muro ? [['Chão', false], ['Parede', true]].map(([x, v]) => h('button', { className: 'chip aba', txt: x, 'aria-pressed': verMuro === v, on: () => { verMuro = v; painel(); for (const e of s.querySelectorAll('.ops')) e.scrollLeft = 0; } })) : [];
    L.push(linha(...abas, ...Object.entries(LT).map(([k, d]) => { const b = h('button', { className: 'tipo', 'aria-pressed': k === tipo, on: muda(() => { if (k === tipo) return; o[ct] = k; o[cc] = d.cor; }) }, amostra(LT, k, k === tipo ? o[cc] : d.cor, 64), h('span', { txt: d.nome })); return b; })));
    L.push(linha(...(m ? CORES_MURO : CORES_CHAO).map(c => cor(c, c === o[cc], muda(() => { o[cc] = c; })))));
  }
  const tx = h('div', {}, h('b', { txt: nome }), h('span', { txt: info })); s.replaceChildren(h('div', { id: 'cab' }, tx, lix, h('button', { id: 'pronto', txt: 'Pronto', on: () => escolhe() })), ...L); [...s.querySelectorAll('.ops')].forEach((e, i) => e.scrollLeft = ant[i] || 0);
}

// ---------- guardar ----------
const K = 'editor-mapas-v1'; let loja = { mapas: {}, atual: null }, db = null, est = 'A guardar neste telemóvel.', ult = '', antes = [], depois = [], tg = 0, sujo = new Set();
try { const q = JSON.parse(localStorage.getItem(K)); if (q?.mapas) loja = q; } catch (e) { }
const escreve = () => { try { localStorage.setItem(K, JSON.stringify(loja)); return true; } catch (e) { return false; } }, limpo = m => JSON.stringify({ chaos: m.chaos, muros: m.muros, pecas: m.pecas });
const guardaCam = () => { if (!mapa) return; loja.cam = cam; escreve(); };
function grava() { const n = limpo(mapa); botoes(); if (n === ult) return; antes.push(ult); antes.length > 80 && antes.shift(); depois = []; ult = n; toca(); botoes(); }
function toca() { mapa.m = Date.now(); loja.mapas[mapa.id] = mapa; loja.atual = mapa.id; const ok = escreve(); est = ok ? 'Guardado neste telemóvel.' : 'Atenção: este navegador não está a guardar.'; sujo.add(mapa.id); clearTimeout(tg); tg = setTimeout(envia, 1500); }
let aEnviar = false; async function envia() { if (!db || aEnviar) return; aEnviar = true; try { while (sujo.size) { const id = [...sujo][0], m = loja.mapas[id]; sujo.delete(id); if (!m) continue; try { await db.doc('mapas/' + id).set({ nome: m.nome, m: m.m, json: JSON.stringify(m) }); est = 'Guardado. O Claude já consegue ver este mapa.'; } catch (e) { sujo.add(id); est = 'Guardado neste telemóvel. Ainda não chegou ao Claude.'; tg = setTimeout(envia, 15000); break; } } } finally { aEnviar = false; const e = $('est'); if (e) e.textContent = est; } }
const valido = m => m && Array.isArray(m.chaos) && Array.isArray(m.muros) && Array.isArray(m.pecas) && m.id;
async function ligaDb() { db = await window.claude?.use?.('db').catch(() => null) ?? null; if (!db) return; try { const s = await db.collection('mapas').get(); for (const d of s.docs) { try { const m = JSON.parse(d.data().json); if (!valido(m) || loja.fora?.includes(m.id)) continue; const l = loja.mapas[m.id]; if (!l || (l.m || 0) < (m.m || 0) && m.id !== mapa?.id) loja.mapas[m.id] = m; } catch (e) { } } for (const m of Object.values(loja.mapas)) { const d = s.docs.find(q => q.id === m.id); if (!d || (d.data().m || 0) < (m.m || 0)) sujo.add(m.id); } escreve(); if (!$('menu').hidden) menu(); } catch (e) { } envia(); }
function botoes() { $('desfaz').disabled = !antes.length; $('refazer').disabled = !depois.length; $('nome').lastElementChild.textContent = mapa?.nome || 'Mapa'; }
function volta(de, para) { if (!de.length) return; para.push(ult); ult = de.pop(); Object.assign(mapa, JSON.parse(ult)); escolhe(); refazTudo(); toca(); botoes(); }
$('desfaz').onclick = () => volta(antes, depois); $('refazer').onclick = () => volta(depois, antes);
function abre(m, c) { mapa = m; ult = limpo(m); antes = []; depois = []; loja.atual = m.id; escolhe(); refazTudo(); if (c) { cam = { ...c }; pede(); } else verTudo(); botoes(); fechaMenu(); escreve(); }
const nid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const cria = (nome, base) => { const m = { v: 1, id: nid(), nome, chaos: [], muros: [], pecas: [], ...JSON.parse(JSON.stringify(base)) }; m.nome = nome; loja.mapas[m.id] = m; abre(m); toca(); };
const nomeLivre = n => { const u = Object.values(loja.mapas).map(m => m.nome); let k = n, i = 2; while (u.includes(k)) k = `${n} ${i++}`; return k; };
const vazio = () => cria(nomeLivre('O meu mapa'), { chaos: [{ pts: rect(10, 7), cor: COR0, red: 1, muro: '#7a63c9' }], pecas: [{ p: 'boneco-obras', v: 0, x: 0, y: 0, r: 0, e: 1 }, { p: 'porta', v: 1, x: 0, y: -7, r: 0, e: 1 }] });
let MODELOS = [{ nome: 'Supermercado', texto: 'Partir do supermercado que já viste', f: 'modelo-supermercado.json' }];
const exemplo = async q => { try { const r = await fetch(q.f); if (!r.ok) throw 0; const m = await r.json(); cria(nomeLivre(q.nome), { chaos: m.chaos, muros: m.muros, pecas: m.pecas }); } catch (e) { dica('Não consegui abrir o exemplo. Tenta outra vez.'); } };
function fechaMenu() { $('menu').hidden = true; }
function menu(conf) {
  const c = $('cx'), ms = Object.values(loja.mapas).sort((a, b) => (b.m || 0) - (a.m || 0)), k = [h('h1', { txt: mapa ? 'Os meus mapas' : 'Editor de mapas' })];
  if (!mapa) k.push(h('p', { txt: 'Arrasta peças com o dedo, estica o chão e as paredes, e passeia lá dentro com um boneco.' }));
  if (mapa) { const i = h('input', { id: 'nomeMapa', value: mapa.nome, maxLength: 40, 'aria-label': 'Nome deste mapa' }); i.addEventListener('input', () => { mapa.nome = i.value.trim() || 'Sem nome'; botoes(); toca(); }); k.push(i, h('p', { id: 'est', txt: est })); }
  if (ms.length) k.push(h('h2', { txt: 'Abrir' }), ...ms.map(m => conf === m.id ? h('div', { className: 'lin' }, h('span', { txt: `Apagar "${m.nome}" de vez?`, style: 'flex:1' }), h('button', { className: 'grd', style: 'flex:none;background:#ffe1dd;color:#a81c10', txt: 'Apagar', on: () => { delete loja.mapas[m.id]; (loja.fora ??= []).push(m.id); sujo.delete(m.id); db?.doc('mapas/' + m.id).delete().catch(() => { }); escreve(); if (mapa?.id === m.id) { mapa = null; const o = Object.values(loja.mapas)[0]; if (o) abre(o); } menu(); } }), h('button', { className: 'grd', style: 'flex:none', txt: 'Não', on: () => menu() })) : h('div', { className: 'lin' }, h('button', { className: 'grd' + (m === mapa ? ' at' : ''), txt: m.nome, on: () => m === mapa ? fechaMenu() : abre(m) }), h('button', { className: 'ic', svg: I.dup, 'aria-label': 'Duplicar ' + m.nome, on: () => cria(nomeLivre(m.nome), { chaos: m.chaos, muros: m.muros, pecas: m.pecas }) }), h('button', { className: 'ic', svg: I.lixo, 'aria-label': 'Apagar ' + m.nome, on: () => menu(m.id) }))));
  k.push(h('button', { className: 'grd pr', id: 'deFora', txt: 'Colar um mapa feito fora', on: colar }), h('h2', { txt: 'Começar um mapa' }), h('button', { className: 'grd pr', txt: 'Mapa vazio, só chão e paredes', on: vazio }), ...MODELOS.map(q => h('button', { className: 'grd', txt: q.texto, on: () => exemplo(q) })));
  if (mapa) k.push(h('div', { className: 'duas' }, h('button', { className: 'grd', txt: 'Copiar o mapa', on: async () => { try { await navigator.clipboard.writeText(JSON.stringify(mapa)); dica('Copiado. Já o podes colar numa conversa.'); } catch (e) { dica('O navegador não deixou copiar.'); } fechaMenu(); } }), h('button', { className: 'grd pr', txt: 'Fechar', on: fechaMenu })));
  c.replaceChildren(...k); $('menu').hidden = false;
}
// ---------- mapas feitos fora do editor ----------
// Junta o que vier de fora a uma cópia: o mapa de partida nunca muda. `de` lembra de que mapa veio, para as partes seguintes.
let textoFora = '';
function colar() {
  const ms = Object.values(loja.mapas).sort((a, b) => (b.m || 0) - (a.m || 0)), TIPOS = { chao: Object.fromEntries(Object.entries(CHAOS).map(([k, d]) => [k, d.cor])), muro: Object.fromEntries(Object.entries(MUROS).map(([k, d]) => [k, d.cor])) };
  const area = h('textarea', { id: 'texto', placeholder: 'Cola aqui o texto que ele te deu', 'aria-label': 'Texto do mapa', spellcheck: false, value: textoFora }), res = h('div', { id: 'res', role: 'status' }), fich = h('input', { type: 'file', accept: '.json,.txt,application/json,text/plain', hidden: true });
  const s = h('select', { id: 'junto', 'aria-label': 'Juntar a que mapa' }, ...ms.map(m => h('option', { value: m.id, txt: `${m.nome} (${m.pecas.length} peças)` })), h('option', { value: '', txt: 'A nenhum, é um mapa inteiro' })); let d = null;
  const mostra = () => {
    if (!d) return; const b = loja.mapas[s.value], ref = b || ms.find(m => IMPORTA.inteiro(d, m)), r = IMPORTA.junta(IND, TIPOS, b, d), q = (x, a, z) => `${x} ${x === 1 ? a : z}`, falta = b || !ref ? 0 : ref.pecas.filter(o => !r.mapa.pecas.some(k => k.p === o.p && Math.hypot(k.x - o.x, k.y - o.y) < .06)).length; if (falta) r.avisos.unshift(`${falta === 1 ? 'Falta 1 peça' : `Faltam ${falta} peças`} que tinhas em "${ref.nome}".`);
    const nada = !(r.n.pecas + r.n.chaos + r.n.muros), lista = r.avisos.slice(0, 6).map(t => h('li', { txt: t })); if (r.avisos.length > 6) lista.push(h('li', { txt: `E mais ${r.avisos.length - 6}.` }));
    res.replaceChildren(h('p', { className: nada ? 'mau' : 'bom', txt: nada ? 'Não há nada de novo para juntar.' : `Entram ${q(r.n.pecas, 'peça', 'peças')}, ${q(r.n.chaos, 'chão', 'chãos')} e ${q(r.n.muros, 'parede', 'paredes')}.${b ? ` "${b.nome}" fica como está; abre-se uma cópia.` : ''}` }), ...(lista.length ? [h('p', { txt: `${q(r.avisos.length, 'aviso', 'avisos')}:` }), h('ul', {}, ...lista), h('button', { className: 'grd', txt: 'Copiar os avisos para lhe enviar', on: () => copia('O editor encontrou estes problemas no mapa que me deste:\n- ' + r.avisos.join('\n- ') + '\n\nCorrige-os. ' + (d.novo ? 'Envia outra vez esta parte inteira, com "novo": true.' : 'Envia outra vez só o que ficou de fora.')) })] : []),
      ...(nada ? [] : [h('button', { className: 'grd pr', id: 'abreFora', txt: 'Abrir como mapa novo', on: () => { const de = b ? b.de || b.id : d.base, nome = b ? (b.de ? b.nome.replace(/ \d+$/, '') : `${b.nome.slice(0, 26)} + ideias`) : String(d.nome || 'Mapa de fora').slice(0, 30); textoFora = ''; cria(nomeLivre(nome), { ...r.mapa, ...(de ? { de } : {}) }); } })]));
  };
  const copia = async t => { try { await navigator.clipboard.writeText(t); dica('Copiado.'); } catch (e) { dica('O navegador não deixou copiar.'); } };
  const ve = () => { textoFora = area.value; const r = IMPORTA.le(area.value); d = r.d || null; s.hidden = rot.hidden = !d; if (!d) return res.replaceChildren(...(area.value.trim() ? [h('p', { className: 'mau', txt: r.erro })] : []));
    const todo = ms.filter(m => IMPORTA.inteiro(d, m)).sort((x, y) => IMPORTA.jaTem(d, y) - IMPORTA.jaTem(d, x))[0]; /* trouxe tudo: junta na mesma, para o que já lá estava ficar igual */ s.value = todo ? todo.id : d.novo || d.id && !d.base ? '' : (ms.find(m => d.base && (m.id === d.base || m.de === d.base)) || mapa || ms[0])?.id || ''; mostra(); };
  const rot = h('p', { txt: 'Juntar a:' }); let tv; area.addEventListener('input', () => { clearTimeout(tv); tv = setTimeout(ve, 250); }); s.addEventListener('change', mostra); fich.addEventListener('change', async () => { const f = fich.files[0]; if (f) { area.value = await f.text(); ve(); } fich.value = ''; });
  $('cx').replaceChildren(h('h1', { txt: 'Colar um mapa' }), h('p', { txt: 'Serve para o que o ChatGPT te der. Os teus mapas não mudam: abre-se sempre uma cópia.' }), area, h('div', { className: 'duas' }, h('button', { className: 'grd', txt: 'Colar', on: async () => { try { area.value = await navigator.clipboard.readText(); ve(); } catch (e) { area.focus(); dica('Carrega no espaço branco com o dedo parado e escolhe Colar.', 4500); } } }), h('button', { className: 'grd', txt: 'Abrir ficheiro', on: () => fich.click() })), fich, rot, s, res, h('button', { className: 'grd', txt: 'Voltar', on: () => menu() })); ve();
}
$('nome').onclick = () => menu(); $('menu').addEventListener('click', ev => { if (ev.target === $('menu') && mapa && !$('texto')) fechaMenu(); });
let giro = 0; $('girar').onclick = () => { cancelAnimationFrame(giro); const q = PI / 4, de = cam.a || 0, para = (Math.round(de / q) + 1) * q, t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 260; const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / dur)); cam.a = de + (para - de) * (1 - (1 - k) ** 3); if (k < 1) giro = requestAnimationFrame(f); else { cam.a = Math.atan2(Math.sin(para), Math.cos(para)); guardaCam(); } pede(); }; giro = requestAnimationFrame(f); dica(matchMedia('(pointer:coarse)').matches ? 'Também giras com dois dedos.' : 'Também giras a arrastar com o botão direito do rato.'); };
$('tudo').onclick = verTudo; $('cima').onclick = () => { cima = !cima; $('cima').setAttribute('aria-pressed', cima); pede(); }; $('iman').onclick = () => { iman = !iman; $('iman').setAttribute('aria-pressed', iman); dica(iman ? 'Íman ligado: as peças alinham-se.' : 'Íman desligado: movimento livre.'); };

// ---------- passear ----------
const BON = () => LISTA.filter(d => d.seccao === 'Bonecos').map(d => d.id), VEL = { 'boneco-obras': 2.06, 'boneco-lobo': 2.36, 'boneco-arvore': 1.72 }, MS = new T.Mesh(new T.CircleGeometry(.36, 20), new T.MeshBasicMaterial({ color: '#2b1233', transparent: true, opacity: .3, depthWrite: false }));
let joy = null;
function passeia() {
  const ps = BON(); if (!ps.length || !mapa) return; escolhe(); const b = mapa.pecas.find(p => cls(p) === 'boneco'), o = b || { x: cam.x, y: cam.y, p: ps[0], r: 0 }; if (b) tres.get(b).visible = false;
  anda = { b, x: o.x, y: o.y, r: o.r, id: o.p, t: 0, ant: performance.now(), g: new T.Group(), len: 0, q: 0 }; raiz.add(anda.g); anda.g.add(MS); MS.position.z = .06; vesteBoneco();
  anda.muros = todosMuros().flatMap(w => troços(w).map(t => t.fecha ? [...t.pts, t.pts[0]] : t.pts)); anda.chaos = mapa.chaos.map(linhaChao); anda.solto = !anda.chaos.some(c => dentro(c, o.x, o.y));
  anda.cxs = mapa.pecas.filter(p => !['esconde', 'boneco', 'porta', 'parede', 'chao'].includes(cls(p))); anda.esc = mapa.pecas.filter(p => cls(p) === 'esconde'); document.body.classList.add('anda'); $('andar').hidden = false; dica(innerHeight > innerWidth ? 'Arrasta o dedo para andar. Deita o telemóvel para veres como no jogo.' : matchMedia('(pointer:coarse)').matches ? 'Arrasta o dedo para andar.' : 'Anda com as setas do teclado ou a arrastar com o rato.', 4500); sombraPed = true; anda.raf = requestAnimationFrame(passo);
}
async function vesteBoneco() { const a = anda, id = a.id, g = await geo(IND[id].v[0]).catch(() => null); if (!g || anda !== a || a.id !== id) return; a.m && a.g.remove(a.m); a.m = new T.Mesh(g, MATS); a.g.add(a.m); }
const local = (o, x, y) => { const c = Math.cos(o.r), s = Math.sin(o.r), e = o.e || 1, dx = x - o.x, dy = y - o.y; return [(dx * c + dy * s) / e, (-dx * s + dy * c) / e]; };
function empurra(a) { const R = .27;
  for (const o of a.cxs) { const e = o.e || 1, r = R / e, f = inf(o).cx, [x, y] = local(o, a.x, a.y); const px = Math.max(f[0], Math.min(f[2], x)), py = Math.max(f[1], Math.min(f[3], y)); let dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d >= r) continue; let nx, ny; if (d > 1e-6) { nx = px + dx / d * r; ny = py + dy / d * r; } else { const q = [[x - f[0], 0], [f[2] - x, 1], [y - f[1], 2], [f[3] - y, 3]].sort((u, v) => u[0] - v[0])[0][1]; nx = q === 0 ? f[0] - r : q === 1 ? f[2] + r : x; ny = q === 2 ? f[1] - r : q === 3 ? f[3] + r : y; } const c = Math.cos(o.r), s = Math.sin(o.r); a.x = o.x + (nx * c - ny * s) * e; a.y = o.y + (nx * s + ny * c) * e; }
  for (const P of a.muros) for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((a.x - p[0]) * dx + (a.y - p[1]) * dy) / (dx * dx + dy * dy || 1))), x = a.x - p[0] - dx * t, y = a.y - p[1] - dy * t, d = Math.hypot(x, y), m = R + .22; if (d < m && d > 1e-6) { a.x += x / d * (m - d); a.y += y / d * (m - d); } } }
function passo(t) {
  const a = anda; if (!a) return; const real = t - a.ant, dt = Math.min(.05, real / 1000); a.ant = t; a.q++; if (a.q > 20 && real < 250) { a.len += real; if (a.q === 80) { if (a.len / 60 > 26 && PR > 1) { PR = Math.max(1, PR - .5); ren.setPixelRatio(PR); tam(); } a.q = 20; a.len = 0; } }
  const j = joy?.v, f = j ? Math.min(1, Math.hypot(...j)) : 0; if (f > .12) { const v = (VEL[a.id] || 2) * dt, l = Math.hypot(...j), ox = a.x, oy = a.y; a.x += j[0] / l * v; a.y += j[1] / l * v; empurra(a); empurra(a); if (!a.solto && !a.chaos.some(c => dentro(c, a.x, a.y))) { a.x = ox; a.y = oy; } const al = Math.atan2(j[0], -j[1]); a.r += Math.atan2(Math.sin(al - a.r), Math.cos(al - a.r)) * Math.min(1, dt * 12); a.t += dt * 11; } else a.t = Math.round(a.t / PI) * PI;
  a.g.position.set(a.x, a.y, 0); const esc = a.esc.some(o => { const [x, y] = local(o, a.x, a.y), c = inf(o).cx, k = .82; return x > c[0] * k && x < c[2] * k && y > c[1] * k && y < c[3] * k; }); if (a.m) { a.m.rotation.set(0, Math.sin(a.t) * .07, a.r); a.m.position.z = Math.abs(Math.sin(a.t)) * .09; a.m.material = esc ? MATST : MATS; } if (esc && !a.escd) dica('Aqui estás escondido.'); a.escd = esc;
  poeCamara(a.x, a.y, 11.83, .98); rl2.origin.copy(camara.position); alvo.set(a.x, .7, -a.y); rl2.direction.copy(alvo).sub(rl2.origin).normalize(); const dist = alvo.distanceTo(rl2.origin); for (const o of mapa.pecas) { const m = tres.get(o)?.children[0]; if (!m || Math.hypot(o.x - a.x, o.y - a.y) > 6) { if (m && m.material === MATST) m.material = MATS; continue; } const c = cls(o); if (c === 'boneco' || c === 'esconde' && !esc) { if (m.material === MATST) m.material = MATS; continue; } const d = bateCaixa(o, rl2, 0), q = c === 'esconde' ? esc && Math.hypot(o.x - a.x, o.y - a.y) < 1 : d && d < dist; if (Array.isArray(m.material)) m.material = q ? MATST : MATS; }
  desenha(); a.raf = requestAnimationFrame(passo);
}
const rl2 = new T.Ray(), alvo = new T.Vector3();
$('passear').onclick = passeia; $('sair').onclick = () => { const a = anda; cancelAnimationFrame(a.raf); anda = null; joy = null; $('joy').hidden = true; raiz.remove(a.g); if (a.b) tres.get(a.b).visible = true; for (const g of tres.values()) for (const m of g.children) if (m.material === MATST) m.material = MATS; document.body.classList.remove('anda'); $('andar').hidden = true; cam.x = a.x; cam.y = a.y; cam.D = Math.min(cam.D, 24); sombra(); };
$('troca').onclick = () => { const l = BON(); anda.id = l[(l.indexOf(anda.id) + 1) % l.length]; vesteBoneco(); };
$('andar').addEventListener('pointerdown', ev => { if (ev.target.closest('button') || joy) return; $('andar').setPointerCapture(ev.pointerId); const r = $('andar').getBoundingClientRect(); joy = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, v: [0, 0] }; const e = $('joy'); e.hidden = false; e.style.left = ev.clientX - r.left + 'px'; e.style.top = ev.clientY - r.top + 'px'; e.firstElementChild.style.transform = ''; });
$('andar').addEventListener('pointermove', ev => { if (joy?.id !== ev.pointerId) return; let x = (ev.clientX - joy.x) / 46, y = (ev.clientY - joy.y) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.v = [x, -y]; $('joy').firstElementChild.style.transform = `translate(${x * 46}px,${y * 46}px)`; });
for (const n of ['pointerup', 'pointercancel']) $('andar').addEventListener(n, ev => { if (joy?.id === ev.pointerId) { joy = null; $('joy').hidden = true; } });
const TEC = {}, teclas = () => { if (!anda || joy?.id != null) return; const x = (TEC.ArrowRight || 0) - (TEC.ArrowLeft || 0), y = (TEC.ArrowUp || 0) - (TEC.ArrowDown || 0); joy = x || y ? { v: [x, y] } : null; };
addEventListener('keydown', ev => { if (['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) return; TEC[ev.key] = 1; teclas(); if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') { ev.preventDefault(); $(ev.shiftKey ? 'refazer' : 'desfaz').click(); } if (sel && (ev.key === 'Delete' || ev.key === 'Backspace')) apaga(sel.t, sel.o); if (ev.key === 'Escape') mapa && !$('menu').hidden ? fechaMenu() : sel && escolhe(); }); addEventListener('keyup', ev => { TEC[ev.key] = 0; teclas(); });

// ---------- arranque ----------
async function comeca(q) {
  try { const r = await fetch('pecas/indice.json'); if (!r.ok) throw 0; [LISTA, MINIS] = await Promise.all([r.json(), pacote('minis')]); IND = Object.fromEntries(LISTA.map(d => [d.id, d])); } catch (e) { dica('Não consegui carregar as peças. Abre a página outra vez.', 60000); }
  try { const r = await fetch('modelos.json'); if (r.ok) MODELOS = await r.json(); } catch (e) { } paleta(); botoes(); tam(); if (valido(q?.mapa)) { const l = loja.mapas[q.mapa.id]; if (!l || (l.m || 0) <= (q.mapa.m || 0)) loja.mapas[q.mapa.id] = q.mapa; loja.atual = q.mapa.id; } const m = loja.mapas[loja.atual]; if (valido(m)) abre(m, q?.cam || loja.cam); else menu(); ligaDb();
}
window.claude?.hot?.snapshot?.(() => ({ mapa, cam })); window.claude?.hot?.ready ? window.claude.hot.ready(comeca) : comeca(window.claude?.hot?.data ?? {});
window.editorTeste = { get mapa() { return mapa; }, get cam() { return cam; }, get anda() { return anda; }, get sel() { return sel; }, ecra, cruza: () => mapa.pecas.reduce((n, o) => n + COLIDE.bate(IND, o, COLIDE.obstaculos(IND, mapa, o)).length, 0), info: () => ren.info.render };
}
