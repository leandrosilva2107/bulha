// ENTRADA DO ZÉ BOB no ecrã inicial: há um muro já de pé em cima do mapa dele. Ele ganha balanço atrás, salta por cima do muro à vista de todos e dá a martelada; o chão abre-se, o muro estala e rebenta. Sai do pó, tira outro mapa do bolso, roda-o nos dedos como no jogo e pousa o martelo no ombro.
// Só o ecrã inicial. Uso: a cada imagem, depois de animaBoneco, chamar ZeBob.entra(b, T, dt, ataca), com T = segundos desde que ele apareceu. Medidas do corpo nas unidades do corpo (cerca de 100 de altura); muro, chão e pó nas do palco.
const ZeBob = (() => {
  /* ---------- os tempos todos, em segundos ---------- */
  const TP = {
    agacha: .2,           // ganha balanço atrás do muro, com a cabeça à vista
    salta: .46,           // sai do chão
    bate: 1.12,           // o martelo bate
    muro: 1.24,           // a racha chega ao muro
    rebenta: 1.46,        // o muro rebenta
    olha: 1.86,           // levanta a cara, ainda agachado, a sair do pó
    puxa: 2.16,           // arranca o martelo do chão
    anda: 2.46,           // três passos rápidos para a frente
    bolso: 3.3,          // a mão chega ao bolso
    roda: [3.54, 4.42],   // roda o mapa nos dedos
    balanca: 4.6,        // o martelo desce, a ganhar balanço
    ombro: 5.14,          // pousa no ombro
    fim: 6.3,
  };
  const V = THREE.Vector3, lim = k => Math.max(0, Math.min(1, k)), S = k => { k = lim(k); return k * k * (3 - 2 * k); }, S2 = (a, b, t) => S((t - a) / (b - a)), sai = k => 1 - (1 - lim(k)) ** 3, mis = (a, b, k) => a + (b - a) * k, sino = (t, a, b, c, d) => S2(a, b, t) * (1 - S2(c, d, t));
  const acaso = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- poses ----------
     a = anca [x, y, z], ar = inclinação da anca, p = do peito, c = para onde olha a cabeça (em relação ao chão: x + baixa, y + para a esquerda dele)
     mD, mE = pulso, no espaço do peito; f = para onde aponta o punho; u = para onde aponta o cabo; k = cotovelo; gD, gf, gu, gk = a mão do martelo presa ao chão; s = 1 peito, 0 chão
     pD, pE = tornozelo [x, y, z, calcanhar, vira]; de = quanto a mão escorrega para a ponta do cabo; ra = zangado; ri = contente; ol = olhos fechados
     Cada pose só diz o que muda. Entre poses o movimento não pára: só abranda onde muda de sentido */
  const H = TP.bate, J = TP.salta, X = TP.puxa, A = TP.anda, B = TP.bolso, G0 = TP.roda[0], G1 = TP.roda[1], L0 = TP.balanca, O1 = TP.ombro;
  const REST = { mD: [-37, 8, 12], fD: [-.7, -.1, .7], uD: [-.38, .92, .1], kD: [-.7, -.6, -.6], mE: [36, 5, 11], fE: [.6, -.35, .75], uE: [.22, 1, .3], kE: [.7, -.6, -.6] };
  const OMBRO = { mD: [-33, 0, 20], fD: [.02, .78, .62], uD: [-.34, .58, -.74], kD: [-.9, -.8, -.1], de: 20 };
  const MAPA = { mE: [37, 3, 13], fE: [.45, -.35, .85], uE: [.30, .95, .35], kE: [.9, -.5, -.6] };
  const PARADO = { a: [2.4, 26.8, 45.5], ar: [-.03, .12, .055], p: [-.03, .06, -.07], c: [-.07, .02, .1], ...OMBRO, ...MAPA, pD: [-21, 9, 47, 0, -.14], pE: [19, 9, 43, 0, .12], ra: 0, ri: .85, ol: 0, s: 1 };
  const POSES = [
    [0, { a: [0, 26, 0], ar: [.05, 0, 0], p: [.05, 0, 0], c: [0, 0, 0], ...REST, gD: [-15, 31, 38], gf: [0, -1, -.12], gu: [0, -.12, 1], gk: [-1, .3, -.3], s: 1, de: 0, pD: [-20, 9, -2, 0, -.05], pE: [20, 9, -2, 0, .05], ra: 0, ri: 0, ol: 0 }],
    [TP.agacha, { a: [0, 26, 0] }],
    [J - .06, { a: [-2, 18.5, -5], ar: [.42, .1, 0], p: [.34, -.1, 0], c: [.2, 0, 0], mD: [-38, 1, 2], fD: [-.6, -.1, .8], uD: [-.5, .85, .1], mE: [34, -1, -3], uE: [.3, .9, .5], ra: 1 }],
    [J + .06, { a: [-1, 31, 3], ar: [-.02, -.06, .04], p: [-.24, -.22, 0], c: [-.05, 0, 0], mD: [-42, 18, -10], fD: [-.35, .45, .85], uD: [-.62, .62, -.45], mE: [35, 19, 17], uE: [.3, .95, -.1], pD: [-20, 13, -16, .85, -.05], pE: [20, 9, -9, .75, .05] }],
    [J + .27, { a: [0, 33, -1], ar: [-.1, -.1, .06], p: [-.26, -.3, 0], c: [.05, 0, .03], mD: [-37, 41, 2], fD: [-.2, .95, .3], uD: [-.62, .66, -.42], mE: [41, 22, 13], pD: [-21, 19, -21, 1.1, -.05], pE: [21, 25, 8, .25, .05] }],
    [H - .15, { a: [1, 32, -3], ar: [.22, 0, 0], p: [-.08, -.1, 0], c: [.22, 0, 0], mD: [-35, 40, 6], fD: [-.15, .1, 1], uD: [-.42, .85, .1], mE: [38, 17, -2], pD: [-23, 17, -18, .7, -.05], pE: [23, 20, 15, -.2, .05] }],
    [H - .05, { a: [1.5, 26, -6], ar: [.82, .04, 0], p: [.38, .1, 0], c: [.36, 0, 0], mD: [-26, 30, 24], fD: [-.1, -.75, .6], uD: [-.2, .5, .85], s: 1 }],
    [H, { a: [1.5, 20, -7], ar: [.96, .06, 0], p: [.5, .14, 0], c: [.42, 0, 0], mD: [-20, 12, 28], fD: [-.05, -1, .1], uD: [0, 0, 1], s: 0, mE: [38, 12, -12], fE: [.7, -.1, .5], uE: [.5, .8, .5], pD: [-24, 9, -12, .34, -.05], pE: [24, 9, 11, 0, .05] }],
    [H + .07, { a: [1.5, 17.2, -7], ar: [1.0, .06, 0], p: [.56, .14, 0], c: [.5, 0, 0], gD: [-15, 35, 37], gu: [0, .08, 1] }],
    [H + .17, { a: [1.5, 18.6, -7], ar: [.96, .06, 0], p: [.5, .14, 0], gD: [-15, 31, 38], gu: [0, -.12, 1], mE: [38, 9, -9] }],
    [H + .42, { a: [1, 18.2, -7], c: [.44, 0, 0], ra: 1 }],
    [TP.olha, { a: [.5, 19, -7.5], ar: [.86, .04, 0], p: [.42, .1, 0], c: [-.02, .05, .04], mE: [37, 7, -4], ra: .8 }],
    [X - .06, { a: [2, 17.6, -5.5], ar: [.94, .04, 0], p: [.44, .06, 0], c: [.16, -.12, .02], gD: [-15, 30.5, 38], ra: 1 }],
    [X + .1, { a: [1.5, 21.5, -5], ar: [.72, -.04, 0], p: [.24, -.08, 0], c: [.18, -.16, 0], gD: [-20, 38, 36], gf: [-.1, -.95, .1], gu: [-.08, .22, 1], mD: [-24, 10, 25], fD: [-.2, -.85, .5], uD: [-.1, .4, .95], s: 0, pD: [-23, 9.5, -12, .3, -.05] }],
    [X + .25, { a: [2, 26, -1], ar: [.24, -.1, -.03], p: [.02, -.14, 0], c: [.05, -.12, 0], gD: [-33, 55, 26], gf: [-.45, -.35, .8], gu: [-.35, .85, .5], mD: [-35, 13, 16], fD: [-.6, -.2, .75], uD: [-.38, .9, .4], s: 1, mE: [36, 5, 6], ra: .4 }],
    // três passos: o peso vai para o pé que está no chão antes de o outro se levantar
    [A, { a: [5, 26, 4], ar: [.12, -.08, .06], p: [.05, .02, -.03], c: [0, 0, 0], mD: [-37, 10, 11], uD: [-.4, .92, -.02], pD: [-22, 11, -11, .5, -.05], pE: [22, 9, 11, 0, .05], mE: [35, 5, 9], ra: .2 }],
    [A + .14, { a: [5.5, 28, 14], ar: [.10, .02, .07], pD: [-21, 18, 8, .5, -.03], mE: [36, 5, 5], mD: [-37, 7, 14] }],
    [A + .27, { a: [1, 25.3, 23], ar: [.1, .14, 0], p: [.05, -.12, 0], c: [.04, 0, 0], pD: [-20, 9, 31, -.12, -.05], pE: [21, 11, 12, .5, .05], mD: [-36, 6, 15], uD: [-.36, .92, .14] }],
    [A + .4, { a: [-4.5, 27.8, 32], ar: [.09, 0, -.065], p: [.03, 0, .04], pD: [-20, 9, 31, 0, -.08], pE: [20, 18, 28, .45, .08], mD: [-37, 8, 12], uD: [-.4, .92, .02], mE: [36, 3, 13] }],
    [A + .53, { a: [-1, 25.6, 40], ar: [.08, -.1, 0], p: [.04, .12, 0], c: [.05, .1, 0], pE: [19, 9, 45, -.1, .1], pD: [-20, 11.5, 31, .45, -.1], mD: [-37, 7, 12] }],
    [A + .67, { a: [3, 27, 43.5], ar: [.05, .04, .05], p: [.04, .1, -.03], c: [.14, .28, -.03], pD: [-21, 14, 41, .25, -.12], pE: [19, 9, 43, 0, .12], mE: [35, 0, 10], fE: [.2, -.75, .5], uE: [.35, .6, .6], ra: .05 }],
    [A + .8, { a: [2.5, 26, 45], pD: [-21, 9, 47, 0, -.14], ar: [.05, .08, .06], p: [.1, .14, -.05], c: [.22, .4, -.05] }],
    // bolso: ombro desce, olha para lá, apalpa e puxa
    [B, { a: [3.2, 25.4, 45], ar: [.05, .1, .07], p: [.12, .18, -.12], c: [.34, .6, -.1], mE: [32.5, -8, 8], fE: [-.15, -1, .15], uE: [.45, .2, .9], mD: [-37, 9, 11], uD: [-.42, .92, .05] }],
    [B + .14, { a: [3.3, 25.2, 45], mE: [32, -9.5, 7], c: [.35, .62, -.11] }],
    [G0 + .06, { a: [2, 26.6, 45], ar: [.0, .04, .03], p: [-.02, .0, .02], c: [.2, .56, .0], mE: [39, 10, 15], fE: [.45, .05, .9], uE: [.28, .97, .2], ri: .3 }],
    [G0 + .38, { a: [1.5, 27, 45], p: [-.05, -.03, .03], c: [.1, .56, .04], mE: [41, 17, 15], fE: [.5, .1, .85], uE: [.2, 1, .15], ri: .6, ra: 0 }],
    [G1 - .12, { a: [1.5, 26.8, 45], c: [.1, .5, .05], mE: [41, 16, 16] }],
    [G1 + .04, { a: [1.8, 26.2, 45], ar: [.02, .03, .03], p: [.02, .03, .0], c: [.04, .16, .0], mE: [40, 11, 16], uE: [.27, 1, .25], ri: .8 }],
    // ombro: as pernas fazem a força, o martelo cai primeiro para fora, sobe num arco e assenta; o corpo cede com o peso
    [L0 - .06, { a: [-1, 25.6, 45], ar: [.06, -.06, -.03], p: [.06, -.1, .02], c: [.14, -.22, .02], mE: [38, 6, 14], fE: [.5, -.2, .85], mD: [-38, 7, 13], uD: [-.5, .84, .22], fD: [-.6, -.1, .8], de: 2 }],
    [L0 + .12, { a: [-3, 22.6, 45], ar: [.14, -.12, -.06], p: [.12, -.16, .03], c: [.2, -.34, .02], mD: [-39, 1, 17], uD: [-.66, .52, .55], fD: [-.5, .0, .85], de: 7, ra: .5, ri: .2 }],
    [L0 + .32, { a: [-1, 28.4, 45], ar: [-.02, -.04, 0], p: [-.08, -.08, 0], c: [.0, -.26, .04], mD: [-40, 17, 20], uD: [-.5, .86, .12], fD: [-.35, .35, .85], kD: [-.95, -.7, -.3], de: 13 }],
    [O1 - .08, { a: [1, 28, 45.3], ar: [-.04, .02, .03], p: [-.08, -.03, -.02], c: [-.04, -.14, .06], mD: [-32, 11, 22], uD: [-.42, .84, -.34], fD: [.0, .6, .8], de: 19, mE: [38, 5, 13] }],
    [O1, { a: [1.6, 26.4, 45.5], ar: [-.01, .05, .04], p: [.02, -.03, -.05], c: [.04, -.1, .05], ...OMBRO, kD: OMBRO.kD, ri: .5 }],
    [O1 + .1, { a: [2, 24.4, 45.5], ar: [.05, .05, .05], p: [.07, -.03, -.08], c: [.1, -.07, .03], mD: [-33, -2, 20], ...{ ra: 0, ol: .5 } }],
    [O1 + .34, { a: [2, 27.4, 45.5], ar: [-.03, .06, .05], p: [-.04, -.04, -.05], c: [-.08, -.05, .06], mD: [-33, 1, 20], ...MAPA, ol: 0, ri: .9, ra: .1 }],
    [O1 + .62, { ...PARADO, a: [2, 26.6, 45.5], c: [-.06, -.05, .05], ri: .8 }],
    [TP.fim, { ...PARADO }],
  ];

  /* ---------- das poses às curvas ---------- */
  const chata = (o, r = {}) => { for (const k in o) if (Array.isArray(o[k])) o[k].forEach((v, i) => r[k + i] = v); else r[k] = o[k]; return r; };
  function curvas(P) { // para cada valor, a lista [tempo, valor, velocidade], com velocidades que nunca passam do ponto
    const K = {}; let u = {}; P.forEach(([t, o]) => { const n = chata(o); u = { ...u, ...n }; for (const k in u) (K[k] ||= []).push([t, u[k], 0]); });
    for (const k in K) { const q = K[k]; for (let i = 1; i < q.length - 1; i++) { const h = q[i][0] - q[i - 1][0], g = q[i + 1][0] - q[i][0], a = (q[i][1] - q[i - 1][1]) / h, b = (q[i + 1][1] - q[i][1]) / g; q[i][2] = a * b <= 0 ? 0 : 3 * (h + g) / ((2 * g + h) / a + (g + 2 * h) / b); } } return K;
  }
  const le = (q, t) => { const n = q.length - 1; if (t <= q[0][0]) return q[0][1]; if (t >= q[n][0]) return q[n][1]; let i = 1; while (t >= q[i][0]) i++; const a = q[i - 1], b = q[i], h = b[0] - a[0], u = (t - a[0]) / h, w = 1 - u; return a[1] * w * w * (1 + 2 * u) + b[1] * u * u * (3 - 2 * u) + h * u * w * (w * a[2] - u * b[2]); };
  // corpo mole: cada valor é a média à volta deste instante, e umas partes chegam depois das outras (atraso em segundos)
  const ATRASO = { a: 0, ar: 0, p: .02, c: .045, m: .012, f: .03, u: .035, k: .02 }, VIZ = [-.12, -.09, -.06, -.03, 0, .03, .06], pesos = {};
  const peso = k => { if (pesos[k]) return pesos[k]; const n = k.replace(/[DE]?\d*$/, ''), dura = /^(p[DE]|m[DE]|g|s$)/.test(k), at = dura && n !== 'm' ? 0 : ATRASO[n] ?? 0, L = dura ? .016 : .027, w = VIZ.map(o => Math.exp(-(((o + at) / L) ** 2) / 2)).map(x => x < .004 ? 0 : x), s = w.reduce((a, b) => a + b); return pesos[k] = w.map(x => x / s); };
  const pose = (K, T) => { const r = {}; for (const k in K) { const w = peso(k); let s = 0; for (let i = 0; i < 7; i++) if (w[i]) s += w[i] * le(K[k], T + VIZ[i]); r[k] = s; } return r; };
  const cP = curvas(POSES), FIM = TP.fim;
  // de onde salta: do chão da loja, atrás da base, para cima dela
  const RAIZ = [-53, -84, -29]; // z onde aterra, z de onde sai, altura de onde sai
  const raiz = T => { const u = lim((T - J) / (H - J)); return [mis(RAIZ[2], 0, u) + 4 * 74 * u * (1 - u), mis(RAIZ[1], RAIZ[0], u)]; };

  /* ---------- pôr a pose no esqueleto ---------- */
  const eu = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new V(), v2 = new V(), QS = new THREE.Quaternion();
  function veste(b, P, T, dt, ry0, rz0, mapa, gira) {
    const O = b.O, a = O.anca, B = O.peito, C = O.cabeca, { mao, pe, rel, articula } = Figura.kit, g = (n, m = 3) => { const r = []; for (let i = 0; i < m; i++) r.push(P[n + i]); return r; };
    b.giro.position.set(0, 0, 0); b.giro.rotation.set(0, b.ry, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); const est = P.est || 0; b.tr.scale.set(1 / Math.sqrt(1 + est), 1 + est, 1 / Math.sqrt(1 + est));
    a.position.set(P.a0, P.a1 + ry0, P.a2 + rz0); a.rotation.set(P.ar0, P.ar1, P.ar2); B.rotation.set(P.p0, P.p1, P.p2); const res = 1 + (P.res || 0); B.scale.set(res, 1 + (res - 1) * .3, res); rel(a); rel(B, a);
    // mão do martelo: no peito, no chão, ou a passar de um para o outro sem corte
    { const w = 1 - lim(P.s); let m = g('mD'), f = g('fD'), u = g('uD'), k = g('kD'); if (w > .002) { const e = B.rel, d3 = d => v1.set(...d).normalize().transformDirection(e).toArray(), j = (x, y) => x.map((v, i) => mis(v, y[i], w)); const r = g('gD'); r[1] += ry0; r[2] += rz0; m = j(v1.set(...m).applyMatrix4(e).toArray(), r); f = j(d3(f), g('gf')); u = j(d3(u), g('gu')); k = j(d3(k), g('gk')); mao(O, -1, m, f, u, k, true); } else mao(O, -1, m, f, u, k, false); }
    mao(O, 1, g('mE'), g('fE'), g('uE'), g('kE'), false);
    for (const L of [-1, 1]) { const p = g('p' + (L < 0 ? 'D' : 'E'), 5); p[1] += ry0; p[2] += rz0; pe(O, L, ...p); }
    q1.copy(a.quaternion).multiply(B.quaternion).invert(); C.quaternion.copy(q1).multiply(q2.setFromEuler(eu.set(P.c0, P.c1, P.c2, 'YXZ'))); C.position.y = C.p0.y + 1.5; C.scale.set(1, 1, 1);
    O.martelo.position.copy(O.martelo.p0); O.martelo.position.y += P.de; O.martelo.scale.setScalar(1);
    // capacete, bolsas: ficam para trás e balançam
    const m = b.molaZ ||= { y: 0, v: 0, ant: null, x: 0, vx: 0, ax: 0 }, y = a.position.y, x = P.p2 + P.ar2 + P.c1 * .3, d = Math.min(dt, .05); if (m.ant === null || dt > .2) { m.y = m.v = m.x = m.vx = 0; } else { const n = Math.max(1, Math.ceil(d / .009)), h = d / n; m.v += (m.ant - y) * 9; m.vx += (m.ax - x) * 14; for (let i = 0; i < n; i++) { m.v += (-m.y * 420 - m.v * 13) * h; m.y += m.v * h; m.vx += (-m.x * 210 - m.vx * 9) * h; m.x += m.vx * h; } } m.ant = y; m.ax = x;
    const o = Math.max(-1.2, Math.min(5.5, m.y * 1.4)), bx = Math.max(-.3, Math.min(.3, m.x)); O.capacete.position.y = O.capacete.p0.y + 1 + Math.max(0, o); O.capacete.rotation.set(-.1 - o * .018, 0, bx * .22); O.bolsaD.rotation.set(-o * .09, 0, bx * .7 - o * .05); O.bolsaE.rotation.set(-o * .09, 0, bx * .7 + o * .05);
    O.planta.scale.setScalar(Math.max(.01, mapa));  articula(O, T); O.planta.rotation.set(0, 0, -gira - o * .02);
    for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1; O['palp' + l].scale.setScalar(P.ol > .45 ? 1 : .01); O['sob' + l].position.y = O['sob' + l].p0.y - P.ra * 1.6 + P.ri * 3; O['sob' + l].rotation.z = L * (P.ra * .1 - P.ri * .34); } O.boca.scale.set(1 + P.ra * .2 + P.ri * .16, 1 + P.ra * .35 + P.ri * .2, 1);
  }
  // o mapa sai do bolso já agarrado e dá duas voltas nos dedos: arranca com o pulso, corre solto, e é apanhado
  const cG = curvas([[G0, { g: 0 }], [G0 + .14, { g: .5 }], [G1 - .3, { g: 9.6 }], [G1 - .04, { g: 12.72 }], [G1 + .1, { g: 12.5 }], [G1 + .22, { g: 12.5664 }]]).g, mapaK = T => T < B ? .01 : S2(B + .1, B + .3, T);

  /* ---------- muro, tijolos e mapa ----------  medidas do palco: a base tem o topo a TOPO e raio RB */
  const TOPO = 27, RB = 63, MURO = { z: 34, larg: 86, nx: 5, filas: 7, h: 10.1, d: 13 }, HIT = [-9, 15], VERM = ['#d9533c', '#c8452f', '#e0654a', '#bb3f2c'];
  function tijolosDe() {
    const L = [], w = MURO.larg / MURO.nx; for (let l = 0; l < MURO.filas; l++) { const imp = l % 2; for (let c = 0; c < MURO.nx + imp; c++) { const meio = imp && (c === 0 || c === MURO.nx), i = L.length, x = imp ? c === 0 ? -MURO.larg / 2 + w / 4 : c === MURO.nx ? MURO.larg / 2 - w / 4 : -MURO.larg / 2 + c * w : -MURO.larg / 2 + (c + .5) * w; L.push({ x, y: TOPO + 1 + (l + .5) * MURO.h, w: meio ? w / 2 : w, l, cor: l === MURO.filas - 1 ? c % 2 ? '#ffd21f' : '#3a3350' : VERM[acaso(i * 3 + 7) * 4 | 0] }); } } return L;
  }
  // corpos rígidos simples: caixas com cantos que batem no chão e na base, e que se afastam umas das outras. Passo fixo, por isso sai sempre igual
  const PASSO = 1 / 120, GRAV = 900, cant = new V(), vr = new V(), im = new V(), dq = new THREE.Quaternion();
  function solta(k) { // parte o tijolo do muro com a velocidade que o golpe lhe dá: o centro sai disparado, as pontas tombam
    const i = k.i, r = n => acaso(i * 7 + n), cx = (k.x + 6) / 46, perto = Math.exp(-cx * cx * 2.2), baixo = 1 - k.l / MURO.filas; k.solto = true;
    k.v.set((k.x + 6) * (2.2 + 2.6 * r(1)) + (r(2) - .5) * 90, 70 + 200 * perto * (.45 + r(3)) + 60 * baixo * r(4), 70 + 250 * perto * (.35 + r(5) * .9) + 60 * r(6)); if (i % 17 === 5) k.v.z += 170;
    k.o.set((3 + 9 * r(7)) * (.4 + perto), (r(8) - .5) * 12, (r(9) - .5) * 10 - cx * 2.5);
  }
  function passoFis(D, t) {
    const h = PASSO, L = D.corpos;
    for (const k of L) { if (!k.solto) { if (t >= k.t) solta(k); else continue; } if (k.dorme > .35) continue; k.v.y -= GRAV * h; k.p.addScaledVector(k.v, h); const w = k.o.length(); if (w > 1e-4) k.q.premultiply(dq.setFromAxisAngle(vr.copy(k.o).divideScalar(w), w * h)).normalize(); k.toca = 0; }
    for (let i = 0; i < L.length; i++) { const a = L[i]; if (!a.solto) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (!b.solto || a.dorme > .35 && b.dorme > .35) continue; const R = a.r + b.r, x = a.p.x - b.p.x, y = a.p.y - b.p.y, z = a.p.z - b.p.z, d2 = x * x + y * y + z * z; if (d2 >= R * R || d2 < 1e-4) continue; const d = Math.sqrt(d2), f = (R - d) * 16 * h / d; if (a.dorme <= .35) { a.v.x += x * f * 1.6; a.v.y += y * f; a.v.z += z * f * 1.6; } if (b.dorme <= .35) { b.v.x -= x * f * 1.6; b.v.y -= y * f; b.v.z -= z * f * 1.6; } } }
    for (const k of L) {
      if (!k.solto || k.dorme > .35) continue; const M = 1 / k.m; let fundo = 0;
      for (let c = 0; c < 8; c++) { cant.set(c & 1 ? k.h.x : -k.h.x, c & 2 ? k.h.y : -k.h.y, c & 4 ? k.h.z : -k.h.z).applyQuaternion(k.q); const wx = k.p.x + cant.x, wz = k.p.z + cant.z, wy = k.p.y + cant.y, r = Math.hypot(wx, wz), ch = r < RB && wy > TOPO - 12 ? TOPO : 0, pen = ch - wy; if (pen <= 0) continue;
        k.toca = ch ? 2 : 1; fundo = Math.max(fundo, pen); vr.crossVectors(k.o, cant).add(k.v); if (vr.y < 0) { // impulso no canto: trava a queda, devolve um pouco, e atrito
          const I = k.inv, e = vr.y < -60 ? .24 : 0, kn = M + I * (cant.x * cant.x + cant.z * cant.z), jn = -(1 + e) * vr.y / kn; im.set(0, jn, 0); const vt = Math.hypot(vr.x, vr.z); if (vt > .01) { const kt = M + I * cant.lengthSq(), jt = Math.min(.55 * jn, vt / kt); im.x = -vr.x / vt * jt; im.z = -vr.z / vt * jt; } k.v.addScaledVector(im, M); k.o.addScaledVector(vr.crossVectors(cant, im), I); } }
      if (fundo > 0) k.p.y += fundo * .5;
      const r = Math.hypot(k.p.x, k.p.z); if (k.p.y < TOPO - 4 && r < RB + k.r * .7 && r > 1) { const e = (RB + k.r * .7 - r); k.p.x += k.p.x / r * e * .3; k.p.z += k.p.z / r * e * .3; } // não entra pela base dentro
      if (k.toca === 2) { k.v.x += k.p.x / (r + 1) * 420 * h; k.v.z += (k.p.z / (r + 1) * 420 + 60) * h; } // em cima da base escorregam para fora: ele vai passar por ali
      const at = k.toca ? .985 : .999; k.o.multiplyScalar(k.toca ? .975 : .998); k.v.x *= at; k.v.z *= at; if (k.toca === 1 && k.v.length() < 14 && k.o.length() < 1.1) k.dorme += h; else k.dorme = 0;
    }
  }
  function folha() { // o mesmo mapa azul do super dele, com o muro desenhado a branco
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#2f62d6'; x.fillRect(0, 0, 512, 160); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 512; i += 26) { x.moveTo(i, 0); x.lineTo(i, 160); if (i < 160) { x.moveTo(0, i); x.lineTo(512, i); } } x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 144); x.lineWidth = 4; for (let r = 0; r < 4; r++) { x.strokeRect(40, 26 + r * 27, 432, 27); x.beginPath(); for (let i = 0; i < 9; i++) { const u = 40 + (i + (r % 2 ? .5 : 0)) * 48; x.moveTo(u, 26 + r * 27); x.lineTo(u, 53 + r * 27); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const MP = { m: 51, d: 32, z: 34, r: 4.4, rasgo: -6 }; // meia largura, fundura, sítio, raio dos rolos, onde se rasga

  /* ---------- a racha ---------- */
  // fitas escuras em ziguezague que abrem a partir do sítio da pancada: a principal corre até ao muro e à borda, as outras abrem em estrela
  const VEL = 430; // rapidez a que a racha corre
  function linhas() {
    const R = [], faz = (x, z, a, comp, larg, s0, sem, alvo) => { const P = [[x, z]], n = Math.ceil(comp / 5.5); let d = a; for (let i = 1; i <= n; i++) { const zig = (i % 2 ? 1 : -1) * (.35 + acaso(sem + i) * .5), q = d + zig; x += Math.sin(q) * comp / n; z += Math.cos(q) * comp / n; if (alvo) d = mis(d, alvo, .1); if (Math.hypot(x, z) > RB - 3.6) { const e = (RB - 3.6) / Math.hypot(x, z); P.push([x * e, z * e]); break; } P.push([x, z]); } R.push({ P, larg, s0 }); return P; };
    const T = faz(HIT[0], HIT[1], .12, 60, 6.6, 0, 3); faz(HIT[0], HIT[1], 3.0, 26, 2.2, 0, 21); faz(HIT[0], HIT[1], 1.45, 62, 4.0, 0, 33); faz(HIT[0], HIT[1], -1.5, 48, 3.8, 0, 47); faz(HIT[0], HIT[1], 2.25, 40, 1.9, 0, 59); faz(HIT[0], HIT[1], -2.4, 34, 1.8, 0, 71); faz(HIT[0], HIT[1], .8, 54, 3.4, 0, 83); faz(HIT[0], HIT[1], -.72, 52, 3.4, 0, 97);
    [[2, .95, 26], [3, -.9, 24], [5, .8, 18], [6, -1, 16]].forEach(([i, a, c], k) => T[i] && faz(...T[i], a, c, 1.7, i * 6, 110 + k * 13)); return R;
  }
  // no chão da loja, à volta da base, a racha continua para os lados; estas fecham-se todas
  function linhasChao() {
    const R = []; [[-1.25, 74, 6], [-.86, 92, 7], [-.38, 60, 6], [.42, 62, 6], [.92, 90, 7], [1.32, 76, 6], [-1.72, 56, 4.5], [1.78, 54, 4.5]].forEach(([a, comp, larg], j) => { let x = Math.sin(a) * 66, z = Math.cos(a) * 66; const P = [[x, z]], n = Math.ceil(comp / 8), L = { P, larg, s0: 62 }; for (let i = 1; i <= n; i++) { const q = a + (i % 2 ? 1 : -1) * (.3 + acaso(j * 31 + i) * .5); x += Math.sin(q) * comp / n; z += Math.cos(q) * comp / n; P.push([x, z]); if (i === 4) { const w = a + (j % 2 ? .8 : -.8), B = [[x, z]]; for (let m = 1; m < 5; m++) { const e = w + (m % 2 ? .5 : -.5); B.push([B[m - 1][0] + Math.sin(e) * 7, B[m - 1][1] + Math.cos(e) * 7]); } R.push({ P: B, larg: larg * .55, s0: 94 }); } } R.push(L); }); return R;
  }
  function racha(linhas, alto, some) {
    const pos = [], ex = [], I = []; for (const { P, larg, s0 } of linhas) { let s = s0; const T = P.length; P.forEach(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(T - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if (i) s += Math.hypot(x - a[0], z - a[1]); const w = larg * (i === T - 1 ? .0 : (1 - i / T) ** .55) * (.8 + .4 * acaso(i * 5 + larg * 9)), o = pos.length / 3; for (const q of [-1, 1]) { pos.push(x, 0, z); ex.push(nx * q * w, nz * q * w, s, q); } if (i < T - 1) I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ex', new THREE.Float32BufferAttribute(ex, 4)); g.setIndex(I); const gr = new THREE.Group(), U = { t: { value: -1 }, fecha: { value: 0 }, some: { value: some } };
    for (const [cor, extra, dz, y, borda] of [['#f3f7fb', .55, .5, .25, 0], ['#2a2542', 0, 0, .4, 1]]) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, c: { value: new THREE.Color(cor) }, e: { value: extra }, b: { value: borda } }, vertexShader: `attribute vec4 ex; uniform float t, e, fecha, some; varying float vL; varying float vK; void main() { float q = t - ex.z / ${VEL.toFixed(1)}, k = q <= 0. ? 0. : q < .09 ? 1.25 * sin(q / .09 * 1.5708) : 1. + .25 * exp(-(q - .09) * 9.); k *= 1. - some * fecha; vL = ex.w; vK = k; vec3 p = position; vec2 n = ex.xy; float l = length(n); p.xz += n * k + (l > 0. && k > 0. ? n / l * e * min(1., k) : vec2(0.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`, fragmentShader: 'uniform vec3 c; uniform float b; varying float vL, vK; void main() { if (vK <= .001) discard; gl_FragColor = vec4(mix(c, c * mix(1.7, .55, smoothstep(-1., .3, vL)), b), 1.);\n#include <colorspace_fragment>\n }' })); m.position.set(0, y, dz); m.frustumCulled = false; m.renderOrder = 1 + borda; gr.add(m); }
    gr.position.y = alto; gr.U = U; return gr;
  }
  // lajes que se levantam aos lados da racha, como no ataque dele
  function lajes() { const L = [], T = linhas(); T.forEach(({ P, larg, s0 }, n) => { let s = s0; for (let i = 1; i < P.length; i++) { const [x, z] = P[i], [a, b] = P[i - 1]; s += Math.hypot(x - a, z - b); if (n > 0 && i % 2 || n > 7 && i % 3) continue; for (const l of n ? [i % 4 < 2 ? 1 : -1] : [-1, 1]) { const j = L.length, dx = x - a, dz = z - b, c = Math.hypot(dx, dz) || 1, o = larg + 3.5 + acaso(j) * 3, X = x + dz / c * l * o, Z = z - dx / c * l * o; if (Math.hypot(X, Z) > RB - 9) continue; L.push({ x: X, z: Z, s, a: acaso(j + 9) * 6.3, ex: dz / c * l, ez: -dx / c * l, e: (n ? .27 : .38) + acaso(j + 5) * .15, alto: n ? .7 : 1 }); } } }); return L; }
  function lajesChao() { const L = []; linhasChao().forEach(({ P, larg, s0 }, n) => { let s = s0; for (let i = 1; i < P.length; i++) { const [x, z] = P[i], [a, b] = P[i - 1], dx = x - a, dz = z - b, c = Math.hypot(dx, dz) || 1; s += c; if (i % 3 === (n & 1)) continue; for (const l of larg > 4 && i % 3 === 2 ? [-1, 1] : [i % 2 ? 1 : -1]) { const j = L.length + 60, o = larg + 7 + acaso(j) * 4; L.push({ x: x + dz / c * l * o, z: z - dx / c * l * o, s, a: acaso(j + 9) * 6.3, ex: dz / c * l, ez: -dx / c * l, e: (.4 + acaso(j + 5) * .24) * (1 - .45 * i / P.length), alto: 1.25 }); } } }); return L; }

  const NP = 190;
  function nuvens() { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['cor', 4], ['tam', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(NP * n), n)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { esc: { value: 1 } }, vertexShader: 'attribute vec4 cor; attribute float tam; uniform float esc; varying vec4 c; void main() { c = cor; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = tam * esc / -q.z; }', fragmentShader: 'varying vec4 c; void main() { float r = length(gl_PointCoord - .5) * 2., a = 1. - smoothstep(.1, 1., r); if (a < .01) discard; gl_FragColor = vec4(c.rgb, c.a * a); }' })); m.frustumCulled = false; m.renderOrder = 6; const tv = new THREE.Vector2(); m.onBeforeRender = (R, c, cam) => { const v = R.getDrawingBufferSize(tv); m.material.uniforms.esc.value = v.y * cam.projectionMatrix.elements[5] * .5 * 2; }; return m; }

  function prepara(b) {
    const sc = b.parent, gr = new THREE.Group(), lote = (geo, n) => { const a = [novoMat(), LINHAF].map(m => { const i = new THREE.InstancedMesh(geo, m, n); i.count = 0; i.frustumCulled = false; gr.add(i); return i; }); a[0].castShadow = a[0].receiveShadow = true; return a; };
    const T = tijolosDe(), tij = lote(G3.tijolo(), T.length), cor = new THREE.Color(); T.forEach((k, i) => tij[0].setColorAt(i, cor.set(k.cor)));
    const corpos = T.map((k, i) => { const h = new V(k.w / 2 - .25, MURO.h / 2 - .2, MURO.d / 2), m = k.w > 12 ? 1 : .5; return { ...k, i, h, m, inv: 3 / (m * (h.x * h.x + h.y * h.y + h.z * h.z) * 1.15), r: (h.x + h.y + h.z) / 3 * 1.08, z: MURO.z + (acaso(i + 40) - .5) * .7, p: new V(), q: new THREE.Quaternion(), v: new V(), o: new V(), t: TP.rebenta + Math.abs(k.x + 6) / 520 + k.l * .006 }; });
    // os dois rolos do mapa também voam
    const rolos = [-1, 1].map((l, i) => { const h = new V(MP.r, MP.r, MP.d / 2 + 1), k = { x: l * MP.m, y: TOPO + 1.4 + MP.r, z: MP.z, i: 300 + i, l: 0, rolo: true, h, m: .3, inv: 3 / (.3 * h.lengthSq() * 1.1), r: 7, p: new V(), q: new THREE.Quaternion(), v: new V(), o: new V(), t: TP.rebenta + .13 }; k.malha = new Obra().add(cil(MP.r, MP.r, MP.d + 2, 16), '#3f73e8', 0, 0, 0, { r: [1.5708, 0, 0], ao: .15 }).add(cil(MP.r * .62, MP.r * .62, MP.d + 2.4, 12), '#23479e', 0, 0, 0, { r: [1.5708, 0, 0], ao: 0, linha: false }).malha(MAT, LINHAF); gr.add(k.malha); return k; });
    const tex = folha(), papel = [-1, 1].map(l => { const g = new THREE.PlaneGeometry(1, 1, 14, 1), u = g.attributes.uv, r = (MP.rasgo + MP.m) / (2 * MP.m); for (let i = 0; i < u.count; i++) { const k = u.getX(i); u.setX(i, l < 0 ? r * (1 - k) : r + (1 - r) * k); } const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; gr.add(m); return m; });
    const pedra = new Obra().add(ovo(26, 17, 24, 2.2), '#8b83a8', 0, -1, 0, { ao: .3 }).add(ovo(23, 9, 21, 2.2), '#ccd6e0', 0, 5, 0, { ao: 0, linha: false }).geo(), L = lajes(), laj = lote(pedra, L.length + 40), rc = racha(linhas(), TOPO, .52), LC = lajesChao(), lajC = lote(G3.pedra(1), LC.length), rch = racha(linhasChao(), 3.2, 1), pos = nuvens(); gr.add(rc, rch, pos); sc.add(gr);
    return b.entradaZ = { sc, gr, tij, corpos: [...corpos, ...rolos], nT: corpos.length, rolos, papel, tex, L, laj, LC, lajC, pedra, rc, rch, pos, relog: -1, o: new THREE.Object3D(), solto: 0 };
  }
  function repoe(D) { for (const k of D.corpos) { k.p.set(k.x, k.y, k.z); k.q.identity(); k.v.set(0, 0, 0); k.o.set(0, 0, 0); k.solto = false; k.dorme = 0; } D.relog = 0; D.quieto = false; }

  function efeitos(D, T) {
    if (D.relog < 0 || T < D.relog - .05) repoe(D); let n = 0; if (T > TP.rebenta - .02) { if (D.relog < TP.rebenta - .05) D.relog = TP.rebenta - .05; while (D.relog < T && n++ < 1500) { D.relog += PASSO; passoFis(D, D.relog); } }
    const o = D.o, ob = (l, i) => { o.updateMatrix(); for (const m of l) m.setMatrixAt(i, o.matrix); };
    // antes de rebentar, o muro estremece e faz barriga por onde a racha entrou
    const tm = T - TP.muro, inc = S(tm / (TP.rebenta - TP.muro + .06)), pulo = T > H && T < TP.muro + .1 ? Math.sin(lim((T - H) / .1) * Math.PI) * 1.6 : 0;
    for (let i = 0; i < D.nT; i++) { const k = D.corpos[i]; o.position.copy(k.p); o.quaternion.copy(k.q); if (!k.solto) { const g = Math.exp(-(((k.x + 6) / 24) ** 2) - (((k.l - 2) / 3.6) ** 2)); o.position.z += inc * 9 * g; o.position.y += pulo * (.4 + k.l * .1) + inc * 3.5 * g * acaso(i); o.position.x += inc * Math.sign(k.x + 6) * 2.5 * g; o.rotation.set(inc * g * (acaso(i + 3) - .3) * .5, 0, inc * g * (acaso(i + 8) - .5) * .35); if (inc > 0) k.p.copy(o.position), k.q.copy(o.quaternion), k.bar = true; else k.bar = false; if (k.bar) { k.p.set(k.x, k.y, k.z); k.q.identity(); if (T + PASSO * 2 >= k.t) { k.p.copy(o.position); k.q.copy(o.quaternion); } } } o.scale.set(k.w / 26.9, MURO.h / 14.7, MURO.d / 27); ob(D.tij, i); }
    for (const m of D.tij) { m.count = D.nT; m.instanceMatrix.needsUpdate = true; }
    // mapa: rasga-se a meio, cada metade enrola-se de repente para o seu rolo, e os rolos voam
    const rs = T - TP.muro - .04; D.papel.forEach((m, j) => { const l = j ? 1 : -1, R = D.rolos[j], enr = S(rs / .2), comp = (MP.m - l * MP.rasgo) * (1 - enr); m.visible = comp > 1; R.malha.position.copy(R.p); R.malha.quaternion.copy(R.q); R.malha.position.y += pulo * .5; R.malha.scale.setScalar(1 + enr * .22); if (!m.visible) return; const A = m.geometry.attributes.position, nx = 15; let x = R.p.x, y = R.p.y - MP.r + .5 + pulo * .3; const sob = sino(rs, 0, .06, .12, .3); for (let i = nx - 1; i >= 0; i--) { const v = (nx - 1 - i) / (nx - 1), q = sob * 1.5 * v ** 1.5; const K = l < 0 ? nx - 1 - i : i; void K; for (let f = 0; f < 2; f++) A.setXYZ(f * nx + i, x, y + (f ? 4.2 * Math.exp(-((x / 12) ** 4)) : 0), R.p.z + (f ? 1 : -1) * MP.d / 2); const d = comp / (nx - 1); x -= l * Math.cos(q) * d; y += Math.sin(q) * d; } A.needsUpdate = true; m.geometry.computeVertexNormals(); });
    // racha e lajes: levantam-se à passagem da onda e, quando ele vem a andar, assentam quase rentes ao chão
    const fecha = S2(TP.puxa - .1, TP.anda + .25, T); D.rc.U.t.value = T - H; D.rc.U.fecha.value = fecha; D.rc.visible = T > H; D.rch.U.t.value = T - H; D.rch.U.fecha.value = fecha; D.rch.visible = T > H && fecha < .995; let c = 0;
    const laje = (lj, y0) => (k, i) => { const q = T - H - k.s / VEL - .02; if (q <= 0) return; const s = q < .1 ? 1.2 * Math.sin(q / .1 * 1.5708) : 1 + .2 * Math.exp(-(q - .1) * 12) * Math.cos((q - .1) * 26), v = s * (1 - fecha), w = lim(q / .06) * (1 - fecha); if (w < .02) return; const inq = .6 * v; o.position.set(k.x + k.ex * v * 1.5, y0 + v * 7.5 * k.alto - 2 * fecha, k.z + k.ez * v * 1.5); o.rotation.set(-inq * k.ez * -1, 0, -inq * k.ex); o.rotateY(k.a); o.scale.setScalar(k.e * (.4 + .6 * w)); ob(lj, c++); };
    D.LC.forEach(laje(D.lajC, -3)); for (const m of D.lajC) { m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true; } c = 0; D.L.forEach(laje(D.laj, TOPO - 4));
    // lascas de chão que saltam da pancada
    for (let i = 0; i < 26; i++) { const q = T - H - .01 - acaso(i) * .03 - (i > 13 ? .2 : 0), dur = .75 + acaso(i + 4) * .4; if (q <= 0 || q > dur) continue; const a = i > 13 ? (i - 19.5) * .22 : i * 2.4, v = 40 + acaso(i + 2) * 70, vy = 150 + 170 * acaso(i + 6), z0 = i > 13 ? 44 : HIT[1] - 6; o.position.set(HIT[0] + Math.sin(a) * v * q, Math.max(TOPO - 6, TOPO + vy * q - 450 * q * q), i > 13 ? z0 + Math.cos(a) * v * q : Math.min(T < TP.rebenta ? 20 : 99, z0 + Math.cos(a) * v * q)); o.rotation.set(q * 9 + i, i, q * 7); o.scale.setScalar((.09 + .13 * acaso(i + 8)) * (1 - S((q / dur - .7) / .3))); ob(D.laj, c++); }
    for (const m of D.laj) { m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true; }
    // pó
    const A = D.pos.geometry.attributes; let p = 0; const poe = (x, y, z, s, r, g, a, op) => { if (op < .004 || p >= NP) return; A.position.setXYZ(p, x, y, z); A.cor.setXYZW(p, r, g, a, op); A.tam.setX(p++, s); };
    for (let i = 0; i < 26; i++) { const q = T - H - acaso(i * 3) * .03, dur = .7 + .5 * acaso(i * 5), k = q / dur; if (k <= 0 || k >= 1) continue; const a = i / 26 * 6.2832 + acaso(i), d = 8 + sai(k) * (40 + 26 * acaso(i * 7)); poe(HIT[0] + Math.sin(a) * d, TOPO + 3 + 10 * sai(k) * acaso(i * 11), HIT[1] + Math.cos(a) * d * .8, 14 + 26 * sai(k), .90, .91, .94, .42 * S(k * 9) * (1 - k) ** 1.5); }
    for (let i = 0; i < 74; i++) { const q = T - TP.rebenta - acaso(i * 3) * .1, dur = .45 + .55 * acaso(i * 5), k = q / dur; if (k <= 0 || k >= 1) continue; const x0 = (acaso(i * 7) - .5) * MURO.larg, y0 = TOPO + 6 + acaso(i * 9) * 62, e = sai(k), cla = acaso(i * 13); poe(x0 * (1 + e * .9) + (acaso(i) - .5) * 26 * e, y0 + e * 16 - k * k * 14 * (1 - acaso(i * 2)), MURO.z + 4 + e * (16 + 62 * acaso(i * 11)), 20 + 40 * e, mis(.86, .95, cla), mis(.62, .85, cla), mis(.54, .77, cla), .24 * S(k * 10) * (1 - k) ** 2); }
    for (let j = 0; j < 3; j++) { const at = TP.anda + [.27, .53, .8][j], x = [-16, 15, -16][j], z = [-17, -6, -4][j]; for (let i = 0; i < 6; i++) { const k = (T - at + .02) / (.4 + .2 * acaso(i + j * 7)); if (k <= 0 || k >= 1) continue; const a = i / 6 * 6.28 + j; poe(x + Math.sin(a) * (6 + 11 * sai(k)), TOPO + 2 + 3 * k, z + Math.cos(a) * (6 + 9 * sai(k)), 6 + 9 * sai(k), .92, .92, .95, .26 * S(k * 8) * (1 - k)); } }
    D.pos.geometry.setDrawRange(0, p); D.pos.visible = p > 0; if (p) for (const k in A) A[k].needsUpdate = true;
    if ((D.pronto ||= 0) < 2) { D.pronto++; o.position.set(0, -50, 0); o.scale.setScalar(.001); for (const l of [D.laj, D.lajC]) { ob(l, 0); for (const m of l) { m.count = 1; m.visible = true; m.instanceMatrix.needsUpdate = true; } } D.rc.visible = D.rch.visible = D.pos.visible = true; D.pos.geometry.setDrawRange(0, 1); } // prepara logo tudo na placa gráfica, para a pancada não engasgar
  }

  // Parado: martelo ao ombro e mapa na mão. Respira, ajeita o martelo, olha em volta e volta a rodar o mapa (ciclo de 14 s)
  const VIDA = [
    [0, { ...PARADO }],
    [2.0, { c: [-.05, .16, .03], a: [1.4, 26.7, 45.5] }],
    [3.3, { c: [-.04, .2, .02], a: [1.2, 26.7, 45.5] }],
    [4.3, { c: [-.02, -.3, .07], a: [-1.2, 26.7, 45.5], ar: [-.03, .0, -.03], p: [-.02, -.06, .03], ri: .3 }],
    [5.6, { c: [-.03, -.32, .07], a: [-1.4, 26.6, 45.5] }],
    // ajeita o martelo: joelhos, um solavanco, e volta a assentar
    [6.3, { ...PARADO, a: [.5, 24.9, 45.5], ar: [.04, .03, .0], p: [.05, -.05, -.02], c: [.05, -.14, .04], ri: .4 }],
    [6.52, { a: [1.2, 28, 45.5], ar: [-.04, .05, .03], p: [-.06, -.04, -.03], c: [-.06, -.12, .06], mD: [-34, 9, 22], uD: [-.4, .78, -.48] }],
    [6.7, { ...PARADO, a: [2, 25.6, 45.5], p: [.03, -.04, -.06], c: [.03, -.08, .05], mD: [-33, -1, 20] }],
    [7.1, { ...PARADO, ri: .7 }],
    [8.9, { ...PARADO, c: [.06, .2, .02] }],
    [9.5, { mE: [40, 13, 16], fE: [.5, .1, .85], uE: [.2, 1, .15], c: [.12, .54, .04], p: [-.03, .0, -.02], ri: .8 }],
    [10.3, { mE: [40, 13, 16], c: [.12, .52, .04] }],
    [10.7, { mE: [38, 6, 15], uE: [.27, 1, .25], c: [.06, .25, .02] }],
    [11.4, { ...PARADO, ri: .8 }],
    [14, { ...PARADO }],
  ], cV = curvas(VIDA), cR = curvas([[9.42, { g: 0 }], [9.56, { g: .5 }], [10.1, { g: 9.6 }], [10.36, { g: 12.72 }], [10.5, { g: 12.5 }], [10.62, { g: 12.5664 }]]).g;
  function parado(D, b, t, dt, ataca) {
    D.solto = lim(D.solto + dt / (ataca ? .11 : -.42)); const w = S(D.solto), v = S(t / 1.2), c = t % 14; if (w >= 1) { b.O.martelo.position.copy(b.O.martelo.p0); return; }
    const ossos = D.ossos ||= [b.giro, b.tr, ...Object.values(b.O)].filter(o => o?.isObject3D); b.O.martelo.position.copy(b.O.martelo.p0); const jogo = w > 0 ? ossos.map(o => [o.position.clone(), o.quaternion.clone(), o.scale.clone()]) : null;
    const P = pose(cV, c), r = Math.sin(t * 1.9) * v; P.res = .014 * r; P.a1 += .25 * r; P.p0 -= .012 * r; P.mD1 += .35 * Math.sin(t * 1.9 - .4) * v; P.mE1 += .4 * Math.sin(t * 1.9 - .5) * v; P.c0 += .012 * Math.sin(t * 1.9 - .8) * v; P.a0 += .5 * Math.sin(t * .8) * v; P.ol = Math.max(P.ol, sino(t % 3.4, 2.9, 2.96, 3, 3.1));
    veste(b, P, FIM, dt, 0, RAIZ[0], 1, le(cR, c)); if (jogo) ossos.forEach((o, i) => { o.position.lerp(jogo[i][0], w); o.quaternion.slerp(jogo[i][1], w); o.scale.lerp(jogo[i][2], w); });
  }
  function entra(b, T, dt, ataca = false) {
    const D = b.entradaZ || prepara(b);
    if (T < FIM + .5 || !D.quieto) { efeitos(D, Math.min(T, FIM + 2)); if (T >= FIM + 2) D.quieto = true; }
    if (T >= FIM) { parado(D, b, T - FIM, dt, ataca); return; } D.solto = 0;
    // no instante da pancada o tempo prende um nada, para se sentir o peso
    const Tc = T < H + .012 ? T : T < H + .06 ? H + .012 : H + .012 + (T - H - .06) * 1 + .048 * S2(H + .06, H + .5, T), P = pose(cP, Tc), [y, z] = raiz(T);
    P.est = -.05 * sino(T, TP.agacha, J - .06, J - .03, J + .04) + .07 * sino(T, J - .02, J + .07, J + .12, J + .3) - .085 * sino(T, H - .02, H + .05, H + .1, H + .3) - .03 * sino(T, O1 - .02, O1 + .09, O1 + .12, O1 + .36);
    const tr = Math.exp(-Math.max(0, T - H) * 11) * (T > H ? 1 : 0); P.p1 += Math.sin(T * 92) * .03 * tr; P.mE1 += Math.sin(T * 80) * 1.6 * tr; const cans = sino(T, H + .3, H + .6, X - .2, X); P.res = .022 * Math.sin((T - H) * 7) * cans + .018 * sino(T, O1 + .15, O1 + .45, O1 + .6, FIM); P.a1 += .5 * Math.sin((T - H) * 7) * cans; P.ol = Math.max(P.ol, sino(T, 2.98, 3.03, 3.06, 3.14), sino(T, 4.46, 4.51, 4.54, 4.62));
    veste(b, P, T, dt, y, z, mapaK(T), le(cG, T));
  }
  const CAM = curvas([[0, { q: 1, h: 48, x: 0 }], [J, { q: .96, h: 40, x: 0 }], [J + .34, { q: 1.02, h: 34, x: 0 }], [H, { q: .95, h: 40, x: 0 }], [TP.rebenta + .16, { q: .98, h: 38, x: 0 }], [TP.olha + .08, { q: .8, h: 24, x: 0 }], [TP.puxa, { q: .78, h: 20, x: 0 }], [TP.anda + .4, { q: .85, h: 6, x: 0 }], [B, { q: .78, h: 2, x: 5 }], [G1 - .2, { q: .75, h: 0, x: 7 }], [L0 + .2, { q: .84, h: 0, x: -3 }], [O1 + .1, { q: .84, h: 0, x: -4 }], [FIM - .05, { q: 1, h: 0, x: 0 }]]);
  function camara(T) {
    if (T >= FIM) return { perto: 1, x: 0, y: 0, treme: 0, alto: 0 }; const f = (t0, a, k) => T > t0 ? a * Math.exp(-(T - t0) * k) : 0, tr = f(H, 3.2, 9) + f(TP.rebenta, 3.4, 6) + f(O1, .7, 11);
    return { perto: le(CAM.q, T), x: le(CAM.x, T) + Math.sin(T * 71) * tr * .6, y: 0, alto: le(CAM.h, T), treme: Math.cos(T * 83) * tr * .8 - f(O1, 1.6, 9) * Math.cos((T - O1) * 26) - f(H, 4, 9) * Math.cos((T - H) * 30) };
  }
  const larga = b => { const D = b.entradaZ; if (!D) return; D.sc.remove(D.gr); D.tij[0].material.dispose(); D.laj[0].material.dispose(); D.lajC[0].material.dispose(); D.pedra.dispose(); D.tex.dispose(); for (const o of [...D.papel, ...D.rc.children, ...D.rch.children, D.pos]) { o.geometry.dispose(); o.material.dispose(); } for (const r of D.rolos) r.malha.geometry.dispose(); for (const m of [...D.tij, ...D.laj, ...D.lajC]) m.dispose(); b.entradaZ = null; };
  return { entra, larga, camara, FIM, TEMPOS: TP };
})();
