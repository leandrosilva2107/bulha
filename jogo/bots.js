// Bots do supermercado: decidem como quem joga. Primeiro juntam doces, rondam, param a olhar, medem forças antes de lutar, recuam enquanto a barra enche,
// desviam-se do que veem vir, fogem quando estão mal e escondem-se para recuperar. Só sabem o que caberia no ecrã deles.
const Bots = (() => {
  const VE = [480, 300], DIST = { obras: 215, lobo: 100, arvore: 330, sombra: 235 }, forcaDe = p => (p.hp + (p.extra || 0)) * forcaDoces(p) * (p.abuso > 0 ? DROP.abuso.forca : 1);
  const cabeca = () => ({ ousadia: rnd(.15, 1), reage: rnd(.22, .5), viu: new Map(), pensa: rnd(0, .4), obj: null, objT: 0, dir: [0, 0], para: rnd(0, 1.2), olha: 0, lado: pick([-1, 1]), ladoT: 0, modo: 'ronda', lembra: null, foge: 0, repara: new Map(), foi: [] });
  const noEcra = (p, o) => Math.abs(o.x - p.x) < VE[0] && Math.abs(o.y - p.y) < VE[1];
  const vista = (g, p, o) => o.alive && !o.poca && noEcra(p, o) && visible(g, p, o) && segClear(soMapa(g.m), p.x, p.y, o.x, o.y);
  // onde se pode estar: dentro da próxima safe, se já se souber qual é
  const naSafe = (g, o, folga = 40) => { const s = g.safe; if (!s) return true; const z = s.prox?.r > 200 ? s.prox : s; return hyp(o.x - z.x, o.y - z.y) < z.r - Math.min(folga, z.r * .3); };
  const vai = (g, p, x, y) => { const L = findPath(g.m, p.x, p.y, x, y); p.ai.path = L; return L.length > 0; };

  function escolhe(g, p, B, vejo) { // o que vale a pena ir buscar: valor a dividir pelo caminho, menos se houver gente ao pé
    const L = [], junta = (tipo, o, x, y, v) => { if (!naSafe(g, { x, y })) return; const d = hyp(x - p.x, y - p.y); let k = v / (d + 160); for (const o of vejo) { const e = hyp(o.x - x, o.y - y); if (e < d * .8 && e < 260) k *= forcaDe(o) > forcaDe(p) * .9 ? .3 : .7; } if (B.obj && B.obj.o === o) k *= 1.6; L.push({ k, tipo, o, x, y }); };
    for (const d of g.doces) if (hyp(d.x - p.x, d.y - p.y) < 560) junta('doce', d, d.x, d.y, 1.3 + Math.min(3, d.n * .5));
    for (const i of g.items) if (hyp(i.x - p.x, i.y - p.y) < 560 && !(i.k === 'sandes' && p.hp > p.max * .8)) junta('item', i, i.x, i.y, 1.6);
    for (const q of g.maquinas) if (hyp(q.x - p.x, q.y - p.y) < 2200) if (q.cheia || !B.foi.includes(q) && !noEcra(p, q)) junta('maquina', q, q.x, q.y + DOCES.cai, B.foi.includes(q) ? .7 : 1);
    if (g.drops) for (const d of g.drops) if (!d.foi && d.avisou && hyp(d.x - p.x, d.y - p.y) < 1500 + B.ousadia * 1300 && hyp(d.x - p.x, d.y - p.y) / p.sp > d.t - g.t - 1.5) junta('drop', d, d.x, d.y, 1.5 + 2 * B.ousadia);
    L.sort((a, b) => b.k - a.k); return L[Math.random() < .8 ? 0 : Math.min(1, L.length - 1)] || null;
  }
  function ronda(g, p) { // um passeio até uma sala, sem saber de ninguém
    const R = g.safe ? (g.safe.prox?.r > 200 ? g.safe.prox : g.safe).r : 1e4; for (let i = 0; i < 24; i++) { const a = rnd(0, 6.283), d = rnd(Math.min(350, R * .3), Math.min(1100, R * 1.3)), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (x > 60 && y > 60 && x < g.m.w - 60 && y < g.m.h - 60 && naSafe(g, { x, y }, Math.min(120, R * .15)) && cabe(g, x, y, p.r + 6)) return { tipo: 'ronda', o: null, x, y, k: 0 }; } return null;
  }
  function abrigo(g, p, de) { // esconderijo ou canto mais perto, para longe de quem ataca
    let b = null, m = 900; for (const q of g.m.saltos) { if (q.partido || q.quem || !naSafe(g, q)) continue; const d = hyp(q.x - p.x, q.y - p.y), e = de ? hyp(q.x - de.x, q.y - de.y) : 999; if (d < m && e > d * 1.15 && (!de || d > 160)) { m = d; b = q; } }
    return b;
  }
  function fugida(g, p, vejo) { // a direção com mais espaço livre e mais longe de todos
    let b = null, m = -1e9; for (let i = 0; i < 12; i++) { const a = i * .5236 + rnd(-.2, .2), x = p.x + Math.cos(a) * 380, y = p.y + Math.sin(a) * 380; if (x < 50 || y < 50 || x > g.m.w - 50 || y > g.m.h - 50 || !cabe(g, x, y, p.r)) continue; let n = segClear(g.m, p.x, p.y, x, y, p.r) ? 90 : 0; for (const o of vejo) n += Math.min(700, hyp(o.x - x, o.y - y)) + (segClear(soMapa(g.m), o.x, o.y, x, y) ? 0 : 160); if (!naSafe(g, { x, y })) n -= 600; if (n > m) { m = n; b = [x, y]; } } return b;
  }
  function decide(g, p, A, B) {
    const vejo = []; for (const o of g.ps) { if (o === p) continue; if (vista(g, p, o)) { const t = B.viu.get(o) ?? 0; B.viu.set(o, t + B.passo); if (t >= B.reage) vejo.push(o); } else B.viu.delete(o); }
    B.vejo = vejo; const levou = p.by && p.by.alive && g.t - p.byT < 2.5 ? p.by : null; if (levou && !vejo.includes(levou) && noEcra(p, levou)) vejo.push(levou);
    // quem interessa: quem me bateu, quem está fraco, quem está perto
    let t = null, m = -1e9; for (const o of vejo) { const d = hyp(o.x - p.x, o.y - p.y), outros = g.ps.reduce((n, q) => n + (q !== p && q.alive && q.ai?.tgt === o ? 1 : 0), 0), n = 420 - d + (o === levou ? 260 : 0) + (1 - o.hp / o.max) * 260 + (o === A.tgt ? 130 : 0) - outros * 120 + Math.min(150, (o.doces || 0) * 12); if (n > m) { m = n; t = o; } }
    const z = g.safe, fora = z && !naSafe(g, p, 60), d = t ? hyp(t.x - p.x, t.y - p.y) : 1e9, r = t ? forcaDe(p) / Math.max(1, forcaDe(t)) : 9, mal = p.hp < p.max * (.42 - .2 * B.ousadia), cerco = vejo.filter(o => hyp(o.x - p.x, o.y - p.y) < 340).length;
    const pressa = fora && !(z.r < 460 && t && !foraDaSafe(g, p)) && (z.falta ?? 0) < hyp(p.x - (z.prox || z).x, p.y - (z.prox || z).y) / (p.sp * .7) + 4 + B.ousadia * 3;
    let modo = 'ronda'; if (pressa) modo = 'safe';
    else if (t) {
      const quer = r > 1.35 - .6 * B.ousadia && (g.t > 14 || d < 200) || o_fraco(t) && r > .7, preso = d < 150;
      if ((mal && r < 1.4 || cerco > 1 && r < 1.6 && B.ousadia < .8 || r < .5) && !(preso && t.hp < p.hp * .8)) modo = 'foge'; else if (levou === t || quer && d < 400 + 60 * B.ousadia || preso) modo = 'luta'; else if (d < 270) modo = 'evita';
    } else if (B.modo === 'luta' && B.lembra && g.t - B.lembra.t < 1.2 + 2 * B.ousadia && !mal) modo = 'procura';
    else if (p.hp < p.max * (.78 - .2 * B.ousadia)) modo = 'recupera';
    if (B.modo === 'foge' && modo !== 'foge' && modo !== 'safe' && g.t < B.foge && !(t && d < 130)) modo = 'foge'; if (modo === 'foge' && B.modo !== 'foge') { B.foge = g.t + rnd(1.4, 2.8); B.obj = null; }
    if (modo !== B.modo) { B.modo = modo; B.para = 0; if (modo !== 'recupera') A.alvo = null; if (modo !== 'ronda') B.obj = null; A.path = []; }
    A.tgt = modo === 'luta' || modo === 'evita' || modo === 'foge' ? t : null; if (t && modo === 'luta') B.lembra = { x: t.x, y: t.y, t: g.t };
    if (modo === 'safe') { const q = z.prox || z, a = Math.atan2(p.y - q.y, p.x - q.x) + rnd(-.3, .3), R = q.r * rnd(.35, .8); if (!A.path.length || !B.obj || !naSafe(g, B.obj, 0)) { for (let i = 0; i < 8; i++) { const k = R * (1 - i * .12), x = q.x + Math.cos(a + i * .3) * k, y = q.y + Math.sin(a + i * .3) * k; if (cabe(g, x, y, p.r) && vai(g, p, x, y)) { B.obj = { tipo: 'safe', x, y }; break; } } if (!A.path.length) vai(g, p, q.x, q.y); } }
    else if (modo === 'foge' || modo === 'evita') { if (!A.path.length || Math.random() < .3) { const de = t || p.by, e = modo === 'foge' && Math.random() < .5 ? abrigo(g, p, de) : null, f = e ? (A.alvo = e, A.alvoT = 0, [e.x, e.y]) : fugida(g, p, vejo.length ? vejo : de ? [de] : []); if (f) vai(g, p, ...f); } }
    else if (modo === 'procura') { if (!A.path.length) vai(g, p, B.lembra.x, B.lembra.y); }
    else if (modo === 'recupera') { if (!A.alvo && !(p.dentro >= 0) && Math.random() < .35) { const e = abrigo(g, p, null); if (e) { A.alvo = e; A.alvoT = 0; vai(g, p, e.x, e.y); } } }
    else if (modo === 'luta') { if (t && !segClear(g.m, p.x, p.y, t.x, t.y, p.r)) vai(g, p, t.x, t.y); else A.path = []; }
    else {
      if (B.obj && (B.obj.o?.got || B.obj.o?.foi || B.obj.tipo === 'maquina' && !B.obj.o.cheia && noEcra(p, B.obj.o) || !naSafe(g, B.obj, 0) || (B.objT -= B.passo) <= 0)) { if (B.obj.tipo === 'maquina') { B.foi.push(B.obj.o); if (B.foi.length > 3) B.foi.shift(); if (Math.random() < .35) B.para = rnd(.2, .9); } B.obj = null; A.path = []; }
      const n = escolhe(g, p, B, vejo); if (n && (!B.obj || B.obj.tipo === 'ronda' || n.o !== B.obj.o && n.k > B.obj.k * 1.8)) { if (vai(g, p, n.x, n.y)) { B.obj = n; B.objT = rnd(9, 15); } } else if (!B.obj) { const w = ronda(g, p); if (w && vai(g, p, w.x, w.y)) { B.obj = w; B.objT = rnd(6, 11); } } else if (n && n.o === B.obj.o) B.obj.k = n.k;
      if (B.obj && !A.path.length && hyp(B.obj.x - p.x, B.obj.y - p.y) > 40) vai(g, p, B.obj.x, B.obj.y);
    }
  }
  const o_fraco = o => o.hp < o.max * .35;

  // o que vem a caminho e que uma pessoa também veria: fruta, chão a rachar e raízes. Cada bot repara nuns e noutros não
  function desvia(g, p, B) {
    const ve = (o, k) => { if (!B.repara.has(o)) { B.repara.set(o, Math.random() < k ? g.t + rnd(.08, .24) : 1e9); if (B.repara.size > 30) B.repara.delete(B.repara.keys().next().value); } return g.t >= B.repara.get(o); }, bom = .4 + p.sk * .5;
    for (const s of g.shots) { if (s.by === p || s.life <= 0) continue; const dx = p.x - s.x, dy = p.y - s.y, v = hyp(s.vx, s.vy) || 1, f = (dx * s.vx + dy * s.vy) / v, l = (dx * s.vy - dy * s.vx) / v; if (f > 0 && f < 380 && Math.abs(l) < p.r + s.r + 16 && ve(s, bom)) { const k = l >= 0 ? 1 : -1; return [s.vy / v * k, -s.vx / v * k]; } }
    for (const f of g.fendas) { if (f.by === p || f.fez) continue; const x = f.x + Math.cos(f.a) * f.d, y = f.y + Math.sin(f.a) * f.d, d = hyp(p.x - x, p.y - y); if (d < f.r + p.r + 12 && ve(f, bom)) return d > 3 ? [(p.x - x) / d, (p.y - y) / d] : [1, 0]; }
    for (const q of g.raizes) { if (q.by === p || q.fez) continue; const d = hyp(p.x - q.x, p.y - q.y); if (d < q.r + p.r && ve(q, bom)) return d > 3 ? [(p.x - q.x) / d, (p.y - q.y) / d] : [0, 1]; }
    return null;
  }
  function ataca(g, p, t, B, dt) {
    const dx = t.x - p.x, dy = t.y - p.y, d = hyp(dx, dy) || 1, c = p.c, err = (1 - p.sk) * .26 + .04; if ((B.viu.get(t) || 0) < B.reage + .1 || !segClear(g.m, p.x, p.y, t.x, t.y)) return;
    const lead = c.fera ? CFG.fera.voa : c.garras ? RASGA : c.bola ? BATE + d / RACHA : c.elastico ? d / ESTICA : d / (c.bala || 700), a = Math.atan2(dy + t.vy * lead * p.sk, dx + t.vx * lead * p.sk) + (Math.random() + Math.random() - 1) * err;
    if (p.charge >= 1 && d < { obras: 340, lobo: 200, arvore: 380, sombra: 430 }[p.kind] && Math.random() < dt * 1.4) return superAtk(g, p, a, d);
    if (p.cd <= 0 && d - t.r < c.alcance * .92 && Math.random() < dt * (4 + p.sk * 6) && !(c.recarga && p.stam < (c.toque && d <= 105 ? c.toque.precisa : c.gasta || 1))) attack(g, p, a, c.elastico && d > 105 ? d + 50 : d * rnd(.92, 1.08), rnd(.1, 1));
  }
  const pronto = p => !p.c.recarga || p.stam >= (p.c.gasta || 1) - .02;

  function pensa(g, p, dt) {
    const A = p.ai, m = g.m, B = A.cab ??= cabeca(); A.think -= dt; if (A.think <= 0) { const n = g.t; B.passo = Math.min(.6, n - (B.antes ?? n - .2)); B.antes = n; A.think = B.modo === 'luta' || B.vejo?.length ? rnd(.12, .22) : rnd(.28, .5); decide(g, p, A, B); }
    let x = 0, y = 0; const t = A.tgt, modo = B.modo;
    if (modo === 'recupera' && !A.path.length && !A.alvo) { B.olha -= dt; if (B.olha <= 0) { B.olha = rnd(.8, 2); B.vira = rnd(-3.14, 3.14); } } // parado a recuperar, a olhar à volta
    else if (B.para > 0 && modo === 'ronda') { if ((B.para -= dt) <= 0) A.think = 0; if ((B.olha -= dt) <= 0) { B.olha = rnd(.4, 1); B.vira = p.aim + rnd(-1.3, 1.3); } }
    else if (A.path.length) {
      const P = A.path; while (P.length > 1 && hyp(P[0][0] - p.x, P[0][1] - p.y) < 26) P.shift(); let k = 0; for (let i = Math.min(P.length - 1, 7); i > 0; i--) if (segClear(m, p.x, p.y, P[i][0], P[i][1], p.r)) { k = i; break; } if (k) P.splice(0, k);
      const dx = P[0][0] - p.x, dy = P[0][1] - p.y, d = hyp(dx, dy); if (d > 12) { x = dx / d; y = dy / d; } else { P.shift(); if (!P.length && B.obj?.tipo === 'ronda') { B.obj = null; if (Math.random() < .6) B.para = rnd(.3, 1.6); else A.think = 0; } }
    }
    if (modo === 'ronda' && B.obj?.tipo === 'maquina') { const q = B.obj.o, d = hyp(q.x - p.x, q.y - p.y); if (q.cheia && d < 100 && chegaMaquina(g, p, q)) { x = y = 0; B.vira = Math.atan2(q.y - p.y, q.x - p.x); if (p.cd <= 0 && pronto(p) && Math.random() < dt * 7) attack(g, p, B.vira, d, .1); } }
    if (A.alvo) { const q = A.alvo, dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy); if (d < 130) { A.alvoT += dt; if (!q.partido && !q.quem) { x = dx / d; y = dy / d; } } if (A.alvoT > 1.5 || q.partido || q.quem && q.quem !== p) { A.alvo = null; A.path = []; } }
    if (p.dentro >= 0 && !p.pulinho && p.hp < p.max * .95 && !t && g.t - (p.byT ?? -9) > 2 && naSafe(g, p)) p.fica = Math.max(p.fica, .5); // fica escondido até estar bom
    if (modo === 'luta' && t && t.alive) {
      const dx = t.x - p.x, dy = t.y - p.y, d = hyp(dx, dy) || 1, nx = dx / d, ny = dy / d, carregado = pronto(p) || p.kind === 'lobo' && p.stam > .45, dele = DIST[t.kind] || 200; if ((B.ladoT -= dt) <= 0) { B.ladoT = rnd(.45, 1.5); B.lado = Math.random() < .55 ? -B.lado : B.lado; B.roda = Math.random() < .2 ? 0 : rnd(.45, 1); }
      const quer = p.fera > 0 ? 150 : carregado ? DIST[p.kind] : Math.max(DIST[p.kind], Math.min(380, dele + 110)); // com a barra vazia sai do alcance do outro; com ela cheia volta a entrar
      if (!A.path.length) { const f = clamp((d - quer) / 60, -1, 1); x = nx * f - ny * B.lado * B.roda * .8; y = ny * f + nx * B.lado * B.roda * .8; const X = p.x + x * 70, Y = p.y + y * 70; if (!segClear(m, p.x, p.y, X, Y, p.r * .7)) { B.lado *= -1; x = nx * f * .6 - ny * B.lado; y = ny * f * .6 + nx * B.lado; } }
      ataca(g, p, t, B, dt);
    } else if ((modo === 'foge' || modo === 'evita') && t && hyp(t.x - p.x, t.y - p.y) < (modo === 'foge' ? 230 : 180)) ataca(g, p, t, B, dt * .6); // a fugir ainda responde a quem vem em cima
    const foge = desvia(g, p, B); if (foge && !(p.dentro >= 0)) { x = foge[0] + x * .25; y = foge[1] + y * .25; }
    if (m.transito) for (const q of m.transito) { const ax = (p.x - q.x) * q.d; if (ax > 0 && ax < CARRO.L + 170 && Math.abs(p.y - q.y) < CARRO.T + p.r + 8) { y = p.y < q.y ? -1 : 1; x *= .3; } }
    // preso num canto: tenta contornar e, se não der, pensa outra vez
    if ((x || y) && p.moved < 25 && !(p.dentro >= 0) && !(p.preso > 0) && !p.golpe) { A.stuck = (A.stuck || 0) + dt; if (A.stuck > .4) { A.stuck = -.4; B.lado *= -1; B.presoN = (B.presoN || 0) + 1; if (B.presoN > 2) { B.presoN = 0; A.path = []; B.obj = null; A.alvo = null; } const w = g.paredes.find(w => w.dura && w.by !== p && longeDe(w, p.x, p.y) < 70); if (w && p.cd <= 0) attack(g, p, Math.atan2(w.y - p.y, w.x - p.x)); } } else if (A.stuck > 0) A.stuck = 0;
    if (A.stuck < 0) { A.stuck = Math.min(0, A.stuck + dt); [x, y] = [-y * B.lado + x * .2, x * B.lado + y * .2]; }
    const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } const k = 1 - Math.exp(-(foge ? 22 : 11) * dt), D = B.dir; D[0] += (x - D[0]) * k; D[1] += (y - D[1]) * k; // o polegar não salta de um lado para o outro
    if (hyp(...D) < .12) { if (!l && B.vira != null && p.atk <= 0) { const a = Math.atan2(Math.sin(B.vira - p.aim), Math.cos(B.vira - p.aim)); p.aim += a * (1 - Math.exp(-6 * dt)); } return [0, 0]; } return [D[0], D[1]];
  }
  // lugares de nascer o mais afastados possível uns dos outros
  function espalha(S, n) { const L = [pick(S)]; while (L.length < Math.min(n, S.length)) { let b = null, m = -1; for (const s of S) { if (L.includes(s)) continue; const d = Math.min(...L.map(q => hyp(q[0] - s[0], q[1] - s[1]))) * rnd(.85, 1); if (d > m) { m = d; b = s; } } L.push(b); } return shuffle(L); }
  return { pensa, espalha };
})();
