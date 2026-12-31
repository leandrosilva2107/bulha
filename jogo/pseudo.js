// ENTRADA DO PSEUDO no ecrã inicial: anoitece e aparece a lua cheia; o lobisomem vem a saltar do fundo, cai em quatro patas, ruge, volta a ser o Pseudo ainda em quatro patas, levanta-se, põe uma mão na anca e fica a olhar para as unhas da outra.
// Só o ecrã inicial. Uso: a cada imagem, depois de animaBoneco, chamar Pseudo.entra(b, T, dt, cor, ataca, cinto), com T = segundos desde que ele apareceu. Medidas nas unidades do corpo (cerca de 100 de altura).
const Pseudo = (() => {
  /* ---------- os tempos todos, em segundos ---------- */
  const TP = {
    noite: [.05, .95],      // escurece e a lua acende-se
    salta: 1.05,            // sai do escuro, lá do fundo
    maos: 2.05,             // as mãos tocam na base; o peito cede
    pes: 2.17,              // pousam os pés
    puxa: 3.0,              // enche o peito e recua, a ganhar força
    ruge: [3.52, 5.0],      // rugido: vento e tremor
    muda: [5.55, 8.15],     // o corpo muda de forma, do rabo até à cara, e fica o Pseudo na mesma posição
    ergue: 8.75,            // começa a levantar-se
    mostra: 10.7,           // passa o peso para uma perna, mão na anca, e levanta a outra para ver as unhas
    fim: 13.0,
  };
  const V = THREE.Vector3, lim = k => Math.max(0, Math.min(1, k)), S = k => { k = lim(k); return k * k * (3 - 2 * k); }, S2 = (a, b, t) => S((t - a) / (b - a)), sai = k => 1 - (1 - lim(k)) ** 3, mis = (a, b, k) => a + (b - a) * k, sino = (t, a, b, c, d) => S2(a, b, t) * (1 - S2(c, d, t));
  const acaso = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- poses ----------
     Tudo no espaço do corpo: a = anca [x, y, z], ar = inclinação da anca, p = do peito, c = para onde olha a cabeça (em relação ao chão: x + baixa, y + para a esquerda dele), g = queixo
     mD, mE = pulso [x, y, z]; fD = para onde apontam os dedos; uD = costas da mão; kD = para onde sai o cotovelo; pD, pE = tornozelo [x, y, z, calcanhar, vira]
     j = joelhos de quatro patas (1) ou de pé (0); d = dedos fechados; o = orelhas para trás; r = rabo; ra = zangado; ol = olhos fechados
     Cada pose só diz o que muda; o resto fica como na anterior. Entre poses o movimento não pára: só abranda onde muda de sentido */
  const par = (n, f) => ({ [n + 'D']: f(-1), [n + 'E']: f(1) });
  const PATA = { ...par('f', L => [L * .08, -.08, 1]), ...par('u', () => [0, 1, .15]), ...par('k', L => [L * .5, .2, -1]) };
  const M = TP.maos, R0 = TP.ruge[0], R1 = TP.ruge[1], X0 = TP.muda[0], X1 = TP.muda[1], G = TP.ergue, C = TP.mostra;
  const FERA = [
    [TP.salta, { a: [0, 42, -8], ar: [.95, 0, 0], p: [-.12, 0, 0], c: [-.05, 0, 0], g: .1, ...PATA, ...par('m', L => [L * 17, 56 + L * 3, 36]), ...par('p', L => [L * 10, 20, -44 + L * 3, 1.35, 0]), j: .8, d: .1, o: .6, r: -.6, ra: 1, ol: 0 }],
    [TP.salta + .42, { a: [0, 47, -5], ar: [1.02, 0, .06], p: [.06, .1, 0], c: [.04, 0, 0], g: .4, ...par('m', L => [L * 24, 58 + L * 5, 34]), ...par('f', L => [L * .2, -.35, 1]), ...par('p', L => [L * 13, 37, -30 + L * 5, 1.0, 0]), d: .05, r: -.35 }],
    [M - .16, { a: [0, 54, -15], ar: [1.36, 0, .02], p: [-.02, 0, 0], c: [.05, 0, 0], g: .2, ...par('m', L => [L * 14, 20 - L * 2, 22]), ...par('f', L => [L * .1, -.3, 1]), ...par('p', L => [L * 12, 36, -30, .95, 0]), r: -.5 }],
    [M, { a: [0, 49, -17], ar: [1.48, 0, 0], p: [.02, 0, 0], c: [.0, 0, 0], ...PATA, ...par('m', L => [L * 14, 10, 15]), ...par('p', L => [L * 12, 31, -26, .75, 0]) }],
    [TP.pes, { a: [0, 39, -20], ar: [1.44, 0, 0], p: [.08, 0, 0], c: [.05, 0, 0], ...par('p', L => [L * 12.5, 19, -31 + L * 2, .15, L * .1]), g: .12 }],
    [TP.pes + .15, { a: [0, 27, -24], ar: [1.26, 0, 0], p: [.24, 0, 0], c: [.34, 0, 0], r: .25, o: .8 }],
    [TP.pes + .5, { a: [0, 33.5, -25], ar: [1.31, 0, 0], p: [.12, 0, 0], c: [.16, 0, 0], r: -.05, o: .3, g: .1 }],
    [TP.puxa - .1, { a: [0, 32, -25], ar: [1.3, 0, 0], p: [.16, 0, 0], c: [.24, 0, 0] }],
    [R0 - .1, { a: [0, 30, -35], ar: [1.08, 0, 0], p: [.02, 0, 0], c: [-.42, -.12, 0], g: .16, o: .1, ra: .7, r: .1 }],
    [R0 + .13, { a: [0, 36, -20], ar: [1.32, 0, 0], p: [-.12, 0, 0], c: [-.46, -.36, 0], g: .98, o: 1, ra: 1, r: -.45 }],
    [R0 + .75, { a: [0, 35, -18], ar: [1.33, 0, 0], p: [-.16, 0, 0], c: [-.6, -.4, 0], g: 1.06 }],
    [R1 - .1, { a: [0, 34, -19], ar: [1.32, 0, 0], p: [-.08, 0, 0], c: [-.42, -.34, 0], g: .88, o: .9 }],
    [R1 + .4, { a: [0, 30, -24], ar: [1.29, 0, 0], p: [.18, 0, 0], c: [.36, 0, 0], g: .08, o: .4, ra: .2, r: .15 }],
    [X0 + .3, { a: [0, 27, -22], ar: [1.3, 0, 0], p: [.2, 0, 0], c: [.5, 0, 0], ol: 1, ra: 0, ...par('m', L => [L * 13, 10, 11]), ...par('p', L => [L * 11.5, 19, -30, .15, L * .1]) }],
    [X1, { a: [0, 27.5, -21], ar: [1.3, 0, 0], p: [.14, 0, 0], c: [.06, 0, 0], g: 0, o: .3 }],
  ];
  const DEPE = { ...par('f', L => [L * .3, -1, .35]), ...par('u', L => [L, .3, -.1]), ...par('k', L => [L * .6, -.1, -1]) };
  // mão esquerda pousada na anca, cotovelo para fora; direita à frente do peito, com os dedos dobrados, a ver as unhas
  const ANCA = { mE: [21.5, 55, -1.5], fE: [-.22, -.62, .76], uE: [1, .1, .2], kE: [1, 0, -.18], dE: .35 };
  const UNHAS = { a: [2.5, 42.8, -.8], ar: [-.02, .08, .06], p: [.02, -.09, -.09], c: [.20, -.38, .05], ...ANCA, mD: [-24.5, 51.5, 17], fD: [.10, 1, .34], uD: [-.5, -.25, .85], kD: [-.8, -1, -.3], g: 0, j: 0, o: 0, pD: [-15, 9, 6, 0, -.3], pE: [12, 9, -2, 0, .12], d: .85, ra: .1, r: .1, ol: .28 }, FIM_ = TP.fim;
  const GENTE = [
    [X0, { a: [0, 25.5, -21], ar: [1.32, 0, 0], p: [.34, 0, 0], c: [.6, 0, 0], g: 0, ...PATA, ...par('m', L => [L * 11.5, 9.5, 8]), ...par('p', L => [L * 10, 12.5, -27, .18, 0]), j: 1, d: .1, dE: .1, o: .5, r: .1, ra: 0, ol: 1 }],
    [X0 + .9, { a: [0, 25, -21.5], ar: [1.34, 0, 0], p: [.34, 0, 0], c: [.62, 0, 0] }],
    [X1 - .75, { a: [0, 27.5, -20.5], ar: [1.27, 0, 0], p: [.08, 0, 0], c: [-.02, .04, .04], o: .2, r: -.1 }],
    [X1, { a: [0, 27.5, -20.5], c: [-.04, 0, 0], ol: 1 }],
    [X1 + .3, { a: [0, 27, -21], ar: [1.28, 0, 0], p: [.14, 0, 0], c: [.06, 0, 0], ol: 0, o: 0, r: .05 }],
    [G - .1, { a: [0, 27, -21], ar: [1.27, 0, 0], p: [.14, 0, 0], c: [.08, 0, 0], ol: 0, o: 0 }],
    [G + 0.268, { a: [2.5, 28, -19], ar: [1.12, -.1, .04], p: [.2, .06, 0], c: [.2, 0, .03], pD: [-10, 18, -10, .55, 0], j: .7 }],
    [G + 0.512, { a: [1.5, 27, -13], ar: [.95, -.06, .03], p: [.26, .04, 0], c: [.3, 0, .02], pD: [-11, 9, 9, 0, -.05], mD: [-12, 13, 12], j: .4 }],
    [G + 0.878, { a: [.5, 28, -6], ar: [.62, 0, 0], p: [.26, .05, 0], c: [.22, 0, 0], mD: [-12.5, 29, 16], fD: [.1, -.5, 1], uD: [-.3, 1, .4], kD: [-1, .1, -.6], mE: [13, 12, 11], pE: [10.5, 13, -27, .8, .05], j: .1 }],
    [G + 1.22, { a: [-1.5, 35, -1], ar: [.5, .05, -.03], p: [.2, .04, 0], c: [.14, 0, -.02], mD: [-13, 31, 15], mE: [20, 33, 11], fE: [.2, -.9, .6], uE: [.9, .4, 0], kE: [.7, 0, -1], pE: [10.5, 14, -26, .95, .05], j: 0 }],
    [G + 1.525, { a: [-1.5, 41.5, 1], ar: [.2, .04, -.02], p: [.14, 0, 0], c: [.1, 0, 0], ...DEPE, mD: [-22, 45, 11], mE: [23, 46, 8], pE: [12, 15, -12, .6, .1] }],
    [G + 1.83, { a: [0, 43, -.5], ar: [.0, 0, 0], p: [-.02, 0, 0], c: [.02, 0, 0], ...par('m', L => [L * 24, 53, 5]), pE: [13, 9, -2, 0, .12], pD: [-13, 9, 3, 0, -.12], d: .4 }],
    [C - .1, { a: [0, 43.6, -1], ar: [-.05, 0, 0], p: [-.1, 0, 0], c: [-.05, .05, .03], ...par('m', L => [L * 25, 54, 2]), r: .1 }],
    // primeiro o peso, depois a mão da anca, e só então a outra: uma coisa puxa a seguinte
    [C + .35, { a: [1.6, 43.2, -.8], ar: [-.02, .04, .035], p: [-.03, -.03, -.05], c: [.05, .12, .02], mE: [29, 56, 6], fE: [.1, -1, .3], uE: [1, .3, 0], kE: [1, .1, -.7], mD: [-24, 53, 5], pD: [-14, 10.5, 4, .16, -.2] }],
    [C + .8, { a: [2.4, 42.9, -.8], ar: [-.02, .08, .06], p: [-.02, -.07, -.09], c: [.07, .04, .03], ...ANCA, mD: [-26, 50, 13], fD: [-.1, .1, 1], uD: [-.7, .7, .1], kD: [-.8, -1, -.3], pD: [-15, 9, 6, 0, -.3], d: .3 }],
    [C + 1.3, { ...UNHAS, a: [2.5, 42.8, -.8], c: [.17, -.36, .05] }],
    [FIM_, { ...UNHAS }],
  ];
  // yaw: vira-se um pouco de lado, para se ver o corpo, e endireita-se ao levantar. Cada mão e cada pé só roda enquanto está no ar
  const VIRA = .46, GIRO = { corpo: [G + 0.183, G + 1.769], pD: [G - .02, G + 0.512], pE: [G + 1.244, G + 1.83], mD: [G + 0.342, G + 0.854], mE: [G + 0.915, G + 1.342] };

  /* ---------- das poses às curvas ---------- */
  const chata = (o, r = {}) => { for (const k in o) if (Array.isArray(o[k])) o[k].forEach((v, i) => r[k + i] = v); else r[k] = o[k]; return r; };
  function curvas(P) { // para cada valor, a lista [tempo, valor, velocidade], com velocidades que nunca passam do ponto
    const K = {}; let u = {}; P.forEach(([t, o]) => { const n = chata(o); u = { ...u, ...n }; for (const k in u) (K[k] ||= []).push([t, u[k], 0]); });
    for (const k in K) { const q = K[k]; for (let i = 1; i < q.length - 1; i++) { const h = q[i][0] - q[i - 1][0], g = q[i + 1][0] - q[i][0], a = (q[i][1] - q[i - 1][1]) / h, b = (q[i + 1][1] - q[i][1]) / g; q[i][2] = a * b <= 0 ? 0 : 3 * (h + g) / ((2 * g + h) / a + (g + 2 * h) / b); } } return K;
  }
  const le = (q, t) => { const n = q.length - 1; if (t <= q[0][0]) return q[0][1]; if (t >= q[n][0]) return q[n][1]; let i = 1; while (t >= q[i][0]) i++; const A = q[i - 1], B = q[i], h = B[0] - A[0], u = (t - A[0]) / h, w = 1 - u; return A[1] * w * w * (1 + 2 * u) + B[1] * u * u * (3 - 2 * u) + h * u * w * (w * A[2] - u * B[2]); };
  // corpo mole: cada valor é a média à volta deste instante, e umas partes chegam depois das outras (atraso em segundos)
  const ATRASO = { a: 0, ar: 0, p: .022, c: .05, g: .02, m: .012, f: .035, u: .035, k: .02, p5: 0, d: .06, o: .07, r: .09 }, VIZ = [-.12, -.09, -.06, -.03, 0, .03, .06];
  const pesos = {}, peso = k => { const n = k.replace(/[DE]?\d*$/, ''), pe = /^p[DE]/.test(k), at = pe ? 0 : ATRASO[n] ?? 0, L = pe || /^m[DE]/.test(k) ? .018 : .03; if (!pesos[k]) { const w = VIZ.map(o => Math.exp(-(((o + at) / L) ** 2) / 2)), s = w.reduce((a, b) => a + b); pesos[k] = w.map(x => x / s); } return pesos[k]; };
  const pose = (K, T) => { const r = {}; for (const k in K) { const w = peso(k); let s = 0; for (let i = 0; i < 7; i++) if (w[i] > .001) s += w[i] * le(K[k], T + VIZ[i]); r[k] = s; } return r; };
  const cF = curvas(FERA), cG = curvas(GENTE);

  /* ---------- pôr a pose no esqueleto ---------- */
  const eu = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new V(), v2 = new V(), m1 = new THREE.Matrix4();
  function veste(b, P, T, gira) { // gira(membro) = quanto roda esse membro em relação ao corpo, para não escorregar
    const O = b.O, A = O.anca, B = O.peito, H = O.cabeca, fera = b.kind === 'lobis', { mao, pe, rel, articula } = Figura.kit;
    for (const n in O) if (O[n].isBone && O[n].p0) O[n].position.copy(O[n].p0); // a mudança de forma mexe no sítio dos ossos
    if (!fera) { O.cabeca.position.y -= 3.5 * P.j; O.cabeca.position.z += 6.5 * P.j; } // de gatas, a cabeça desce entre os ombros e o pescoço não se vê
    A.position.set(P.a0, P.a1, P.a2); A.rotation.set(P.ar0, P.ar1, P.ar2); B.position.copy(B.p0); B.rotation.set(P.p0, P.p1, P.p2); const res = 1 + (P.res || 0); B.scale.set(res, 1 + (res - 1) * .4, res); rel(A); rel(B, A);
    for (const L of [-1, 1]) { const l = L < 0 ? 'D' : 'E', g = n => [P[n + l + 0], P[n + l + 1], P[n + l + 2]], roda = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }, gm = gira('m' + l), gp = gira('p' + l), pp = roda(g('p'), gp);
      O['braco' + l].position.copy(O['braco' + l].p0); mao(O, L, roda(g('m'), gm), roda(g('f'), gm), roda(g('u'), gm), g('k'), true); O['mao' + l].scale.setScalar(fera ? .84 : 1); O['dedos' + l].rotation.set(0, 0, -L * (L > 0 ? P.dE ?? P.d : P.d));
      pe(O, L, ...pp, P['p' + l + 3], P['p' + l + 4] + gp, lim(P.j)); } articula(O, T);
    q1.copy(A.quaternion).multiply(B.quaternion).invert(); H.quaternion.copy(q1).multiply(q2.setFromEuler(eu.set(P.c0, P.c1, P.c2, 'YXZ'))); H.scale.setScalar(fera ? 1.16 : 1);
    const on = Math.sin(T * 2.2); O.orelhaD.rotation.set(-P.o * .5, 0, .04 + P.o * .12); O.orelhaE.rotation.set(-P.o * .46, 0, -.04 - P.o * .12);
    O.rabo1.rotation.set(-(P.ar0 * .85) + P.r, on * .09 + (P.rab || 0), 0); O.rabo2.rotation.set(P.r * .5, Math.sin(T * 2.2 - .7) * .13 + (P.rab || 0) * 1.3, 0); O.rabo3.rotation.set(P.r * .4, Math.sin(T * 2.2 - 1.4) * .17 + (P.rab || 0) * 1.6, 0);
    for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1; O['palp' + l].scale.setScalar(Math.max(.01, lim(P.ol) * 1.08)); O['sob' + l].position.y = O['sob' + l].p0.y - P.ra * 1.8; O['sob' + l].rotation.z = L * P.ra * .14; }
    if (fera) O.boca.rotation.x = P.g - ESC_LOBIS.aberta; else O.boca.scale.set(1 + P.ra * .12, 1 + P.ra * .3, 1);
  }
  const FIM = TP.fim, gira = T => n => { const y = VIRA * (1 - S2(...GIRO.corpo, T)); return GIRO[n] ? VIRA * (1 - S2(...GIRO[n], T)) - y : 0; };

  /* ---------- noite, lua, vento, pó e pelo ---------- */
  const NOITE = new THREE.Color('#7f92e8'), ESCURO = new THREE.Color('#0d1c3d'), LUAR = new THREE.Color('#dfe9ff'), rugeK = T => S2(R0 - .02, R0 + .14, T) * (1 - S2(R1 - .35, R1 + .1, T));
  // a mesma lua do super dele: volume, mares e crateras
  const luaMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 }, g: { value: 0 } }, vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 p; uniform float o, g;
    float h(vec3 v) { v = fract(v * vec3(.1031, .1030, .0973)); v += dot(v, v.yxz + 33.33); return fract((v.x + v.y) * v.z); } float n(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 u = vec2(0., 1.); return mix(mix(mix(h(i), h(i + u.yxx), f.x), mix(h(i + u.xyx), h(i + u.yyx), f.x), f.y), mix(mix(h(i + u.xxy), h(i + u.yxy), f.x), mix(h(i + u.xyy), h(i + u.yyy), f.x), f.y), f.z); }
    float crat(vec3 s, vec3 c, float r) { float d = distance(s, normalize(c)) / r; return smoothstep(1., .8, d) * -.6 + smoothstep(.24, 0., abs(d - 1.)) * .5; }
    void main() { float r = length(p) / .5; float d = smoothstep(1.008, .992, r); vec3 nn = vec3(p / .5, sqrt(max(0., 1. - r * r))), s = vec3(nn.x * cos(g) + nn.z * sin(g), nn.y, nn.z * cos(g) - nn.x * sin(g));
      float m = smoothstep(.45, .66, n(s * 1.9 + 4.) * .62 + n(s * 4.6 + 1.) * .28 + n(s * 11.) * .1), k = crat(s, vec3(-.45, .5, .8), .2) + crat(s, vec3(.5, -.35, .8), .26) + crat(s, vec3(.35, .55, .75), .13) + crat(s, vec3(-.3, -.6, .7), .15) + crat(s, vec3(-.75, -.1, .6), .12) + crat(s, vec3(.05, .1, 1.), .09) + crat(s, vec3(.75, .15, .6), .08);
      vec3 c = mix(vec3(1., .97, .86), vec3(.84, .77, .64), m * .6) * (1. + k * .14); c *= mix(.86, 1.05, smoothstep(-.9, .7, dot(nn, normalize(vec3(-.5, .6, .75)))));
      float ha = exp(-max(0., r - 1.) * 3.6) * .5 * smoothstep(2., 1.3, r); gl_FragColor = vec4(mix(vec3(.80, .86, 1.), c, d), max(d, ha) * o); }` });
  // nuvens moles: pó, bafo e centelhas. Cada uma: posição, tamanho, cor e transparência
  const NP = 150;
  function nuvens() { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['cor', 4], ['tam', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(NP * n), n)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { esc: { value: 1 } }, vertexShader: 'attribute vec4 cor; attribute float tam; uniform float esc; varying vec4 c; void main() { c = cor; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = tam * esc / -q.z; }', fragmentShader: 'varying vec4 c; void main() { float r = length(gl_PointCoord - .5) * 2., a = 1. - smoothstep(.1, 1., r); if (a < .01) discard; gl_FragColor = vec4(c.rgb, c.a * a); }' })); m.frustumCulled = false; m.renderOrder = 6; m.onBeforeRender = (R, c, cam) => { const v = R.getDrawingBufferSize(new THREE.Vector2()); m.material.uniforms.esc.value = v.y / (2 * Math.tan(cam.fov * .00872665)); }; return m; }
  // vento: fitas finas que saem da boca, abrem em leque e enrolam-se um pouco
  const NF = 34, NS = 26;
  function fitas() {
    const n = NF * (NS + 1) * 2, A = new Float32Array(n * 4), B = new Float32Array(n * 4), I = []; let o = 0; for (let f = 0; f < NF; f++) for (let i = 0; i <= NS; i++) for (let l = 0; l < 2; l++) { A.set([i / NS, l * 2 - 1, f / NF * 6.2832 * 2.618 % 6.2832, acaso(f * 3 + 1)], o * 4); B.set([acaso(f * 7 + 2), acaso(f * 11 + 5), acaso(f * 13 + 8), acaso(f * 17 + 3)], o * 4); if (i < NS) { if (l === 0) I.push(o, o + 1, o + 2); else I.push(o, o + 2, o + 1); } o++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('fa', new THREE.BufferAttribute(A, 4)); g.setAttribute('fb', new THREE.BufferAttribute(B, 4)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, dura: { value: 1 }, dir: { value: new V(0, 0, 1) } }, vertexShader: `attribute vec4 fa, fb; uniform float t, dura; uniform vec3 dir; varying float vA; varying float vL;
      vec3 cam(float s) { vec3 z = normalize(dir), x = normalize(cross(vec3(0., 1., 0.), z)), y = cross(z, x); float a = fa.z + s * (.9 + fb.x * 1.1) * sign(fb.y - .5), r = 3. + s * (26. + fb.z * 62.) * (.45 + .55 * s); return z * (6. + s * (190. + fb.w * 90.)) + (x * cos(a) * 1.25 + y * sin(a) * .8) * r + vec3(0., 5. * sin(s * 7. + fb.x * 6.) * s, 0.); }
      void main() { float nasce = fa.w * dura, T = (t - nasce) / (.42 + fb.x * .22), comp = .26 + fb.y * .2, cab = T * (1. + comp), s = clamp(cab - (1. - fa.x) * comp, 0., 1.); vec3 p = cam(s), q = cam(s + .01); vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(q, 1.); vec2 d = normalize(b.xy - a.xy + 1e-5); float w = (.55 + 1.5 * fb.z) * sin(3.1416 * fa.x) * (.5 + s); a.xy += vec2(-d.y, d.x) * w * fa.y; gl_Position = projectionMatrix * a; vL = fa.y; vA = step(0., T) * step(T, 1.) * smoothstep(0., .12, s) * (1. - smoothstep(.55, 1., s)) * fa.x * (.5 + .4 * fb.w); }`, fragmentShader: 'varying float vA, vL; void main() { gl_FragColor = vec4(.93, .97, 1., vA * (1. - vL * vL)); }' })); m.frustumCulled = false; m.renderOrder = 7; return m;
  }
  // O corpo muda mesmo de forma: cada ponto do lobisomem anda até ao sítio dele no Pseudo (e ao contrário), numa onda que vai do rabo à cara. A meio do caminho os dois têm a mesma forma, e é aí que um dá lugar ao outro.
  // uM = [onda de 0 a 1, lado (0 lobisomem, 1 Pseudo), quanto o pelo se eriça, brilho da onda]; mD = caminho de cada ponto; mC = cor no outro modelo e a vez na onda (muda.js)
  function forma(m, U) {
    const antes = m.onBeforeCompile, ch = m.customProgramCacheKey(); m.onBeforeCompile = s => { antes(s); Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec3 mD; attribute vec4 mC; uniform vec4 uM; varying float vM; varying vec3 vCo;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvM = clamp((uM.x * 1.42 - mC.w) / .42, 0., 1.); float mL = smoothstep(0., 1., vM), mQ = mix(mL, 1. - mL, uM.y); vColor.rgb = mix(vColor.rgb, pow(mC.rgb, vec3(2.2)), mQ);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mD * mQ + normal * sin(3.1416 * vM) * uM.z;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvCo = transformed;');
      s.fragmentShader = `varying float vM; varying vec3 vCo; uniform vec4 uM; float hK(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); } float nK(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 u = vec2(0., 1.); return mix(mix(mix(hK(i), hK(i + u.yxx), f.x), mix(hK(i + u.xyx), hK(i + u.yyx), f.x), f.y), mix(mix(hK(i + u.xxy), hK(i + u.yxy), f.x), mix(hK(i + u.xyy), hK(i + u.yyy), f.x), f.y), f.z); }
        float dK() { return vM - .5 + (nK(vCo * .16) - .5) * .20 + (nK(vCo * .7) - .5) * .07; }\n` + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (dK() * (uM.y * 2. - 1.) < -.05 * step(.001, uM.x) * step(uM.x, .999)) discard; // sobrepõem-se um pouco, para nunca se ver um buraco').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{ float k = abs(dK()); vec3 lz = gl_FragColor.rgb; lz = mix(lz, vec3(.70, .84, 1.), exp(-k * 8.) * .38 * uM.w); gl_FragColor.rgb = mix(lz, vec3(1., .97, .88), exp(-k * 26.) * .8 * uM.w); }'); };
    m.customProgramCacheKey = () => ch + 'forma'; m.needsUpdate = true;
  }
  const de64 = t => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; };
  function vesteForma(b, lado, tint) {
    const U = { uM: { value: new THREE.Vector4(lado, lado, 0, 0) } }, P = b.tr.children.filter(m => m.isSkinnedMesh), g = P[0].geometry, M = MUDA[b.kind];
    if (!g.attributes.mD) { const c = de64(M.c), d = Float32Array.from(new Int8Array(de64(M.d).buffer), v => v / 6), cap = (b.kind === 'lobis' ? ESC_LOBIS : ESC_LOBO).cap, cor = g.attributes.color.array; if (tint) for (let i = cap[0]; i < cap[1]; i++) for (let k = 0; k < 3; k++) c[i * 4 + k] = 255 * Math.min(1, cor[i * 3 + k]) ** (1 / 2.2); g.setAttribute('mD', new THREE.BufferAttribute(d, 3)); g.setAttribute('mC', new THREE.BufferAttribute(c, 4, true)); }
    forma(b.mat, U); if (P[1]) { const t = P[1].material, c = t.clone(); c.onBeforeCompile = t.onBeforeCompile; c.customProgramCacheKey = t.customProgramCacheKey; forma(c, U); P[1].material = c; } return U;
  }
  // enquanto muda, os dois esqueletos fazem exatamente o mesmo, a passar de um para o outro
  function junta(F, b, k) {
    for (const n in F.O) { const f = F.O[n], g = b.O[n]; if (!f?.isBone || !g?.isBone || n === 'boca' || n.startsWith('palp')) continue; f.position.lerp(g.position, k); g.position.copy(f.position); f.quaternion.slerp(g.quaternion, k); g.quaternion.copy(f.quaternion); f.scale.lerp(g.scale, k); g.scale.copy(f.scale); }
    F.tr.position.copy(b.tr.position).multiplyScalar(k); b.tr.position.copy(F.tr.position); F.tr.quaternion.identity().slerp(b.tr.quaternion, k); b.tr.quaternion.copy(F.tr.quaternion); F.tr.scale.setScalar(1).lerp(b.tr.scale, k); b.tr.scale.copy(F.tr.scale); b.position.lerpVectors(F.position, b.position, k); F.position.copy(b.position); F.scale.lerp(b.scale, k); b.scale.copy(F.scale);
  }
  // tufos de pelo que se soltam e vão no ar
  const NT = 46;
  function tufos(cor) {
    const P = [], g = new THREE.BufferGeometry(), N = 5; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, w = k => 1.05 * Math.sin(Math.PI * Math.min(1, k * .8 + .12)) * (1 - k * k), c = k => k * k * 3.2, A = [[-w(a), a * 9, c(a)], [w(a), a * 9, c(a)], [w(b), b * 9, c(b)], [-w(b), b * 9, c(b)]]; P.push(...A[0], ...A[1], ...A[2], ...A[0], ...A[2], ...A[3]); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: cor, emissiveIntensity: .35 }), NT); for (let i = 0; i < NT; i++) m.setColorAt(i, cor.clone().multiplyScalar(.7 + acaso(i) * .7)); m.frustumCulled = false; m.count = 0; return m;
  }

  function prepara(b, tint, cinto) {
    const sc = b.parent, fera = criaBoneco('lobis', tint, cinto, true), gr = new THREE.Group(), lua = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), luaMat()), pos = nuvens(), vento = fitas(), pelo = tufos(new THREE.Color('#3f6f86')); lua.renderOrder = 1; gr.add(lua, pos, vento, pelo); sc.add(fera, gr);
    return b.entradaL = { sc, fera, gr, lua, pos, vento, pelo, UF: vesteForma(fera, 0, tint), UB: vesteForma(b, 1, tint), ei: new V(0, 0, 1), luzes: sc.children.filter(l => l.isLight).map(l => ({ l, i: l.intensity, c: l.color.clone() })), fundo: sc.background?.isColor ? sc.background.clone() : null, boca: new V(), dir: new V(), focos: {} };
  }
  function noite(D, n) { for (const { l, i, c } of D.luzes) { l.intensity = i * (1 - .74 * n); l.color.copy(c).lerp(NOITE, n); } if (D.fundo && D.sc.background) D.sc.background.copy(D.fundo).lerp(ESCURO, n * .92); }

  function efeitos(D, b, T, y0, yaw) {
    const n = S2(...TP.noite, T) * (1 - S2(X1 - .1, X1 + 1.1, T)); noite(D, n);
    { const k = sai((T - .15) / 1.3), o = S2(.2, .85, T) * (1 - S2(X1 - .1, X1 + .9, T)); D.lua.visible = o > .002; D.lua.position.set(-72, 78 + 64 * k, -330); D.lua.scale.setScalar(138); D.lua.material.uniforms.o.value = o; D.lua.material.uniforms.g.value = .25 + T * .035; }
    // pó, bafo e centelhas
    const A = D.pos.geometry.attributes; let c = 0; const poe = (x, y, z, s, r, g, a, o) => { if (o < .004 || c >= NP) return; A.position.setXYZ(c, x, y, z); A.cor.setXYZW(c, r, g, a, o); A.tam.setX(c++, s); };
    for (const [at, q, zf, forca] of [[M, 22, 16, 1], [TP.pes, 14, -52, .7]]) for (let i = 0; i < q; i++) { const t = T - at - acaso(i * 3 + q) * .03, dur = .75 + .45 * acaso(i * 5 + q), k = t / dur; if (k <= 0 || k >= 1) continue; const a = i / q * 6.2832 + acaso(i + q), d = 8 + sai(k) * (44 + 30 * acaso(i * 7 + q)) * forca, cx = Math.sin(yaw) * zf, cz = Math.cos(yaw) * zf - 12; poe(cx + Math.cos(a) * d, y0 + 3 + 9 * sai(k) * acaso(i * 11), cz + Math.sin(a) * d * .8, 13 + 24 * sai(k), .80, .84, .95, .34 * forca * S(k * 9) * (1 - k) ** 1.6); }
    const ru = rugeK(T); for (let i = 0; i < 34; i++) { const at = R0 + .04 + i / 34 * (R1 - R0 - .35), dur = .5 + .3 * acaso(i * 5), k = (T - at) / dur; if (k <= 0 || k >= 1) continue; const a = acaso(i * 7) * 6.28, d = 10 + 150 * sai(k), ab = 5 + 34 * k; poe(D.boca.x + D.dir.x * d + Math.cos(a) * ab, D.boca.y + D.dir.y * d + Math.sin(a) * ab * .7, D.boca.z + D.dir.z * d, 8 + 30 * k, .90, .95, 1, .17 * S(k * 6) * (1 - k)); }
    for (let i = 0; i < 26; i++) { const at = R0 + .1 + i / 26 * (R1 - R0 - .4), k = (T - at) / (.6 + .3 * acaso(i)); if (k <= 0 || k >= 1) continue; const a = -1.35 + 2.7 * acaso(i * 9), d = 34 + 74 * sai(k); poe(Math.sin(a + yaw * .4) * d, y0 + 1.5 + 6 * k, Math.cos(a + yaw * .4) * d * .9, 9 + 20 * k, .80, .84, .95, .2 * S(k * 6) * (1 - k)); }
    // a transformação: tufos e centelhas soltam-se por onde o corte vai passando
    let f = 0; const ob = efeitos.o ||= new THREE.Object3D(), ei = D.ei; for (let i = 0; i < NT; i++) { const u = acaso(i * 3), at = X0 + .25 + u * (X1 - X0 - .55), t = T - at, dur = 1.3 + .7 * acaso(i * 5); if (t <= 0 || t >= dur) continue; const k = t / dur, s0 = mis(-58, 40, u), a = -.3 + acaso(i * 7) * 3.74, R = 17 + 6 * acaso(i * 11), px = -ei.z, pz = ei.x, x = ei.x * s0 + px * Math.cos(a) * R, y = y0 + 22 + Math.sin(a) * R, z = ei.z * s0 + pz * Math.cos(a) * R, v = sai(k) * (12 + 14 * acaso(i * 13));
      ob.position.set(x + px * Math.cos(a) * v + Math.sin(t * 2.6 + i) * 6 * k + 7 * k * k, y + Math.sin(a) * v + 46 * k * k, z + pz * Math.cos(a) * v); ob.rotation.set(t * (.8 + 1.2 * acaso(i)) + i, i * 2.4 + t, a - 1.57 + Math.sin(t * 6 + i) * .6); ob.scale.setScalar((.55 + .6 * acaso(i * 17)) * S(k * 7) * (1 - S((k - .6) / .4))); ob.updateMatrix(); D.pelo.setMatrixAt(f++, ob.matrix);
      if (i % 2) poe(x + px * Math.cos(a) * v * 1.2, y + 58 * k * k, z + pz * Math.cos(a) * v * 1.2, 3.2 + 2 * acaso(i), 1, .93, .7, .8 * S(k * 8) * (1 - k)); }
    D.pelo.count = f; D.pelo.visible = f > 0; D.pelo.instanceMatrix.needsUpdate = true; D.pos.geometry.setDrawRange(0, c); D.pos.visible = c > 0; for (const k in A) A[k].needsUpdate = true;
    const w = D.vento, tv = T - R0 - .03, dv = R1 - R0 - .55; w.visible = tv > 0 && tv < dv + .7; w.position.copy(D.boca); w.material.uniforms.t.value = tv; w.material.uniforms.dura.value = dv; w.material.uniforms.dir.value.copy(D.dir);
  }

  // Parado: vê as unhas de uma mão, com a outra na anca. Dedos dobrados, depois estende-os e roda o pulso para as ver de costas, sopra-lhes, olha para quem está a jogar e volta às unhas (ciclo de 14 s). Um toque ataca e volta à pose
  const ESTICA = { mD: [-22, 53.5, 17.5], fD: [.22, .62, .74], uD: [.12, .74, -.66], kD: [-.9, -1, -.15], d: -.10, c: [.21, -.34, .10] };
  const VIDA = [
    [0, { ...UNHAS }],
    [1.5, { d: .95, c: [.22, -.39, .07] }],
    [2.3, { d: .7, c: [.19, -.36, .03] }],
    [3.3, { ...ESTICA, p: [.01, -.06, -.09] }],
    [4.6, { mD: [-22.5, 53, 18], d: -.04, c: [.22, -.32, .14], uD: [.02, .78, -.62] }],
    [5.4, { d: .12, a: [2.1, 42.7, -.8] }],
    [6.2, { ...UNHAS, d: .8, mD: [-18, 57.5, 18], c: [.20, -.30, .02], p: [-.03, -.08, -.08] }],
    [6.9, { d: .72, mD: [-17.5, 58, 18], c: [.28, -.33, .02], p: [.05, -.08, -.08], ol: .55 }],
    [7.7, { ...UNHAS, mD: [-24.5, 51.5, 17], ol: .2 }],
    [8.7, { c: [-.02, .02, -.05], ol: .05, ra: .25, mD: [-25, 50.5, 16], d: .6, a: [2.7, 42.9, -.8], p: [-.02, -.04, -.08] }],
    [10.3, { c: [-.01, .05, -.07], mD: [-25, 50.2, 16] }],
    [10.7, { c: [-.07, .05, -.09], ol: .05 }],
    [12.2, { ...UNHAS, d: .75 }],
    [14, { ...UNHAS }],
  ], cV = curvas(VIDA);
  function parado(D, b, t, dt, ataca) {
    D.solto = lim(D.solto + dt / (ataca ? .11 : -.42)); const w = S(D.solto), v = S(t / 1.2), c = t % 14, P = pose(cV, c), r = Math.sin(t * 1.75) * v; if (w < 1) {
      const ossos = D.ossos ||= [b.giro, b.tr, ...Object.values(b.O)].filter(o => o?.isObject3D), jogo = w > 0 ? ossos.map(o => [o.position.clone(), o.quaternion.clone(), o.scale.clone()]) : null;
      const pk = sino(t % 3.9, 3.4, 3.47, 3.5, 3.62); P.res = .022 * r; P.a1 += .2 * r; P.p0 -= .010 * r; P.c0 += .012 * Math.sin(t * 1.75 - .7) * v; P.mD1 += .5 * Math.sin(t * 1.75 - .35) * v; P.mE1 += .15 * r; P.d += .05 * Math.sin(t * 2.6) * v; P.ol = Math.max(P.ol || 0, pk); P.rab = .16 * Math.sin(t * 1.3) * v; P.o += .3 * sino(c, 6.6, 6.75, 6.8, 7.05);
      b.giro.rotation.y = b.ry; veste(b, P, FIM, gira(FIM)); if (jogo) ossos.forEach((o, i) => { o.position.lerp(jogo[i][0], w); o.quaternion.slerp(jogo[i][1], w); o.scale.lerp(jogo[i][2], w); });
    }
  }
  function entra(b, T, dt, tint = 0, ataca = false, cinto) {
    const D = b.entradaL || prepara(b, tint, cinto), y0 = b.position.y, F = D.fera, yaw = VIRA * (1 - S2(...GIRO.corpo, T)) + b.ry, sn = Math.sin(yaw), cs = Math.cos(yaw);
    if (T >= FIM) { if (!D.limpo) { D.limpo = true; F.visible = D.gr.visible = false; b.visible = true; noite(D, 0); D.UB.uM.value.set(1, 1, 0, 0); D.solto = 0; } parado(D, b, T - FIM, dt, ataca); return; }
    D.limpo = false; D.gr.visible = true; F.visible = T >= TP.salta && T < X1; b.visible = T >= X0;
    // a onda anda do rabo para a cara: começa devagar e demora-se na cara
    { const k = lim((T - X0) / (X1 - X0)), o = k * k * (3 - 2 * k) * .55 + k * .45, viva = S(k * 6) * (1 - S((k - .88) / .12)); D.UF.uM.value.set(o, 0, 1.1 * viva, viva); D.UB.uM.value.set(o, 1, 1.1 * viva, viva); D.ei.set(sn, 0, cs); }
    if (F.visible) { // o salto: do chão lá do fundo até à base
      const u = lim((T - TP.salta) / (M - TP.salta)), w = 1 - u, longe = .22 + .78 * S(u * 1.65), rec = -13 * (1 - S2(X0, X1, T)), y = mis(88, y0, u ** 1.3) + 4 * 8 * u * w; F.position.set(-72 * w + sn * rec, y, -318 * w + cs * rec); tamanhoDe(F, 1.02); F.giro.position.set(0, 0, 0); F.giro.rotation.set(0, yaw, 0); F.tr.position.set(0, 0, 0); F.tr.rotation.set(0, 0, 0);
      const P = pose(cF, T), ru = rugeK(T), cans = sino(T, R1 + .1, R1 + .5, X0, X0 + .4); // o rugido faz tremer o corpo todo, do peito para fora; a cabeça abana um pouco
      const tr = Math.sin(T * 78), t2 = Math.sin(T * 61 + 1); P.p1 += tr * .012 * ru; P.p0 += t2 * .010 * ru; P.a0 += t2 * .28 * ru; P.c1 += (Math.sin(T * 9.5) * .10 + tr * .016) * ru; P.c2 += (Math.sin(T * 9.5 - .8) * .07 + t2 * .014) * ru; P.g += t2 * .035 * ru; P.o += tr * .06 * ru; P.rab = t2 * .05 * ru; P.res = .035 * S2(TP.puxa, R0 - .1, T) * (1 - S2(R0, R1, T)) + .02 * Math.sin(T * 5.2) * cans + .012 * Math.sin(T * 4) * sino(T, TP.pes + .4, TP.pes + .7, TP.puxa - .1, TP.puxa + .2);
      veste(F, P, T, gira(T)); F.scale.multiplyScalar(longe); const esc = 1 - S2(TP.salta + .25, M - .15, T); const banho = .10 * sino(T, X0, X0 + .7, X1 - .5, X1 + .25); if (esc > 0) F.mat.corClarao.copy(ESCURO); else F.mat.corClarao.copy(LUAR); F.mat.clarao.value = .93 * esc + banho;
      F.updateMatrixWorld(true); D.boca.set(0, -3, 20).applyMatrix4(F.O.cabeca.matrixWorld); D.dir.set(0, -.62, 1).transformDirection(F.O.cabeca.matrixWorld);
    }
    if (b.visible) { b.mat.corClarao.copy(LUAR); b.mat.clarao.value = .10 * sino(T, X0, X0 + .7, X1 - .5, X1 + .25); b.giro.rotation.y = yaw; const P = pose(cG, T); P.res = .02 * Math.sin(T * 4.4) * sino(T, X0, X0 + .3, G + 0.244, G + 0.976); veste(b, P, T, gira(T)); if (F.visible) junta(F, b, S(lim((T - X0) / (X1 - X0)))); }
    efeitos(D, b, T, y0, yaw);
    if ((D.pronto ||= 0) < 2 && T < TP.salta) { D.pronto++; F.visible = b.visible = true; F.position.set(0, y0, 0); F.scale.setScalar(.001); b.scale.setScalar(.001); for (const o of D.gr.children) o.visible = true; } // prepara logo tudo na placa gráfica, para o salto não engasgar
  }
  function camara(T) {
    if (T >= FIM) return { perto: 1, x: 0, y: 0, treme: 0 }; const bate = 5.5 * Math.exp(-Math.max(0, T - M) * 8) * (T > M ? 1 : 0), ru = 1.5 * rugeK(T), tr = bate * .5 + ru;
    return { perto: le(CAM, T), x: Math.sin(T * 71) * tr, y: 0, treme: Math.cos(T * 83) * tr * .8 - bate * Math.cos((T - M) * 30) };
  }
  const larga = b => { const D = b.entradaL; if (!D) return; noite(D, 0); D.sc.remove(D.fera, D.gr); D.gr.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); b.entradaL = null; };
  const CAM = curvas([[0, { q: 1 }], [TP.salta, { q: 1.05 }], [M - .2, { q: 1.12 }], [TP.pes + .4, { q: 1.06 }], [R0 - .1, { q: 1.1 }], [R0 + .3, { q: 1.0 }], [R1, { q: 1.02 }], [X0 + .2, { q: .97 }], [X1 - .5, { q: .84 }], [G + 0.244, { q: .85 }], [G + 1.952, { q: .98 }], [FIM - .1, { q: 1 }]]).q;
  return { entra, larga, camara, FIM, TEMPOS: TP };
})();
