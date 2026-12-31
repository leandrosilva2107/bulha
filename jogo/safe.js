// Safe em círculo, à sorte, e drops: o que acontece à partida toda. Só nos mapas que têm SALAS
// quando: [aparece no mapa, começa a fechar, acaba, raio]. O dano é igual para todos, tenham a vida que tiverem
const SAFE = { dano: 30, cada: 1, quando: [[30, 70, 130, 2500], [140, 170, 220, 1600], [230, 255, 295, 900], [305, 325, 355, 420], [365, 365, 405, 0]] };
// aviso aos 15 s, o item aparece 30 s depois, e passados 15 s vem o aviso do seguinte
const DROP = { primeiro: 45, cada: 45, ultimo: 360, avisa: 30, revives: 2, queda: .75, ve: 10, abuso: { dura: 10, forca: 1.6, vel: 1.22, tamanho: 1.2 } };
// As regiões principais (lista do Jorge, 31/12): só elas têm título na escolha do local e só nelas aparecem itens, sejam drops ou máquinas de rebuçados
// cada uma: [como se diz no aviso, centro x, centro y, título, a safe pode acabar aqui (1 ou 0), contorno]
const SALAS = { mercado: { ini: [3000, 3500, 4700], lim: [700, 250, 5500, 5600], l: [
    ['na zona do peixe', 881, 2637, 'Peixe', 1, [[412, 2135], [1357, 2135], [1439, 2343], [1455, 2950], [1311, 3018], [481, 3007], [354, 2865], [334, 2343]]],
    ['nas frutas', 2312, 2494, 'Frutas', 1, [[1780, 2046], [2823, 2046], [2883, 2577], [2885, 2950], [2507, 2978], [1953, 2950], [1795, 2693]]],
    ['no armazém', 3006, 1394, 'Armazém', 1, [[1956, 442], [2473, 442], [2518, 736], [2692, 897], [2863, 684], [3085, 684], [3256, 865], [3479, 736], [3747, 897], [4047, 704], [4013, 1546], [3272, 1571], [3271, 1718], [1982, 1718]]],
    ['nos camiões', 3084, 420, 'Camiões', 0, [[2484, 210], [2633, 89], [3964, 89], [4074, 263], [4062, 704], [3870, 897], [3747, 897], [3479, 736], [3256, 865], [3085, 684], [2863, 684], [2692, 897], [2493, 704]]],
    ['no talho', 3612, 2456, 'Talho', 1, [[3107, 2016], [4427, 2016], [4392, 2865], [4306, 2950], [3106, 2950]]],
    ['nos vinhos', 4925, 2894, 'Vinhos', 1, [[4530, 2046], [5335, 2058], [5730, 2565], [5414, 3546], [4526, 3370]]],
    ['na roupa', 5069, 4537, 'Roupa', 1, [[4521, 3780], [5579, 3753], [5740, 4231], [5783, 5269], [4494, 5269], [4459, 4439]]],
    ['na padaria', 800, 3831, 'Padaria', 1, [[515, 3426], [913, 3259], [1421, 3370], [1479, 4491], [358, 4491], [307, 4257], [425, 4084], [356, 3699]]],
    ['no jardim', 925, 5106, 'Jardim', 1, [[307, 4558], [1526, 4558], [1720, 4787], [1608, 5342], [1594, 5502], [306, 5497]]],
    ['nas caixas registadoras', 2944, 5144, 'Caixas registadoras', 1, [[2190, 4797], [2623, 4619], [3323, 4604], [3734, 4797], [3761, 5511], [2104, 5511], [2103, 5072]]],
    ['na rua', 2980, 5850, 'Rua', 0, [[1670, 5583], [4297, 5583], [4294, 6443], [4207, 6556], [1790, 6565], [1669, 6443]]],
    ['no centro', 2925, 3806, 'Centro', 1, [[2157, 3644], [2127, 3370], [2374, 3220], [3517, 3231], [3741, 3481], [3729, 4020], [3413, 4362], [2487, 4362], [2155, 4020]]]] } };
const naRegiao = (q, x, y) => { let d = false; const P = q[5]; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
// itens: ideias do Jorge. Nenhum acumula. O primeiro aviso só diz o sítio; quando o item cai, toda a gente vê o que é (itens.js)
const ESPECIAIS = { escudo: ['Escudo', 'Outra linha de vida, que não recupera'], binoculos: ['Binóculos', 'Vês toda a gente no mapa durante 10 segundos'], abuso: ['Poção', '10 segundos maior, mais rápido e mais forte'], safe: ['Próxima safe', 'Só tu a vês no mapa'], salas: ['Próximos drops', 'Só tu os vês no mapa'], revive: ['Revive', 'Se caíres, levantas-te'] };

function poeSafe(g) {
  const S = SALAS[g.m.id]; g.safe = null; g.drops = null; if (!S) return; const [X, Y, R] = S.ini, plano = [];
  for (let tenta = 0; tenta < 60 && plano.length < SAFE.quando.length; tenta++) { // primeiro a sala onde acaba, todas com a mesma sorte; cada círculo cabe no anterior e apanha-a sempre
    plano.length = 0; const [, fx, fy] = pick(S.l.filter(q => q[4])); let a = { x: X, y: Y, r: R };
    for (const [, , , r] of SAFE.quando) { let ok = !r && { x: a.x, y: a.y, r: 0 }; for (let i = 0; i < 1500 && !ok; i++) { const t = rnd(0, 6.283), d = Math.sqrt(Math.random()) * Math.max(0, r - (r > 500 ? 300 : 120)), x = fx + Math.cos(t) * d, y = fy + Math.sin(t) * d; if (hyp(x - a.x, y - a.y) <= a.r - r + 1 && x > S.lim[0] && x < S.lim[2] && y > S.lim[1] && y < S.lim[3]) ok = { x, y, r }; } if (!ok) break; plano.push(a = ok); }
  }
  g.safe = { x: X, y: Y, r: R, i: 0, prox: null, de: null, falta: SAFE.quando[0][1], plano };
  const usa = new Map(), n = Math.floor((DROP.ultimo - DROP.primeiro) / DROP.cada) + 1, rev = new Set(shuffle([...Array(Math.max(0, n - 3)).keys()].map(i => i + 1)).slice(0, DROP.revives)), T = Object.keys(ESPECIAIS).filter(k => k !== 'revive'); let antes = '';
  g.drops = Array.from({ length: n }, (_, i) => { // sempre dentro da safe que já se vê quando sai o aviso
    const t = DROP.primeiro + i * DROP.cada, z = plano[Math.max(0, SAFE.quando.findLastIndex(q => q[3] && q[0] <= t - DROP.avisa))], c = S.l.filter(q => hyp(q[1] - z.x, q[2] - z.y) < z.r - 60), L = c.length ? c : [S.l.reduce((a, b) => hyp(a[1] - z.x, a[2] - z.y) < hyp(b[1] - z.x, b[2] - z.y) ? a : b)], m = Math.min(...L.map(q => usa.get(q) || 0)), s = pick(L.filter(q => (usa.get(q) || 0) === m)); usa.set(s, m + 1);
    const k = rev.has(i) ? 'revive' : antes = pick(T.filter(q => q !== antes)); return { t, onde: s[0], x0: s[1], y0: s[2], ...poiso(g, s, z), k, vai: 0, foi: false };
  });
}
function poiso(g, s, z) { const [, x0, y0] = s; // sítios livres da região, sem sair dela, afastados uns dos outros, e dentro da safe
  const M = SALAS[g.m.id].poisos ??= new Map(), k = x0 + ',' + y0; if (!M.has(k)) { const [sx, sy] = g.m.spawns[0], L = []; for (let d = 0; d < 420 && L.length < 7; d += 14) for (let i = 0; i < 16; i++) { const x = x0 + Math.cos(i * .3927 + 1.57) * d, y = y0 + Math.sin(i * .3927 + 1.57) * d; if (!L.some(q => hyp(q[0] - x, q[1] - y) < 120) && naRegiao(s, x, y) && cabe(g, x, y, 38) && findPath(g.m, sx, sy, x, y).length) { L.push([x, y]); if (!d) break; } } M.set(k, L.length ? L : [[x0, y0]]); } const T = M.get(k), D = T.filter(q => hyp(q[0] - z.x, q[1] - z.y) < z.r - 40), [x, y] = pick(D.length ? D : T); return { x, y }; }

const foraDaSafe = (g, p) => g.safe && hyp(p.x - g.safe.x, p.y - g.safe.y) > g.safe.r;
function foraDaZona(g, p, dt) { // devolve true a quem está fora
  if (!g.safe) { if (inZone(g.zone, p.x, p.y)) return false; hit(g, p, (6 + g.stage * 4) * dt, null, 0, 0, 'zona'); return true; }
  if (!foraDaSafe(g, p)) { p.queima = Math.max(0, (p.queima || 0) - dt * .5); return false; } p.queima = (p.queima || 0) + dt; p.calm = Math.min(p.calm, 2);
  if (p.queima >= SAFE.cada && !g.ganhou) { p.queima -= SAFE.cada; g.ev.push({ k: 'queima', x: p.x, y: p.y, p, n: SAFE.dano }); hit(g, p, SAFE.dano, null, 0, 0, 'zona'); } return true;
}
function safe(g, dt) {
  const z = g.safe, q = SAFE.quando[z.i], t = g.t; for (const p of g.ps) for (const k of ['ve', 'abuso', 'intoca']) if (p[k] > 0) p[k] -= dt;
  if (q) {
    if (!z.prox && t >= q[0]) { z.prox = z.plano[z.i]; z.de = { x: z.x, y: z.y, r: z.r }; for (const p of g.ps) if (p.sabeSafe === z.i) p.sabeSafe = null; }
    z.falta = Math.max(0, q[1] - t); if (t >= q[1] && z.prox) { const k = clamp((t - q[1]) / (q[2] - q[1]), 0, 1); for (const c of ['x', 'y', 'r']) z[c] = z.de[c] + (z.prox[c] - z.de[c]) * k; if (k >= 1) { z.i++; z.prox = null; z.falta = SAFE.quando[z.i] ? SAFE.quando[z.i][1] - t : 0; } }
  }
  for (const d of g.drops) {
    if (d.foi) continue; if (!d.avisou && t >= d.t - DROP.avisa) { d.avisou = true; g.ev.push({ k: 'drop', d }); } if (t < d.t) continue;
    if (!d.vai) g.ev.push({ k: 'dropSai', x: d.x0, y: d.y0, d }); d.vai += dt; if (d.vai < DROP.queda) continue; if (foraDaSafe(g, d)) { d.foi = true; continue; } // ficou para trás da safe: perde-se
    let b = null, m = 1e9; for (const p of g.ps) if (p.alive && !(p.dentro >= 0) && !p.pulinho && !p.poca && !p.pulo) { const l = hyp(p.x - d.x, p.y - d.y); if (l < p.r + 28 && l < m) { m = l; b = p; } }
    if (b) { d.foi = true; daItem(g, b, d.k); g.ev.push({ k: 'especial', p: b, it: d.k, x: d.x, y: d.y }); }
  }
}
function daItem(g, p, k) {
  if (k === 'escudo') p.extra = p.extraMax = p.max; else if (k === 'binoculos') p.ve = DROP.ve; else if (k === 'abuso') p.abuso = DROP.abuso.dura; else if (k === 'revive') p.revive = true; else if (k === 'safe') p.sabeSafe = g.safe.prox ? g.safe.i + 1 : g.safe.i; else p.sabeDrops = g.drops.filter(d => !d.avisou).slice(0, 2);
}
function levantaSe(g, v) { v.revive = false; v.hp = v.max * .5; v.intoca = 1.6; v.extra = 0; v.by = null; v.queima = 0; v.golpe = v.rasgo = v.braco = null; v.salto = v.atk = v.escudo = 0; v.voo = .4; g.ev.push({ k: 'levanta1', x: v.x, y: v.y, p: v }); }

const Safe = (() => {
  const T = THREE, N = 128, PROX = '#ffffff'; let L = null, texS, texR; // PROX: cor da próxima safe, no chão e no minimapa
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), I = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = f((i + .5) / w * 2 - 1, (j + .5) / h), n = (j * w + i) * 4; for (let k = 0; k < 4; k++) I.data[n + k] = p[k]; } x.putImageData(I, 0, 0); const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; return q; };
  const mancha = () => tela(64, 64, (x, v) => { const r = Math.hypot(x, v * 2 - 1); return [255, 255, 255, 255 * Math.max(0, 1 - r) ** 1.6]; });
  const raio = () => tela(64, 128, (x, v) => { const a = Math.exp(-x * x * 7) * (1 - x * x), n = Math.exp(-x * x * 60), alto = Math.min(1, v * 1.15) ** 1.4 * Math.min(1, (1 - v) * 14); return [255, 184 + 66 * n, 52 + 172 * n, 255 * Math.min(1, (a * .75 + n * .4) * alto)]; }); // dourado, com o meio quase branco; desfaz-se para os lados e para cima
  const barra = (cor, baixo) => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), r = x.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, `rgba(255,255,255,${baixo})`); x.fillStyle = r; x.fillRect(0, 0, 4, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: cor, transparent: true, depthWrite: false, side: T.DoubleSide }); };
  const aro = (cor, op, ord, ver) => { const g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3)); for (let i = 0; i < N; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); g.setIndex(I); g.userData.meu = 1; const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, depthTest: ver, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = ord; return m; };
  const poeAro = (m, x, y, a, b, h) => { const P = m.geometry.attributes.position; for (let i = 0; i <= N; i++) { const t = i / N * 6.2832, C = Math.cos(t), S = Math.sin(t); P.setXYZ(i * 2, x + C * a, h, y + S * a); P.setXYZ(i * 2 + 1, x + C * b, h, y + S * b); } P.needsUpdate = true; };
  function cria(sc, g) {
    L = null; if (!g.safe) return; const add = m => (sc.add(m), m);
    L = { fora: add(aro('#4b1f8f', .36, 60, false)), bordo: add(aro('#c9a2ff', .95, 61, true)), proxS: add(aro('#4a3560', .3, 4, true)), prox: add(aro(PROX, 1, 5, true)), pano: add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true), barra('#a06bff', .6))) }; L.pano.renderOrder = 62; L.pano.geometry.userData.meu = 1; L.pano.frustumCulled = false;
    // drop: marca fina no chão que se vai completando, um raio de luz suave e, à chegada, uma onda. Tudo com bordos esbatidos
    const plano = (r, tex, cor, ord) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, color: cor, transparent: true, depthWrite: false })); m.geometry.userData.meu = 1; m.renderOrder = ord; return m; }, anel = (a, b, cor, op, ord) => { const m = new T.Mesh(new T.RingGeometry(a, b, 96, 1, Math.PI / 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false })); m.geometry.userData.meu = 1; m.renderOrder = ord; return m; };
    texS ??= mancha(); texR ??= raio();
    L.ds = [0, 1, 2].map(() => { const G = new T.Group(), c = new T.Group(), mat = Itens.mat(), g1 = new T.PlaneGeometry(1, 1).translate(0, .5, 0), luz = new T.Mesh(g1, new T.MeshBasicMaterial({ map: texR, transparent: true, depthWrite: false })); g1.userData.meu = 1; luz.renderOrder = 7;
      const som = plano(30, texS, '#2b1233', 3), brilho = plano(58, texS, '#ffb300', 2), base = anel(36, 38, '#ffffff', .55, 4), arco = anel(35.4, 38.6, '#ffab1a', 1, 5), onda = anel(.93, 1, '#ffffff', 0, 4); som.position.y = 2.4; brilho.position.y = 2.2; base.position.y = 2.6; arco.position.y = 2.8; onda.position.y = 2.7;
      for (const k in Itens.COR) { const m = new T.Mesh(Itens.geo(k), mat); m.name = k; c.add(m); } G.add(c, luz, som, brilho, base, arco, onda); G.visible = false; sc.add(G); return { G, c, luz, som, brilho, base, arco, onda }; });
    L.ab = g.ps.map(() => { const q = new T.Mesh(new T.CircleGeometry(62, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff5a1f', transparent: true, opacity: .4, depthWrite: false })); q.geometry.userData.meu = 1; q.visible = false; q.renderOrder = 1; sc.add(q); return q; });
    L.tempo = g.ps.map(() => { const q = new T.Mesh(new T.RingGeometry(47, 53, 72, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .95, depthWrite: false })); q.geometry.userData.meu = 1; q.visible = false; q.renderOrder = 2; sc.add(q); return q; }); // o aro à volta dos pés gasta-se com o tempo do item
  }
  const suave = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  function drop(q, d, g, t) {
    const CAI = DROP.queda, v = d.vai, sai = v > 0, k = Math.min(1, v / CAI), dep = v - CAI, cor = sai ? Itens.COR[d.k] : '#ffab1a', op = (m, o) => { m.material.opacity = o; m.visible = o > .01; }; q.G.position.set(d.x, 0, d.y);
    const nasce = suave((g.t - d.t + DROP.avisa) / .6), h = !sai ? 0 : k < 1 ? 34 + 430 * (1 - k * k) : 34 + 20 * Math.abs(Math.sin(Math.min(dep, .62) / .31 * Math.PI)) * Math.exp(-dep * 5) + Math.sin(t * 2.2) * 2 * suave(dep - .6); // cai a direito, cada vez mais depressa, e assenta com dois toques pequenos
    q.c.visible = sai; if (sai) { q.c.position.y = h; const a = dep > 0 ? Math.exp(-dep * 9) * Math.sin(dep * 26) * .16 : -.1 * k; q.c.scale.set(1.05 * (1 + a), 1.05 * (1 - a), 1.05 * (1 + a)); q.c.rotation.set(Itens.INCLINA[d.k], k < 1 ? (1 - k) * -3.4 : Math.sin(Math.max(0, dep - .3) * 1.3) * .35, 0); for (const m of q.c.children) m.visible = m.name === d.k; }
    // raio: de pé à espera; na queda encolhe para um rasto fino atrás do item e apaga-se ao tocar no chão
    const L1 = sai ? 1 - .72 * suave(k * 1.6) : nasce * (1 + Math.sin(t * 2) * .05); q.luz.position.y = sai ? h : 0; q.luz.scale.set(74 * L1, sai ? 250 * (1 - .4 * k) : 360 * nasce, 1); op(q.luz, sai ? (dep > 0 ? Math.max(0, .8 - dep * 7) : .9) : .85 * nasce);
    op(q.base, sai ? .55 * Math.max(0, 1 - k * 1.2) : .6 * nasce); op(q.arco, sai ? Math.max(0, 1 - k * 1.2) : nasce); q.arco.geometry.setDrawRange(0, Math.ceil(96 * clamp((g.t - d.t + DROP.avisa) / DROP.avisa, 0, 1)) * 6);
    q.brilho.material.color.set(cor); op(q.brilho, sai ? .5 * suave(k * 1.4) + (dep > 0 ? .35 * Math.exp(-dep * 6) : 0) : .42 * nasce); q.brilho.scale.setScalar(sai ? .86 : 1);
    op(q.som, sai ? .5 * suave(k) * (1 - (h - 34) / 700) : 0); q.som.scale.setScalar(.5 + .4 * suave(k)); const o = dep / .55; op(q.onda, dep > 0 && o < 1 ? .85 * (1 - o) * (1 - o) : 0); q.onda.scale.setScalar(24 + 78 * (1 - (1 - Math.min(1, Math.max(0, o))) ** 3)); q.onda.material.color.set(cor);
  }
  function desenha(g, t, longe) {
    if (!L) return; const z = g.safe, on = z.r < SALAS[g.m.id].ini[2] - 1; L.fora.visible = L.bordo.visible = L.pano.visible = on; if (on) { const r = Math.max(.5, z.r); poeAro(L.fora, z.x, z.y, r, 14000, 3); poeAro(L.bordo, z.x, z.y, r, r + 5, 3); L.pano.position.set(z.x, 55, z.y); L.pano.scale.set(r, 110, r); L.pano.material.opacity = .75 + Math.sin(t * 3) * .12; }
    L.prox.visible = L.proxS.visible = !!z.prox && z.prox.r > 0; if (L.prox.visible) { poeAro(L.prox, z.prox.x, z.prox.y, z.prox.r - 4, z.prox.r + 4, 2.6); poeAro(L.proxS, z.prox.x, z.prox.y, z.prox.r - 6.5, z.prox.r + 6.5, 2.4); /* rebordo leve, para o branco se ver no chão claro */ }
    const D = g.drops.filter(d => d.avisou && !d.foi).slice(-3); L.ds.forEach((q, i) => { const d = D[i]; q.G.visible = !!d && !longe(d); if (q.G.visible) drop(q, d, g, t); });
    g.ps.forEach((p, i) => { const q = L.ab[i]; q.visible = p.alive && p.abuso > 0 && !longe(p); if (q.visible) { q.position.set(p.x, 2.1, p.y); q.scale.setScalar(1 + Math.sin(t * 12) * .08); q.material.opacity = .4 * Math.min(1, p.abuso); }
      const a = L.tempo[i], k = p.abuso > 0 ? p.abuso / DROP.abuso.dura : p === g.me && p.ve > 0 ? p.ve / DROP.ve : 0; a.visible = p.alive && k > 0 && !longe(p); if (a.visible) { a.position.set(p.x, 2.6, p.y); a.material.color.set(p.abuso > 0 ? Itens.COR.abuso : Itens.COR.binoculos); a.geometry.setDrawRange(0, Math.ceil(72 * k) * 6); } });
  }
  // por cima do minimapa: safe, próximo círculo, drops e quem os binóculos mostram. k = escala, (X0, Y0) = canto, S = lado
  function mapa(M, g, X0, Y0, k, S, t) {
    if (!g.safe) return; const z = g.safe, me = g.me, X = x => (x - X0) * k, Y = y => (y - Y0) * k, roda = (c, cor, w, tr = []) => { M.beginPath(); M.arc(X(c.x), Y(c.y), Math.max(0, c.r * k), 0, 6.2832); M.setLineDash(tr); M.lineWidth = w; M.strokeStyle = cor; M.stroke(); M.setLineDash([]); };
    M.beginPath(); M.rect(0, 0, S, S); M.arc(X(z.x), Y(z.y), Math.max(0, z.r * k), 0, 6.2832); M.fillStyle = 'rgba(62,22,128,.62)'; M.fill('evenodd'); const linha = (c, cor, tr) => { roda(c, 'rgba(40,20,64,.9)', 17); roda(c, cor, 10, tr); }; /* por baixo, um rebordo escuro: vê-se em cima de qualquer chão */ if (z.r < 4690) linha(z, '#b46bff');
    if (z.prox?.r) { linha(z.prox, PROX); const d = hyp(me.x - z.prox.x, me.y - z.prox.y); if (me.alive && d > z.prox.r) { M.beginPath(); M.moveTo(X(me.x), Y(me.y)); M.lineTo(X(me.x + (z.prox.x - me.x) / d * (d - z.prox.r)), Y(me.y + (z.prox.y - me.y) / d * (d - z.prox.r))); M.lineWidth = 12; M.strokeStyle = 'rgba(40,20,64,.8)'; M.stroke(); M.lineWidth = 7; M.setLineDash([16, 11]); M.strokeStyle = PROX; M.stroke(); M.setLineDash([]); } }
    if (me.sabeSafe != null && z.plano[me.sabeSafe]) linha(z.plano[me.sabeSafe], '#ffd34d', [22, 12]);
    const pt = (o, r, cor) => { M.beginPath(); M.arc(clamp(X(o.x), r + 5, S - r - 5), clamp(Y(o.y), r + 5, S - r - 5), r, 0, 6.2832); M.fillStyle = cor; M.fill(); M.lineWidth = 5; M.strokeStyle = 'rgba(52,30,78,.85)'; M.stroke(); }; // fora do que se vê, fica encostado à beira
    if (me.ve > 0) for (const p of g.ps) if (p !== me && p.alive) pt(p, 9, '#ff3d4e'); for (const d of me.sabeDrops || []) if (!d.avisou) pt(d, 10, 'rgba(255,211,77,.65)'); for (const d of g.drops) if (d.avisou && !d.foi) pt(d, 14 + Math.sin(t * 7) * 3, d.vai ? Itens.COR[d.k] : '#ffd34d');
  }
  return { cria, desenha, mapa };
})();
