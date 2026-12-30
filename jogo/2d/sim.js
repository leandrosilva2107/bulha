// Regras do jogo, sem desenho. Tudo o que é fácil de afinar está em CFG.
const CFG = {
  personagens: {
    ze: { nome: 'Zé Bidão', papel: 'Resistente', vida: 300, vel: 196, dano: 27, alcance: 125, cad: 0.72, raio: 27,
      ataque: 'Chapão: pancada larga, só ao perto', super: 'Rebolão: rebola em frente e atira todos ao ar', fraco: 'Lento, sofre com quem ataca de longe', nec: 95 },
    faisca: { nome: 'Faísca', papel: 'Rápida', vida: 185, vel: 248, dano: 9, alcance: 270, cad: 0.55, raio: 22,
      ataque: 'Três folhetos em leque, a meia distância', super: 'Prego a fundo: acelera e deixa sabão no chão', fraco: 'Pouca vida, cai depressa', nec: 80 },
    odete: { nome: 'Dona Odete', papel: 'De longe', vida: 160, vel: 186, dano: 20, alcance: 500, cad: 1.15, raio: 23,
      ataque: 'Lata de conserva com a fisga, muito longe', super: 'Chuva de latas numa zona à escolha', fraco: 'Recarga lenta, aflita ao perto', nec: 90 },
  },
  fase1: { trofeus: [10, 8, 6, 4, 0, -1, -2, -3, -4, -5], passam: 4, espera: 22, pausa: 9, fecho: 8 },
  final: { trofeus: [30, 22, 18, 15, 12, 10, 8, 6, 4, 2], espera: 30, pausa: 20, fecho: 12 },
  bonusLider: 3,
  vantagens: {
    vida: { nome: 'Barriga cheia', txt: 'Mais 20% de vida' },
    dano: { nome: 'Mão pesada', txt: 'Mais 15% de dano' },
    vel: { nome: 'Ténis em saldo', txt: 'Mais 12% de velocidade' },
    super: { nome: 'Pilhas novas', txt: 'Começas com o super carregado' },
    reserva: { nome: 'Lanche no bolso', txt: 'Recuperas metade da vida, uma vez, quando estás mal' },
  },
  patentes: [[0, 'Cliente'], [40, 'Repositor'], [100, 'Operador de caixa'], [200, 'Chefe de secção'], [350, 'Gerente'], [600, 'Lenda do bairro']],
};
const NOMES = 'Tó Zé,Micas,Bolacha,Xavier,Pipoca,Rato,Lurdinhas,Nelo,Zuca,Farinha,Chouriço,Teresinha,Kiko,Bita,Marmelo,Quim,Sardinha,Pantufa,Nando,Fininho,Alface,Tita,Bruxo,Carapau,Belinha,Toni,Rolha,Gigi,Pevide,Mosca,Salomé,Barbas,Feijão,Lola,Trinca,Caracol,Vasquinho,Melga,Pinhão,Dulce,Cenoura,Xico,Batata,Nocas,Tremoço,Zeca,Rabanete,Fáfá,Bigodes,Ervilha'.split(',');

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = Math.hypot;
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }

function makeMap(id) {
  const m = { id, solids: [], wet: [], carts: [], crates: [], items: [], trucks: [], spawns: [] };
  const S = (type, x, y, w, h, v = 0) => m.solids.push({ type, x, y, w, h, v });
  if (id === 'super') {
    m.w = 1800; m.h = 1600; m.nome = 'Supermercado';
    for (let i = 0; i < 9; i++) if (i !== 4) S('frio', i * 200, 0, 200, 80, i);
    const xs = [280, 500, 720, 1010, 1230, 1450];
    xs.forEach((x, i) => {
      if (i === 1 || i === 4) { S('prat', x, 250, 70, 150, i); S('prat', x, 500, 70, 100, i + 2); }
      else S('prat', x, 250, 70, 330, i);
      if (i === 0 || i === 5) { S('prat', x, 780, 70, 130, i + 1); S('prat', x, 1010, 70, 110, i + 3); }
      else S('prat', x, 780, 70, 330, i + 1);
    });
    S('pilha', 855, 620, 90, 80);
    [[60, 260], [60, 560], [60, 900]].forEach(([x, y], i) => S('fruta', x, y, 110, 130, i));
    [[1630, 260], [1630, 560], [1630, 900]].forEach(([x, y], i) => S('fruta', x, y, 110, 130, i + 3));
    [330, 590, 850, 1110, 1370].forEach((x, i) => S('caixa', x, 1260, 80, 160, i));
    m.wet = [[640, 420, 62, 105], [1170, 930, 58, 115], [900, 1010, 85, 60], [230, 700, 75, 55], [1580, 700, 80, 55], [900, 190, 110, 48]];
    m.cartSpots = [[420, 680], [1380, 680], [900, 520], [900, 820], [240, 1330], [500, 1340], [1300, 1340], [1560, 1330], [900, 1500], [620, 180], [1190, 180], [760, 1190]];
    m.crateSpots = [[420, 330], [640, 540], [900, 330], [1170, 330], [1390, 540], [220, 480], [1580, 480], [430, 1000], [900, 1130], [1380, 1000], [640, 880], [1170, 800], [160, 1180], [1650, 1180], [720, 1480], [1080, 1480]];
    m.spawns = [[120, 160], [900, 130], [1680, 160], [120, 810], [1690, 810], [120, 1500], [560, 1520], [1240, 1520], [1690, 1500], [900, 1260 - 60]];
  } else {
    m.w = 2400; m.h = 2100; m.nome = 'Armazém';
    for (let i = 0; i < 12; i++) if (i % 4 !== 2) S('cais', i * 200, 0, 200, 80, i);
    const rack = (x, y, w, v) => S('estante', x, y, w, 80, v);
    rack(240, 300, 420, 0); rack(860, 300, 260, 1); rack(1280, 300, 260, 2); rack(1740, 300, 420, 3);
    rack(420, 560, 320, 4); rack(960, 560, 480, 5); rack(1660, 560, 320, 6);
    rack(420, 1400, 320, 2); rack(960, 1400, 480, 3); rack(1660, 1400, 320, 1);
    rack(240, 1680, 420, 6); rack(860, 1680, 260, 0); rack(1280, 1680, 260, 4); rack(1740, 1680, 420, 5);
    [[160, 800], [160, 1170], [2110, 800], [2110, 1170], [700, 800], [700, 1170], [1580, 800], [1580, 1170]].forEach(([x, y], i) => S('palete', x, y, 120, 110, i));
    S('palete', 1010, 1000, 110, 100, 2); S('palete', 1280, 1000, 110, 100, 5);
    m.wet = [[800, 1050, 80, 60], [1600, 1050, 80, 60], [1200, 760, 120, 50], [1200, 1330, 120, 50], [560, 480, 100, 45], [1840, 1590, 100, 45]];
    m.trucks = [{ x: 200, y: 730, x0: 120, x1: 2280, d: 1 }, { x: 2200, y: 1340, x0: 120, x1: 2280, d: -1 }];
    m.cartSpots = [[560, 1000], [1840, 1000], [1200, 900], [1200, 1200], [350, 480], [2050, 480], [350, 1580], [2050, 1580], [1200, 200], [1200, 1900], [800, 1900], [1620, 200]];
    m.crateSpots = [[760, 220], [1200, 460], [1640, 220], [320, 640], [840, 660], [1560, 660], [2080, 640], [450, 1000], [1950, 1000], [1200, 1050], [900, 1200], [1500, 900], [320, 1520], [840, 1590], [1560, 1590], [2080, 1520], [1200, 1590], [760, 1860], [1640, 1860], [120, 1950], [2280, 1950], [2280, 200]];
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)); m.spawns.push([1200 + c * k * 1090, 1060 + s * k * 900]); }
  }
  // grelha para os bots encontrarem caminho
  m.cs = 40; m.gw = Math.ceil(m.w / 40); m.gh = Math.ceil(m.h / 40); m.grid = new Uint8Array(m.gw * m.gh);
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const x = i * 40 + 20, y = j * 40 + 20;
    if (x < 30 || y < 30 || x > m.w - 30 || y > m.h - 30 || m.solids.some(s => x > s.x - 25 && x < s.x + s.w + 25 && y > s.y - 25 && y < s.y + s.h + 25)) m.grid[j * m.gw + i] = 1;
  }
  return m;
}

function segClear(m, x0, y0, x1, y1, pad = 0) {
  const dx = x1 - x0, dy = y1 - y0;
  for (const s of m.solids) {
    let a = 0, b = 1, ok = true;
    for (const [p, q0, lo, hi] of [[dx, x0, s.x - pad, s.x + s.w + pad], [dy, y0, s.y - pad, s.y + s.h + pad]]) {
      if (Math.abs(p) < 1e-6) { if (q0 < lo || q0 > hi) { ok = false; break; } }
      else { let u = (lo - q0) / p, v = (hi - q0) / p; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) { ok = false; break; } }
    }
    if (ok) return false;
  }
  return true;
}
const NB = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
function freeCell(m, x, y) {
  let ci = clamp(x / 40 | 0, 0, m.gw - 1), cj = clamp(y / 40 | 0, 0, m.gh - 1);
  if (!m.grid[cj * m.gw + ci]) return cj * m.gw + ci;
  for (let r = 1; r < 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const a = ci + i, b = cj + j; if (a >= 0 && b >= 0 && a < m.gw && b < m.gh && !m.grid[b * m.gw + a]) return b * m.gw + a;
  }
  return -1;
}
function findPath(m, x0, y0, x1, y1) {
  const s = freeCell(m, x0, y0), t = freeCell(m, x1, y1); if (s < 0 || t < 0) return [];
  const prev = new Int32Array(m.gw * m.gh).fill(-1); prev[t] = t; let q = [t], h = 0;
  while (h < q.length) { // do destino para a origem
    const c = q[h++]; if (c === s) break; const ci = c % m.gw, cj = c / m.gw | 0;
    for (const [i, j] of NB) {
      const a = ci + i, b = cj + j, n = b * m.gw + a;
      if (a < 0 || b < 0 || a >= m.gw || b >= m.gh || m.grid[n] || prev[n] >= 0) continue;
      if (i && j && (m.grid[cj * m.gw + a] || m.grid[b * m.gw + ci])) continue;
      prev[n] = c; q.push(n);
    }
  }
  if (prev[s] < 0) return [];
  const out = []; let c = s; while (c !== t && out.length < 200) { c = prev[c]; out.push([(c % m.gw) * 40 + 20, (c / m.gw | 0) * 40 + 20]); }
  return out;
}

function createGame(mapId, entrants, opt = {}) {
  const m = makeMap(mapId), cfg = mapId === 'super' ? CFG.fase1 : CFG.final;
  const g = { m, cfg, t: 0, ps: [], shots: [], soap: [], rain: [], ev: [], over: false, alive: entrants.length, total: entrants.length, leader: null, bounty: 0, skill: opt.skill ?? 0.4 };
  const sp = shuffle(m.spawns);
  entrants.forEach((e, i) => {
    const c = CFG.personagens[e.kind], [x, y] = sp[i % sp.length], v = e.perk;
    const p = { ...e, i, x, y, vx: 0, vy: 0, c, r: c.raio, max: c.vida * (v === 'vida' ? 1.2 : 1), aim: Math.atan2(m.h / 2 - y, m.w / 2 - x), cd: 1, charge: v === 'super' ? 1 : 0,
      pw: v === 'dano' ? 1.15 : 1, sp: c.vel * (v === 'vel' ? 1.12 : 1), kills: 0, alive: true, place: 0, boost: 0, box: 0, dash: 0, sprint: 0, calm: 9, hurt: 0, atk: 0, walk: 0, mark: {}, reserva: v === 'reserva' };
    p.hp = p.max; if (!e.me) p.ai = { think: rnd(0, .5), path: [], seen: 0, side: pick([-1, 1]), nerve: rnd(.7, 1.2) };
    g.ps.push(p); if (e.me) g.me = p;
  });
  g.carts = m.cartSpots.map(([x, y]) => ({ x, y, vx: 0, vy: 0, r: 25, a: rnd(0, 6.3), by: null }));
  g.crates = m.crateSpots.map(([x, y]) => ({ x, y, r: 25, hp: 30, shake: 0 }));
  g.items = []; g.trucks = m.trucks.map(t => ({ ...t }));
  const full = { x0: 0, y0: 0, x1: m.w, y1: m.h };
  g.zone = { ...full }; g.from = full; g.stage = 0; g.zt = cfg.espera; g.closing = false; g.next = nextZone(g, .76);
  return g;
}
const FR = [.76, .55, .36, .2, .02];
function nextZone(g, f) {
  const z = g.zone, w = g.m.w * f, h = g.m.h * f, k = .7;
  const cx = (z.x0 + z.x1) / 2 + rnd(-k, k) * (z.x1 - z.x0 - w) / 2, cy = (z.y0 + z.y1) / 2 + rnd(-k, k) * (z.y1 - z.y0 - h) / 2;
  return { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
}
const inZone = (z, x, y, p = 0) => x > z.x0 + p && x < z.x1 - p && y > z.y0 + p && y < z.y1 - p;

function hit(g, v, dmg, by, kx = 0, ky = 0, src = '') {
  if (!v.alive || g.over) return;
  if (by) dmg *= by.pw; if (v.dash > 0) dmg *= .45;
  if (by && by.ai) dmg *= v.me ? .72 + g.skill * .28 : .52; // entre bots dói menos, para a partida durar
  v.hp -= dmg; v.hurt = .18; v.vx += kx; v.vy += ky; v.calm = 0;
  if (v.box > 0 && by) { v.box = 0; g.ev.push({ k: 'unbox', x: v.x, y: v.y }); }
  if (by && by !== v) { v.by = by; v.byT = g.t; by.charge = Math.min(1, by.charge + dmg / by.c.nec); }
  if (src !== 'zona') g.ev.push({ k: 'hit', x: v.x, y: v.y, n: Math.round(dmg), v, by });
  if (v.reserva && v.hp < v.max * .25 && v.hp > 0) { v.reserva = false; v.hp += v.max * .5; g.ev.push({ k: 'heal', x: v.x, y: v.y, v }); }
  if (v.hp <= 0) kill(g, v, src);
}
function kill(g, v, src) {
  v.alive = false; v.hp = 0; v.place = g.alive--; v.diedAt = g.t;
  const by = v.by && g.t - v.byT < 6 && v.by !== v ? v.by : null;
  if (by) { by.kills++; if (by.alive) by.hp = Math.min(by.max, by.hp + by.max * .15); if (v === g.leader && by.me) { g.bounty += CFG.bonusLider; g.ev.push({ k: 'bounty' }); } }
  g.ev.push({ k: 'ko', x: v.x, y: v.y, v, by, src });
  if (Math.random() < .5) g.items.push({ k: 'sandes', x: v.x, y: v.y, t: 0 });
  if (g.leader === v) g.leader = null;
  if (g.alive <= 1) { const w = g.ps.find(p => p.alive); if (w) { w.place = 1; } g.over = true; g.ev.push({ k: 'fim', v: w }); }
}
function hitCrate(g, c, dmg) {
  c.hp -= dmg; c.shake = .2; g.ev.push({ k: 'crate', x: c.x, y: c.y });
  if (c.hp <= 0 && !c.gone) { c.gone = true; g.items.push({ k: pick(['bebida', 'bebida', 'sandes', 'sandes', 'cartao']), x: c.x, y: c.y, t: 0 }); g.ev.push({ k: 'break', x: c.x, y: c.y }); }
}
function launch(c, a, f, by) { c.vx += Math.cos(a) * f; c.vy += Math.sin(a) * f; c.by = by; }

function attack(g, p, a) {
  if (p.cd > 0 || !p.alive || p.dash > 0) return false;
  p.aim = a; p.cd = p.c.cad * (p.boost > 0 ? .7 : 1); p.atk = .22; p.box = 0; p.calm = Math.min(p.calm, 1.5);
  g.ev.push({ k: 'atk', p });
  const C = Math.cos(a), S = Math.sin(a);
  if (p.kind === 'ze') {
    const test = (o, r) => { const dx = o.x - p.x, dy = o.y - p.y, d = hyp(dx, dy); if (d > p.c.alcance + r) return false; let q = Math.atan2(dy, dx) - a; q = Math.atan2(Math.sin(q), Math.cos(q)); return (Math.abs(q) < .95 || d < 45) && segClear(g.m, p.x, p.y, o.x, o.y); };
    for (const o of g.ps) if (o !== p && o.alive && test(o, o.r)) hit(g, o, p.c.dano, p, C * 260, S * 260);
    for (const o of g.crates) if (test(o, 20)) hitCrate(g, o, p.c.dano);
    for (const o of g.carts) if (test(o, 25)) launch(o, a, 720, p);
  } else if (p.kind === 'faisca') {
    for (const q of [-.2, 0, .2]) g.shots.push({ k: 'folheto', x: p.x + C * 20, y: p.y + S * 20, vx: Math.cos(a + q) * 640, vy: Math.sin(a + q) * 640, life: p.c.alcance / 640, r: 9, dmg: p.c.dano, by: p, rot: rnd(0, 6) });
  } else g.shots.push({ k: 'lata', x: p.x + C * 24, y: p.y + S * 24, vx: C * 760, vy: S * 760, life: p.c.alcance / 760, r: 10, dmg: p.c.dano, by: p, rot: 0 });
  return true;
}
function superAtk(g, p, a, dist = 330) {
  if (p.charge < 1 || !p.alive) return false;
  p.charge = 0; p.aim = a; p.box = 0; g.ev.push({ k: 'super', p });
  if (p.kind === 'ze') { p.dash = .85; p.dashA = a; p.mark = {}; }
  else if (p.kind === 'faisca') { p.sprint = 2.6; p.mark = {}; p.drop = 0; }
  else { const d = clamp(dist, 60, 500); g.rain.push({ x: clamp(p.x + Math.cos(a) * d, 40, g.m.w - 40), y: clamp(p.y + Math.sin(a) * d, 40, g.m.h - 40), r: 145, t: -.35, n: 0, by: p, drops: [] }); }
  return true;
}
function autoAim(g, p, range) {
  let b = null, bd = range;
  for (const o of g.ps) if (o !== p && o.alive && visible(g, p, o)) { const d = hyp(o.x - p.x, o.y - p.y) - o.r; if (d < bd && segClear(g.m, p.x, p.y, o.x, o.y)) { bd = d; b = o; } }
  if (!b) { bd = Math.min(range, 260); for (const o of g.crates) { const d = hyp(o.x - p.x, o.y - p.y) - 25; if (d < bd && segClear(g.m, p.x, p.y, o.x, o.y)) { bd = d; b = o; } } }
  return b;
}
const visible = (g, a, b) => !(b.box > 0) || hyp(a.x - b.x, a.y - b.y) < 85;

function pushOut(m, o, bounce) {
  for (const s of m.solids) {
    const nx = clamp(o.x, s.x, s.x + s.w), ny = clamp(o.y, s.y, s.y + s.h); let dx = o.x - nx, dy = o.y - ny, d = hyp(dx, dy);
    if (d >= o.r) continue;
    if (d < .001) { // centro lá dentro: sai pelo lado mais perto
      const e = [[o.x - s.x, -1, 0], [s.x + s.w - o.x, 1, 0], [o.y - s.y, 0, -1], [s.y + s.h - o.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      o.x += e[1] * (e[0] + o.r); o.y += e[2] * (e[0] + o.r); dx = e[1]; dy = e[2];
    } else { dx /= d; dy /= d; o.x = nx + dx * o.r; o.y = ny + dy * o.r; }
    const vn = o.vx * dx + o.vy * dy; if (vn < 0) { o.vx -= dx * vn * bounce; o.vy -= dy * vn * bounce; }
  }
  for (const [k, v, L] of [['x', 'vx', m.w], ['y', 'vy', m.h]]) {
    if (o[k] < o.r) { o[k] = o.r; if (o[v] < 0) o[v] *= 1 - bounce; } if (o[k] > L - o.r) { o[k] = L - o.r; if (o[v] > 0) o[v] *= 1 - bounce; }
  }
}

function step(g, dt, inp) {
  g.t += dt; const m = g.m;
  // zona
  g.zt -= dt;
  if (g.closing) { const k = clamp(1 - g.zt / g.cfg.fecho, 0, 1); for (const q of ['x0', 'y0', 'x1', 'y1']) g.zone[q] = g.from[q] + (g.next[q] - g.from[q]) * k; }
  if (g.zt <= 0 && g.stage < FR.length) {
    if (!g.closing) { g.closing = true; g.zt = g.cfg.fecho; g.from = { ...g.zone }; g.ev.push({ k: 'zona' }); }
    else { g.closing = false; g.stage++; g.zt = g.cfg.pausa; if (g.stage < FR.length) g.next = nextZone(g, FR[g.stage]); }
  }
  // líder: quem tem mais eliminações
  let L = g.leader; for (const p of g.ps) if (p.alive && p.kills >= 2 && (!L || p.kills > L.kills)) L = p;
  if (L !== g.leader) { g.leader = L; g.ev.push({ k: 'lider', v: L }); }

  for (const p of g.ps) {
    if (!p.alive) continue;
    for (const k of ['cd', 'boost', 'box', 'hurt', 'atk']) if (p[k] > 0) p[k] -= dt;
    p.calm += dt; if (p.calm > 4 && inZone(g.zone, p.x, p.y)) p.hp = Math.min(p.max, p.hp + p.max * .06 * dt);
    let mx = 0, my = 0;
    if (p.ai) [mx, my] = think(g, p, dt);
    else if (inp) {
      mx = inp.mx; my = inp.my; const l = hyp(mx, my); if (l > 1) { mx /= l; my /= l; }
      if (inp.fire && p.cd <= 0) { let a = inp.aim; if (a == null) { const o = autoAim(g, p, p.c.alcance * 1.1); a = o ? Math.atan2(o.y - p.y, o.x - p.x) : p.aim; } attack(g, p, a); }
      if (inp.super) { let a = inp.superAim, d = inp.superDist; if (a == null) { const o = autoAim(g, p, 520); a = o ? Math.atan2(o.y - p.y, o.x - p.x) : p.aim; d = o ? hyp(o.x - p.x, o.y - p.y) : 330; } superAtk(g, p, a, d); inp.super = false; }
    }
    if (!p.alive) continue;
    let wet = m.wet.some(([x, y, a, b]) => ((p.x - x) / a) ** 2 + ((p.y - y) / b) ** 2 < 1), sp = p.sp * (p.boost > 0 ? 1.35 : 1);
    if (p.sprint > 0) { p.sprint -= dt; sp *= 1.65; p.drop -= dt; if (p.drop <= 0) { p.drop = .09; g.soap.push({ x: p.x, y: p.y, r: 30, life: 5, by: p }); } wet = false; }
    else if (g.soap.some(s => s.by !== p && hyp(p.x - s.x, p.y - s.y) < s.r + 6)) { wet = true; sp *= .55; }
    if (p.box > 0) sp *= .75;
    if (p.dash > 0) {
      p.dash -= dt; p.vx = Math.cos(p.dashA) * 640; p.vy = Math.sin(p.dashA) * 640;
    } else { const k = 1 - Math.exp(-(wet ? 2.2 : 13) * dt); p.vx += (mx * sp - p.vx) * k; p.vy += (my * sp - p.vy) * k; }
    if (p.dash > 0 || p.sprint > 0) {
      const D = p.dash > 0;
      for (const o of g.ps) if (o !== p && o.alive && !p.mark[o.i] && hyp(o.x - p.x, o.y - p.y) < p.r + o.r + (D ? 14 : 4)) { p.mark[o.i] = 1; const a = Math.atan2(o.y - p.y, o.x - p.x); hit(g, o, D ? 34 : 16, p, Math.cos(a) * 620, Math.sin(a) * 620); }
      if (D) { for (const o of g.crates) if (hyp(o.x - p.x, o.y - p.y) < p.r + 32) hitCrate(g, o, 99); for (const o of g.carts) if (hyp(o.x - p.x, o.y - p.y) < p.r + 32) launch(o, p.dashA, 300, p); }
    }
    const sx = p.x, sy = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    if (mx || my) { p.walk += dt * sp / 26; if (p.atk <= 0) p.aim = Math.atan2(my, mx); }
    for (const c of g.crates) { const d = hyp(p.x - c.x, p.y - c.y), R = p.r + c.r - 4; if (d < R && d > 0) { p.x = c.x + (p.x - c.x) / d * R; p.y = c.y + (p.y - c.y) / d * R; } }
    pushOut(m, p, 1); p.moved = hyp(p.x - sx, p.y - sy) / dt;
    if (!inZone(g.zone, p.x, p.y)) { p.out = (p.out || 0) + dt; p.calm = Math.min(p.calm, 2); hit(g, p, (6 + g.stage * 4) * dt, null, 0, 0, 'zona'); } else p.out = 0;
  }
  for (let i = 0; i < g.ps.length; i++) for (let j = i + 1; j < g.ps.length; j++) {
    const a = g.ps[i], b = g.ps[j]; if (!a.alive || !b.alive) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), R = (a.r + b.r) * .9;
    if (d < R && d > 0) { const q = (R - d) / 2 / d; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; }
  }
  for (const c of g.carts) {
    const f = Math.exp(-.75 * dt); c.vx *= f; c.vy *= f; const v = hyp(c.vx, c.vy); if (v > 760) { c.vx *= 760 / v; c.vy *= 760 / v; } if (v < 5) c.vx = c.vy = 0; else { const a = Math.atan2(c.vy, c.vx); c.a += Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a)) * Math.min(1, dt * v / 60); }
    c.x += c.vx * dt; c.y += c.vy * dt; pushOut(m, c, 1.65);
    for (const p of g.ps) if (p.alive) {
      const dx = c.x - p.x, dy = c.y - p.y, d = hyp(dx, dy) || 1, R = c.r + p.r; if (d >= R) continue; const nx = dx / d, ny = dy / d; c.x = p.x + nx * R; c.y = p.y + ny * R;
      const rel = (c.vx - p.vx) * nx + (c.vy - p.vy) * ny;
      if (v > 290 && rel < -200 && p !== c.by) { hit(g, p, 20, c.by, c.vx * .7, c.vy * .7); g.ev.push({ k: 'clang', x: c.x, y: c.y }); c.vx *= -.3; c.vy *= -.3; }
      else if (rel < 0) { c.vx -= nx * rel * 1.25; c.vy -= ny * rel * 1.25; if (p !== c.by && hyp(c.vx, c.vy) > 150) c.by = p; }
    }
    for (const o of g.crates) { const d = hyp(c.x - o.x, c.y - o.y); if (d < 48 && d > 0) { if (v > 300) hitCrate(g, o, 40); const nx = (c.x - o.x) / d, ny = (c.y - o.y) / d; c.x = o.x + nx * 48; c.y = o.y + ny * 48; const q = c.vx * nx + c.vy * ny; if (q < 0) { c.vx -= nx * q * 1.5; c.vy -= ny * q * 1.5; } } }
  }
  for (const t of g.trucks) {
    t.x += t.d * 235 * dt; if (t.x > t.x1) t.d = -1; if (t.x < t.x0) t.d = 1;
    for (const p of g.ps) if (p.alive && Math.abs(p.x - t.x) < 62 + p.r && Math.abs(p.y - t.y) < 26 + p.r && !(p.trk > g.t)) { p.trk = g.t + .9; hit(g, p, 26, null, t.d * 620, (p.y < t.y ? -1 : 1) * 420, 'empilhador'); g.ev.push({ k: 'clang', x: p.x, y: p.y }); }
    for (const c of g.carts) if (Math.abs(c.x - t.x) < 80 && Math.abs(c.y - t.y) < 50) { c.vx = t.d * 520; c.vy = c.y < t.y ? -260 : 260; c.by = null; }
  }
  for (const s of g.shots) {
    s.life -= dt; const ox = s.x, oy = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 14;
    if (!segClear(m, ox, oy, s.x, s.y) || s.x < 0 || s.y < 0 || s.x > m.w || s.y > m.h) { s.life = 0; g.ev.push({ k: 'puff', x: ox, y: oy }); continue; }
    const a = Math.atan2(s.vy, s.vx);
    for (const p of g.ps) if (p.alive && p !== s.by && hyp(p.x - s.x, p.y - s.y) < p.r + s.r + 3) { hit(g, p, s.dmg, s.by, Math.cos(a) * 110, Math.sin(a) * 110); s.life = 0; break; }
    if (s.life > 0) for (const c of g.crates) if (hyp(c.x - s.x, c.y - s.y) < 34) { hitCrate(g, c, s.dmg * 1.3); s.life = 0; break; }
    if (s.life > 0) for (const c of g.carts) if (hyp(c.x - s.x, c.y - s.y) < 34) { launch(c, a, s.k === 'lata' ? 520 : 260, s.by); s.life = 0; g.ev.push({ k: 'puff', x: s.x, y: s.y }); break; }
  }
  for (const s of g.soap) s.life -= dt;
  for (const r of g.rain) {
    r.t += dt; while (r.n < 11 && r.t > r.n * .13) { const a = rnd(0, 6.3), d = Math.sqrt(Math.random()) * r.r * (r.n < 2 ? .3 : 1); r.drops.push({ x: r.x + Math.cos(a) * d, y: r.y + Math.sin(a) * d, t: .32 }); r.n++; }
    for (const d of r.drops) { if (d.t <= 0) continue; d.t -= dt; if (d.t <= 0) { g.ev.push({ k: 'boom', x: d.x, y: d.y }); for (const p of g.ps) if (p.alive && p !== r.by && hyp(p.x - d.x, p.y - d.y) < 58 + p.r) hit(g, p, 13, r.by); for (const c of g.crates) if (hyp(c.x - d.x, c.y - d.y) < 80) hitCrate(g, c, 15); } }
    r.done = r.n >= 11 && r.drops.every(d => d.t <= 0);
  }
  for (const it of g.items) {
    it.t += dt; if (it.t > .35) for (const p of g.ps) if (p.alive && !it.got && hyp(p.x - it.x, p.y - it.y) < p.r + 22) {
      if (it.k === 'sandes' && p.hp >= p.max - 1) continue; it.got = true; g.ev.push({ k: 'item', p, it: it.k, x: p.x, y: p.y });
      if (it.k === 'sandes') p.hp = Math.min(p.max, p.hp + p.max * .4); else if (it.k === 'bebida') p.boost = 7; else p.box = 9;
    }
  }
  for (const c of g.crates) if (c.shake > 0) c.shake -= dt;
  g.shots = g.shots.filter(s => s.life > 0); g.soap = g.soap.filter(s => s.life > 0); g.rain = g.rain.filter(r => !r.done); g.items = g.items.filter(i => !i.got); g.crates = g.crates.filter(c => !c.gone);
}

function think(g, p, dt) {
  const A = p.ai, m = g.m, C = p.c; A.think -= dt; A.seen += dt;
  if (A.think <= 0) {
    A.think = rnd(.22, .42);
    let best = null, bs = 1e9; const sight = (p.kind === 'odete' ? 480 : 400) * Math.min(1, .55 + g.stage * .15 + (g.t < 6 ? -.3 : 0));
    for (const o of g.ps) if (o !== p && o.alive && visible(g, p, o)) {
      const d = hyp(o.x - p.x, o.y - p.y); if (d > sight || !segClear(m, p.x, p.y, o.x, o.y)) continue;
      const crowd = g.ps.reduce((n, q) => n + (q !== p && q.alive && q.ai && q.ai.tgt === o), 0), s = d + crowd * 260 + o.hp - (o === A.tgt ? 80 : 0); if (s < bs && !(crowd > 1 && d > 220)) { bs = s; best = o; }
    }
    if (best !== A.tgt) A.seen = 0; A.tgt = best;
    const safe = g.next || g.zone, inNext = inZone(safe, p.x, p.y, 20), late = g.closing || g.zt < 6, mid = z => [(z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2];
    const within = o => inZone(late ? safe : g.zone, o.x, o.y, 10); let to = null; A.crate = null;
    A.flee = best && p.hp < p.max * .3 * A.nerve && best.hp > p.hp;
    if (!inZone(g.zone, p.x, p.y, 30) || (late && !inNext)) { to = mid(safe); A.flee = false; }
    else {
      let bd = best ? 240 : 800;
      for (const it of g.items) { if (!within(it) || (it.k === 'sandes' && p.hp > p.max * .85)) continue; const d = hyp(it.x - p.x, it.y - p.y) * (it.k === 'sandes' && p.hp < p.max * .5 ? .5 : 1); if (d < bd) { bd = d; to = [it.x, it.y]; } }
      if (!to && !best) { bd = 750; for (const c of g.crates) { if (!within(c)) continue; const d = hyp(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; to = [c.x, c.y]; A.crate = c; } } }
      if (!to && !best) { if (!A.wander || hyp(A.wander[0] - p.x, A.wander[1] - p.y) < 90 || !inZone(safe, ...A.wander) || Math.random() < .04) A.wander = [rnd(safe.x0, safe.x1), rnd(safe.y0, safe.y1)]; to = A.wander; }
    }
    A.path = to ? findPath(m, p.x, p.y, to[0], to[1]) : []; A.has = !!to;
    if (Math.random() < .25) A.side *= -1;
  }
  let mx = 0, my = 0; const t = A.tgt;
  if (A.path.length) {
    while (A.path.length > 1 && hyp(A.path[0][0] - p.x, A.path[0][1] - p.y) < 26) A.path.shift();
    let k = 0; for (let i = Math.min(A.path.length - 1, 6); i > 0; i--) if (segClear(m, p.x, p.y, A.path[i][0], A.path[i][1], p.r)) { k = i; break; }
    if (k) A.path.splice(0, k);
    const dx = A.path[0][0] - p.x, dy = A.path[0][1] - p.y, d = hyp(dx, dy); if (d > 10) { mx = dx / d; my = dy / d; }
  }
  const err = (1 - g.skill) * .3 + .05;
  if (t && t.alive) {
    const dx = t.x - p.x, dy = t.y - p.y, d = hyp(dx, dy) || 1, nx = dx / d, ny = dy / d, want = { ze: 70, faisca: 190, odete: 390 }[p.kind];
    if (A.flee && !A.has) { mx = -nx + -ny * A.side * .6; my = -ny + nx * A.side * .6; }
    else if (!A.has) { const f = clamp((d - want) / 70, -1, 1); mx = nx * f - ny * A.side * .75; my = ny * f + nx * A.side * .75; }
    if (A.seen > .55 - g.skill * .35 && segClear(m, p.x, p.y, t.x, t.y)) {
      const lead = p.kind === 'ze' ? 0 : d / 700, a = Math.atan2(dy + t.vy * lead * g.skill, dx + t.vx * lead * g.skill) + (Math.random() + Math.random() - 1) * err;
      if (p.charge >= 1 && d < { ze: 330, faisca: 220, odete: 450 }[p.kind] && Math.random() < dt * 2) superAtk(g, p, a, d);
      if (p.cd <= 0 && d - t.r < C.alcance * .95 && Math.random() < dt * (4 + g.skill * 8)) attack(g, p, a);
    }
  } else if (A.crate && !A.crate.gone) { const c = A.crate, d = hyp(c.x - p.x, c.y - p.y); if (d < Math.min(C.alcance, 230) && segClear(m, p.x, p.y, c.x, c.y)) { if (d < 100) mx = my = 0; if (p.cd <= 0) attack(g, p, Math.atan2(c.y - p.y, c.x - p.x)); } }
  if ((mx || my) && p.moved < 25) { A.stuck = (A.stuck || 0) + dt; if (A.stuck > .5) { A.stuck = -.4; A.side *= -1; const c = g.crates.find(c => hyp(c.x - p.x, c.y - p.y) < 70); if (c && p.cd <= 0) attack(g, p, Math.atan2(c.y - p.y, c.x - p.x)); } } else if (A.stuck > 0) A.stuck = 0;
  if (A.stuck < 0) { A.stuck = Math.min(0, A.stuck + dt); [mx, my] = [-my * A.side + mx * .2, mx * A.side + my * .2]; }
  for (const k of g.trucks) { const ax = (p.x - k.x) * k.d; if (ax > 0 && ax < 260 && Math.abs(p.y - k.y) < 62) { my = p.y < k.y ? -1 : 1; mx *= .3; } }
  const l = hyp(mx, my); return l > 1 ? [mx / l, my / l] : [mx, my];
}

// Torneio: 50 jogadores, 5 arenas de 10
function newTournament(kind) {
  const names = shuffle(NOMES), kinds = Object.keys(CFG.personagens), all = [];
  for (let i = 0; i < 50; i++) all.push({ id: i, name: names[i], kind: pick(kinds), tint: Math.random() * 3 | 0 });
  const mine = Math.random() * 5 | 0, arenas = [0, 1, 2, 3, 4].map(a => all.slice(a * 10, a * 10 + 10));
  Object.assign(arenas[mine][0], { name: 'Tu', kind, tint: 0, me: true });
  return { mine, arenas, ranks: arenas.map((a, i) => i === mine ? null : shuffle(a)) };
}
// Ordena quem ainda estava de pé quando o jogador saiu
function finalOrder(g) {
  const up = g.ps.filter(p => !p.place).sort((a, b) => b.kills * .15 + b.hp / b.max + Math.random() * .6 - (a.kills * .15 + a.hp / a.max + Math.random() * .6));
  up.forEach((p, i) => p.place = i + 1);
  return g.ps.slice().sort((a, b) => a.place - b.place);
}
function finalists(T, perk) {
  const ks = Object.keys(CFG.vantagens);
  return T.ranks.flatMap(r => r.slice(0, CFG.fase1.passam)).map(({ id, name, kind, tint, me }) => ({ id, name, kind, tint, me, perk: me ? perk : pick(ks) }));
}
if (typeof module !== 'undefined') module.exports = { CFG, createGame, step, newTournament, finalOrder, finalists, makeMap, findPath };
