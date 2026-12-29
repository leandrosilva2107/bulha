// Regras do jogo, sem desenho. Tudo o que é fácil de afinar está em CFG.
const CFG = {
  // vida: volta aos poucos (parte da vida máxima, a cada `cada` segundos), depois de `espera` segundos sem levar nem atacar, com a barra cheia e sem estar a carregar um ataque que cresce
  cura: { espera: 3, cada: 1, parte: .1 },
  personagens: {
    // nome, super e ponto fraco: por decidir com o Jorge. bola: raio num toque e no máximo; golpe: dano num toque e no máximo; carga e recarga em segundos. Cada martelada gasta a barra toda
    obras: { nome: 'Zé Bob', papel: 'Parte o chão', vida: 245, vel: 206, dano: 38, alcance: 350, cad: 0.7, raio: 25, alt: 126, bola: [44, 78], golpe: [28, 56], carga: 1, recarga: 1.7,
      ataque: 'Martelada: o chão racha e levanta na bola. Atravessa paredes. Segura para a bola crescer. Cada martelada gasta a barra toda', super: 'Parede: abre a planta e levanta uma parede de tijolo que tapa tiros e caminhos', fraco: 'Por decidir', nec: 150,
      manhas: { capacete: { nome: 'Capacete', txt: 'De 12 em 12 segundos, o primeiro golpe bate no capacete e não tira vida', preco: 200, espera: 12 } },
      melhorias: { maior: { nome: 'Parede maior', txt: 'A parede tapa quase o dobro' }, explode: { nome: 'Parede explosiva', txt: 'Ao cair, os tijolos voam e magoam quem está perto' } } },
    // nome e ponto fraco: por decidir com o Jorge. manhas: compram-se todas, mas só se usa uma por partida. gasta: parte da barra por golpe (direita, esquerda, recarrega). critico: dano na parte dos bicos
    lobo: { nome: 'Pseudo', papel: 'De perto', vida: 215, vel: 236, dano: 30, critico: 42, alcance: 184, cad: 0.34, raio: 24, garras: true, gasta: .5, recarga: 1.6,
      ataque: 'Arranhadela: uma vez com a mão direita e outra com a esquerda. Quem apanha com os bicos, a parte amarela, leva dano crítico', super: 'Lobisomem: transforma-se durante 6 segundos. Fica mais resistente e ataca com um salto e cai a arranhar, o que lhe devolve vida', fraco: 'Por decidir', nec: 190,
      manhas: { faro: { nome: 'Faro', txt: 'Transformado em lobisomem, sente a presa: o ecrã aquece do lado de quem tem menos vida. Se já perdeu metade, corre mais depressa atrás dela', preco: 200, mais: 1.2, longe: 1600 }, lamber: { nome: 'Lamber as feridas', txt: 'Cada acerto com as garras amarelas dá-lhe um pouco de vida', preco: 200, vida: 8 } } },
    // nome, super e ponto fraco: por decidir com o Jorge. fruta: três munições, uma por peça; a fruta atirada volta a nascer no ramo com a barra. bala: velocidade da fruta
    arvore: { nome: 'Donny', papel: 'De longe', vida: 240, vel: 172, dano: 34, alcance: 460, cad: 0.32, raio: 25, alt: 126, fruta: true, pesado: true, bala: 640, gasta: 1 / 3, recarga: 5.4,
      ataque: 'Fruta do ramo: atira uma peça, longe e a direito. Tem três: maçã, laranja e pera. Cada uma volta a nascer no ramo', super: 'Raízes: saem do chão onde apontas, mesmo atrás de paredes, e prendem quem lá está por pouco tempo. Tiram um pouco de vida', fraco: 'Por decidir', nec: 170,
      manhas: { casca: { nome: 'Casca grossa', txt: 'Parada durante 3 segundos, ganha uma casca. O golpe seguinte tira-lhe só um quarto da vida que devia tirar', preco: 200, espera: 3, tapa: .75 } } },
    // manha e ponto fraco: por decidir com o Jorge. elastico: dois ataques com a mesma barra. A segurar e apontar, o traço cresce até `alcance` (em `carga` segundos) e o braço estica; ao tocar, puxa-o até lá. dano: de perto e no máximo de longe. Um toque: escudada
    sombra: { nome: 'Yipsilon', papel: 'Puxa-se até ti', vida: 220, vel: 214, dano: 26, alcance: 430, cad: .42, raio: 24, alt: 176, elastico: true, longe: [22, 54], minimo: 130, escudada: 26, empurra: 1070, carga: .85, gasta: 1, toque: { precisa: .1, gasta: .25 }, falha: .5, recarga: 2.8, nec: 165,
      ataque: 'Braço elástico: segura e aponta, e o traço cresce. O braço estica, agarra e puxa-te até lá. De mais longe, dói mais, e gasta a barra toda. Um só toque, com um bocadinho de barra: junta os braços num escudo e empurra quem está à frente', super: 'A Gosma: derrete e anda pelo chão mais depressa, por baixo de tudo, sem que ninguém lhe acerte. Quando o tempo acaba levanta-se com o escudo em meia bola, que empurra e magoa quem estiver em cima', fraco: 'Por decidir' },
  },
  // bonecos do treino, pela ordem da cor
  alvos: [{ vida: 200, raio: 26, vel: 90, alt: 112 }, { vida: 5000, raio: 50, vel: 60, alt: 205 }, { vida: 200, raio: 26, vel: 130, alt: 122 }, { vida: 200, raio: 26, vel: 90, alt: 125, alcance: 430, cad: 1.3 }, { vida: 75, raio: 17, vel: 90, alt: 76 }].map(a => ({ nec: Infinity, dano: 0, cad: 1, alcance: 0, ...a })),
  // o lobo transformado: dura em segundos, aguenta = parte do dano que leva, boca = raio da dentada, cura = parte do dano que volta em vida
  // zonas do supermercado: o tamanho dos bonecos face ao mapa decide-se em mapas/passa-ao-jogo.js (U); aqui só a velocidade
  velZona: .95,
  // câmara: inclina = ângulo com o chão em graus (90 = mesmo de cima), abre = campo de visão na vertical em graus, longe = quanto se vê a mais (1 = como antes)
  camara: { inclina: 58, abre: 35, longe: 1.18, longeZona: 1.08, borda: 260, desvio: .32 }, // ângulo medido nas imagens que o Jorge mandou (54 a 56); abertura escolhida por ele
  fera: { dura: 6, vira: 1.25, aguenta: .7, mais: 1.08, raio: 30, alcance: 240, estica: 110, dano: 54, boca: 78, cura: .4, voa: .5, recarga: 1.1 },
  // super da árvore: nasce = segundos de aviso; prende = quanto tempo segura; livre = depois disso não pode ser preso logo outra vez
  raizes: { alcance: 420, raio: 88, nasce: .55, prende: 1.7, dano: 20, livre: 1.5 },
  // super do Elástico: segundos a derreter, tempo máximo debaixo do chão, quantas vezes mais depressa do que a andar, distância a que apanha alguém, aviso antes de sair, tamanho da saída, dano e força com que atira para o lado
  poca: { derrete: .75, dura: 3.6, mais: 1.6, avisa: .28, raio: 104, dano: 44, atira: 780, tonto: .42, sai: 1.05 },
  supers: 3, // quantos supers se podem guardar
  parede: { larg: 243, maior: 378, grossa: 30, vida: 220, dura: 8, sobe: .5, dano: 15, estilhaco: [150, 32] },
  fase1: { medalhas: [10, 8, 6, 4, 0, -1, -2, -3, -4, -5], passam: 4, espera: 22, pausa: 9, fecho: 8 },
  final: { medalhas: [30, 22, 18, 15, 12, 10, 8, 6, 4, 2], espera: 30, pausa: 20, fecho: 12 },
  mercado: { lugar: [10, 8, 6, 4, 2, 1, 0, -1, -2, -4, -6, -8], kill: 1 }, // medalhas no supermercado, por lugar (12 jogadores) e por kill. Provisórias: mais tarde dependem das medalhas que já se tem
  bonusLider: 3,
  caricas: { inicio: 100, berlindes: 10, fase1: [20, 16, 13, 11, 8, 7, 6, 5, 4, 3], final: [80, 60, 50, 42, 35, 30, 26, 22, 19, 16, 10], ko: 2 },
  visuais: { obras: [['Clássico', 0], ['Capacete verde', 150], ['Capacete branco', 15, 1]], lobo: [['Clássico', 0], ['Calções cor-de-rosa', 150], ['Calções verdes', 15, 1]], arvore: [['Clássico', 0], ['Outono', 150], ['Cerejeira', 15, 1]], sombra: [['Clássico', 0], ['Luz azul', 150], ['Luz verde', 15, 1]] }, // preço; 1 = em berlindes
  missoes: { ko: ['Põe 5 adversários KO', 5, 40], torneio: ['Joga 2 torneios', 2, 30], final: ['Chega a uma final', 1, 40], item: ['Apanha 6 itens', 6, 30], arena: ['Ganha uma arena', 1, 60] },
  vantagens: {
    vida: { nome: 'Barriga cheia', txt: 'Mais 20% de vida' },
    dano: { nome: 'Mão pesada', txt: 'Mais 15% de dano' },
    vel: { nome: 'Ténis em saldo', txt: 'Mais 12% de velocidade' },
    super: { nome: 'Pilhas novas', txt: 'Começas com o super carregado' },
    reserva: { nome: 'Lanche no bolso', txt: 'Recuperas metade da vida, uma vez, quando estás mal' },
  },
  // medalhas a partir das quais cada personagem ganha (ou muda de) cinturão
  cinturoes: [[500, 'branco', '#ffffff'], [750, 'amarelo', '#ffd21f'], [1000, 'laranja', '#ff8a1f'], [1250, 'verde', '#35b34a'], [1500, 'azul', '#2456d6'], [1750, 'castanho', '#7a4422'], [2000, 'preto', '#1d1822']],
  premios: { cinturao: 5, campeao: 3, nivel: 50 }, // berlindes, berlindes, caricas
};
const NOMES = 'Tó Zé,Micas,Bolacha,Xavier,Pipoca,Rato,Lurdinhas,Nelo,Zuca,Farinha,Chouriço,Teresinha,Kiko,Bita,Marmelo,Quim,Sardinha,Pantufa,Nando,Fininho,Alface,Tita,Bruxo,Carapau,Belinha,Toni,Rolha,Gigi,Pevide,Mosca,Salomé,Barbas,Feijão,Lola,Trinca,Caracol,Vasquinho,Melga,Pinhão,Dulce,Cenoura,Xico,Batata,Nocas,Tremoço,Zeca,Rabanete,Fáfá,Bigodes,Ervilha'.split(',');

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = Math.hypot;
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }

// Zonas feitas no editor de mapas (zona.js carrega-as para aqui). polis: peças e paredes, polígonos convexos; esc: esconderijos de atravessar
const ZONAS = {};
const soMapa = m => ({ solids: m.solids, polis: m.polis, balde: m.balde }); // sem as paredes do super
// o segmento toca no polígono (com folga)?
// Num mapa grande há centenas de peças: guardam-se por quadrados do mapa e só se olha para as que estão ali perto (a até FOLGA da caixa pedida)
const LADO = 320, FOLGA = 90;
function arruma(polis, w, h) {
  const nx = Math.ceil(w / LADO), ny = Math.ceil(h / LADO), L = Array.from({ length: nx * ny }, () => []);
  for (const q of polis) for (let j = Math.max(0, (q.b[1] - FOLGA) / LADO | 0); j <= Math.min(ny - 1, (q.b[3] + FOLGA) / LADO | 0); j++) for (let i = Math.max(0, (q.b[0] - FOLGA) / LADO | 0); i <= Math.min(nx - 1, (q.b[2] + FOLGA) / LADO | 0); i++) L[j * nx + i].push(q);
  return { nx, ny, L };
}
// arbustos, caixotes e cestos: partidos já não tapam tiros, e a quem está lá dentro (ou é visto lá dentro) o seu não tapa. O vaso de um arbusto partido continua no caminho
const passa = (q, x0, y0, x1, y1, pad) => q.e && (q.e.partido ? !(pad && q.e.fica) : noPoli(q.P, x0, y0) < 0 || noPoli(q.P, x1, y1) < 0);
const livreDe = q => q.e && q.e.partido && !q.e.fica;
function perto(m, x0, y0, x1 = x0, y1 = y0) {
  const B = m.balde; if (!B) return m.polis; const f = (v, n) => Math.max(0, Math.min(n - 1, v / LADO | 0)), a = f(Math.min(x0, x1), B.nx), b = f(Math.max(x0, x1), B.nx), c = f(Math.min(y0, y1), B.ny), d = f(Math.max(y0, y1), B.ny);
  if (a === b && c === d) return B.L[c * B.nx + a]; const S = new Set(); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) for (const q of B.L[j * B.nx + i]) S.add(q); return S;
}
function cortaPoli(q, x0, y0, x1, y1, pad = 0) {
  const [a, b, c, d] = q.b; if (Math.max(x0, x1) < a - pad || Math.min(x0, x1) > c + pad || Math.max(y0, y1) < b - pad || Math.min(y0, y1) > d + pad) return false;
  if (noPoli(q.P, x0, y0) <= pad || noPoli(q.P, x1, y1) <= pad) return true; const P = q.P, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy; if (l < 1e-6) return false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { // cruza um lado, ou passa rente a um canto
    const [ax, ay] = P[j], [bx, by] = P[i], ex = bx - ax, ey = by - ay, k = dx * ey - dy * ex; if (Math.abs(k) > 1e-9) { const t = ((ax - x0) * ey - (ay - y0) * ex) / k, u = ((ax - x0) * dy - (ay - y0) * dx) / k; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true; }
    if (pad) { const t = clamp(((bx - x0) * dx + (by - y0) * dy) / l, 0, 1); if (hyp(bx - x0 - dx * t, by - y0 - dy * t) < pad) return true; }
  } return false;
}
// ponto do contorno mais perto: [x, y, distância, está lá dentro]
function bordaPoli(P, x, y) { let d = 1e9, bx = 0, by = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j], u = e - a, v = f - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1), 0, 1), q = hyp(x - a - u * t, y - b - v * t); if (q < d) { d = q; bx = a + u * t; by = b + v * t; } } return [bx, by, d, noPoli(P, x, y) < 0]; }
function makeMap(id) {
  const m = { id, solids: [], wet: [], carts: [], crates: [], items: [], trucks: [], spawns: [] };
  const S = (type, x, y, w, h, v = 0) => m.solids.push({ type, x, y, w, h, v });
  if (ZONAS[id]) { const z = ZONAS[id]; Object.assign(m, { zona: true, rapido: CFG.velZona, w: z.w, h: z.h, nome: z.nome, polis: comMaquinas(id, z.polis), esc: z.esc.map((q, k) => ({ ...q, k, partido: 0 })), wet: z.wet, spawns: z.spawns, cartSpots: z.carts, crateSpots: [] }); m.saltos = m.esc.filter(q => q.salta); if (m.saltos.length) m.polis = m.polis.map(q => q.esc >= 0 ? { ...q, e: m.esc[q.esc] } : q); /* cada jogo tem os seus, porque se partem */ if (z.polis.length > 150) m.balde = m.saltos.length ? arruma(m.polis, z.w, z.h) : z.balde ??= arruma(m.polis, z.w, z.h); }
  else { // treino: um ginásio: cada zona serve para testar uma coisa
    m.w = 1700; m.h = 1500; m.nome = 'Treino'; m.trucks = [];
    S('plinto', 750, 900, 200, 60, 0); S('plinto', 1180, 640, 60, 190, 1); S('plinto', 520, 560, 60, 190, 2); S('plinto', 1180, 300, 190, 60, 3); S('plinto', 330, 300, 190, 60, 4); S('banco', 100, 1130, 60, 240, 0); S('banco', 1540, 960, 60, 240, 1);
    m.wet = [[1370, 1340, 110, 60]]; m.cartSpots = [[1360, 1060], [340, 1060]]; m.crateSpots = [[300, 1290], [380, 1290]]; m.spawns = [[850, 1180]];
  }
  // grelha para os bots encontrarem caminho
  m.cs = m.zona ? 24 : 40; m.gw = Math.ceil(m.w / m.cs); m.gh = Math.ceil(m.h / m.cs); m.grid = new Uint8Array(m.gw * m.gh);
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const x = (i + .5) * m.cs, y = (j + .5) * m.cs;
    if (x < 30 || y < 30 || x > m.w - 30 || y > m.h - 30 || m.solids.some(s => x > s.x - 25 && x < s.x + s.w + 25 && y > s.y - 25 && y < s.y + s.h + 25) || m.polis && perto(m, x, y).some(q => x > q.b[0] - 28 && x < q.b[2] + 28 && y > q.b[1] - 28 && y < q.b[3] + 28 && noPoli(q.P, x, y) < 28)) m.grid[j * m.gw + i] = 1;
  }
  if (m.zona) { // recantos fechados não contam: senão um bot que lá fosse parar ficava preso
    const c = (m.spawns[0][1] / m.cs | 0) * m.gw + (m.spawns[0][0] / m.cs | 0), v = new Uint8Array(m.grid.length), q = [c]; v[c] = 1; while (q.length) { const n = q.pop(), i = n % m.gw; for (const k of [i ? n - 1 : -1, i < m.gw - 1 ? n + 1 : -1, n - m.gw, n + m.gw]) if (k >= 0 && k < v.length && !v[k] && !m.grid[k]) { v[k] = 1; q.push(k); } } for (let i = 0; i < v.length; i++) if (!v[i]) m.grid[i] = 1;
  }
  if (m.zona && ZONAS[id].transito) poeCarros(m, ZONAS[id].transito);
  return m;
}

// nas zonas, um salto não pode acabar do lado de fora do edifício nem num recanto fechado: tem de haver ali ao pé chão por onde se ande
function haSaida(m, x, y) { if (!m.zona) return true; const i = x / m.cs | 0, j = y / m.cs | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < m.gw && v < m.gh && !m.grid[v * m.gw + u]) return true; } return false; }
// Paredes do super: podem estar em qualquer ângulo. (c, s) é a direção ao longo da parede
const naParede = (w, x, y) => { const dx = x - w.x, dy = y - w.y; return [dx * w.c + dy * w.s, -dx * w.s + dy * w.c]; };
const longeDe = (w, x, y) => { const [u, v] = naParede(w, x, y); return hyp(Math.max(0, Math.abs(u) - w.L / 2), Math.max(0, Math.abs(v) - w.T / 2)); };
function corta(w, x0, y0, x1, y1, pad = 0) {
  const p = naParede(w, x0, y0), q = naParede(w, x1, y1); let a = 0, b = 1;
  for (const [i, h] of [[0, w.L / 2 + pad], [1, w.T / 2 + pad]]) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-6) { if (Math.abs(p[i]) > h) return false; } else { let u = (-h - p[i]) / d, v = (h - p[i]) / d; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) return false; } } return true;
}
function segClear(m, x0, y0, x1, y1, pad = 0) {
  if (m.paredes) for (const w of m.paredes) if (w.dura && corta(w, x0, y0, x1, y1, pad)) return false;
  if (m.polis) for (const q of perto(m, x0, y0, x1, y1)) if (cortaPoli(q, x0, y0, x1, y1, pad) && !passa(q, x0, y0, x1, y1, pad)) return false;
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
// até onde se chega em linha reta antes da primeira parede ou peça (para a mira parar lá)
function raio(g, x, y, C, S, max) {
  const m = g.m, X = x + C * max, Y = y + S * max, a = Math.min(x, X), b = Math.max(x, X), c = Math.min(y, Y), e = Math.max(y, Y);
  if (m.polis) for (const q of perto(m, x, y, x + C * max, y + S * max)) { if (q.b[0] > b || q.b[2] < a || q.b[1] > e || q.b[3] < c || q.e && passa(q, x, y, x, y)) continue; const P = q.P; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0] - x, ay = P[j][1] - y, ex = P[i][0] - P[j][0], ey = P[i][1] - P[j][1], k = C * ey - S * ex; if (Math.abs(k) < 1e-9) continue; const t = (ax * ey - ay * ex) / k, u = (ax * S - ay * C) / k; if (t >= 0 && t < max && u >= 0 && u <= 1) max = t; } }
  const placa = (x, y, C, S, x0, y0, x1, y1) => { let a = 0, b = max; for (const [o, d, lo, hi] of [[x, C, x0, x1], [y, S, y0, y1]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return; } else { let u = (lo - o) / d, v = (hi - o) / d; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) return; } } max = Math.min(max, a); };
  for (const s of m.solids) placa(x, y, C, S, s.x, s.y, s.x + s.w, s.y + s.h);
  for (const w of g.paredes) if (w.dura) { const [u, v] = naParede(w, x, y); placa(u, v, C * w.c + S * w.s, -C * w.s + S * w.c, -w.L / 2, -w.T / 2, w.L / 2, w.T / 2); }
  return max;
}
const NB = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
function freeCell(m, x, y) { // a célula livre mais perto; nas zonas, primeiro as que não ficam do outro lado de uma parede
  let ci = clamp(x / m.cs | 0, 0, m.gw - 1), cj = clamp(y / m.cs | 0, 0, m.gh - 1);
  if (!m.grid[cj * m.gw + ci]) return cj * m.gw + ci;
  for (const vista of m.polis ? [1, 0] : [0]) for (let r = 1; r < 240 / m.cs; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const a = ci + i, b = cj + j; if (a >= 0 && b >= 0 && a < m.gw && b < m.gh && !m.grid[b * m.gw + a] && !(vista && [...perto(m, x, y, (a + .5) * m.cs, (b + .5) * m.cs)].some(q => cortaPoli(q, x, y, (a + .5) * m.cs, (b + .5) * m.cs, 0)))) return b * m.gw + a;
  }
  return -1;
}
function findPath(m, x0, y0, x1, y1) {
  const s = freeCell(m, x0, y0), t = freeCell(m, x1, y1); if (s < 0 || t < 0) return [];
  const prev = (m.prev ??= new Int32Array(m.gw * m.gh)).fill(-1); prev[t] = t; let q = [t], h = 0;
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
  const out = []; let c = s; while (c !== t && out.length < 200) { c = prev[c]; out.push([(c % m.gw + .5) * m.cs, ((c / m.gw | 0) + .5) * m.cs]); }
  return out;
}

function createGame(mapId, entrants, opt = {}) {
  const m = makeMap(mapId), cfg = CFG[opt.fase || 'fase1'];
  const g = { m, cfg, t: 0, ps: [], shots: [], ev: [], over: false, alive: entrants.length, total: entrants.length, leader: null, bounty: 0, skill: opt.skill ?? 0.4 };
  const sp = shuffle(m.spawns);
  entrants.forEach((e, i) => {
    const c = e.kind === 'alvo' ? CFG.alvos[e.tint] : CFG.personagens[e.kind], [x, y] = e.casa || sp[i % sp.length], v = e.perk;
    const p = { ...e, i, x, y, vx: 0, vy: 0, c, sk: e.me ? 0 : Math.min(.88, g.skill + (e.med || 0) / 2800), r: c.raio, max: c.vida * (v === 'vida' ? 1.2 : 1), aim: Math.atan2(m.h / 2 - y, m.w / 2 - x), cd: 1, charge: v === 'super' && c.nec < Infinity ? 1 : 0, stam: c.recarga ? 1 : 0, lado: 1, salto: 0,
      pw: v === 'dano' ? 1.15 : 1, sp: c.vel * (v === 'vel' ? 1.12 : 1) * (m.rapido || 1), kills: 0, alive: true, place: 0, boost: 0, box: 0, calm: 9, hurt: 0, atk: 0, walk: 0, reserva: v === 'reserva', melhoria: c.melhorias?.[v] ? v : '', manha: !c.manhas ? '' : e.me ? (e.manha === true ? Object.keys(c.manhas)[0] : e.manha || '') : i % 2 ? '' : pick(Object.keys(c.manhas)), fera: 0, pulo: null, morde: 0, cap: 0, toing: 0, sup: 0, preso: 0, livre: 0, casca: 0, frutas: c.fruta ? ['maca', 'laranja', 'pera'] : null };
    p.hp = p.max; if (!e.me) p.ai = { think: rnd(0, .5), path: [], seen: 0, side: pick([-1, 1]), nerve: rnd(.7, 1.2) };
    g.ps.push(p); if (e.me) g.me = p;
  });
  g.carts = m.cartSpots.map(([x, y]) => ({ x, y, vx: 0, vy: 0, r: 25, a: rnd(0, 6.3), by: null }));
  g.crates = m.crateSpots.map(([x, y]) => ({ x, y, r: 25, hp: 30, shake: 0 }));
  g.fendas = []; g.raizes = []; g.garras = []; g.quedas = []; g.paredes = m.paredes = []; g.items = []; g.trucks = m.trucks.map(t => ({ ...t }));
  const full = { x0: 0, y0: 0, x1: m.w, y1: m.h };
  g.zone = { ...full }; g.from = full; g.stage = 0; g.zt = cfg.espera; g.closing = false; g.next = nextZone(g, .76);
  if (m.zona) { g.next = { ...full }; g.carts.forEach((c, i) => { c.r = 26; c.a = m.cartSpots[i][2] || 0; }); }
  poeMaquinas(g); poeSafe(g); if (opt.treino) { g.treino = { ult: 0, tot: 0, l: [] }; g.zt = Infinity; g.stage = 5; g.me.cd = 0; }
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
  if (!v.alive || g.over || v.intoca > 0 || v.poca && src !== 'zona') return; // em poça ninguém lhe acerta
  if (by && by !== v && v.manha === 'capacete' && v.cap <= 0 && dmg > 1) { v.cap = v.c.manhas.capacete.espera; v.toing = .6; v.calm = 0; g.ev.push({ k: 'toing', x: v.x, y: v.y, v, by }); return; } // manha: o capacete aguenta o golpe
  if (by && by !== v && v.manha === 'casca' && v.casca >= 1 && dmg > 1) { dmg *= 1 - v.c.manhas.casca.tapa; v.casca = 0; g.ev.push({ k: 'casca', x: v.x, y: v.y, v }); } // manha: a casca grossa leva com quase tudo e salta
  if (by) dmg *= by.pw * forcaDoces(by) * (by.abuso > 0 ? DROP.abuso.forca : 1); if (v.fera > 0 && src !== 'zona') dmg *= CFG.fera.aguenta;
  if (by && by.ai) dmg *= v.me ? .72 + by.sk * .28 : .52; // entre bots dói menos, para a partida durar
  { const e = Math.min(v.extra || 0, dmg); if (e) v.extra -= e; v.hp -= dmg - e; } v.hurt = .18; // a linha a mais gasta-se primeiro e não volta
  v.vx += kx; v.vy += ky; v.calm = 0;
  if (v.box > 0 && by) { v.box = 0; g.ev.push({ k: 'unbox', x: v.x, y: v.y }); }
  if (by && by !== v) { v.by = by; v.byT = g.t; if (!(by.fera > 0)) by.charge = Math.min(CFG.supers, by.charge + dmg / forcaDoces(by) / by.c.nec); }
  if (src !== 'zona') g.ev.push({ k: 'hit', x: v.x, y: v.y, n: Math.round(dmg), v, by, crit: !!g.crit });
  if (v.reserva && v.hp < v.max * .25 && v.hp > 0) { v.reserva = false; v.hp += v.max * .5; g.ev.push({ k: 'heal', x: v.x, y: v.y, v }); }
  if (g.treino && by === g.me && v !== by) { const T = g.treino; if (T.t !== g.t) T.ult = 0; T.t = g.t; T.ult += dmg; T.tot += dmg; T.l.push([g.t, dmg]); }
  if (v.hp <= 0) kill(g, v, src);
}
function kill(g, v, src) {
  if (v.revive && !g.ganhou) return levantaSe(g, v);
  if (v.fera > 0) destransforma(g, v, true); v.sup = v.morde = 0; v.poca = null; liberta(v); largaDoces(g, v);
  if (g.safe) { const by = v.by && v.by !== v && g.t - v.byT < 6 ? v.by : null; if (by) { by.kills++; if (by.alive) by.hp = Math.min(by.max, by.hp + by.max * .15); } v.place = g.ps.reduce((n, p) => n + !!p.alive, 0); v.alive = false; v.hp = 0; v.volta = 0; g.ev.push({ k: 'ko', x: v.x, y: v.y, v, by, src }); if (v.place === 2) { g.ganhou = g.ps.find(p => p.alive); g.ganhou.place = 1; g.ev.push({ k: 'ganhou', v: g.ganhou }); } return; } // com safe, quem cai fica de fora até ao fim
  if (g.treino) { const by = v.by && g.t - v.byT < 6 ? v.by : null; if (by) by.kills++; v.caiu = (v.caiu || 0) + 1; v.alive = false; v.hp = 0; v.volta = v.me ? 1.6 : 2.2; g.ev.push({ k: 'ko', x: v.x, y: v.y, v, by: v.by, src }); return; } // no treino toda a gente volta
  v.alive = false; v.hp = 0; v.place = g.alive--; v.diedAt = g.t;
  const by = v.by && g.t - v.byT < 6 && v.by !== v ? v.by : null;
  if (by) { by.kills++; if (by.alive) by.hp = Math.min(by.max, by.hp + by.max * .15); if (v === g.leader && by.me) { g.bounty += CFG.bonusLider; g.ev.push({ k: 'bounty' }); } }
  g.ev.push({ k: 'ko', x: v.x, y: v.y, v, by, src });
  if (Math.random() < .5) g.items.push({ k: 'sandes', x: v.x, y: v.y, t: 0 });
  if (g.leader === v) g.leader = null;
  if (g.alive <= 1) { const w = g.ps.find(p => p.alive); if (w) { w.place = 1; } g.over = true; g.ev.push({ k: 'fim', v: w }); }
}
// Tendas, cortinas dos provadores e caixas de cartão partem-se com um golpe e quem lá está fica à vista. Quem ataca de lá de dentro não parte a sua. Nas zonas voltam a montar-se quando não há ninguém ao pé
const REMONTA = 40;
function rebenta(g, by, toca) {
  if (g.m.esc) g.m.esc.forEach((q, k) => { if (!(q.cai >= 0 || q.rijo) || q.partido || by && by.esc === k || !toca(q)) return; if (q.salta) return golpeia(g, q, by); q.partido = REMONTA; g.ev.push({ k: 'rasgou', x: (q.b[0] + q.b[2]) / 2, y: (q.b[1] + q.b[3]) / 2, cor: q.cor }); });
}
// Arbustos em vaso, caixotes, cestos, bolas, covos e contentor do lixo: salta-se lá para dentro e salta-se para fora. quem = quem lá está
// Cada golpe abana-os; ao fim de `golpes` partem-se e quem estava lá dentro é atirado para fora. dano: só nos tiros, porque os outros golpes já acertam em quem lá está
function golpeia(g, q, by, dano = 0) {
  if (q.partido) return; const o = q.quem; q.levou = (q.levou || 0) + 1; q.abana = .3; if (dano && o && o !== by && o.alive && !o.pulinho) hit(g, o, dano, by);
  if (q.levou < q.golpes) { g.ev.push({ k: 'abana', x: q.x, y: q.y, cor: q.cor, metal: q.rijo }); return; }
  q.levou = 0; if (q.rijo) g.ev.push({ k: 'abana', x: q.x, y: q.y, cor: q.cor, metal: 1 }); /* o contentor é de metal: não se parte, só despeja quem lá está */ else { q.partido = REMONTA; g.ev.push({ k: 'rasgou', x: q.x, y: q.y, cor: q.cor, forte: 1 }); } if (o && o.alive && o.dentro === q.k) sai(g, o, by && by !== o ? Math.atan2(q.y - by.y, q.x - by.x) : rnd(-3.14, 3.14));
}
const SALTINHO = { entra: .3, sai: .24, empurra: .16, espera: .4 };
const cabe = (g, x, y, R) => { const m = g.m; return x > R && y > R && x < m.w - R && y < m.h - R && haSaida(m, x, y) && !m.solids.some(s => hyp(x - clamp(x, s.x, s.x + s.w), y - clamp(y, s.y, s.y + s.h)) < R) && ![...perto(m, x, y)].some(q => !livreDe(q) && noPoli(q.P, x, y) < R) && !g.paredes.some(w => longeDe(w, x, y) < R); };
// onde se cai ao sair: para onde se aponta ou, se não couber, o mais parecido possível
function saidaDe(g, p, q, a) {
  const D = Math.max(q.b[2] - q.b[0], q.b[3] - q.b[1]) / 2 + p.r;
  for (const v of [0, .3, -.3, .6, -.6, .95, -.95, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5, 3.14]) for (const d of [34, 60, 14, 90]) { const x = q.x + Math.cos(a + v) * (D + d), y = q.y + Math.sin(a + v) * (D + d); if (cabe(g, x, y, p.r + 1)) return [x, y]; } return null;
}
function entra(g, p, q) { q.quem = p; q.abana = .2; if (q.rijo) q.levou = 0; p.pulinho = { q, t: 0, dur: SALTINHO.entra, x0: p.x, y0: p.y, x1: q.x, y1: q.y }; p.aim = p.rumo = Math.atan2(q.y - p.y, q.x - p.x); p.empurra = 0; p.box = 0; p.vx = p.vy = 0; g.ev.push({ k: 'entra', x: p.x, y: p.y, p, metal: q.rijo }); }
function sai(g, p, a) {
  const q = g.m.esc[p.dentro], s = saidaDe(g, p, q, a); if (!s) return false; liberta(p); q.abana = .3; p.jaSaiu = SALTINHO.espera; p.aim = p.rumo = Math.atan2(s[1] - q.y, s[0] - q.x); p.pulinho = { t: 0, dur: SALTINHO.sai, x0: q.x, y0: q.y, x1: s[0], y1: s[1] }; g.ev.push({ k: 'sai', x: q.x, y: q.y, cor: q.cor, p }); return true;
}
function liberta(p) { p.dentro = -1; p.saida = null; p.solto = false; p.pulinho = null; p.empurra = 0; }
// lá dentro: larga-se o joystick uma vez, depois aponta-se para onde se quer cair e, ao largar, salta-se logo
function dentroDele(g, p, mx, my, dt) {
  const q = g.m.esc[p.dentro]; if (p.preso > 0) { p.saida = null; return; }
  if (p.ai) { p.fica -= dt; const t = p.ai.tgt; if (p.fica <= 0 || t && p.fica < 3 && hyp(t.x - p.x, t.y - p.y) < 260) sai(g, p, t ? Math.atan2(t.y - p.y, t.x - p.x) : rnd(-3.14, 3.14)); return; }
  if (hyp(mx, my) > .35) { if (p.solto) { const a = Math.atan2(my, mx), s = saidaDe(g, p, q, a); p.saida = s && { a, x: s[0], y: s[1] }; } }
  else if (p.saida) sai(g, p, p.saida.a); else if (hyp(mx, my) < .15) p.solto = true;
}
function saltinho(g, p, dt) {
  const s = p.pulinho, k = Math.min(1, (s.t += dt) / s.dur); p.x = s.x0 + (s.x1 - s.x0) * k; p.y = s.y0 + (s.y1 - s.y0) * k; p.vx = p.vy = 0; p.moved = 200; p.walk += dt * 9; if (k < 1) return; p.pulinho = null; p.moved = 0;
  if (s.q) { p.dentro = s.q.k; p.fica = rnd(3, 7); p.solto = false; if (s.q.partido) sai(g, p, p.aim); else s.q.abana = .25; }
}
// quem anda contra um deles um instante salta lá para dentro; os bots só quando o escolheram
function querEntrar(g, p, mx, my, dt) {
  if (p.jaSaiu > 0) { p.jaSaiu -= dt; return; } let b = null, perto1 = p.r + 4; if ((mx || my) && !(p.golpe || p.sup > 0 || p.morde > 0 || p.preso > 0 || p.voo > 0)) { const l = hyp(mx, my); if (l > .5) for (const q of g.m.saltos) { const dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy); if (d < 160 && !q.partido && !q.quem && (!p.ai || p.ai.alvo === q) && (mx * dx + my * dy) > .82 * l * d) { const n = noPoli(q.P, p.x, p.y); if (n < perto1) { perto1 = n; b = q; } } } }
  p.empurra = b ? (p.empurra || 0) + dt : 0; if (p.empurra > SALTINHO.empurra) entra(g, p, b);
}
function remonta(g, dt) { for (const q of g.m.saltos) { if (q.abana > 0) q.abana -= dt; const o = q.quem; if (o && !(o.alive && (o.dentro === q.k || o.pulinho && o.pulinho.q === q))) q.quem = null; } for (const q of g.m.esc) if (q.partido && (q.partido = Math.max(.01, q.partido - dt)) <= .01) { const x = (q.b[0] + q.b[2]) / 2, y = (q.b[1] + q.b[3]) / 2; if (!g.ps.some(p => p.alive && hyp(p.x - x, p.y - y) < 260) && !(q.salta && g.carts.some(c => noPoli(q.P, c.x, c.y) < 40))) q.partido = 0; } }
function hitCrate(g, c, dmg) {
  c.hp -= dmg; c.shake = .2; g.ev.push({ k: 'crate', x: c.x, y: c.y });
  if (c.hp <= 0 && !c.gone) { c.gone = true; g.items.push({ k: pick(['bebida', 'bebida', 'sandes', 'sandes', 'cartao']), x: c.x, y: c.y, t: 0 }); g.ev.push({ k: 'break', x: c.x, y: c.y }); }
}
function launch(c, a, f, by) { c.vx += Math.cos(a) * f; c.vy += Math.sin(a) * f; c.by = by; }

// Martelada: salto (SALTO segundos), bate aos BATE, a racha corre pelo chão e só magoa na bola do fim
const SALTO = .8, BATE = .4, RACHA = 950;
// O salto avança mesmo para a mira (PULA unidades, menos se o alvo estiver perto), entre IMPULSO e BATE. Antes trava para dar balanço, e ao bater fica com os pés assentes; devolve quanto manda quem joga
const PULA = 46, IMPULSO = .13;
function passoSalto(p) { const T = SALTO - p.salto; return T < IMPULSO ? .3 : T < BATE ? .25 : T < .54 ? .06 : Math.min(1, .06 + (T - .54) / .14); }
function chega(m, x, y, a, d) { return hyp(clamp(x + Math.cos(a) * d, 20, m.w - 20) - x, clamp(y + Math.sin(a) * d, 20, m.h - 20) - y); } // passa por baixo de tudo, só não sai do mapa
const raioBola = (c, k) => c.bola[0] + (c.bola[1] - c.bola[0]) * clamp(k, 0, 1);
const forcaBola = (c, k) => Math.round(c.golpe[0] + (c.golpe[1] - c.golpe[0]) * clamp(k, 0, 1));
function martelo(g, p, a, d, k) {
  if (p.stam < 1) { if (p.me) g.ev.push({ k: 'vazio', p }); return false; }
  p.mapa = 0; p.stam = 0; p.aim = a; p.cd = p.c.cad * (p.boost > 0 ? .8 : 1); p.atk = p.salto = SALTO; p.box = 0; p.calm = Math.min(p.calm, 1.5); p.golpe = { a, d: clamp(d, 80, p.c.alcance), r: raioBola(p.c, k), dano: forcaBola(p.c, k), k: clamp(k, 0, 1) }; { const q = p.golpe, D = chega(g.m, p.x, p.y, a, q.d); q.x = p.x + Math.cos(a) * D; q.y = p.y + Math.sin(a) * D; q.v = Math.min(PULA, Math.max(0, D - 66)) / (BATE - IMPULSO); } /* a bola sai onde se apontou, mesmo que o salto o leve para a frente */ g.ev.push({ k: 'atk', p }); return true;
}
function bate(g, p) { const { x: X, y: Y, r, dano } = p.golpe, a = Math.atan2(Y - p.y, X - p.x), D = hyp(X - p.x, Y - p.y); p.golpe = null; p.aim = a; g.fendas.push({ x: p.x, y: p.y, a, d: D, r, dano, t: 0, t0: Math.max(0, D - 40) / RACHA, by: p, sem: Math.random() * 1000 | 0 }); g.ev.push({ k: 'bate', x: p.x + Math.cos(a) * 45, y: p.y + Math.sin(a) * 45, p }); }
function levanta(g, f) {
  f.fez = true; const x = f.x + Math.cos(f.a) * f.d, y = f.y + Math.sin(f.a) * f.d; g.ev.push({ k: 'levanta', x, y, r: f.r, by: f.by });
  const perto = (o, r) => hyp(o.x - x, o.y - y) < f.r + r; // vai por baixo do chão: as paredes não tapam
  rebenta(g, f.by, q => noPoli(q.P, x, y) < f.r); bateMaquinas(g, f.by, q => perto(q, q.r), false);
  for (const o of g.ps) if (o !== f.by && o.alive && perto(o, o.r * .6)) { const q = Math.atan2(o.y - y, o.x - x); o.voo = .4; hit(g, o, f.dano, f.by, Math.cos(q) * 200, Math.sin(q) * 200); }
  for (const w of g.paredes) if (w.dura && w.by !== f.by && longeDe(w, x, y) < f.r) hitParede(g, w, f.dano);
  for (const o of g.crates) if (perto(o, 18)) hitCrate(g, o, f.dano); for (const o of g.carts) if (perto(o, 18)) launch(o, Math.atan2(o.y - y, o.x - x), 520, f.by);
}

// Arranhadela: uma mão de cada vez. O golpe sai aos RASGA segundos e apanha tudo o que está dentro da meia-lua
// O golpe, do 3.º desenho do Jorge, em [para a frente, para o lado da mão que arranha]: uma garra curva que sai do corpo. Por fora um arco limpo, por dentro
// bicos virados para a frente, cada vez maiores. critico = a faixa amarela que acompanha os bicos
const ARR = .42, RASGA = .1, GARRA = (() => {
  const arco = f => (((-2.452191663e-07 * f +6.970753099e-05) * f -0.0155895023) * f +1.246518283) * f -5.566973845, lin = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), curva = (a, b, k) => lin(6, t => { const u = b[0] - a[0], v = b[1] - a[1], q = 4 * t * (1 - t) * k; return [a[0] + u * t - v * q, a[1] + v * t + u * q]; }).slice(0, -1);
  const fora = (f0, f1, n) => lin(n, t => { const f = f0 + (f1 - f0) * t; return [f, arco(f)]; }), serra = P => P.flatMap((p, i) => i < P.length - 1 ? curva(p, P[i + 1], i % 2 ? .07 : -.09) : [p]);
  const bicos = serra([[142, arco(142)], [97, -25], [110, -52], [68, -31], [81, -54], [39, -31], [50, -47], [12, -19]]), dentro = serra([[122, arco(122)], [90, -9], [97, -25], [62, -15], [69, -30], [33, -16], [39, -30], [15, -6]].map(([f, l], i) => i % 2 || !i ? [f, l] : [f - 4, l + 5]));
  const K = 1.35, maior = P => P.map(([f, l]) => [f * K, l * K]); // aumentada a pedido do Jorge, sem mudar o desenho
  return { corpo: maior([...fora(16, 142, 30).slice(0, -1), ...bicos]), critico: maior([...dentro.slice(0, -1).reverse(), ...fora(122, 142, 6).slice(1), ...bicos.slice(1)]) };
})(), garra = (f, l, crit) => noPoli(crit ? GARRA.critico : GARRA.corpo, f, l); // distância à forma, negativa lá dentro
function noPoli(P, x, y) { let d = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j], u = e - a, v = f - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1), 0, 1); d = Math.min(d, hyp(x - a - u * t, y - b - v * t)); if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c ? -d : d; } // distância à forma, negativa lá dentro
function arranha(g, p, a) {
  if (p.stam < p.c.gasta - .001) { if (p.me) g.ev.push({ k: 'vazio', p }); return false; }
  p.stam = Math.max(0, p.stam - p.c.gasta); p.lado = -p.lado; p.aim = a; p.cd = p.c.cad * (p.boost > 0 ? .8 : 1); p.atk = ARR; p.box = 0; p.calm = Math.min(p.calm, 1.5); p.rasgo = { a, t: RASGA }; g.ev.push({ k: 'atk', p }); return true;
}
function rasga(g, p) {
  const a = p.rasgo.a, C = Math.cos(a), S = Math.sin(a), D = p.c.dano, h = -p.lado; p.rasgo = null; g.garras.push({ by: p, a, lado: p.lado, r: p.c.alcance, t: 0 }); g.ev.push({ k: 'rasga', p });
  const apanha = (o, r) => { const dx = o.x - p.x, dy = o.y - p.y, f = dx * C + dy * S, l = (dy * C - dx * S) * h; return garra(f, l) < r * .7 && segClear(soMapa(g.m), p.x, p.y, o.x, o.y) && (garra(f, l, true) < r * .9 ? 2 : 1); }; // 2 = o corpo dele toca na parte amarela: crítico sempre, com a mesma folga do resto do golpe
  const tapado = o => g.paredes.some(w => w.dura && corta(w, p.x, p.y, o.x, o.y));
  rebenta(g, p, q => [-.45, 0, .45].some(k => [.4, .75, 1].some(d => { const x = p.x + Math.cos(a + k) * p.c.alcance * d, y = p.y + Math.sin(a + k) * p.c.alcance * d; return noPoli(q.P, x, y) < 12 && segClear(soMapa(g.m), p.x, p.y, x, y); }))); bateMaquinas(g, p, q => { const dx = q.x - p.x, dy = q.y - p.y; return garra(dx * C + dy * S, (dy * C - dx * S) * h) < q.r; });
  for (const o of g.ps) { const q = o !== p && o.alive && !tapado(o) && apanha(o, o.r); if (q) { g.crit = q > 1; hit(g, o, q > 1 ? p.c.critico : D, p, C * 150, S * 150); g.crit = false; if (q > 1 && p.manha === 'lamber') ganhaVida(g, p, p.c.manhas.lamber.vida); } }
  for (const w of g.paredes) if (w.dura && [.4, .75, 1].some(k => longeDe(w, p.x + C * p.c.alcance * k, p.y + S * p.c.alcance * k) < 22)) hitParede(g, w, D);
  for (const o of g.crates) if (apanha(o, 22)) hitCrate(g, o, D); for (const o of g.carts) if (apanha(o, 25)) launch(o, a, 460, p);
}
// Faro: só como lobisomem. A presa é quem tem menos vida ali por perto; o ecrã aquece do lado dela (main.js) e, se já perdeu metade da vida, o lobo corre mais na direção dela
const presa = (g, p) => { if (p.manha !== 'faro' || !(p.fera > 0) || !p.alive) return null; let b = null, m = 1e9; for (const o of g.ps) { if (o === p || !o.alive || o.box > 0) continue; const d = hyp(o.x - p.x, o.y - p.y), n = o.hp / o.max + d / 1500; if (d < p.c.manhas.faro.longe && n < m) { m = n; b = o; } } return b; };
const ganhaVida = (g, p, n) => { n = Math.min(n, p.max - p.hp); if (!p.alive || n < 1) return; p.hp += n; g.ev.push({ k: 'cura', x: p.x, y: p.y, n: Math.round(n), v: p }); };
// Super do lobo: lobisomem. Enquanto dura, p.c são estes valores; o ataque é saltar para onde aponta e morder
function transforma(g, p) { const F = CFG.fera; Object.assign(p, { sup: F.vira, fera: F.dura, stam: 1, rasgo: null, atk: 0, r: F.raio, c: { ...p.c, garras: false, fera: true, gasta: 1, recarga: F.recarga, alcance: F.alcance, dano: F.dano, cad: .5, alt: 190 } }); g.ev.push({ k: 'uivo', p }); }
function destransforma(g, p, calado) { p.fera = 0; p.pulo = null; p.c = CFG.personagens[p.kind]; p.r = p.c.raio; p.stam = 1; if (!calado) g.ev.push({ k: 'desfaz', p }); }
// onde aterra: onde se apontou. Se calhar em cima de um obstáculo, passa por cima e cai do outro lado, esticando até CFG.fera.estica; só fica do lado de cá quando não há chão livre ao alcance
function pousa(g, p, a, d) {
  const m = g.m, C = Math.cos(a), S = Math.sin(a), R = CFG.fera.raio, cabe = d => { const x = p.x + C * d, y = p.y + S * d; return x > R && y > R && x < m.w - R && y < m.h - R && haSaida(m, x, y) && !m.solids.some(s => hyp(x - clamp(x, s.x, s.x + s.w), y - clamp(y, s.y, s.y + s.h)) < R) && !m.polis?.some(q => noPoli(q.P, x, y) < R) && !g.paredes.some(w => longeDe(w, x, y) < R); };
  d = clamp(d - FOCINHO, 24, CFG.fera.alcance); for (let q = d; q <= CFG.fera.alcance + CFG.fera.estica; q += 6) if (cabe(q)) return q;
  for (; d > 0; d -= 8) if (cabe(d)) return d; return 0;
}
function salta(g, p, a, d) {
  if (p.pulo || p.pulinho || p.preso > 0) return false; if (p.stam < 1) { if (p.me) g.ev.push({ k: 'vazio', p }); return false; }
  d = pousa(g, p, a, d); if (p.dentro >= 0) { if (!d) return false; liberta(p); p.jaSaiu = SALTINHO.espera; } p.stam = 0; p.lado = -p.lado; p.aim = a; p.cd = p.c.cad; p.atk = CFG.fera.voa + .25; p.calm = Math.min(p.calm, 1.5); p.pulo = { a, t: 0, x0: p.x, y0: p.y, x1: p.x + Math.cos(a) * d, y1: p.y + Math.sin(a) * d }; g.ev.push({ k: 'pulo', p }); return true;
}
const alto = u => { u = Math.max(0, Math.min(1, u)) ** .94; return 4 * u * (1 - u); }; // altura do salto (0 a 1): a curva de um corpo que é atirado ao ar e cai pelo seu peso
const MORDE = .62, FOCINHO = 54; // tempo da dentada; o corpo cai atrás da presa e quem lhe chega é a boca
function dentada(g, p) {
  const F = CFG.fera, a = p.pulo.a, x = p.x + Math.cos(a) * FOCINHO, y = p.y + Math.sin(a) * FOCINHO, perto = (o, r) => hyp(o.x - x, o.y - y) < F.boca + r * .5; let vida = 0; p.pulo = null; p.morde = MORDE; p.mordeA = a; g.quedas.push({ by: p, x, y, a, t: 0 }); g.garras.push({ by: p, a, lado: p.lado, r: F.boca + FOCINHO + 20, t: 0 }); g.ev.push({ k: 'dentada', p, x, y });
  rebenta(g, p, q => noPoli(q.P, x, y) < F.boca * .8); bateMaquinas(g, p, q => perto(q, q.r));
  for (const o of g.ps) if (o !== p && o.alive && perto(o, o.r)) { const antes = o.hp; hit(g, o, p.c.dano, p, Math.cos(a) * 120, Math.sin(a) * 120); vida += Math.max(0, antes - Math.max(0, o.hp)) * F.cura; }
  if (p.alive) ganhaVida(g, p, vida); for (const w of g.paredes) if (w.dura && longeDe(w, x, y) < F.boca) hitParede(g, w, p.c.dano);
  for (const o of g.crates) if (perto(o, 20)) hitCrate(g, o, p.c.dano); for (const o of g.carts) if (perto(o, 25)) launch(o, a, 460, p);
}
// Árvore: sai a fruta que está há mais tempo no ramo e vai para o fim da fila; cada terço da barra faz nascer uma. frutaNoRamo: 0 = acabou de sair, 1 = madura
const ATIRA = .34;
const frutaNoRamo = (p, n) => clamp(p.stam * 3 - p.frutas.indexOf(n) + 1e-6, 0, 1);
function atiraFruta(g, p, a) {
  if (p.stam < p.c.gasta - .001) { if (p.me) g.ev.push({ k: 'vazio', p }); return false; }
  p.stam = Math.max(0, p.stam - p.c.gasta); const n = p.frutas.shift(), C = Math.cos(a), S = Math.sin(a); p.frutas.push(n); p.lado = n === 'maca' ? -1 : 1;
  p.aim = a; p.cd = p.c.cad * (p.boost > 0 ? .8 : 1); p.atk = ATIRA; p.box = 0; p.calm = Math.min(p.calm, 1.5); g.ev.push({ k: 'atk', p });
  g.shots.push({ k: n, x: p.x + C * 24, y: p.y + S * 24, vx: C * p.c.bala, vy: S * p.c.bala, life: (p.c.alcance - 24) / p.c.bala, t: 0, lado: p.lado, ox: S * 46 * p.lado - C * 24, oy: -C * 46 * p.lado - S * 24, r: 17, dmg: p.c.dano, by: p, rot: 0 }); return true;
}
// Braço elástico. fase: vai (o braço cresce), puxa (agarrou: o corpo vai atrás), volta (não agarrou nada). d = distância da mão ao corpo
const ESTICA = 1350, ENCOLHE = 1700, ESCUDO = .52, LANCA = .42, EMPURRA = .15, CHEGA = .34;
const DOMO = Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI; return [14 + Math.sin(t) * 92, -Math.cos(t) * 92]; }); // a meia-lua do 2.º desenho do Jorge, em [para a frente, para o lado]
const comprido = (c, k) => c.minimo + (c.alcance - c.minimo) * clamp(k, 0, 1);
function elastico(g, p, a, d) {
  // uma só barra: esticar precisa dela cheia e gasta-a toda quando agarra (se falhar fica com metade); o escudo basta-lhe um bocadinho
  if (p.braco || p.escudo > 0) return false; const curto = d < 115, T = p.c.toque; if (p.stam < (curto ? T.precisa : p.c.gasta) - .001) { if (p.me) g.ev.push({ k: 'vazio', p }); return false; }
  p.stam = Math.max(0, p.stam - (curto ? T.gasta : p.c.falha)); p.aim = a; p.box = 0; p.calm = Math.min(p.calm, 1.5); p.cd = p.c.cad * (p.boost > 0 ? .8 : 1);
  if (curto) { p.escudo = p.atk = ESCUDO; p.bateu = false; g.ev.push({ k: 'escudo', p }); return true; }
  p.lado = 1; p.braco = { a, max: Math.min(d, p.c.alcance), d: 22, fase: 'vai', t: 0, L: p.lado }; p.atk = .12; g.ev.push({ k: 'estica', p }); return true;
}
function escudada(g, p) {
  p.bateu = true; const a = p.aim, C = Math.cos(a), S = Math.sin(a), D = p.c.escudada, toca = (o, r) => { const dx = o.x - p.x, dy = o.y - p.y; return noPoli(DOMO, dx * C + dy * S, dy * C - dx * S) < r && segClear(soMapa(g.m), p.x, p.y, o.x, o.y); };
  g.ev.push({ k: 'escudada', p, x: p.x + C * 70, y: p.y + S * 70 }); rebenta(g, p, q => [-.6, 0, .6].some(k => { const x = p.x + Math.cos(a + k) * 72, y = p.y + Math.sin(a + k) * 72; return noPoli(q.P, x, y) < 12 && segClear(soMapa(g.m), p.x, p.y, x, y); })); bateMaquinas(g, p, q => { const dx = q.x - p.x, dy = q.y - p.y; return noPoli(DOMO, dx * C + dy * S, dy * C - dx * S) < q.r; });
  for (const o of g.ps) if (o !== p && o.alive && toca(o, o.r * .75) && !g.paredes.some(w => w.dura && corta(w, p.x, p.y, o.x, o.y))) { const q = Math.atan2(o.y - p.y, o.x - p.x); hit(g, o, D, p, (C + Math.cos(q)) * .5 * p.c.empurra, (S + Math.sin(q)) * .5 * p.c.empurra); if (o.alive && !o.pulo && !o.pulinho && !(o.dentro >= 0) && !(o.preso > 0)) { o.lanca = LANCA; o.voo = .4; } }
  for (const w of g.paredes) if (w.dura && [40, 90].some(k => longeDe(w, p.x + C * k, p.y + S * k) < 24)) hitParede(g, w, D);
  for (const o of g.crates) if (toca(o, 22)) hitCrate(g, o, D); for (const o of g.carts) if (toca(o, 25)) launch(o, a, 520, p);
}
function bracos(g, p, dt) { // devolve true enquanto o corpo vai a ser puxado
  const b = p.braco, m = g.m; if (p.preso > 0 || p.voo > 0) { p.braco = null; return false; } b.t += dt; p.atk = Math.max(p.atk, .05); p.cd = Math.max(p.cd, .12); const C = Math.cos(b.a), S = Math.sin(b.a);
  if (b.fase === 'volta') { b.d -= ENCOLHE * dt; if (b.d < 34) { p.braco = null; p.atk = 0; } return false; }
  if (b.fase === 'vai') {
    const x0 = p.x + C * b.d, y0 = p.y + S * b.d; b.d = Math.min(b.max, b.d + ESTICA * dt); const x = p.x + C * b.d, y = p.y + S * b.d, perto = (o, r) => { const t = clamp(((o.x - x0) * C + (o.y - y0) * S), 0, b.d); return hyp(o.x - x0 - C * Math.min(t, ESTICA * dt), o.y - y0 - S * Math.min(t, ESTICA * dt)) < r; };
    const agarra = (q, o) => { b.fase = 'puxa'; p.stam = 0; b.t = 0; b.d0 = b.d; b.q = q; b.o = o || null; b.mal = 0; b.sai = p.dentro >= 0; if (b.sai) { liberta(p); p.jaSaiu = SALTINHO.espera; } g.ev.push({ k: 'agarra', p, x, y, vivo: !!o }); };
    const o = g.ps.find(o => o !== p && o.alive && !o.pulo && !o.pulinho && !o.poca && perto(o, o.r + 13)); if (o) { agarra('ps', o); return true; }
    const c = g.crates.find(c => perto(c, 34)) || g.carts.find(c => perto(c, 34)); if (c) { agarra(g.crates.includes(c) ? 'crate' : 'cart', c); return true; }
    const w = g.paredes.find(w => w.dura && corta(w, x0, y0, x, y, 4)); if (w) hitParede(g, w, p.c.longe[0]); const e = m.saltos?.find(q => !q.partido && p.dentro !== q.k && cortaPoli(q, x0, y0, x, y, 4)); if (e) golpeia(g, e, p, p.c.longe[0]); if (!e && !w && !b.maq) for (const q of g.maquinas) if (perto(q, q.r + 5)) { b.maq = true; bateMaquina(g, q); } // uma vez por braço
    if (e || w || !segClear(m, x0, y0, x, y, 3) || x < 0 || y < 0 || x > m.w || y > m.h) { b.x = x0; b.y = y0; if (b.d < 64) { b.fase = 'volta'; return false; } agarra('parede'); return true; } // já encostado: não há para onde ir
    rebenta(g, p, q => !q.salta && cortaPoli(q, x0, y0, x, y, 12)); if (b.d >= b.max) { b.fase = 'volta'; b.t = 0; } return false;
  }
  if (b.o && (b.o.alive === false || b.o.gone)) { b.x = b.o.x; b.y = b.o.y; b.o = null; b.q = 'parede'; }
  if (b.q === 'ps' && b.o && (b.o.dentro >= 0 || b.o.poca || b.o.pulo || b.o.pulinho)) { b.fase = 'volta'; b.t = 0; return false; } // escapou-se para um esconderijo ou saltou: larga-o
  const X = b.o ? b.o.x : b.x, Y = b.o ? b.o.y : b.y, d = hyp(X - p.x, Y - p.y) || 1, junto = b.o ? p.r + (b.o.r || 22) + 5 : p.r + 5, v = Math.min(1250, 260 + b.t * 5200) * dt, anda = Math.min(v, Math.max(0, d - junto)), x0 = p.x, y0 = p.y;
  b.a = p.aim = p.rumo = Math.atan2(Y - p.y, X - p.x); p.x += (X - p.x) / d * anda; p.y += (Y - p.y) / d * anda; pushOut(m, p, 1); if (m.polis) solta(m, p, dt); p.vx = p.vy = 0; const n = hyp(X - p.x, Y - p.y); b.d = n; const bate = anda > 1 && !(b.sai && b.t < .15) && !segClear(soMapa(m), x0, y0, p.x, p.y); if (bate) { p.x = x0; p.y = y0; b.mal = 9; } b.mal = bate ? 9 : d - n < anda * .3 && anda > 1 ? b.mal + 1 : 0;
  if (n <= junto + 2 || b.mal > 4 || b.t > .9) {
    const D = p.c.longe[0] + (p.c.longe[1] - p.c.longe[0]) * clamp((b.d0 - 90) / (p.c.alcance - 90), 0, 1), A = Math.cos(b.a), B = Math.sin(b.a), o = b.o; p.braco = null; p.chega = p.atk = CHEGA; p.vx = p.vy = 0; p.cd = Math.max(p.cd, .2); g.ev.push({ k: 'chega', p, x: X, y: Y, vivo: b.q === 'ps', forte: D / p.c.longe[1] });
    if (o && n < junto + 26) { if (b.q === 'ps') hit(g, o, D, p, A * 130, B * 130); else if (b.q === 'crate') hitCrate(g, o, D); else launch(o, b.a, 420, p); }
  }
  return true;
}
function attack(g, p, a, dist = 110, k = .4) {
  if (p.cd > 0 || !p.alive || p.preso > 0 || p.pulinho || p.poca) return false;
  if (p.kind === 'lobo' && p.sup > 0) return false; if (p.c.fera) return salta(g, p, a, dist);
  if (p.c.bola) return martelo(g, p, a, dist, k);
  if (p.c.elastico) return elastico(g, p, a, dist);
  if (p.c.garras) return arranha(g, p, a);
  if (p.c.fruta) return atiraFruta(g, p, a);
  return false;
}
// Super do das obras: a planta abre-se, os tijolos empilham-se e aos `sobe` segundos já tapa
const MAPA = 1.35, LARGA = .16; // o gesto todo: atira o mapa (sai da mão aos LARGA segundos), ergue o muro e tira outro do bolso. Só os primeiros .6 s o travam (p.sup)
function parede(g, p, a, d) {
  const P = CFG.parede; p.sup = .95; p.mapa = MAPA; g.paredes.push({ x: clamp(p.x + Math.cos(a) * d, 30, g.m.w - 30), y: clamp(p.y + Math.sin(a) * d, 30, g.m.h - 30), x0: p.x, y0: p.y, a, c: -Math.sin(a), s: Math.cos(a), L: p.melhoria === 'maior' ? P.maior : P.larg, T: P.grossa, hp: P.vida, max: P.vida, t: 0, dura: false, fim: 0, abana: 0, by: p, explode: p.melhoria === 'explode', sem: Math.random() * 1000 | 0 }); g.ev.push({ k: 'parede', p, x: p.x, y: p.y });
}
function hitParede(g, w, dmg) { if (!w.dura) return; w.hp -= dmg; w.abana = .22; g.ev.push({ k: 'tijolo', x: w.x, y: w.y }); if (w.hp <= 0) caiParede(g, w); }
function caiParede(g, w) {
  w.dura = false; w.fim = 1e-6; g.ev.push({ k: 'cai', x: w.x, y: w.y, w }); if (!w.explode) return; const [R, D] = CFG.parede.estilhaco;
  for (const o of g.ps) if (o.alive && o !== w.by && longeDe(w, o.x, o.y) < R) { const q = Math.atan2(o.y - w.y, o.x - w.x); o.voo = .4; hit(g, o, D, w.by, Math.cos(q) * 420, Math.sin(q) * 420); }
  for (const c of g.crates) if (longeDe(w, c.x, c.y) < R) hitCrate(g, c, D);
}
function paredes(g, dt) {
  for (const w of g.paredes) {
    w.t += dt; if (w.abana > 0) w.abana -= dt; if (w.fim) { w.fim += dt; continue; }
    if (!w.dura && w.t >= CFG.parede.sobe) { w.dura = true; g.ev.push({ k: 'ergue', x: w.x, y: w.y, by: w.by }); for (const o of g.ps) if (o.alive && o !== w.by && longeDe(w, o.x, o.y) < o.r) { const v = naParede(w, o.x, o.y)[1] >= 0 ? 1 : -1; o.voo = .4; hit(g, o, CFG.parede.dano, w.by, -w.s * v * 380, w.c * v * 380); } }
    if (w.t > CFG.parede.dura) caiParede(g, w);
  }
  g.paredes = g.m.paredes = g.paredes.filter(w => w.fim < 1.1);
}
// Super da árvore: as raízes correm por baixo do chão e, `nasce` segundos depois, agarram quem estiver no círculo. Preso não anda nem dispara. Quem está no ar escapa
function raizes(g, dt) {
  const R = CFG.raizes;
  for (const q of g.raizes) {
    q.t += dt; if (q.fez || q.t < R.nasce) continue; q.fez = true; g.ev.push({ k: 'brota', x: q.x, y: q.y, by: q.by });
    for (const o of g.ps) if (o !== q.by && o.alive && !o.pulo && !o.poca && !(o.voo > 0) && !(o.livre > 0) && hyp(o.x - q.x, o.y - q.y) < q.r + o.r * .5) { hit(g, o, R.dano, q.by); if (o.alive) { o.preso = R.prende; o.livre = R.prende + R.livre; o.vx = o.vy = 0; o.golpe = o.rasgo = o.braco = null; o.salto = o.atk = o.escudo = 0; q.presos.push(o); } }
    for (const c of g.crates) if (hyp(c.x - q.x, c.y - q.y) < q.r + 15) hitCrate(g, c, R.dano);
  }
  g.raizes = g.raizes.filter(q => q.t < R.nasce + R.prende + .8);
}
// Super do Elástico: vira poça, corre por baixo de tudo para onde se aponta o polegar e sai debaixo de quem apanhar. Antes de sair o monte cresce (avisa), e quem fugir a tempo escapa
const chaoLivre = (g, x, y, R) => { const m = g.m; return x > R && y > R && x < m.w - R && y < m.h - R && haSaida(m, x, y) && !m.solids.some(s => hyp(x - clamp(x, s.x, s.x + s.w), y - clamp(y, s.y, s.y + s.h)) < R) && !m.polis?.some(q => noPoli(q.P, x, y) < R) && !g.paredes.some(w => w.dura && longeDe(w, x, y) < R) && !g.crates.some(c => hyp(c.x - x, c.y - y) < R + 18); };
function ondeSai(g, p) { if (chaoLivre(g, p.x, p.y, p.r)) return [p.x, p.y]; for (let d = 10; d < 700; d += 10) { const n = Math.max(8, d / 5 | 0), a0 = Math.atan2(p.poca.vy, p.poca.vx); for (let i = 0; i < n; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / n * 6.2832, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (chaoLivre(g, x, y, p.r)) return [x, y]; } } return p.poca.de; }
function escorre(g, p, mx, my, dt) {
  const q = p.poca, P = CFG.poca; q.de ??= [p.x, p.y]; q.t += dt; p.moved = 0; p.vx = p.vy = 0; p.calm = Math.min(p.calm, 1.5); p.esc = -1;
  if (q.fase === 'desce') { if (q.t >= P.derrete) { q.fase = 'corre'; q.t = 0; } return; }
  if (q.fase === 'corre') { // o tempo é sempre o mesmo: anda por onde quiser até ele acabar
    if (p.ai) { let b = null, m = 620; for (const o of g.ps) if (o !== p && o.alive && !(o.dentro >= 0) && !o.poca) { const d = hyp(o.x - p.x, o.y - p.y) - (o === p.ai.tgt ? 200 : 0); if (d < m) { m = d; b = o; } } const w = b ? hyp(b.x - p.x, b.y - p.y) : 0; [mx, my] = w > 14 ? [(b.x - p.x) / w, (b.y - p.y) / w] : [0, 0]; }
    const l = Math.min(1, hyp(mx, my)), V = l > .15 ? p.sp * P.mais * l : 0; if (l > .15) q.a = Math.atan2(my, mx); const k = 1 - Math.exp(-7 * dt); q.vx += (Math.cos(q.a) * V - q.vx) * k; q.vy += (Math.sin(q.a) * V - q.vy) * k;
    p.x = clamp(p.x + q.vx * dt, p.r, g.m.w - p.r); p.y = clamp(p.y + q.vy * dt, p.r, g.m.h - p.r); p.aim = p.rumo = q.a;
    if (q.t >= P.dura) { q.fase = 'monta'; q.t = 0; q.x0 = p.x; q.y0 = p.y; q.vx = q.vy = 0; [q.x1, q.y1] = ondeSai(g, p); q.dm = P.avisa + Math.max(0, hyp(q.x1 - q.x0, q.y1 - q.y0) - 60) / (p.sp * P.mais * 1.4); g.ev.push({ k: 'monta', p }); }
    return;
  }
  { const k = Math.min(1, q.t / (q.dm - P.avisa * .45)), e = k * k * (3 - 2 * k); p.x = q.x0 + (q.x1 - q.x0) * e; p.y = q.y0 + (q.y1 - q.y0) * e; }
  if (q.t < q.dm) return; p.poca = null; p.sai = P.sai; p.cd = .7; g.ev.push({ k: 'emerge', p, by: p, x: p.x, y: p.y });
  for (const o of g.ps) if (o !== p && o.alive && !o.pulo && !o.poca && !(o.dentro >= 0) && hyp(o.x - p.x, o.y - p.y) < P.raio + o.r * .4 && segClear(soMapa(g.m), p.x, p.y, o.x, o.y)) { const d = hyp(o.x - p.x, o.y - p.y), a = d > 4 ? Math.atan2(o.y - p.y, o.x - p.x) : p.aim; hit(g, o, P.dano, p, Math.cos(a) * P.atira, Math.sin(a) * P.atira); if (o.alive && !o.pulinho && !(o.preso > 0)) { o.lanca = P.tonto; o.voo = .4; o.golpe = o.rasgo = o.braco = null; o.salto = 0; } }
  bateMaquinas(g, p, q => hyp(q.x - p.x, q.y - p.y) < P.raio + q.r); for (const c of g.crates) if (hyp(c.x - p.x, c.y - p.y) < P.raio + 10) hitCrate(g, c, P.dano); for (const c of g.carts) if (hyp(c.x - p.x, c.y - p.y) < P.raio + 10) launch(c, Math.atan2(c.y - p.y, c.x - p.x), 420, p);
}
function superAtk(g, p, a, dist = 330) {
  if (p.charge < 1 || !p.alive || p.pulinho || p.poca || p.c.nec === Infinity || p.preso > 0) return false;
  if (p.kind === 'obras' && (p.golpe || p.sup > 0)) return false; if (p.kind === 'lobo' && (p.fera > 0 || p.sup > 0) || p.kind === 'arvore' && p.sup > 0) return false;
  p.charge = Math.max(0, p.charge - 1); p.aim = a; p.box = 0; g.ev.push({ k: 'super', p });
  if (p.kind === 'sombra') { if (p.dentro >= 0) { liberta(p); p.jaSaiu = SALTINHO.espera; } p.poca = { t: 0, fase: 'desce', a, vx: 0, vy: 0 }; p.braco = null; p.escudo = p.chega = p.atk = p.hurt = 0; p.vx = p.vy = 0; p.bateu = true; g.ev.push({ k: 'derrete', p }); }
  else if (p.kind === 'obras') parede(g, p, a, clamp(dist * .52, 75, 260));
  else if (p.kind === 'lobo') transforma(g, p);
  else if (p.kind === 'arvore') { const R = CFG.raizes, d = clamp(dist, 70, R.alcance); p.sup = .95; g.raizes.push({ x0: p.x, y0: p.y, x: clamp(p.x + Math.cos(a) * d, 30, g.m.w - 30), y: clamp(p.y + Math.sin(a) * d, 30, g.m.h - 30), r: R.raio, t: 0, by: p, fez: false, presos: [], sem: Math.random() * 1000 | 0 }); }
  return true;
}
// ataque sem mirar: vai para onde o adversário está ao largar o botão. Não adivinha: quem se mexer escapa
function miraAuto(g, p) { const o = autoAim(g, p, p.c.alcance * 1.1); return o ? [Math.atan2(o.y - p.y, o.x - p.x), hyp(o.x - p.x, o.y - p.y)] : [p.aim, 170]; }
function autoAim(g, p, range) {
  let b = null, bd = range;
  for (const o of g.ps) if (o !== p && o.alive && !o.poca && visible(g, p, o)) { const d = hyp(o.x - p.x, o.y - p.y) - o.r; if (d < bd && (p.c.bola || p.c.fera || segClear(g.m, p.x, p.y, o.x, o.y))) { bd = d; b = o; } }
  if (!b) { bd = Math.min(range, 260); for (const o of g.crates) { const d = hyp(o.x - p.x, o.y - p.y) - 25; if (d < bd && segClear(g.m, p.x, p.y, o.x, o.y)) { bd = d; b = o; } } }
  if (!b) for (const q of g.maquinas) { const d = hyp(q.x - p.x, q.y - p.y) - q.r; if (q.cheia && d < bd && chegaMaquina(g, p, q)) { bd = d; b = q; } } // sem ninguém por perto, um toque bate na máquina
  return b;
}
// quem está numa caixa ou num esconderijo só se vê de perto, ou quando ataca ou leva
const visible = (g, a, b) => !(b.box > 0 || b.esc >= 0 && !(b.nota > 0) && b.esc !== a.esc) || hyp(a.x - b.x, a.y - b.y) < 85;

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
  if (m.polis) for (const q of perto(m, o.x, o.y)) {
    if (livreDe(q)) continue;
    if (o.x < q.b[0] - o.r || o.x > q.b[2] + o.r || o.y < q.b[1] - o.r || o.y > q.b[3] + o.r) continue; const [bx, by, d, den] = bordaPoli(q.P, o.x, o.y); if (!den && d >= o.r || d < 1e-6) continue;
    const s = den ? -1 : 1, nx = (o.x - bx) / d * s, ny = (o.y - by) / d * s; o.x = bx + nx * o.r; o.y = by + ny * o.r; const vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= nx * vn * bounce; o.vy -= ny * vn * bounce; }
  }
  if (m.paredes) for (const w of m.paredes) {
    if (!w.dura) continue; let [u, v] = naParede(w, o.x, o.y); const h = w.L / 2, t = w.T / 2, nu = clamp(u, -h, h), nv = clamp(v, -t, t); let du = u - nu, dv = v - nv, d = hyp(du, dv); if (d >= o.r) continue;
    if (d < .001) { const e = v >= 0 ? 1 : -1; du = 0; dv = e; v = e * (t + o.r); } else { du /= d; dv /= d; u = nu + du * o.r; v = nv + dv * o.r; }
    o.x = w.x + u * w.c - v * w.s; o.y = w.y + u * w.s + v * w.c; const nx = du * w.c - dv * w.s, ny = du * w.s + dv * w.c, vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= nx * vn * bounce; o.vy -= ny * vn * bounce; }
  }
  for (const [k, v, L] of [['x', 'vx', m.w], ['y', 'vy', m.h]]) {
    if (o[k] < o.r) { o[k] = o.r; if (o[v] < 0) o[v] *= 1 - bounce; } if (o[k] > L - o.r) { o[k] = L - o.r; if (o[v] > 0) o[v] *= 1 - bounce; }
  }
}

// Carros que andam na rua: tapam como as outras peças (tiros, mira e bonecos), mas mexem-se. Travam para as pessoas, por isso não magoam ninguém
const CARRO = { L: 110, T: 54, h: 100, acelera: 260, trava: 1100, olha: 150 };
const forma = q => { const { L, T } = CARRO; q.poli.P = [[q.x - L, q.y - T + 14], [q.x - L + 14, q.y - T], [q.x + L - 14, q.y - T], [q.x + L, q.y - T + 14], [q.x + L, q.y + T - 14], [q.x + L - 14, q.y + T], [q.x - L + 14, q.y + T], [q.x - L, q.y + T - 14]]; q.poli.b = [q.x - L, q.y - T, q.x + L, q.y + T]; };
function poeCarros(m, L) { // cada jogo tem os seus: as listas do mapa são partilhadas e não se mexe nelas
  m.transito = L.map(q => { const c = { ...q, vel: 0, para: 0, poli: { h: CARRO.h } }; forma(c); return c; }); m.polis = [...m.polis, ...m.transito.map(q => q.poli)];
  if (m.balde) { const B = m.balde; m.balde = { ...B, L: B.L.slice() }; for (const q of m.transito) for (let j = Math.max(0, (q.y - CARRO.T - FOLGA) / LADO | 0); j <= Math.min(B.ny - 1, (q.y + CARRO.T + FOLGA) / LADO | 0); j++) for (let i = 0; i < B.nx; i++) { const k = j * B.nx + i; m.balde.L[k] = [...m.balde.L[k], q.poli]; } }
}
function transito(g, dt) {
  const m = g.m, { L, T, olha } = CARRO; for (const q of m.transito) {
    let livre = 1e9; const frente = (x, y, r) => { const d = (x - q.x) * q.d - L - r; if (d > -L && Math.abs(y - q.y) < T + r + 8) livre = Math.min(livre, d); };
    for (const p of g.ps) if (p.alive && !p.pulo && !p.poca) frente(p.x, p.y, p.r); for (const w of g.paredes) if (longeDe(w, q.x + q.d * (L + 60), q.y) < T + 60) livre = Math.min(livre, 20);
    const meio = Math.abs(q.x - q.passadeira) < 420 ? .6 : 1, quer = livre < 34 ? 0 : livre < olha ? q.v * .35 : q.v * meio; // junto à passadeira vai mais devagar
    q.vel = q.vel < quer ? Math.min(quer, q.vel + CARRO.acelera * dt) : Math.max(quer, q.vel - CARRO.trava * dt); if (livre < 10) q.vel = 0; q.para = q.vel ? 0 : q.para + dt;
    q.x += q.d * q.vel * dt; if (q.d > 0 && q.x > q.x1) q.x = q.x0; if (q.d < 0 && q.x < q.x0) q.x = q.x1; forma(q);
    for (const c of g.carts) if (Math.abs(c.x - q.x) < L + 60 && Math.abs(c.y - q.y) < T + 60) c.tocado = 1; // um carrinho no caminho é afastado
  }
}

// Entalado entre duas peças (uma empurra para dentro da outra): ao fim de um instante volta ao último sítio livre onde esteve
function solta(m, p, dt) {
  const x = p.x, y = p.y, R = p.r - 9;
  if (!perto(m, x, y).some(q => !livreDe(q) && x > q.b[0] - R && x < q.b[2] + R && y > q.b[1] - R && y < q.b[3] + R && noPoli(q.P, x, y) < R)) { p.livre = [x, y]; p.entalado = 0; return; }
  p.entalado = (p.entalado || 0) + dt; if (p.entalado > .25 && p.livre) { [p.x, p.y] = p.livre; p.vx = p.vy = 0; p.entalado = 0; }
}

// A vida volta aos poucos, só com a barra cheia. Mirar e usar o super não travam; só trava carregar um ataque que cresce ao segurar (personagens com `carga`)
function cura(g, p, dt) {
  const C = CFG.cura; if (p.carrega || p.golpe) p.calm = Math.min(p.calm, C.espera - .6);
  if (p.kind === 'alvo' || p.hp >= p.max || p.calm < C.espera || (p.c.recarga ? p.stam < 1 : p.cd > 0) || !inZone(g.zone, p.x, p.y) || foraDaSafe(g, p)) { p.pulso = 0; return; }
  if ((p.pulso -= dt) > 0) return; p.pulso = C.cada; const n = Math.min(p.max - p.hp, p.max * C.parte); p.hp += n; g.ev.push({ k: 'cura', x: p.x, y: p.y, v: p, n: Math.ceil(n) });
}
// numa zona, quem cai volta no sítio mais longe dos outros
function nasce(g, p) { let b = g.m.spawns[0], m = -1; for (const s of g.m.spawns) { let d = 1e9; for (const o of g.ps) if (o !== p && o.alive) d = Math.min(d, hyp(o.x - s[0], o.y - s[1])); if (d > 1e8) d = rnd(0, 1); if (d > m) { m = d; b = s; } } return b; }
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
  let L = g.leader; for (const p of g.ps) if (!g.treino && p.alive && p.kills >= 2 && (!L || p.kills > L.kills)) L = p;
  if (L !== g.leader) { g.leader = L; g.ev.push({ k: 'lider', v: L }); }

  if (m.transito) transito(g, dt); if (m.esc) remonta(g, dt);
  paredes(g, dt); raizes(g, dt); for (const q of g.garras) q.t += dt; g.garras = g.garras.filter(q => q.t < .4); for (const q of g.quedas) q.t += dt; g.quedas = g.quedas.filter(q => q.t < .9);
  for (const p of g.ps) {
    if (!p.alive) { if (p.volta > 0 && (p.volta -= dt) <= 0) { Object.assign(p, { alive: true, hp: p.max, stam: p.c.recarga ? 1 : 0, rasgo: null, vx: 0, vy: 0, golpe: null, salto: 0, hurt: 0, voo: 0, calm: 9, by: null, cap: 0, toing: 0, sup: 0, mapa: 0, braco: null, escudo: 0, chega: 0, preso: 0, livre: 0, casca: 0, poca: null, sai: 0, lanca: 0 }); [p.x, p.y] = m.zona ? nasce(g, p) : p.casa; if (p.ai) p.ai = { ...p.ai, cab: null, alvo: null, tgt: null, path: [], wander: null, seen: 0 }; g.ev.push({ k: 'volta', x: p.x, y: p.y }); } continue; }
    for (const k of ['cd', 'boost', 'box', 'hurt', 'atk', 'salto', 'voo', 'cap', 'toing', 'sup', 'mapa', 'morde', 'preso', 'livre', 'nota', 'escudo', 'chega', 'sai']) if (p[k] > 0) p[k] -= dt;
    if (m.esc) { if (p.atk > 0 || p.hurt > 0) p.nota = .9; p.esc = p.dentro >= 0 ? p.dentro : m.esc.findIndex(q => !q.partido && !q.salta && p.x > q.b[0] && p.x < q.b[2] && p.y > q.b[1] && p.y < q.b[3] && noPoli(q.P, p.x, p.y) < 0); }
    if (p.fera > 0 && !(p.sup > 0) && !p.pulo && (p.fera -= dt) <= 0) destransforma(g, p);
    if (p.c.recarga) p.stam = Math.min(1, p.stam + dt / p.c.recarga); if (p.rasgo && (p.rasgo.t -= dt) <= 0) rasga(g, p); if (p.golpe && p.salto < SALTO - BATE) bate(g, p);
    p.calm += dt; cura(g, p, dt);
    let mx = 0, my = 0;
    if (p.poca && inp && !p.ai && p.kind !== 'alvo') { inp.bate = null; inp.super = false; } // em gosma não ataca
    if (p.kind === 'alvo') { [mx, my] = alvo(g, p); if (p.calm > 3) p.hp = p.max; } else if (p.ai) [mx, my] = g.maquinas.length ? Bots.pensa(g, p, dt) : think(g, p, dt);
    else if (inp) {
      mx = inp.mx; my = inp.my; const l = hyp(mx, my); if (l > 1) { mx /= l; my /= l; }
      if (inp.fire && p.cd <= 0) { let a = inp.aim; if (a == null) { const o = autoAim(g, p, p.c.alcance * 1.1); a = o ? Math.atan2(o.y - p.y, o.x - p.x) : p.aim; } attack(g, p, a); }
      if (inp.bate && p.c.recarga) { // largou o botão: a = null quer dizer que escolhe sozinho
        const b = inp.bate; b.t = (b.t || 0) + dt; if (p.cd <= 0 && (p.stam >= (p.c.toque && b.a == null ? p.c.toque.precisa : p.c.gasta || 1) || b.t > .4)) { let { a, d, k } = b; const toque = a == null; if (toque) [a, d] = miraAuto(g, p); if (p.c.elastico) d = toque ? 0 : comprido(p.c, k); attack(g, p, a, d, k); inp.bate = null; } else if (b.t > .45) inp.bate = null;
      }
      if (inp.super) { let a = inp.superAim, d = inp.superDist; if (a == null && p.kind === 'obras') { const o = autoAim(g, p, 520); a = o ? Math.atan2(o.y - p.y, o.x - p.x) : p.aim; d = 220; } else if (a == null) { const o = autoAim(g, p, 520); a = o ? Math.atan2(o.y - p.y, o.x - p.x) : p.aim; d = o ? hyp(o.x - p.x, o.y - p.y) : 330; } superAtk(g, p, a, d); inp.super = false; }
    }
    if (!p.alive) continue;
    if (p.poca) { escorre(g, p, mx, my, dt); foraDaZona(g, p, dt); continue; }
    let wet = m.wet.some(([x, y, a, b]) => ((p.x - x) / a) ** 2 + ((p.y - y) / b) ** 2 < 1), sp = p.sp * (p.boost > 0 ? 1.35 : 1);
    if (p.fera > 0) sp *= CFG.fera.mais; if (p.abuso > 0) sp *= DROP.abuso.vel;
    if (p.manha === 'faro' && p.fera > 0 && (mx || my)) { const o = presa(g, p); if (o && o.hp < o.max * .5) { const dx = o.x - p.x, dy = o.y - p.y; if (mx * dx + my * dy > .5 * hyp(dx, dy) * hyp(mx, my)) sp *= p.c.manhas.faro.mais; } }
    if (p.morde > .2) sp *= .3; // está agarrado a morder
    const fixo = p.dentro >= 0; if (fixo) { dentroDele(g, p, mx, my, dt); mx = my = 0; } if (p.preso > 0 || fixo) { sp = 0; p.vx = p.vy = 0; }
    if (p.lanca > 0) { p.lanca -= dt; mx = my = 0; } // atirado pelo escudo: voa e não manda em si
    if (p.box > 0) sp *= .75; if (p.braco) sp *= .2; else if (p.escudo > .2 || p.chega > .12) sp *= .35; else if (p.sai > 0) sp *= p.sai > CFG.poca.sai * .42 ? 0 : .6; else if (p.salto > 0) sp *= passoSalto(p); else if (p.golpe || p.sup > .35) sp *= .3; else if (p.segura > .15) sp *= .8;
    { const T = p.salto > 0 ? SALTO - p.salto : -1, no = p.golpe && T >= IMPULSO && !fixo && !(p.preso > 0), v = no ? p.golpe.v : 0, k = 1 - Math.exp(-(T >= IMPULSO && T < .54 ? 34 : T >= 0 ? 20 : p.lanca > 0 ? 3.2 : wet ? 2.2 : 13) * dt); if (no && !p.golpe.foi) { p.golpe.foi = true; g.ev.push({ k: 'impulso', x: p.x, y: p.y, p }); } p.vx += (mx * sp + (v ? Math.cos(p.golpe.a) * v : 0) - p.vx) * k; p.vy += (my * sp + (v ? Math.sin(p.golpe.a) * v : 0) - p.vy) * k; }
    if (p.morde > .2) p.aim = p.mordeA;
    if (p.escudo > 0 && !p.bateu && p.escudo < ESCUDO - EMPURRA) escudada(g, p); if (p.braco && !p.pulinho && bracos(g, p, dt)) { p.moved = 0; foraDaZona(g, p, dt); continue; }
    const sx = p.x, sy = p.y; if (p.pulinho) { saltinho(g, p, dt); foraDaZona(g, p, dt); continue; } if (p.pulo) { const q = p.pulo, k = Math.min(1, (q.t += dt) / CFG.fera.voa); p.x = q.x0 + (q.x1 - q.x0) * k; p.y = q.y0 + (q.y1 - q.y0) * k; p.vx = p.vy = 0; p.aim = q.a; p.moved = 0; if (k >= 1) dentada(g, p); foraDaZona(g, p, dt); continue; } p.x += p.vx * dt; p.y += p.vy * dt;
    if (mx || my) { p.rumo = Math.atan2(my, mx); p.walk += dt * sp / 26; if (p.atk <= 0 && !(p.sup > .35)) p.aim = Math.atan2(my, mx); }
    if (p.mira != null && p.atk <= 0 && !(p.sup > .35)) p.aim = p.mira; // a mirar: vira-se para o alvo, mesmo a andar para outro lado
    for (const c of g.crates) { const d = hyp(p.x - c.x, p.y - c.y), R = p.r + c.r - 4; if (d < R && d > 0) { p.x = c.x + (p.x - c.x) / d * R; p.y = c.y + (p.y - c.y) / d * R; } }
    if (fixo) { p.x = m.esc[p.dentro].x; p.y = m.esc[p.dentro].y; } else { pushOut(m, p, 1); if (m.polis) solta(m, p, dt); if (m.saltos?.length) querEntrar(g, p, mx, my, dt); } p.moved = hyp(p.x - sx, p.y - sy) / dt; if (p.manha === 'casca' && p.casca < 1) { p.casca = mx || my || p.moved > 40 ? 0 : p.casca + dt / p.c.manhas.casca.espera; if (p.casca >= 1) { p.casca = 1; g.ev.push({ k: 'pronta', x: p.x, y: p.y, v: p }); } }
    if (foraDaZona(g, p, dt)) { p.out = (p.out || 0) + dt; p.calm = Math.min(p.calm, 2); } else p.out = 0;
  }
  for (let i = 0; i < g.ps.length; i++) for (let j = i + 1; j < g.ps.length; j++) {
    const a = g.ps[i], b = g.ps[j]; if (!a.alive || !b.alive || a.pulo || b.pulo || a.poca || b.poca || a.pulinho || b.pulinho || a.dentro >= 0 || b.dentro >= 0) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), R = (a.r + b.r) * .9;
    if (d < R && d > 0) { const q = (R - d) / 2 / d; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; }
  }
  for (const c of g.carts) {
    const f = Math.exp(-.75 * dt); c.vx *= f; c.vy *= f; const v = hyp(c.vx, c.vy); if (v > 760) { c.vx *= 760 / v; c.vy *= 760 / v; } if (v < 5) c.vx = c.vy = 0; else { const a = Math.atan2(c.vy, c.vx); c.a += Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a)) * Math.min(1, dt * v / 60); }
    c.x += c.vx * dt; c.y += c.vy * dt; if (c.vx || c.vy || c.tocado !== 0) { c.tocado = 0; pushOut(m, c, 1.65); } // parado e sem ninguém a tocar, fica como está
    for (const p of g.ps) if (p.alive && !(p.dentro >= 0) && !p.pulinho && !p.poca) {
      const dx = c.x - p.x, dy = c.y - p.y, d = hyp(dx, dy) || 1, R = c.r + p.r; if (d >= R) continue; c.tocado = 1; const nx = dx / d, ny = dy / d; c.x = p.x + nx * R; c.y = p.y + ny * R;
      const rel = (c.vx - p.vx) * nx + (c.vy - p.vy) * ny;
      if (v > 290 && rel < -200 && p !== c.by) { hit(g, p, 20, c.by, c.vx * .7, c.vy * .7); g.ev.push({ k: 'clang', x: c.x, y: c.y }); c.vx *= -.3; c.vy *= -.3; }
      else if (rel < 0) { c.vx -= nx * rel * 1.25; c.vy -= ny * rel * 1.25; if (p !== c.by && hyp(c.vx, c.vy) > 150) c.by = p; }
    }
    if (m.zona) for (let k = 0; k < 3; k++) pushOut(m, c, 1); // quem o empurra não o mete para dentro das paredes
    for (const o of g.crates) { const d = hyp(c.x - o.x, c.y - o.y); if (d < 48 && d > 0) { if (v > 300) hitCrate(g, o, 40); const nx = (c.x - o.x) / d, ny = (c.y - o.y) / d; c.x = o.x + nx * 48; c.y = o.y + ny * 48; const q = c.vx * nx + c.vy * ny; if (q < 0) { c.vx -= nx * q * 1.5; c.vy -= ny * q * 1.5; } } }
  }
  for (const t of g.trucks) {
    t.x += t.d * 235 * dt; if (t.x > t.x1) t.d = -1; if (t.x < t.x0) t.d = 1;
    for (const p of g.ps) if (p.alive && !p.poca && Math.abs(p.x - t.x) < 62 + p.r && Math.abs(p.y - t.y) < 26 + p.r && !(p.trk > g.t)) { p.trk = g.t + .9; hit(g, p, 26, null, t.d * 620, (p.y < t.y ? -1 : 1) * 420, 'empilhador'); g.ev.push({ k: 'clang', x: p.x, y: p.y }); }
    for (const c of g.carts) if (Math.abs(c.x - t.x) < 80 && Math.abs(c.y - t.y) < 50) { c.vx = t.d * 520; c.vy = c.y < t.y ? -260 : 260; c.by = null; }
  }
  for (const s of g.shots) {
    s.deLa ??= s.by.dentro >= 0 ? s.by.dentro : -1; s.life -= dt; s.t = (s.t || 0) + dt; const ox = s.x, oy = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 14;
    const w = g.paredes.find(w => w.dura && corta(w, ox, oy, s.x, s.y, 4)); if (w) hitParede(g, w, s.dmg);
    const e = m.saltos?.find(q => !q.partido && s.by.dentro !== q.k && cortaPoli(q, ox, oy, s.x, s.y, 4)); if (e && !(s.deLa === e.k)) { golpeia(g, e, s.by, s.dmg); s.life = 0; s.bateu = true; g.ev.push({ k: 'puff', x: ox, y: oy }); continue; } // o tiro fica no arbusto (ou no cesto) e magoa quem lá está
    if (!segClear(m, ox, oy, s.x, s.y, w ? 4 : 0) || s.x < 0 || s.y < 0 || s.x > m.w || s.y > m.h) { s.life = 0; g.ev.push({ k: 'puff', x: ox, y: oy }); const q = w ? null : g.maquinas.find(q => hyp(q.x - s.x, q.y - s.y) < q.r + s.r); if (q) { s.bateu = true; bateMaquina(g, q); } continue; }
    rebenta(g, s.by, q => !q.salta && cortaPoli(q, ox, oy, s.x, s.y, s.r)); // o tiro rasga o pano e segue
    const a = Math.atan2(s.vy, s.vx);
    for (const p of g.ps) if (p.alive && !p.poca && p !== s.by && hyp(p.x - s.x, p.y - s.y) < p.r + s.r + 3) { hit(g, p, s.dmg, s.by, Math.cos(a) * 110, Math.sin(a) * 110); s.life = 0; s.bateu = true; break; }
    if (s.life > 0) for (const c of g.crates) if (hyp(c.x - s.x, c.y - s.y) < 34) { hitCrate(g, c, s.dmg * 1.3); s.life = 0; break; }
    if (s.life > 0) for (const c of g.carts) if (hyp(c.x - s.x, c.y - s.y) < 34) { launch(c, a, 260, s.by); s.life = 0; g.ev.push({ k: 'puff', x: s.x, y: s.y }); break; }
  }
  for (const f of g.fendas) { f.t += dt; if (!f.fez && f.t >= f.t0) levanta(g, f); }
  if (g.maquinas.length) doces(g, dt); if (g.safe) safe(g, dt);
  for (const it of g.items) {
    it.t += dt; if (it.t > .35) for (const p of g.ps) if (p.alive && !it.got && hyp(p.x - it.x, p.y - it.y) < p.r + 22) {
      if (it.k === 'sandes' && p.hp >= p.max - 1) continue; it.got = true; g.ev.push({ k: 'item', p, it: it.k, x: p.x, y: p.y });
      if (it.k === 'sandes') p.hp = Math.min(p.max, p.hp + p.max * .4); else if (it.k === 'bebida') p.boost = 7; else p.box = 9;
    }
  }
  for (const c of g.crates) if (c.shake > 0) c.shake -= dt;
  for (const s of g.shots) if (s.life <= 0 && s.lado) g.ev.push({ k: 'sumo', x: s.x, y: s.y, n: s.k, forte: s.bateu }); // a fruta esborracha-se no fim
  g.shots = g.shots.filter(s => s.life > 0); g.fendas = g.fendas.filter(f => f.t < f.t0 + 1); g.items = g.items.filter(i => !i.got); g.crates = g.crates.filter(c => !c.gone);
}

// bonecos do treino: uns ficam no sítio, um anda de um lado para o outro e um atira bolas
function alvo(g, p) {
  const [hx, hy] = p.casa, me = g.me; let tx = hx; if (p.anda) { if (!p.lado) p.lado = 1; tx = hx + p.lado * p.anda; if (Math.abs(p.x - tx) < 14) p.lado *= -1; }
  const d = hyp(me.x - p.x, me.y - p.y); if (p.c.alcance && me.alive && d < p.c.alcance && !(me.box > 0)) { p.aim = p.mira = Math.atan2(me.y - p.y, me.x - p.x); if (p.cd <= 0 && !(p.preso > 0) && segClear(soMapa(g.m), p.x, p.y, me.x, me.y)) { /* atira mesmo com a parede do super à frente */ p.cd = p.c.cad; p.atk = .22; const C = Math.cos(p.aim), S = Math.sin(p.aim); g.shots.push({ k: 'bola', x: p.x + C * 34, y: p.y + S * 34, vx: C * 430, vy: S * 430, life: p.c.alcance * 1.1 / 430, r: 12, dmg: 28, by: p, rot: 0 }); g.ev.push({ k: 'atk', p }); } }
  const dx = tx - p.x, dy = hy - p.y, l = hyp(dx, dy); if (l < 5) return [0, 0]; const k = Math.min(1, l / 30) / l; return [dx * k, dy * k];
}
// treino: quem joga e os bonecos em cada zona
function newTreino(kind, tint = 0, name = 'Tu', med = 0, perk = '', manha = true) {
  const a = (tint, x, y, q = {}) => ({ kind: 'alvo', tint, name: '', med: 0, casa: [x, y], mira: Math.PI / 2, ...q }), L = [{ name, kind, tint, med, me: true, perk, manha, casa: [850, 1180] }];
  for (const [x, y] of [[620, 1020], [1080, 1020], [620, 1340], [1080, 1340], [850, 830]]) L.push(a(0, x, y)); L.push(a(1, 850, 520), a(2, 300, 640, { anda: 160 }), a(2, 300, 840, { anda: 160 }), a(3, 1420, 700)); for (let i = 0; i < 14; i++) L.push(a(4, 673 + i % 7 * 59, 150 + (i / 7 | 0) * 66)); return L;
}

// zona: quem joga e os bots. No supermercado (com safe) conta para medalhas; ver fecha() em main.js
function newZona(id, kind, tint = 0, name = 'Tu', med = 0, perk = '', manha = true) {
  const quantos = ZONAS[id].w * ZONAS[id].h > 1.2e7 ? 11 : ZONAS[id].w * ZONAS[id].h > 4e6 ? 8 : 5 /* 11 bots: 12 jogadores, pedido do Jorge (27/12) */, S = Bots.espalha(ZONAS[id].spawns, quantos + 1), n = shuffle(NOMES), ks = shuffle(['obras', 'lobo', 'arvore', 'sombra']); return [{ name, kind, tint, med, me: true, perk, manha, casa: S[0] }, ...S.slice(1).map((casa, i) => ({ name: n[i], kind: ks[i % 4], tint: 1 + i % 2, med: Math.max(0, Math.round(med + rnd(-250, 350) + (Math.random() < .12 ? rnd(400, 900) : 0))), casa }))];
}

function think(g, p, dt) {
  const A = p.ai, m = g.m, C = p.c; A.think -= dt; A.seen += dt;
  if (A.think <= 0) {
    A.think = rnd(.22, .42);
    let best = null, bs = 1e9; const sight = 400 * Math.min(1, .55 + g.stage * .15 + (g.t < 6 ? -.3 : 0));
    for (const o of g.ps) if (o !== p && o.alive && !o.poca && visible(g, p, o)) {
      const d = hyp(o.x - p.x, o.y - p.y); if (d > sight || !segClear(m, p.x, p.y, o.x, o.y)) continue;
      const crowd = g.ps.reduce((n, q) => n + (q !== p && q.alive && q.ai?.tgt === o ? 1 : 0), 0), s = d + crowd * 260 + o.hp - (o === A.tgt ? 80 : 0); if (s < bs && !(crowd > 1 && d > 220)) { bs = s; best = o; }
    }
    if (best !== A.tgt) A.seen = 0; A.tgt = best;
    const safe = g.next || g.zone, inNext = inZone(safe, p.x, p.y, 20), late = g.closing || g.zt < 6, mid = z => [(z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2];
    const within = o => inZone(late ? safe : g.zone, o.x, o.y, 10); let to = null; A.crate = null;
    A.flee = best && p.hp < p.max * .3 * A.nerve && best.hp > p.hp;
    if (!inZone(g.zone, p.x, p.y, 30) || (late && !inNext)) { to = mid(safe); A.flee = false; }
    else {
      let bd = best ? 240 : 800;
      for (const it of g.doces.length ? g.items.concat(g.doces) : g.items) { if (!within(it) || (it.k === 'sandes' && p.hp > p.max * .85)) continue; const d = hyp(it.x - p.x, it.y - p.y) * (it.k === 'sandes' && p.hp < p.max * .5 ? .5 : 1); if (d < bd) { bd = d; to = [it.x, it.y]; } }
      if (!to && !best) { bd = 750; for (const c of g.crates) { if (!within(c)) continue; const d = hyp(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; to = [c.x, c.y]; A.crate = c; } } for (const q of g.maquinas) { if (!q.cheia || !within(q)) continue; const d = hyp(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; to = [q.x, q.y + DOCES.cai]; A.crate = q; } } }
      if (best) A.alvo = null; if (!to && !best) { if (A.alvo && A.wander && A.alvoT > 0) ; else if (!A.wander || hyp(A.wander[0] - p.x, A.wander[1] - p.y) < 90 || !inZone(safe, ...A.wander) || Math.random() < .04) { const ao = q => m.balde ? hyp((q.b ? (q.b[0] + q.b[2]) / 2 : q.x) - p.x, (q.b ? (q.b[1] + q.b[3]) / 2 : q.y) - p.y) : 0, perto3 = L => m.balde ? L.sort((a, b) => ao(a) - ao(b)).slice(0, 4) : L; /* no mapa grande procura por ali perto, em vez de o atravessar todo */ const E = m.esc?.length && Math.random() < .25 ? pick(perto3(m.esc.filter(q => !q.partido && !q.quem))) : null, e = E?.b, o = m.zona && !e && Math.random() < .6 ? pick(perto3(g.ps.filter(q => q !== p && q.alive))) : null; A.alvo = E?.salta ? E : null; A.alvoT = 0; A.wander = e ? [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2] : o ? [o.x, o.y] : [rnd(safe.x0, safe.x1), rnd(safe.y0, safe.y1)]; } to = A.wander; }
    }
    A.path = to ? findPath(m, p.x, p.y, to[0], to[1]) : []; A.has = !!to; if (m.zona && !A.path.length) A.wander = null; // já lá está, ou não se chega lá
    if (Math.random() < .25) A.side *= -1;
  }
  let mx = 0, my = 0; const t = A.tgt;
  if (A.path.length) {
    while (A.path.length > 1 && hyp(A.path[0][0] - p.x, A.path[0][1] - p.y) < 26) A.path.shift();
    let k = 0; for (let i = Math.min(A.path.length - 1, 6); i > 0; i--) if (segClear(m, p.x, p.y, A.path[i][0], A.path[i][1], p.r)) { k = i; break; }
    if (k) A.path.splice(0, k);
    const dx = A.path[0][0] - p.x, dy = A.path[0][1] - p.y, d = hyp(dx, dy); if (d > 10) { mx = dx / d; my = dy / d; }
  }
  if (A.alvo && !t) { const q = A.alvo, dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy); if (d < 130) { A.alvoT += dt; if (!q.partido && !q.quem) { mx = dx / d; my = dy / d; } if (A.alvoT > 1.5 || q.partido || q.quem) A.alvo = null; } } // está ao pé do arbusto que escolheu: salta lá para dentro
  const err = (1 - p.sk) * .3 + .05;
  if (t && t.alive) {
    const dx = t.x - p.x, dy = t.y - p.y, d = hyp(dx, dy) || 1, nx = dx / d, ny = dy / d, want = { obras: 200, lobo: p.fera > 0 ? 150 : 105, arvore: 330, sombra: p.stam > .98 ? 250 : 105 }[p.kind];
    if (A.flee && !A.has) { mx = -nx + -ny * A.side * .6; my = -ny + nx * A.side * .6; }
    else if (!A.has) { const f = clamp((d - want) / 70, -1, 1); mx = nx * f - ny * A.side * .75; my = ny * f + nx * A.side * .75; }
    if (A.seen > .55 - p.sk * .35 && segClear(m, p.x, p.y, t.x, t.y)) {
      const lead = p.c.fera ? CFG.fera.voa : p.c.garras ? RASGA : p.c.bola ? BATE + d / RACHA : p.c.elastico ? d / ESTICA : d / (p.c.bala || 700), a = Math.atan2(dy + t.vy * lead * p.sk, dx + t.vx * lead * p.sk) + (Math.random() + Math.random() - 1) * err;
      if (p.charge >= 1 && d < { obras: 340, lobo: 200, arvore: 380, sombra: 430 }[p.kind] && Math.random() < dt * 2) superAtk(g, p, a, d);
      if (p.cd <= 0 && d - t.r < C.alcance * .95 && Math.random() < dt * (4 + p.sk * 8) && !(p.c.recarga && p.stam < (p.c.toque && d <= 105 ? p.c.toque.precisa : p.c.gasta || 1))) attack(g, p, a, p.c.elastico && d > 105 ? d + 50 : d * rnd(.92, 1.08), rnd(.1, 1));
    }
  } else if (A.crate?.cheia) { const q = A.crate, d = hyp(q.x - p.x, q.y - p.y); if (d < 95 && chegaMaquina(g, p, q)) { mx = my = 0; if (p.cd <= 0) attack(g, p, Math.atan2(q.y - p.y, q.x - p.x), d, .1); }
  } else if (A.crate && !A.crate.gone && !('cheia' in A.crate)) { const c = A.crate, d = hyp(c.x - p.x, c.y - p.y); if (d < Math.min(C.alcance, 230) && segClear(m, p.x, p.y, c.x, c.y)) { if (d < 100) mx = my = 0; if (p.cd <= 0) attack(g, p, Math.atan2(c.y - p.y, c.x - p.x), d); } }
  if ((mx || my) && p.moved < 25) { A.stuck = (A.stuck || 0) + dt; if (A.stuck > .5) { A.stuck = -.4; A.side *= -1; const c = g.paredes.find(w => w.dura && w.by !== p && longeDe(w, p.x, p.y) < 70) || g.crates.find(c => hyp(c.x - p.x, c.y - p.y) < 70); if (c && p.cd <= 0) attack(g, p, Math.atan2(c.y - p.y, c.x - p.x)); } } else if (A.stuck > 0) A.stuck = 0;
  if (A.stuck < 0) { A.stuck = Math.min(0, A.stuck + dt); [mx, my] = [-my * A.side + mx * .2, mx * A.side + my * .2]; }
  for (const k of g.trucks) { const ax = (p.x - k.x) * k.d; if (ax > 0 && ax < 260 && Math.abs(p.y - k.y) < 62) { my = p.y < k.y ? -1 : 1; mx *= .3; } }
  if (g.m.transito) for (const q of g.m.transito) { const ax = (p.x - q.x) * q.d; if (ax > 0 && ax < CARRO.L + 170 && Math.abs(p.y - q.y) < CARRO.T + p.r + 8) { my = p.y < q.y ? -1 : 1; mx *= .3; } } // sai da frente do carro
  const l = hyp(mx, my); return l > 1 ? [mx / l, my / l] : [mx, my];
}

const cinturao = med => CFG.cinturoes.findLastIndex(c => med >= c[0]), corCinto = med => CFG.cinturoes[cinturao(med)]?.[2];
// Torneio: 50 jogadores, 5 arenas de 10
function newTournament(kind, tint = 0, name = 'Tu', med = 0) {
  const names = shuffle(NOMES), kinds = Object.keys(CFG.personagens), all = [];
  for (let i = 0; i < 50; i++) all.push({ id: i, name: names[i], kind: pick(kinds), tint: Math.random() * 3 | 0, med: Math.max(0, Math.round(med + rnd(-250, 350) + (Math.random() < .12 ? rnd(400, 900) : 0))) });
  const mine = Math.random() * 5 | 0, arenas = [0, 1, 2, 3, 4].map(a => all.slice(a * 10, a * 10 + 10));
  Object.assign(arenas[mine][0], { name, kind, tint, med, me: true });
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
  return T.ranks.flatMap(r => r.slice(0, CFG.fase1.passam)).map(({ id, name, kind, tint, med, me, manha }) => ({ id, name, kind, tint, med, me, manha, perk: me ? perk : pick(ks) }));
}
if (typeof module !== 'undefined') module.exports = { CFG, createGame, step, newTournament, finalOrder, finalists, newTreino, newZona, makeMap, findPath, ZONAS, pushOut, segClear, raio, noPoli, visible };
