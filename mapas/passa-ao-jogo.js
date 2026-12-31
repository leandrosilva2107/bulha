// Passa uma zona (mapa no formato do editor) para o jogo. Uso: node passa-ao-jogo.js mapa.json id "Nome" [margem]
// Cria jogo/zona-<id>.json: regras (medidas do jogo, 1 unidade do editor = U), chãos, paredes e a malha só das peças usadas.
// No jogo o y desce para a câmara; no editor sobe para o fundo. Por isso y do jogo = (y1 - y) * U e o ângulo troca de sinal.
const fs = require('fs'), path = require('path'), C = require('./editor/pagina/colide.js');
const [, , f, id, nome, mg = '2.8'] = process.argv, U = 62.5, // com 100, os bonecos ficavam pequenos ao pé dos obstáculos; 62,5 dá a proporção das imagens de referência do Jorge (25/12/2026)
  ED = path.join(__dirname, 'editor/pagina/pecas/'), IND = Object.fromEntries(JSON.parse(fs.readFileSync(ED + 'indice.json', 'utf8')).map(q => [q.id, q]));
const M = JSON.parse(fs.readFileSync(f, 'utf8')); if (M.jogo) { for (const c of M.chaos) c.geral = 0; M.chaos.unshift(...M.jogo.fundo); M.transito = M.jogo.transito; M.barreiras = M.jogo.barreiras; } // mapa vindo do editor: volta a juntar o que lá não se vê
const r1 = v => Math.round(v * 10) / 10, FORA = c => c.geral != null ? !!c.geral : c.pts.some(p => Math.abs(p[0]) > 35 || Math.abs(p[1]) > 35); // o chão geral não conta para o tamanho
const px = [...M.chaos.filter(c => !FORA(c)), ...M.muros].flatMap(o => o.pts), m = +mg, x0 = Math.min(...px.map(p => p[0])) - m, x1 = Math.max(...px.map(p => p[0])) + m, y0 = Math.min(...px.map(p => p[1])) - m, y1 = Math.max(...px.map(p => p[1])) + m;
const J = P => P.map(([x, y]) => [r1((x - x0) * U), r1((y1 - y) * U)]), caixa = P => C.caixa(P);
// a parede em bocados convexos, com os pilares das pontas (como em colide.js)
const pedacos = w => C.trocos(IND, M, w).flatMap(t => { const P = t.fecha ? [...t.pts, t.pts[0]] : t.pts, L = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const x = -(b[1] - a[1]) / l * .25, y = (b[0] - a[0]) / l * .25; L.push([[a[0] + x, a[1] + y], [a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y]]); }
  if (!t.fecha) for (const [q, s] of [[t.pts[0], t.ini], [t.pts[t.pts.length - 1], t.fim]]) if (s) L.push([[-.33, -.33], [.33, -.33], [.33, .33], [-.33, .33]].map(([x, y]) => [q[0] + x, q[1] + y])); return L; });
const D = { id, nome, w: Math.round((x1 - x0) * U), h: Math.round((y1 - y0) * U), u: U, x0, y1, polis: [], esc: [], wet: [], carts: [], pecas: [], chaos: M.chaos.map(c => ({ ...c, pts: c.pts })), muros: C.muros(M).map(w => ({ cor: w.muro || w.cor, tipo: (w.muro ? w.mt : w.tipo) || '', t: C.trocos(IND, M, w) })), var: {}, bin: {} };
const BAIXO = 1.7; // as peças baixas crescem um pouco: ficam quase da altura dos bonecos, que no jogo têm cerca de 1,9
for (const p of M.pecas) { const k = C.inf(IND, p).h * (p.e || 1); if (k < BAIXO && !['chao', 'boneco', 'parede'].includes(C.cls(IND, p)) && p.p !== 'carrinho') p.e = Math.round(BAIXO / k * (p.e || 1) * 100) / 100 + .01; }
// Nem tapam de mais: no jogo as peças ficam perto da altura dos bonecos (1,9), para não esconderem o que está atrás. Nas que têm partes vazias (postes, pé) encolhe-se só isso;
// [de, para] em altura, e largo = quanto encolhe para os lados o que está acima da última marca, para a fruta continuar redonda. As outras encolhem por igual
const ALTO = 2.05, ENCOLHE = {
  'banca-': { z: [[0, 0], [1.25, 1.22], [1.8, 1.42], [2.44, 2]] },
  'canteiro-fruta': { z: [[0, 0], [1.35, .98], [1.65, 1.08], [2.92, 2.08]], largo: .8, de: 1.6 },
  'forno': { z: [[0, 0], [1.85, 1.38], [2.46, 1.66]] },
  'camara-fria': { z: [[0, 0], [1.95, 1.68], [2.4, 2.06]] },
  'porta-paletes': { z: [[0, 0], [.98, .9], [1.84, 1.56], [2.6, 2.05]] },
  'castelo-caixas': { z: [[0, 0], [2.61, 2.05]] },
  'camiao': { z: [[0, 0], [2.23, 2.06]] },
  'senhas': { z: [[0, 0], [1.35, 1.3], [1.65, 1.5], [2.17, 2.02]] },
}, encolhe = f => ENCOLHE[Object.keys(ENCOLHE).find(k => f.startsWith(k))], leva = (z, Z) => { for (let i = 1; i < Z.length; i++) if (z <= Z[i][0] || i === Z.length - 1) { const [a, b] = Z[i - 1], [c, d] = Z[i]; return b + (z - a) / (c - a) * (d - b); } };
// Quiosques: o balcão tapa e atrás dele, debaixo do toldo, fica-se escondido. Caixas [x0, y0, x1, y1] nas medidas da peça (a frente é y negativo; atrás fica aberto)
const MISTO = Object.fromEntries(['gelados', 'cafe', 'flores'].map(k => ['quiosque-' + k, { tapa: [[-1.6, k === 'flores' ? -1.69 : -1.2, 1.6, -.58], [-1.6, -.58, -1.14, 1.2], [1.14, -.58, 1.6, 1.2]], esc: [-1.14, -.58, 1.14, 1.2] }]));
for (const n of [1, 2, 3]) MISTO['caixa-dupla-' + n] = { tapa: [[-1.6, -1.6, -.84, 1.6], [.84, -1.6, 1.6, 1.6]], esc: [-.84, -1.6, .84, 1.6] }; // passa-se pelo meio das duas caixas
MISTO['camiao-aberto'] = { tapa: [[-3.4, .86, 1.5, 1.12], [-3.4, -1.12, -.45, -.86], [1.3, -1.12, 1.6, -.86], [1.5, -1.1, 3.46, 1.12]], esc: [-3.4, -.86, 1.5, .86] }; // entra-se por trás e sai-se pelo lado
MISTO['pipa-gigante'] = { tapa: [[-1.75, .9, 1.75, 1.28], [-1.75, -1.28, 1.75, -.9]], esc: [-1.75, -.9, 1.75, .9] }; // passa-se por dentro, de ponta a ponta
// aba Nova (31/12/2026): entra-se pela frente
MISTO['casinha'] = { tapa: [[-1.2, .82, 1.2, .97], [-1.2, -.97, -1.05, .82], [1.05, -.97, 1.2, .82], [.3, -.97, 1.05, -.82], [-1.05, -.97, -.68, -.82]], esc: [-1.05, -.92, 1.05, .82] };
MISTO['guarda-fatos'] = { tapa: [[-1.17, .5, 1.17, .67], [-1.17, -.67, -1, .5], [1, -.67, 1.17, .5]], esc: [-1, -.67, 1, .5] };
MISTO['barraca-praia'] = { tapa: [[-1.05, .92, 1.05, 1.05], [-1.05, -1.05, -.92, .92], [.92, -1.05, 1.05, .92]], esc: [-.92, -1.0, .92, .92] };
MISTO['lavandaria'] = { tapa: [[-1.12, .6, 1.12, .87], [-1.12, -.87, -.72, .6], [.72, -.87, 1.12, .6]], esc: [-.72, -.87, .72, .6] };
MISTO['escritorio'] = { tapa: [[-1.5, .95, 1.5, 1.15], [-1.5, -1.15, -1.3, .95], [1.3, -1.15, 1.5, .95], [-1.3, -1.15, 0, -.95]], esc: [-1.3, -1.05, 1.3, .95] };
// Esconderijos que se partem com um golpe. Cada um: a caixa onde se fica escondido (sem caixa é a peça toda), a peça que desaparece e a que fica no chão
const PARTE = {
  'tenda': p => [{ cai: 'tenda-caida-' + (p.v || 0), cor: [p.v ? '#2f86e5' : '#e8433a', '#fff1d9'] }],
  'caixa-gigante': () => [{ cai: 'caixa-espalmada', cor: ['#cf9a5f', '#8d6136'] }],
  'provadores': () => [0, 1].map(k => ({ base: 'provadores-base', sai: 'provador-cortina-' + k, cai: 'cortina-caida-' + k, esc: [-1.15 + k * 1.15, -.56, k * 1.15, .5], cor: [k ? '#8b5fd8' : '#e8433a', '#fff1d9'] })),
  'fotocabine': () => [{ base: 'fotocabine-base', sai: 'fotocabine-cortina', cai: 'fotocortina-caida', esc: [-.13, -.55, .78, .45], cor: ['#ffc629', '#fff1d9'] }],
};
// Esconderijos onde se salta para dentro. golpes: quantos aguenta; fica: o vaso continua lá e a tapar o caminho; k: tamanho do que tapa, para se passar rente às folhas
const SALTA = {
  'arbusto': { cai: 'arbusto-partido', golpes: 1, fica: 1, k: .75, cor: ['#46a93f', '#93d85c', '#2f8f3c'] },
  'palote': { cai: 'palote-partido', golpes: 2, k: 1, cor: ['#f07f1f', '#dba25e', '#ffb02e'] },
  'cesto-gigante': { cai: 'cesto-partido', golpes: 2, k: .96, cor: ['#e6a452', '#c98a45', '#fbe3b4'] },
  'saldos': { cai: 'saldos-partido', golpes: 2, k: 1, cor: ['#ff5d8f', '#2f86e5', '#ffc531'] },
  'covo': { cai: 'covo-partido', golpes: 2, k: 1, cor: ['#b9773f', '#2f8f86', '#8a5529'] },
  'caixa-melancias': { cai: 'melancias-partido', golpes: 2, k: 1, cor: ['#2f8f3c', '#ff5148', '#dba25e'] },
  'bolas': { cai: 'bolas-partido', golpes: 2, k: 1, cor: ['#e8433a', '#2f86e5', '#ffc531'] },
  'contentor': { rijo: 1, base: 'contentor-base', tampa: 'contentor-tampa', golpes: 2, k: 1, cor: ['#37b064', '#fff1d9', '#26804a'] }, // metal: não se parte, mas ao 2.º golpe quem lá está é atirado para fora
};
const local = (p, [a, b, c, d]) => { const e = p.e || 1, C = Math.cos(p.r || 0), S = Math.sin(p.r || 0); return J([[a, b], [c, b], [c, d], [a, d]].map(([x, y]) => [p.x + (x * C - y * S) * e, p.y + (x * S + y * C) * e])); };
const malha = v => { const b = fs.readFileSync(ED + v.f), q = encolhe(v.f); if (q) for (let i = 0; i < v.nv; i++) { const z = b.readInt16LE(i * 6 + 4) / 1000; if (q.largo && z > q.de) for (const k of [0, 2]) b.writeInt16LE(Math.round(b.readInt16LE(i * 6 + k) * q.largo), i * 6 + k); b.writeInt16LE(Math.round(leva(z, q.z) * 1000), i * 6 + 4); } return b.toString('base64'); };
for (const p of M.pecas) { const v = C.inf(IND, p); if (['chao', 'boneco', 'parede', 'porta'].includes(C.cls(IND, p)) || encolhe(v.f)) continue; const k = v.h * (p.e || 1); if (k > ALTO) p.e = Math.floor(ALTO / k * (p.e || 1) * 1000) / 1000; }
for (const p of M.pecas) if (IND[p.p] && C.cls(IND, p) !== 'boneco') for (const q of C.bate(IND, p, C.obstaculos(IND, M, p))) console.log('ATENÇÃO, atravessa:', p.p, 'com', q.o.p || 'parede');
for (const p of M.pecas) {
  const q = IND[p.p]; if (!q) throw Error('peça desconhecida: ' + p.p); if (q.classe === 'boneco') continue; const v = C.inf(IND, p), P = J(C.contorno(IND, p)), i = D.pecas.length, alt = r1((encolhe(v.f) ? leva(v.h, encolhe(v.f).z) : v.h) * (p.e || 1) * U);
  D.var[v.f] = { nv: v.nv, op: v.op, vd: v.vd }; D.bin[v.f] ??= malha(v);
  if (p.p === 'carrinho') { D.carts.push([r1((p.x - x0) * U), r1((y1 - p.y) * U), -(p.r || 0)]); D.carro = v.f; continue; }
  D.pecas.push({ f: v.f, x: p.x, y: p.y, r: p.r || 0, e: p.e || 1, ...(q.classe === 'parede' ? { z: 1.75 } : {}) });
  const junta = (id, mais) => { const w = IND[id].v[0]; D.var[w.f] = { nv: w.nv, op: w.op, vd: w.vd }; D.bin[w.f] ??= malha(w); D.pecas.push({ f: w.f, x: p.x, y: p.y, r: p.r || 0, e: p.e || 1, ...mais }); return D.pecas.length - 1; };
  if (SALTA[p.p]) {
    const { cai, k, base, tampa, ...t } = SALTA[p.p], cx = r1((p.x - x0) * U), cy = r1((y1 - p.y) * U), S = P.map(([x, y]) => [r1(cx + (x - cx) * k), r1(cy + (y - cy) * k)]);
    if (base) { const w = IND[base].v[0]; D.pecas[i].f = w.f; D.var[w.f] = { nv: w.nv, op: w.op, vd: w.vd }; D.bin[w.f] ??= malha(w); }
    D.polis.push({ P: S, i, h: alt, esc: D.esc.length }); D.esc.push({ P: S, i, h: alt, salta: 1, x: cx, y: cy, ...t, ...(cai ? { cai: junta(cai, { oculta: 1 }) } : {}), ...(tampa ? { tampa: junta(tampa) } : {}) });
  } else if (PARTE[p.p]) {
    for (const t of PARTE[p.p](p)) { if (t.base) { const w = IND[t.base].v[0]; D.pecas[i].f = w.f; D.var[w.f] = { nv: w.nv, op: w.op, vd: w.vd }; D.bin[w.f] ??= malha(w); } const s = t.sai ? junta(t.sai) : i; D.esc.push({ P: t.esc ? local(p, t.esc) : P, i: s, h: alt, cai: junta(t.cai, { oculta: 1 }), cor: t.cor }); }
  } else if (MISTO[p.p]) { D.esc.push({ P: local(p, MISTO[p.p].esc), i, h: alt }); for (const c of MISTO[p.p].tapa) D.polis.push({ P: local(p, c), i, h: alt }); }
  else if (q.classe === 'esconde') D.esc.push({ P, i, h: alt }); else if (q.classe === 'chao') { const b = caixa(P); D.wet.push([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2].map(r1)); } else if (!['porta', 'parede'].includes(q.classe)) D.polis.push({ P, i, h: alt });
}
C.muros(M).forEach((w, k) => { for (const P of pedacos(w)) D.polis.push({ P: J(P), muro: k, h: 1.75 * U }); });
// carros que andam na rua (as regras deles estão em sim.js) e barreiras que não se veem, onde a rua acaba para quem joga mas não para eles
if (M.transito) D.transito = M.transito.map(({ p, y, d, v: vel, x, meio }) => { const v = C.inf(IND, { p, x, y }), X = a => r1((a - x0) * U); D.var[v.f] = { nv: v.nv, op: v.op, vd: v.vd }; D.bin[v.f] ??= malha(v); return { f: v.f, x: X(x), y: r1((y1 - y) * U), d, v: vel * U, x0: -200, x1: D.w + 200, passadeira: X(meio) }; });
for (const P of M.barreiras || []) D.polis.push({ P: J(P), h: 1.75 * U });
for (const f of Object.keys(D.var)) if (![...D.pecas, ...(D.transito || [])].some(p => p.f === f) && f !== D.carro) { delete D.var[f]; delete D.bin[f]; } // malhas trocadas por outras
for (const q of [...D.polis, ...D.esc]) q.b = caixa(q.P);
// sítios onde se nasce: livres e o mais longe possível uns dos outros, a começar em baixo ao meio
const dist = (P, x, y) => { let d = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, g] = P[j], u = e - a, v = g - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); d = Math.min(d, Math.hypot(x - a - u * t, y - b - v * t)); if ((b > y) !== (g > y) && x < (e - a) * (y - b) / (g - b) + a) c = !c; } return c ? -d : d; };
const L = []; for (let y = 60; y < D.h - 50; y += 25) for (let x = 60; x < D.w - 50; x += 25) if ([...D.polis, ...D.esc].every(q => dist(q.P, x, y) > 44)) L.push([x, y]);
// num mapa grande nascem mais e só onde se consegue chegar: enche-se a partir do meio, a passos curtos
const GRANDE = D.w * D.h > 1.2e7, QUANTOS = GRANDE ? 20 : 10; if (GRANDE) {
  const P = 20, nx = Math.floor(D.w / P), ny = Math.floor(D.h / P), livre = new Uint8Array(nx * ny).fill(1), visto = new Uint8Array(nx * ny);
  for (const q of D.polis) for (let j = Math.max(0, Math.floor(q.b[1] / P) - 2); j <= Math.min(ny - 1, q.b[3] / P + 2); j++) for (let i = Math.max(0, Math.floor(q.b[0] / P) - 2); i <= Math.min(nx - 1, q.b[2] / P + 2); i++) if (dist(q.P, i * P, j * P) < 26) livre[j * nx + i] = 0;
  const m0 = L.reduce((a, b) => Math.hypot(b[0] - D.w / 2, b[1] - D.h / 2) < Math.hypot(a[0] - D.w / 2, a[1] - D.h / 2) ? b : a), F = [Math.round(m0[1] / P) * nx + Math.round(m0[0] / P)]; visto[F[0]] = 1; while (F.length) { const k = F.pop(); for (const o of [1, -1, nx, -nx]) if (livre[k + o] && !visto[k + o]) { visto[k + o] = 1; F.push(k + o); } }
  const B = L.filter(([x, y]) => visto[Math.round(y / P) * nx + Math.round(x / P)]); console.log('sítios livres', L.length, 'onde se chega', B.length); L.splice(0, L.length, ...B);
}
const S = [L.reduce((a, b) => Math.hypot(b[0] - D.w / 2, b[1] - D.h + 110) < Math.hypot(a[0] - D.w / 2, a[1] - D.h + 110) ? b : a)]; while (S.length < QUANTOS) S.push(L.reduce((a, b) => { const k = p => Math.min(...S.map(s => Math.hypot(s[0] - p[0], s[1] - p[1]))); return k(b) > k(a) ? b : a; })); D.spawns = D.id === 'mercado' ? JSON.parse(require('fs').readFileSync(__dirname + '/supermercado/nascer/escolhidos.json')) : S; // no supermercado, os 20 sítios à volta que o Jorge escolheu
const o = path.join(__dirname, '../jogo/zona-' + id + '.json'); fs.writeFileSync(o, JSON.stringify(D)); console.log(o, (fs.statSync(o).size / 1e6).toFixed(2) + ' MB', D.w + 'x' + D.h, D.polis.length, 'sólidos', D.esc.length, 'esconderijos', JSON.stringify(S));
