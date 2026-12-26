// Safe em círculo, à sorte, e drops: o que acontece à partida toda. Só nos mapas que têm SALAS
// quando: [aparece no mapa, começa a fechar, acaba, raio]. O dano é igual para todos, tenham a vida que tiverem
const SAFE = { dano: 30, cada: 1, quando: [[30, 70, 130, 2500], [140, 170, 220, 1600], [230, 255, 295, 900], [305, 325, 355, 420], [365, 365, 405, 0]] };
// aviso aos 15 s, o item aparece 30 s depois, e passados 15 s vem o aviso do seguinte
const DROP = { primeiro: 45, cada: 45, ultimo: 360, avisa: 30, revives: 2, ve: 10, abuso: { dura: 10, forca: 1.6, vel: 1.22, tamanho: 1.2 } };
const SALAS = { mercado: { ini: [3000, 3500, 4700], lim: [700, 250, 5500, 5600], l: [['no talho', 3612, 2456], ['na peixaria', 881, 2637], ['na padaria', 800, 3831], ['na fruta', 2312, 2494], ['no jardim', 925, 5106], ['na roupa', 5069, 4537], ['nos vinhos', 4925, 2894], ['nas caixas', 2944, 5144], ['no armazém', 3006, 1394], ['na praça', 2925, 3806], ['nos brinquedos', 4112, 5081], ['nas bebidas', 4112, 3831]] } };
// itens: ideias do Jorge. Nenhum acumula. O primeiro aviso só diz o sítio; quando o item cai, toda a gente vê o que é (itens.js)
const ESPECIAIS = { escudo: ['Escudo', 'Outra linha de vida, que não recupera'], binoculos: ['Binóculos', 'Vês toda a gente no mapa durante 10 segundos'], abuso: ['Poção', '10 segundos maior, mais rápido e mais forte'], safe: ['Próxima safe', 'Só tu a vês no mapa'], salas: ['Próximos drops', 'Só tu os vês no mapa'], revive: ['Revive', 'Se caíres, levantas-te'] };

function poeSafe(g) {
  const S = SALAS[g.m.id]; g.safe = null; g.drops = null; if (!S) return; const [X, Y, R] = S.ini, plano = [];
  for (let tenta = 0; tenta < 60 && plano.length < SAFE.quando.length; tenta++) { // primeiro a sala onde acaba, todas com a mesma sorte; cada círculo cabe no anterior e apanha-a sempre
    plano.length = 0; const [, fx, fy] = pick(S.l); let a = { x: X, y: Y, r: R };
    for (const [, , , r] of SAFE.quando) { let ok = !r && { x: a.x, y: a.y, r: 0 }; for (let i = 0; i < 1500 && !ok; i++) { const t = rnd(0, 6.283), d = Math.sqrt(Math.random()) * Math.max(0, r - (r > 500 ? 300 : 120)), x = fx + Math.cos(t) * d, y = fy + Math.sin(t) * d; if (hyp(x - a.x, y - a.y) <= a.r - r + 1 && x > S.lim[0] && x < S.lim[2] && y > S.lim[1] && y < S.lim[3]) ok = { x, y, r }; } if (!ok) break; plano.push(a = ok); }
  }
  g.safe = { x: X, y: Y, r: R, i: 0, prox: null, de: null, falta: SAFE.quando[0][1], plano };
  const usa = new Map(), n = Math.floor((DROP.ultimo - DROP.primeiro) / DROP.cada) + 1, rev = new Set(shuffle([...Array(Math.max(0, n - 3)).keys()].map(i => i + 1)).slice(0, DROP.revives)), T = Object.keys(ESPECIAIS).filter(k => k !== 'revive'); let antes = '';
  g.drops = Array.from({ length: n }, (_, i) => { // sempre dentro da safe que já se vê quando sai o aviso
    const t = DROP.primeiro + i * DROP.cada, z = plano[Math.max(0, SAFE.quando.findLastIndex(q => q[3] && q[0] <= t - DROP.avisa))], c = S.l.filter(q => hyp(q[1] - z.x, q[2] - z.y) < z.r - 60), L = c.length ? c : [S.l.reduce((a, b) => hyp(a[1] - z.x, a[2] - z.y) < hyp(b[1] - z.x, b[2] - z.y) ? a : b)], m = Math.min(...L.map(q => usa.get(q) || 0)), s = pick(L.filter(q => (usa.get(q) || 0) === m)); usa.set(s, m + 1);
    const k = rev.has(i) ? 'revive' : antes = pick(T.filter(q => q !== antes)); return { t, onde: s[0], x0: s[1], y0: s[2], ...poiso(g, s[1], s[2], z), k, vai: 0, foi: false };
  });
}
function poiso(g, x0, y0, z) { // sítios livres da sala, afastados uns dos outros, e dentro da safe
  const M = SALAS[g.m.id].poisos ??= new Map(), k = x0 + ',' + y0; if (!M.has(k)) { const [sx, sy] = g.m.spawns[0], L = []; for (let d = 0; d < 420 && L.length < 7; d += 14) for (let i = 0; i < 16; i++) { const x = x0 + Math.cos(i * .3927 + 1.57) * d, y = y0 + Math.sin(i * .3927 + 1.57) * d; if (!L.some(q => hyp(q[0] - x, q[1] - y) < 120) && cabe(g, x, y, 38) && findPath(g.m, sx, sy, x, y).length) { L.push([x, y]); if (!d) break; } } M.set(k, L.length ? L : [[x0, y0]]); } const T = M.get(k), D = T.filter(q => hyp(q[0] - z.x, q[1] - z.y) < z.r - 40), [x, y] = pick(D.length ? D : T); return { x, y }; }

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
    if (!d.vai) g.ev.push({ k: 'dropSai', x: d.x0, y: d.y0, d }); d.vai += dt; if (d.vai < .7) continue; if (foraDaSafe(g, d)) { d.foi = true; continue; } // ficou para trás da safe: perde-se
    let b = null, m = 1e9; for (const p of g.ps) if (p.alive && !(p.dentro >= 0) && !p.pulinho && !p.poca && !p.pulo) { const l = hyp(p.x - d.x, p.y - d.y); if (l < p.r + 28 && l < m) { m = l; b = p; } }
    if (b) { d.foi = true; daItem(g, b, d.k); g.ev.push({ k: 'especial', p: b, it: d.k, x: d.x, y: d.y }); }
  }
}
function daItem(g, p, k) {
  if (k === 'escudo') p.extra = p.extraMax = p.max; else if (k === 'binoculos') p.ve = DROP.ve; else if (k === 'abuso') p.abuso = DROP.abuso.dura; else if (k === 'revive') p.revive = true; else if (k === 'safe') p.sabeSafe = g.safe.prox ? g.safe.i + 1 : g.safe.i; else p.sabeDrops = g.drops.filter(d => !d.avisou).slice(0, 2);
}
function levantaSe(g, v) { v.revive = false; v.hp = v.max * .5; v.intoca = 1.6; v.extra = 0; v.by = null; v.queima = 0; v.golpe = v.rasgo = v.braco = null; v.salto = v.atk = v.escudo = 0; v.voo = .4; g.ev.push({ k: 'levanta1', x: v.x, y: v.y, p: v }); }

const Safe = (() => {
  const T = THREE, N = 128, PROX = '#00a9c7'; let L = null; // PROX: cor da próxima safe, no chão e no minimapa
  const barra = (cor, baixo) => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), r = x.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, `rgba(255,255,255,${baixo})`); x.fillStyle = r; x.fillRect(0, 0, 4, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: cor, transparent: true, depthWrite: false, side: T.DoubleSide }); };
  const aro = (cor, op, ord, ver) => { const g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3)); for (let i = 0; i < N; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); g.setIndex(I); g.userData.meu = 1; const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, depthTest: ver, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = ord; return m; };
  const poeAro = (m, x, y, a, b, h) => { const P = m.geometry.attributes.position; for (let i = 0; i <= N; i++) { const t = i / N * 6.2832, C = Math.cos(t), S = Math.sin(t); P.setXYZ(i * 2, x + C * a, h, y + S * a); P.setXYZ(i * 2 + 1, x + C * b, h, y + S * b); } P.needsUpdate = true; };
  function cria(sc, g) {
    L = null; if (!g.safe) return; const add = m => (sc.add(m), m);
    L = { fora: add(aro('#4b1f8f', .36, 60, false)), bordo: add(aro('#c9a2ff', .95, 61, true)), prox: add(aro(PROX, .9, 5, true)), pano: add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true), barra('#a06bff', .6))) }; L.pano.renderOrder = 62; L.pano.geometry.userData.meu = 1; L.pano.frustumCulled = false;
    L.ds = [0, 1, 2].map(() => { const G = new T.Group(), c = new T.Group(), mat = Itens.mat(), luz = new T.Mesh(new T.CylinderGeometry(21, 21, 340, 24, 1, true), barra('#ffb300', 1)), ch = new T.Mesh(new T.CircleGeometry(33, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc21f', transparent: true, opacity: .22, depthWrite: false })); c.scale.setScalar(1.05); for (const k in Itens.COR) { const m = new T.Mesh(Itens.geo(k), mat); m.name = k; c.add(m); } luz.position.y = 172; luz.renderOrder = 7; ch.position.y = 2.2; luz.geometry.userData.meu = ch.geometry.userData.meu = 1; G.add(c, luz, ch); G.visible = false; sc.add(G); return { G, c, luz, ch }; });
    L.ab = g.ps.map(() => { const q = new T.Mesh(new T.CircleGeometry(62, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff5a1f', transparent: true, opacity: .4, depthWrite: false })); q.geometry.userData.meu = 1; q.visible = false; q.renderOrder = 1; sc.add(q); return q; });
    L.tempo = g.ps.map(() => { const q = new T.Mesh(new T.RingGeometry(47, 53, 72, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .95, depthWrite: false })); q.geometry.userData.meu = 1; q.visible = false; q.renderOrder = 2; sc.add(q); return q; }); // o aro à volta dos pés gasta-se com o tempo do item
  }
  function desenha(g, t, longe) {
    if (!L) return; const z = g.safe, on = z.r < SALAS[g.m.id].ini[2] - 1; L.fora.visible = L.bordo.visible = L.pano.visible = on; if (on) { const r = Math.max(.5, z.r); poeAro(L.fora, z.x, z.y, r, 14000, 3); poeAro(L.bordo, z.x, z.y, r, r + 5, 3); L.pano.position.set(z.x, 55, z.y); L.pano.scale.set(r, 110, r); L.pano.material.opacity = .75 + Math.sin(t * 3) * .12; }
    L.prox.visible = !!z.prox && z.prox.r > 0; if (L.prox.visible) { poeAro(L.prox, z.prox.x, z.prox.y, z.prox.r - 4, z.prox.r + 4, 2.6); L.prox.material.opacity = .65 + Math.sin(t * 4) * .2; }
    const D = g.drops.filter(d => d.avisou && !d.foi).slice(-3); L.ds.forEach((q, i) => { const d = D[i]; q.G.visible = !!d && !longe(d); if (!q.G.visible) return; const k = Math.min(1, d.vai / .7), sai = d.vai > 0; q.c.visible = sai; q.c.position.set(d.x0 + (d.x - d.x0) * k - d.x, k < 1 ? 60 + 4 * k * (1 - k) * 120 - 28 * k : 32 + Math.sin(t * 2.4) * 2.5, d.y0 + (d.y - d.y0) * k - d.y); q.c.rotation.set(Itens.INCLINA[d.k], Math.sin(t * 1.3) * .35, (1 - k) * 9); for (const m of q.c.children) m.visible = m.name === d.k; { const cor = sai ? Itens.COR[d.k] : '#ffb300'; q.luz.material.color.set(cor); q.ch.material.color.set(cor); } q.G.position.set(d.x, 0, d.y); /* o feixe marca o sítio até o item cair; depois apaga-se e fica só o item */ q.luz.visible = d.vai < .7; q.luz.material.opacity = sai ? .7 * (1 - k) : .72 + Math.sin(t * 5) * .12; q.ch.scale.setScalar(1 + Math.sin(t * 4) * .06); });
    g.ps.forEach((p, i) => { const q = L.ab[i]; q.visible = p.alive && p.abuso > 0 && !longe(p); if (q.visible) { q.position.set(p.x, 2.1, p.y); q.scale.setScalar(1 + Math.sin(t * 12) * .08); q.material.opacity = .4 * Math.min(1, p.abuso); }
      const a = L.tempo[i], k = p.abuso > 0 ? p.abuso / DROP.abuso.dura : p === g.me && p.ve > 0 ? p.ve / DROP.ve : 0; a.visible = p.alive && k > 0 && !longe(p); if (a.visible) { a.position.set(p.x, 2.6, p.y); a.material.color.set(p.abuso > 0 ? Itens.COR.abuso : Itens.COR.binoculos); a.geometry.setDrawRange(0, Math.ceil(72 * k) * 6); } });
  }
  // por cima do minimapa: safe, próximo círculo, drops e quem os binóculos mostram. k = escala, (X0, Y0) = canto, S = lado
  function mapa(M, g, X0, Y0, k, S, t) {
    if (!g.safe) return; const z = g.safe, me = g.me, X = x => (x - X0) * k, Y = y => (y - Y0) * k, roda = (c, cor, w, tr = []) => { M.beginPath(); M.arc(X(c.x), Y(c.y), Math.max(0, c.r * k), 0, 6.2832); M.setLineDash(tr); M.lineWidth = w; M.strokeStyle = cor; M.stroke(); M.setLineDash([]); };
    M.beginPath(); M.rect(0, 0, S, S); M.arc(X(z.x), Y(z.y), Math.max(0, z.r * k), 0, 6.2832); M.fillStyle = 'rgba(62,22,128,.62)'; M.fill('evenodd'); const linha = (c, cor, tr) => { roda(c, 'rgba(40,20,64,.9)', 17); roda(c, cor, 10, tr); }; /* por baixo, um rebordo escuro: vê-se em cima de qualquer chão */ if (z.r < 4690) linha(z, '#b46bff');
    if (z.prox?.r) { linha(z.prox, '#19d3f0'); const d = hyp(me.x - z.prox.x, me.y - z.prox.y); if (me.alive && d > z.prox.r) { M.beginPath(); M.moveTo(X(me.x), Y(me.y)); M.lineTo(X(me.x + (z.prox.x - me.x) / d * (d - z.prox.r)), Y(me.y + (z.prox.y - me.y) / d * (d - z.prox.r))); M.lineWidth = 12; M.strokeStyle = 'rgba(40,20,64,.8)'; M.stroke(); M.lineWidth = 7; M.setLineDash([16, 11]); M.strokeStyle = '#19d3f0'; M.stroke(); M.setLineDash([]); } }
    if (me.sabeSafe != null && z.plano[me.sabeSafe]) linha(z.plano[me.sabeSafe], '#ffd34d', [22, 12]);
    const pt = (o, r, cor) => { M.beginPath(); M.arc(clamp(X(o.x), r + 5, S - r - 5), clamp(Y(o.y), r + 5, S - r - 5), r, 0, 6.2832); M.fillStyle = cor; M.fill(); M.lineWidth = 5; M.strokeStyle = 'rgba(52,30,78,.85)'; M.stroke(); }; // fora do que se vê, fica encostado à beira
    if (me.ve > 0) for (const p of g.ps) if (p !== me && p.alive) pt(p, 9, '#ff3d4e'); for (const d of me.sabeDrops || []) if (!d.avisou) pt(d, 10, 'rgba(255,211,77,.65)'); for (const d of g.drops) if (d.avisou && !d.foi) pt(d, 14 + Math.sin(t * 7) * 3, d.vai ? Itens.COR[d.k] : '#ffd34d');
  }
  return { cria, desenha, mapa };
})();
