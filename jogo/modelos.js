// Modelos 3D feitos por código: formas simples, cor por vértice, sombreado em degraus e contorno escuro.
const V3 = THREE.Vector3, ZU = { zona: { value: new THREE.Vector4(-1e5, -1e5, 1e5, 1e5) }, cor: { value: new THREE.Vector3(.08, .03, .2) }, forca: { value: .72 } };
const grad = new THREE.DataTexture(new Uint8Array([135, 205, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
// fora da zona tudo escurece (loja) ou gela (armazém)
function zonar(m, extra) {
  m.onBeforeCompile = s => {
    s.uniforms.uZona = ZU.zona; s.uniforms.uZCor = ZU.cor; s.uniforms.uZF = ZU.forca;
    s.vertexShader = 'varying vec3 vW;\n' + (extra ? 'attribute vec3 sn;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (extra ? `transformed += sn * ${extra.toFixed(2)};` : ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nvW = (modelMatrix * wq).xyz;');
    s.fragmentShader = 'varying vec3 vW; uniform vec4 uZona; uniform vec3 uZCor; uniform float uZF;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat zd = max(max(uZona.x - vW.x, vW.x - uZona.z), max(uZona.y - vW.z, vW.z - uZona.w));\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uZCor, smoothstep(0., 14., zd) * uZF);');
  }; m.customProgramCacheKey = () => 'z' + (extra || 0); return m;
}
const novoMat = () => zonar(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }));
const MAT = novoMat(), linhaCor = e => zonar(new THREE.MeshBasicMaterial({ color: '#7d7486', vertexColors: true, side: THREE.BackSide }), e), LINHA = linhaCor(.7), LINHAF = linhaCor(.6); // contorno fino e na cor da própria peça, só mais escura; nunca preto

let SEG = 1; // cantos mais redondos só nas personagens
function caixa(w, h, d, r = 3, seg = SEG) { // caixa de cantos redondos
  if (!r) return new THREE.BoxGeometry(w, h, d); r = Math.min(r, w / 2, h / 2, d / 2); const s = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, q = .5 / s, v = new V3(), k = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); k.copy(v); k.x -= Math.sign(k.x) * q; k.y -= Math.sign(k.y) * q; k.z -= Math.sign(k.z) * q; k.normalize(); p.setXYZ(i, (w / 2 - r) * Math.sign(v.x) + k.x * r, (h / 2 - r) * Math.sign(v.y) + k.y * r, (d / 2 - r) * Math.sign(v.z) + k.z * r); n.setXYZ(i, k.x, k.y, k.z); }
  return g;
}
const bola = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), cil = (a, b, h, s = 14) => new THREE.CylinderGeometry(a, b, h, s), meia = (r, a = 16) => new THREE.SphereGeometry(r, a, 8, 0, 6.2832, 0, 1.5708);
const torno = (pts, s = 18) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), s), aro = (r, t) => new THREE.TorusGeometry(r, t, 7, 18);
// Forma redonda: e = 2 é um ovo, valores maiores aproximam-se de uma almofada. Q é o detalhe (mais alto nos menus)
let Q = 1;
function ovo(w, h, d, e = 2.4) {
  const t = Math.max(w, h, d), n = t > 30 ? 18 : t > 14 ? 12 : 9, g = new THREE.SphereGeometry(1, Math.round(n * Q), Math.round(n * .7 * Q)), p = g.attributes.position, m = g.attributes.normal, v = new V3(), A = Math.abs;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar((A(v.x) ** e + A(v.y) ** e + A(v.z) ** e) ** (-1 / e)); p.setXYZ(i, v.x * w / 2, v.y * h / 2, v.z * d / 2); const f = (q, l) => Math.sign(q) * A(q) ** (e - 1) / l; v.set(f(v.x, w), f(v.y, h), f(v.z, d)).normalize(); m.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
const tubo = (pts, raio, n = 16, fecha = false, l = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), fecha), Math.round(n * Q), raio, l, fecha), anelR = (pts, n = 20) => torno(pts, Math.round(n * Q)), arco3 = (r, t, a = Math.PI, n = 14) => new THREE.TorusGeometry(r, t, 7, Math.round(n * Q), a);
// tubo curvo que vai afinando até à ponta
function chifre(pts, r0, r1, n = 12) { const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), N = Math.round(n * Q), l = 10, g = new THREE.TubeGeometry(c, N, 1, l), p = g.attributes.position, v = new V3(), o = new V3(); for (let i = 0; i <= N; i++) { const t = i / N, k = (r0 + (r1 - r0) * t) * (t > .86 ? Math.sqrt(Math.max(0, 1 - ((t - .86) / .14) ** 2)) : 1); c.getPointAt(t, o); for (let j = 0; j <= l; j++) { const q = i * (l + 1) + j; v.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o); p.setXYZ(q, v.x, v.y, v.z); } } return g; }
const placa = (d, e) => { const s = new THREE.Shape(); d.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }).translate(0, 0, -e / 2); };
class Obra {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = 0; }
  // o: {r:[rx,ry,rz], s:[escala], ao:sombra em baixo}
  add(g, cor, x = 0, y = 0, z = 0, o = {}) {
    if (g.index) g = g.toNonIndexed(); else g = g.clone(); const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), new V3(...(o.s || [1, 1, 1]))); g.applyMatrix4(m); g.computeBoundingBox();
    const P = g.attributes.position, N = g.attributes.normal, y0 = g.boundingBox.min.y, hh = g.boundingBox.max.y - y0 || 1, c = new THREE.Color(cor), ao = o.ao ?? .24, mp = new Map(), ks = [];
    for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 20)},${Math.round(P.getY(i) * 20)},${Math.round(P.getZ(i) * 20)}`; ks.push(k); const e = mp.get(k) || [0, 0, 0]; e[0] += N.getX(i); e[1] += N.getY(i); e[2] += N.getZ(i); mp.set(k, e); }
    for (let i = 0; i < P.count; i++) { const f = 1 - ao + ao * (P.getY(i) - y0) / hh, e = mp.get(ks[i]), l = o.linha === false ? 1e9 : Math.hypot(...e) || 1; this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r * f, c.g * f, c.b * f); this.s.push(e[0] / l, e[1] / l, e[2] / l); }
    return this;
  }
  geo() { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c], ['sn', this.s]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g; }
  malha(m = MAT, L = LINHA) { return malha(this.geo(), m, L); }
}
function malha(g, m = MAT, L = LINHA) { const a = new THREE.Mesh(g, m); a.castShadow = a.receiveShadow = true; if (L) a.add(new THREE.Mesh(g, L)); return a; }

// tamanho de um boneco: `esc` é o tamanho todo e `mag` (se houver) torna-o mais magro sem lhe mudar a altura
function tamanhoDe(b, largo = 1, alto = largo) { const e = b.M.esc, m = e * (b.M.mag || 1); b.scale.set(m * largo, e * alto, m * largo); }
function criaBoneco(kind, tint = 0, cinto, fino) {
  if (kind === 'alvo') return criaAlvo(tint);
  if (Figura.tem(kind)) return Figura.cria(kind, tint, cinto);
}
// As pernas e o olhar vão para onde se anda. Ao disparar só o tronco (com os braços e a cabeça) se vira para o alvo; o corpo só roda o que o tronco já não consegue torcer.
// A mirar, sem disparar, só a cabeça olha para lá. Parado, no fim do tiro o corpo acompanha. Saltos e supers fazem-se com o corpo todo
const TORCE = { anda: 1.7, para: .8, cabeca: 1.1 };
function tronco(b, q, dt) {
  const volta = v => Math.atan2(Math.sin(v), Math.cos(v)), lim = (v, m) => Math.max(-m, Math.min(m, v)), tiro = q.atk > 0, mira = q.segura > 0, anda = q.mv && q.dir !== undefined; let base = q.a, t = 0, c = 0;
  if (!(q.pulo > 0 || q.morde > 0 || q.sup > 0 || q.dash > 0 || q.voo > 0 || q.festa || q.triste)) {
    if (b.kind === 'obras' && (tiro || mira) || b.kind === 'sombra' && mira || q.braco || q.escudo > 0 || q.chega > 0) base = q.a; /* o das obras vira o corpo todo para a mira (pedido do Jorge) */ else if (anda) base = q.dir; else if (tiro || mira) base = b.base ?? q.a; let d = volta(q.a - base); if (Math.abs(d) > 2.3 && d * (b.torce || b.olha || 0) < 0) d += d > 0 ? -2 * Math.PI : 2 * Math.PI; // de costas: não troca de lado a meio
    if (tiro) { t = lim(d, anda ? TORCE.anda : TORCE.para); base = q.a - t; } else if (mira) { c = lim(d, TORCE.cabeca); if (!anda) base = q.a - c; }
  }
  b.base = base; b.torce = (b.torce || 0) + (t - (b.torce || 0)) * (1 - Math.exp(-(tiro ? 32 : 13) * dt)); b.olha = (b.olha || 0) + (c - (b.olha || 0)) * (1 - Math.exp(-16 * dt)); return { ...q, a: base };
}
function animaBoneco(b, q, dt = 1 / 60) {
  if (b.fig) q = tronco(b, q, dt);
  const alvo = Math.PI / 2 - q.a, falta = Math.atan2(Math.sin(alvo - b.ry), Math.cos(alvo - b.ry));
  if (!b.fig) b.ry += falta * (1 - Math.exp(-18 * dt)); else if (dt > .2) { b.ry += falta; b.vry = 0; } else { const w = 27, e = Math.exp(-w * dt), x = -falta, j = (b.vry || 0) + x * w; b.ry += falta + e * (x + j * dt); b.vry = e * ((b.vry || 0) - j * w * dt); } /* começa a rodar e trava devagar, em vez de arrancar de repente */ b.giro.rotation.set(0, b.ry, 0); b.giro.position.y = 0;
  if (b.alvo) return animaAlvo(b, q, dt);
  return Figura.anima(b, q, dt);
}

/* ---------- bonecos do treino: sempre-em-pé que balançam quando levam ---------- */
const ALVOS = {};
function criaAlvo(t) {
  const g = ALVOS[t] ||= (() => {
    const [c, e, w] = PAL.alvo[t], o = new Obra(), y0 = t === 2 ? 12 : 0; Q = 1.3;
    o.add(torno([[0, 0], [15, .5], [24, 5], [28, 14], [27.500, 23], [25.500, 29]], 26), e, 0, y0, 0).add(torno([[25.500, 29], [23, 38], [21, 47], [18.500, 54]], 26), c, 0, y0, 0).add(torno([[18.500, 54], [19.500, 57], [19.500, 62], [18, 65]], 26), w, 0, y0, 0, { ao: 0 }).add(torno([[18, 65], [20.500, 74], [20, 84], [15, 93], [7, 97.500], [0, 98.500]], 26), c, 0, y0, 0, { ao: .1 });
    for (const [r, k, z] of [[13, w, 0], [9, '#e8392c', 1], [4.500, w, 2]]) o.add(cil(r, r, 3, 24), k, 0, y0 + 36, 23 + z * .9, { r: [1.33, 0, 0], ao: 0, linha: !z }); // alvo na barriga
    for (const k of [-1, 1]) o.add(ovo(9, 12, 5), '#ffffff', k * 7.500, y0 + 79, 18.500, { ao: 0, linha: false }).add(ovo(4.500, 6.500, 3), INK, k * 6.800, y0 + 78, 21, { ao: 0, linha: false }).add(caixa(12, 3.500, 4, 1.500), INK, k * 7.500, y0 + 87.500, 18, { r: [0, 0, k * (t === 3 ? .4 : -.12)], ao: 0, linha: false });
    if (t === 3) o.add(cil(7.500, 9, 26, 16), '#4a4160', 0, y0 + 66, 27, { r: [1.5708, 0, 0] }).add(aro(8, 2.400), '#ffd21f', 0, y0 + 66, 40, { ao: 0 }); else o.add(ovo(t === 1 ? 20 : 11, 4, 3), INK, 0, y0 + 69.500, 19, { ao: 0, linha: false });
    if (t === 1) for (const k of [-1, 1]) o.add(chifre([[k * 13, y0 + 88, 0], [k * 24, y0 + 95, 0], [k * 25, y0 + 108, 0]], 5, 1), '#fff3cf', 0, 0, 0);
    if (t === 2) { o.add(caixa(62, 6, 34, 3), '#ffd21f', 0, 10, 0); for (const x of [-20, 20]) for (const z of [-12, 12]) o.add(cil(5, 5, 6, 12), '#3a3350', x, 5, z, { r: [1.5708, 0, 0] }); }
    if (t === 4) o.add(chifre([[0, 97, 0], [2, 106, -2], [8, 111, -3]], 3, 1), e, 0, 0, 0); Q = 1; return o.geo();
  })(), b = new THREE.Group(), giro = new THREE.Group(), tr = new THREE.Group(), mat = novoMat(), esc = [1, 1.85, 1, 1, .62][t]; b.add(giro); giro.add(tr); tr.add(malha(g, mat)); tr.scale.setScalar(esc); return Object.assign(b, { giro, tr, mat, kind: 'alvo', alvo: true, M: { cab: 74, esc: 1 }, ry: 0, bx: 0, bz: 0, vx: 0, vz: 0, br: [] });
}
function animaAlvo(b, q, dt) {
  const d = Math.min(dt, .04); if (q.hurt > .15 && !(b.ant > .15)) { const a = q.vem ?? 0; b.vx += Math.sin(a) * 7; b.vz -= Math.cos(a) * 7; } b.ant = q.hurt; // mola: inclina-se para longe de quem bate e volta
  for (const [p, v] of [['bx', 'vx'], ['bz', 'vz']]) { b[v] += (-b[p] * 95 - b[v] * 3.200) * d; b[p] = Math.max(-.8, Math.min(.8, b[p] + b[v] * d)); }
  b.giro.rotation.y = 0; b.tr.rotation.set(b.bx + Math.sin(q.t * 2) * .025, b.ry, b.bz + Math.cos(q.t * 1.700) * .025, 'XYZ'); b.giro.position.y = q.voo > 0 ? Math.sin(q.voo / .4 * Math.PI) * 46 : 0; const k = q.atk > 0 ? Math.sin(q.atk * Math.PI) * .14 : 0; b.tr.children[0].scale.set(1 + k, 1 - k, 1 + k); const e = q.hurt > 0 ? .5 : 0; b.mat.emissive.setRGB(e, q.eu ? e * .3 : e, q.eu ? e * .22 : e);
}

/* ---------- objetos ---------- */
const OBJ = {}; const obj = (k, f) => OBJ[k] || (OBJ[k] = f(new Obra()).geo());
const G3 = {
  // chão a levantar: bico de terra arredondado e pedra redonda com o ladrilho em cima
  pico: S => obj('pico' + S, o => { const p = (f, y0) => torno([[1, 0], [.82, .1], [.62, .26], [.46, .46], [.32, .66], [.2, .83], [.1, .94], [.01, 1]].filter(q => q[1] >= y0).map(([r, y]) => [r * 11 * f, y * 22 * (y0 ? 1.015 : 1)]), 14); return o.add(p(1, 0), ['#8f86b4', '#cf9563', '#b9763a'][S], 0, 0, 0, { ao: .4 }).add(p(1.1, .6), ['#c3bbe2', '#d9faf1', '#f7d49a'][S], 0, 0, 0, { ao: .1, linha: false }); }),
  pedra: S => obj('pedra' + S, o => o.add(ovo(26, 17, 24, 2.2), ['#6f6795', '#b57c50', '#8d5426'][S], 0, -1, 0, { ao: .3 }).add(ovo(23, 9, 21, 2.2), ['#a59dc8', '#c8f1e7', '#f0c588'][S], 0, 5, 0, { ao: 0, linha: false })),
  carrinho: () => obj('carrinho', o => { // frente em +x
    const cz = '#e6eef5'; for (const z of [-15, 15]) { o.add(caixa(50, 3, 3, 1), cz, 2, 48, z).add(caixa(42, 3, 3, 1), cz, 2, 24, z * .85); for (let i = 0; i < 5; i++) o.add(cil(1.3, 1.3, 25, 5), cz, -18 + i * 10, 36, z * .93, { linha: false }); } for (const x of [-22, 27]) { o.add(caixa(3, 3, 32, 1), cz, x, 48, 0); for (let i = 0; i < 4; i++) o.add(cil(1.3, 1.3, 25, 5), cz, x * .93, 36, -11 + i * 7.3, { linha: false }); }
    o.add(caixa(40, 3, 26, 1), '#b9c6d6', 2, 23, 0).add(caixa(5, 5, 38, 2.5), '#ff3d2e', -33, 56, 0).add(cil(1.8, 1.8, 14, 6), cz, -28, 52, 14, { r: [0, 0, 1] }).add(cil(1.8, 1.8, 14, 6), cz, -28, 52, -14, { r: [0, 0, 1] }).add(caixa(38, 3, 24, 1), '#8a97aa', 0, 10, 0); for (const x of [-15, 17]) for (const z of [-10, 10]) o.add(cil(5, 5, 4, 10), '#3a3350', x, 5, z, { r: [1.57, 0, 0] }); for (const z of [-10, 10]) o.add(cil(1.6, 1.6, 15, 6), cz, -14, 16, z);
    return o.add(bola(10), '#ff5a4d', -8, 40, 3).add(caixa(12, 24, 10, 2), '#ffd21f', 10, 42, -4, { r: [0, .3, .12] }).add(cil(6, 6, 16), '#58c84d', 14, 38, 8).add(cil(2.5, 5, 26), '#8f5cf0', -12, 46, -8);
  }),
  caixote: () => obj('caixote', o => { o.add(caixa(46, 34, 46, 3), '#f0a03c', 0, 19, 0); for (const y of [7, 19, 31]) for (const z of [-1, 1]) o.add(caixa(49, 8, 3, 1), '#ffc25e', 0, y, z * 23.5).add(caixa(3, 8, 49, 1), '#ffc25e', z * 23.5, y, 0); o.add(caixa(50, 5, 50, 2), '#ffcf7a', 0, 38, 0); const e = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 8 : 16; e.push([Math.cos(a) * r, Math.sin(a) * r]); } return o.add(placa(e, 5), '#ff3d2e', 0, 42, 0, { r: [-1.57, 0, 0], ao: 0 }); }),
  empilhador: () => obj('empilhador', o => { o.add(caixa(84, 30, 48, 9), '#ffb703', -8, 27, 0).add(caixa(34, 24, 50, 8), '#e08f00', -34, 38, 0).add(caixa(22, 14, 26, 5), '#3a3350', -8, 47, 0).add(caixa(52, 5, 50, 2), '#ff3d2e', -8, 100, 0).add(bola(6), '#fff27a', -8, 107, 0); for (const x of [-30, 15]) for (const z of [-21, 21]) o.add(cil(2.3, 2.3, 58, 6), '#3a3350', x, 72, z); for (const z of [-15, 15]) o.add(caixa(6, 92, 6, 2), '#6a6488', 40, 52, z).add(caixa(42, 4, 9, 1), '#d5d2e0', 62, 8, z); o.add(caixa(5, 8, 38, 2), '#6a6488', 41, 92, 0); for (const x of [-36, 18]) for (const z of [-23, 23]) o.add(cil(14, 14, 11, 16), '#3a3350', x, 14, z, { r: [1.57, 0, 0] }).add(cil(6, 6, 13, 10), '#ffffff', x, 14, z, { r: [1.57, 0, 0], linha: false }); return o; }),
  sandes: () => obj('sandes', o => { o.add(cil(17, 15, 8, 18), '#e9a552', 0, 4, 0).add(cil(19, 19, 4, 9), '#6ed04f', 0, 9, 0).add(cil(17, 17, 4, 16), '#ff5a4d', 0, 12.5, 0).add(caixa(28, 3, 28, 1), '#ffd21f', 0, 15.5, 0, { r: [0, .78, 0] }).add(meia(18), '#f6bd6c', 0, 17, 0, { s: [1, .8, 1] }); for (const [x, z] of [[-6, 6], [5, 8], [0, -2], [8, -4], [-8, -5]]) o.add(bola(1.6, 6, 5), '#fff3cf', x, 30 - (x * x + z * z) * .035, z, { linha: false, ao: 0 }); return o; }),
  bebida: () => obj('bebida', o => o.add(cil(11, 11, 30, 18), '#23d3ee', 0, 18, 0).add(cil(11.4, 11.4, 14, 18), '#ff3d7f', 0, 18, 0, { ao: 0 }).add(cil(8, 11, 4, 18), '#e6eef5', 0, 35, 0).add(cil(11, 8, 4, 18), '#e6eef5', 0, 2, 0).add(placa([[3, 9], [-7, -2], [0, -2], [-3, -10], [7, 2], [0, 2]], 3), '#fff27a', 0, 18, 11.5, { ao: 0 }).add(placa([[3, 9], [-7, -2], [0, -2], [-3, -10], [7, 2], [0, 2]], 3), '#fff27a', 0, 18, -11.5, { ao: 0 })),
  cartao: () => obj('cartao', o => o.add(caixa(54, 50, 50, 2), '#d99a57', 0, 26, 0).add(caixa(12, 51, 52, 1), '#f7dca8', 0, 26, 0, { linha: false }).add(caixa(56, 4, 16, 1), '#efb878', 0, 55, 30, { r: [.5, 0, 0] }).add(caixa(56, 4, 16, 1), '#efb878', 0, 55, -30, { r: [-.5, 0, 0] }).add(caixa(12, 6, 2, 1), INK, -14, 32, 25.5, { linha: false }).add(caixa(12, 6, 2, 1), INK, 14, 32, 25.5, { linha: false })),
  tijolo: () => obj('tijolo', o => o.add(caixa(26.5, 14.5, 27, 2.5), '#ffffff', 0, 0, 0, { ao: .12 })),
  bola: () => obj('bola', o => o.add(bola(13, 16, 12), '#ff4b3e', 0, 0, 0, { ao: .15 }).add(aro(13.1, 1.4), '#ffffff', 0, 0, 0, { ao: 0, linha: false })),
  folhinha: () => obj('folhinha', o => o.add(placa([[0, 0], [5, 3.6], [11, 4.6], [17, 2.8], [21, 0], [17, -2.8], [11, -4.6], [5, -3.6]], 1.6), '#8fc233', 0, 0, 0, { r: [-1.57, 0, 0], ao: 0 }).add(caixa(18, .8, .9, .3), '#4f8a26', 10, 1.2, 0, { ao: 0, linha: false })),
  torrao: () => obj('torrao', o => o.add(ovo(13, 9, 11), '#7a4632', 0, 0, 0, { ao: .3 }).add(ovo(7, 6, 7), '#9c6145', 6, 4, 3, { ao: 0 })),
  maca: () => obj('maca', o => o.add(bola(12, 18, 14).scale(1, .92, 1), '#e8213f', 0, 0, 0, { ao: .15 }).add(cil(1.3, 1.3, 7, 6), '#7d3f37', 0, 13, 0, { ao: 0 }).add(bola(5, 10, 6).scale(1.1, .3, .6), '#8fc233', 5, 14, 0, { ao: 0 })),
  laranja: () => obj('laranja', o => o.add(bola(11, 18, 14), '#ff8420', 0, 0, 0, { ao: .15 }).add(bola(5, 10, 6).scale(1.1, .3, .6), '#8fc233', 3, 11.5, 0, { ao: 0 })),
  pera: () => obj('pera', o => o.add(bola(10.5, 18, 14), '#ffd034', 0, -3, 0, { ao: .15 }).add(cil(3.6, 8.2, 13, 16), '#ffd034', 0, 7, 0, { ao: 0 }).add(bola(4, 12, 8), '#ffd034', 0, 13, 0, { ao: 0 }).add(cil(1.2, 1.2, 6, 6), '#7d3f37', 0, 18, 0, { ao: 0 }).add(bola(4.5, 10, 6).scale(1.1, .3, .6), '#8fc233', 4.5, 18, 0, { ao: 0 })),
  coroa: () => obj('coroa', o => { o.add(cil(15, 14, 8, 16), '#ffd21f', 0, 4, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; o.add(cil(0, 5, 13, 4), '#ffd21f', Math.cos(a) * 12, 13, Math.sin(a) * 12).add(bola(2.6, 8, 6), '#ff3d7f', Math.cos(a) * 12, 20, Math.sin(a) * 12, { ao: 0 }); } return o; }),
};
/* ---------- mobiliário, tudo numa só malha ---------- */
function cenario(m) {
  // aos bocados, para só se desenhar o que a câmara vê
  const bocados = {}, S = m.id === 'super'; let o = bocados.muro = new Obra(), sd = 7; const rn = () => (sd = (sd * 73 + 41) % 997) / 997;
  const cx0 = -14, T0 = m.id === 'treino', muro = T0 ? '#2a9d92' : S ? '#e4443a' : '#5b5480', mt = T0 ? '#f6efe2' : S ? '#ffd21f' : '#ff8a1f';
  if (!m.semMuros) for (const [x, z, w, d, h] of [[m.w / 2, -14, m.w + 56, 28, 120], [cx0, m.h / 2, 28, m.h, 62], [m.w + 14, m.h / 2, 28, m.h, 62], [m.w / 2, m.h + 14, m.w + 56, 28, 26]]) o.add(caixa(w, h, d, 0), muro, x, h / 2, z).add(caixa(w + 4, 9, d + 4, 0), mt, x, h + 4, z);
  for (const s of m.solids) {
    const q = `${(s.x + s.w / 2) / 450 | 0},${(s.y + s.h / 2) / 450 | 0}`; o = bocados[q] ||= new Obra(); const { x, y: z, w, h: d, v } = s, X = x + w / 2, Z = z + d / 2, vert = d > w, L = vert ? d : w, T = vert ? w : d, put = (g, c, l, y, t, q = {}) => o.add(g, c, vert ? X + t : X + l, y, vert ? Z + l : Z + t, { ...q, r: vert ? [0, 1.5708, 0] : [0, 0, 0] });
    if (s.type === 'prat' || s.type === 'estante') {
      const A = s.type === 'estante', c1 = A ? '#ff8a1f' : '#ffffff', H = A ? 84 : 66; put(caixa(L, 9, T, 2), A ? '#c85a10' : '#e4443a', 0, 5, 0); put(caixa(L - 4, H - 12, 7, 0), A ? '#e8b06a' : '#e7edf5', 0, H / 2, 0); put(caixa(L, 5, T, 1), c1, 0, 36, 0); put(caixa(L, 5, T, 1), c1, 0, H, 0);
      for (const e of [-1, 1]) put(caixa(6, H + 14, T + 4, 2), A ? '#3f63c9' : '#e4443a', e * (L / 2 - 3), H / 2 + 7, 0); if (!A) for (const e of [-1, 1]) put(caixa(L - 8, 5, 2, 0), '#ffd21f', 0, H, e * (T / 2 + 1));
      const n = Math.floor((L - 16) / (A ? 42 : 25)); for (let i = 0; i < n; i++) for (const e of [-1, 1]) for (const [y, f] of [[9, 24], [38, 24], [H + 2, 22]]) {
        const c = PROD[(Math.floor(i / 2) + v * 2 + (e > 0 ? 3 : 0) + y) % 8], l = -L / 2 + 8 + (i + .5) * (L - 16) / n; if (rn() < .07) continue;
        if (A) { put(caixa(34, f + 4, T / 2 - 9, 2), ['#d99a57', '#e3a660', '#c98a48'][(i + y) % 3], l, y + f / 2 + 2, e * T / 4); put(caixa(8, f + 5, T / 2 - 8, 0), '#f3cf93', l, y + f / 2 + 2, e * T / 4, { linha: false }); }
        else if ((i + v + y) % 3 === 0) { put(cil(9, 9, f, 8), c, l, y + f / 2, e * (T / 2 - 14)); put(cil(9.3, 9.3, 8, 8), '#ffffff', l, y + f / 2, e * (T / 2 - 14), { linha: false }); } else if ((i + v + y) % 3 === 1) put(bola(10, 8, 6), c, l, y + 10, e * (T / 2 - 14)); else put(caixa(20, f, 20, 2, 1), c, l, y + f / 2, e * (T / 2 - 14));
      }
    } else if (s.type === 'frio') {
      o.add(caixa(w - 2, 92, d - 14, 5), '#2c6fd1', X, 46, Z - 7).add(caixa(w - 14, 62, 4, 1), '#c9f6ff', X, 54, z + d - 15, { ao: 0 }).add(caixa(w - 2, 20, d, 4), '#1b4da0', X, 10, Z).add(caixa(w - 2, 13, d - 8, 4), '#ffffff', X, 97, Z - 4); for (const e of [0, 1]) for (let i = 0; i < 8; i++) o.add(cil(6.5, 7.5, 19, 9), PROD[(i * 3 + v + e) % 8], x + 22 + i * 22.3, 35 + e * 29, z + d - 10, { ao: .1 }); o.add(caixa(w - 16, 4, 8, 1), '#ffffff', X, 53, z + d - 11).add(caixa(5, 66, 9, 1), '#1b4da0', X, 54, z + d - 11);
    } else if (s.type === 'plinto') { // caixa de saltos do ginásio, com tampo almofadado
      const c = ['#e8392c', '#2456d6', '#ff8a1f', '#35b34a', '#8f5cf0'][v]; for (let i = 0; i < 3; i++) { put(caixa(L - i * 3, 19, T - i * 3, 3), i % 2 ? '#d99a57' : '#e9b06c', 0, 10 + i * 20, 0); for (const e of [-1, 1]) for (const f of [-1, 1]) put(caixa(30, 6, 2, 1), '#8a5426', f * L * .22, 12 + i * 20, e * (T / 2 - i * 1.5), { linha: false, ao: 0 }); } put(caixa(L + 2, 14, T + 2, 6), c, 0, 66, 0, { ao: .1 }); put(caixa(L * .5, 3, T * .5, 1), '#ffffff', 0, 73, 0, { ao: 0, linha: false });
    } else if (s.type === 'banco') { put(caixa(L, 7, T, 3), '#e9b06c', 0, 30, 0); for (const e of [-1, 1]) put(caixa(9, 28, T - 10, 2), '#4a4160', e * (L / 2 - 22), 14, 0); put(ovo(26, 18, 26), '#ff8a1f', -L * .25, 42, 0, { ao: .1 }); put(caixa(40, 5, 26, 2), '#ffffff', L * .2, 36, 0);
    } else if (s.type === 'cais') { o.add(caixa(w, 120, 30, 0), '#6d6596', X, 60, 15); for (let i = 0; i < 6; i++) o.add(caixa(w - 50, 14, 10, 2), i % 2 ? '#b7b1d6' : '#cbc6e6', X, 10 + i * 15.5, 34); for (const e of [-1, 1]) o.add(caixa(14, 100, 14, 3), '#ffd21f', X + e * (w / 2 - 16), 50, 36); o.add(caixa(w - 40, 16, 34, 3), '#3a3350', X, 8, d - 18).add(caixa(40, 24, 5, 3), '#ffd21f', X, 108, 33);
    } else if (s.type === 'fruta') {
      const c = ['#ff4b3e', '#ff9d1f', '#8ed43a', '#ffd21f', '#8f5cf0', '#ff7fb3'][v]; o.add(caixa(w, 34, d, 4), '#b56a33', X, 17, Z).add(caixa(w + 4, 7, d + 4, 3), '#8f4b20', X, 35, Z); for (const e of [0, 1]) { o.add(caixa(w - 10, 12, d / 2 - 8, 2), '#d99a57', X, 41, z + d * (.27 + e * .47)); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) o.add(bola(12.5, 9, 6), e && v % 2 ? PROD[(v + 4) % 8] : c, x + 19 + i * 24, 51 + rn() * 5, z + d * (.17 + e * .47) + j * 25); }
      for (const a of [-1, 1]) o.add(cil(2.5, 2.5, 74, 6), '#ffffff', X + a * (w / 2 - 5), 70, z + 6); for (let i = 0; i < 5; i++) o.add(caixa(w / 5, 5, 34, 1), i % 2 ? '#ffffff' : '#e4443a', x + (i + .5) * w / 5, 106, z + 14, { r: [.42, 0, 0] });
    } else if (s.type === 'caixa') {
      o.add(caixa(w, 38, d, 5), '#ffd21f', X, 19, Z).add(caixa(w + 3, 6, d + 3, 3), '#ffffff', X, 40, Z).add(caixa(w - 40, 4, d - 24, 1), '#3a3350', X - 13, 43, Z).add(caixa(20, 26, 30, 4), '#dff4f7', x + w - 17, 56, z + 52).add(caixa(3, 17, 23, 1), '#23b88a', x + w - 28, 58, z + 52, { linha: false }).add(cil(3, 3, 92, 8), '#3a3350', x + w - 12, 80, z + 14).add(caixa(34, 26, 10, 5), '#ff3d2e', x + w - 12, 130, z + 14); for (let i = 0; i < v % 4 + 1; i++) o.add(caixa(4, 14, 11, 1), '#ffffff', x + w - 12 + (i - (v % 4) / 2) * 6.5, 130, z + 14, { linha: false }); o.add(caixa(17, 22, 14, 2), '#ff7fb3', X - 14, 56, Z + 20).add(bola(10), '#58c84d', X - 10, 54, Z - 24).add(cil(7, 7, 20), '#27b8d9', X - 18, 55, Z + 48);
    } else if (s.type === 'pilha') { o.add(caixa(w, 20, d, 4), '#ffd21f', X, 10, Z); for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) for (let j = 0; j < 4 - r; j++) { const a = X + (i - (3 - r) / 2) * 20, b = Z + (j - (3 - r) / 2) * 19, c = (i + j + r) % 2; o.add(cil(9, 9, 21, 12), c ? '#ff4b3e' : '#27b8d9', a, 31 + r * 21, b).add(cil(9.3, 9.3, 8, 12), '#ffffff', a, 31 + r * 21, b, { linha: false }); }
    } else { for (const e of [-1, 0, 1]) o.add(caixa(16, 9, d, 1), '#8f5426', X + e * (w / 2 - 9), 5, Z); o.add(caixa(w, 6, d, 1), '#a4662e', X, 12, Z); for (let k = 0; k < 2; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { if (k && i && j && v % 2) continue; const bw = w / 2 - 3, bd = d / 2 - 3; o.add(caixa(bw, 29, bd, 2), ['#efb878', '#e3a660', '#f3c68c'][(i + j + k + v) % 3], x + (i + .5) * w / 2, 30 + k * 30, z + (j + .5) * d / 2).add(caixa(9, 30, bd + 1, 0), '#fbe3b8', x + (i + .5) * w / 2, 30 + k * 30, z + (j + .5) * d / 2, { linha: false }); } }
  }
  o = bocados.muro; for (const [x, z, a, b] of m.wet) for (const e of [-1, 1]) o.add(caixa(24, 36, 3, 1), '#ffd21f', x + a * .45, 17, z + b * .2 + e * 6, { r: [-e * .3, 0, 0] }).add(caixa(4, 13, 4, 1), INK, x + a * .45, 20, z + b * .2 + e * 6, { r: [-e * .3, 0, 0], linha: false });
  const gr = new THREE.Group(); for (const k in bocados) gr.add(bocados[k].malha(MAT, LINHAF)); return gr;
}

/* ---------- a loja do ecrã inicial ---------- */
function lojaInicial() {
  const gr = new THREE.Group(), S = (type, x, y, w, h, v) => ({ type, x, y, w, h, v }), so = []; for (let i = 0; i < 7; i++) so.push(S('frio', -700 + i * 200, -330, 200, 80, i));
  so.push(S('pilha', -150, -150, 90, 80, 0), S('fruta', 62, -165, 110, 130, 1), S('fruta', 205, -165, 110, 130, 3), S('fruta', -330, -165, 110, 130, 0), S('prat', 360, -200, 200, 70, 2), S('prat', -590, -200, 200, 70, 4));
  const mv = cenario({ id: 'super', w: 1, h: 1, semMuros: 1, solids: so, wet: [] }); mv.scale.setScalar(1.35); gr.add(mv);
  const o = new Obra(); o.add(caixa(2400, 700, 20, 0), '#27a99a', 0, 350, -470, { ao: .1 }).add(caixa(2400, 26, 26, 0), '#ffffff', 0, 300, -458);
  for (let i = -16; i <= 16; i++) o.add(caixa(44, 8, 100, 2), i % 2 ? '#ffffff' : '#e8392c', i * 44, 268, -412, { r: [.5, 0, 0] }).add(cil(22, 22, 8, 14), i % 2 ? '#ffffff' : '#e8392c', i * 44, 243, -366, { r: [1.57, 0, 0] });
  gr.add(o.malha(MAT, LINHA)); const t = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'); x.fillStyle = '#bdeadf'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#9fdccd'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); const T = new THREE.CanvasTexture(t); T.colorSpace = THREE.SRGBColorSpace; T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(20, 14); T.anisotropy = 8;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1680), new THREE.MeshLambertMaterial({ map: T })); f.rotation.x = -Math.PI / 2; f.position.z = 380; f.receiveShadow = true; gr.add(f);
  const l = new Obra(), e = []; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832, r = i % 2 ? 84 : 103; e.push([Math.cos(a) * r, Math.sin(a) * r]); } l.add(placa(e, 3), '#e8392c', 0, 1.5, 0, { r: [-1.5708, 0, 0], ao: 0 });
  l.add(cil(64, 64, 22, 40), '#ffd21f', 0, 14, 0, { ao: .12 }).add(cil(64.6, 64.6, 9, 40), '#ffffff', 0, 14, 0, { ao: 0, linha: false }).add(new THREE.TorusGeometry(63, 3.4, 8, 44), '#dfe6ee', 0, 25, 0, { r: [1.5708, 0, 0], ao: 0 }).add(new THREE.TorusGeometry(63, 3.4, 8, 44), '#dfe6ee', 0, 4, 0, { r: [1.5708, 0, 0], ao: 0 }).add(cil(61, 61, 2, 40), '#c4ced9', 0, 26, 0, { ao: 0 }).add(aro(9, 2.6), '#f4f8fb', 0, 29, 48, { r: [1.5708, 0, 0], ao: 0 }).add(caixa(9, 4, 16, 2), '#f4f8fb', 0, 29, 34, { ao: 0 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; l.add(bola(3.4, 8, 6), '#e8392c', Math.sin(a) * 64.5, 14, Math.cos(a) * 64.5, { linha: false, ao: 0 }); }
  gr.add(l.malha(MAT, LINHA)); return gr;
}
