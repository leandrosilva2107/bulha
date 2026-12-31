// ENTRADA DO DONNY no ecrã inicial: as raízes e as madeiras saem do chão, entrançam-se e formam o tronco; depois ele atira a maçã ao ar, come-a e nasce-lhe outra no mesmo ramo.
// Só o ecrã inicial. Corre por cima da pose de parado (animaArvore, em figura.js) e no fim fica igual a ela, por isso não há salto.
// Uso: a cada imagem, depois de animaBoneco, chamar Donny.entra(b, T, dt, cor, ataca), com T = segundos desde que ele apareceu. Medidas nas unidades do corpo dele (cerca de 120 de altura).
const Donny = (() => {
  /* ---------- os tempos todos, em segundos ---------- */
  const TP = {
    rebento: .10,          // um rebento espreita sozinho
    racha: .62,            // o chão rebenta e saem as raízes
    tronco: [1.15, 2.42],  // o tronco enche-se por dentro da trança, de baixo para cima
    torce: [2.05, 2.52],   // a trança torce-se e encolhe-se, a ganhar força
    abre: 2.52,            // estica-se e abrem os ramos, as folhas e a fruta
    olhos: 2.92,           // acorda devagar: olhos a meio, inspira, sorri
    olha: 3.86,            // repara na maçã
    balanco: 4.22,         // baixa o ramo para ganhar balanço
    larga: 4.62,           // a maçã sai do ramo
    come: 5.72,            // apanha-a com a boca
    mastiga: [5.86, 6.62], // três dentadas
    engole: 6.66,
    nasce: [7.42, 8.72],   // cresce a maçã nova
    susto: 7.66,           // dá por ela e assusta-se
    alivio: 9.0,           // percebe que é só uma maçã: vira-se, enche o peito, deita o ar fora e volta a sorrir
    fim: 12.1,
  };
  const ARCO = 50; // quanto sobe a maçã
  const V = THREE.Vector3, lim = k => Math.max(0, Math.min(1, k)), S = k => { k = lim(k); return k * k * (3 - 2 * k); }, S2 = (a, b, t) => S((t - a) / (b - a)), sai = k => 1 - (1 - lim(k)) ** 3, mis = (a, b, k) => a + (b - a) * k;
  // passa pelos valores [tempo, valor] sem parar em cada um: só abranda onde o movimento muda de sentido, e nunca passa do ponto (curva de Hermite monótona)
  const inclina = (K, i) => { if (i <= 0 || i >= K.length - 1) return 0; const h = K[i][0] - K[i - 1][0], g = K[i + 1][0] - K[i][0], a = (K[i][1] - K[i - 1][1]) / h, b = (K[i + 1][1] - K[i][1]) / g; return a * b <= 0 ? 0 : 3 * (h + g) / ((2 * g + h) / a + (g + 2 * h) / b); };
  const via = (t, ...K) => {
    if (t <= K[0][0]) return K[0][1]; let i = 1; while (i < K.length && t >= K[i][0]) i++; if (i === K.length) return K[i - 1][1];
    const [a, x] = K[i - 1], [z, y] = K[i], h = z - a, u = (t - a) / h, w = 1 - u; return x * w * w * (1 + 2 * u) + y * u * u * (3 - 2 * u) + h * u * w * (w * inclina(K, i - 1) - u * inclina(K, i));
  };
  // corpo mole: cada parte é a média da pose à volta deste instante (tira os esticões), e umas chegam depois das outras. valor = atraso em segundos
  const ATRASO = { alto: 0, y: 0, inc: 0, pende: .008, torce: .004, cx: .03, cy: .02, cz: .04, rD: .012, fD: .02, pD: .04, rE: .05 }, VIZ = [-.12, -.09, -.06, -.03, 0, .03, .06], PESO = {};
  for (const k in ATRASO) { const w = VIZ.map(o => Math.exp(-(((o + ATRASO[k]) / .032) ** 2) / 2)), t = w.reduce((a, b) => a + b); PESO[k] = w.map(q => q / t); }
  const amacia = (T, pose) => { const R = {}; VIZ.forEach((o, i) => { const p = pose(T + o); for (const k in p) R[k] = (R[k] || 0) + p[k] * PESO[k][i]; }); return R; };
  const abana = (t, freq, trava) => t < 0 ? 0 : Math.exp(-trava * t) * Math.sin(freq * t); // balança e pára
  const salta = (t, dura) => t <= 0 ? .001 : t < dura ? Math.max(.001, S(t / dura) * 1.12) : 1 + .12 * Math.exp(-(t - dura) * 9) * Math.cos((t - dura) * 17); // cresce, passa do ponto e assenta
  const acaso = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // sempre igual, para a entrada sair sempre bem

  /* ---------- o corpo a formar-se: tudo no sombreador, sobre o modelo dele ----------
     uN = [altura a que já chegou o tronco, força dos veios da trança, torção, altura do que engole], uR = [boca fechada, olhos fechados, inchaço da garganta, bochechas (- direita, + esquerda)] */
  const FORMA = `attribute vec2 dn; uniform vec4 uN, uR; uniform float uV, uS;
    void formaDonny(inout vec3 p) { float tr = dn.x, a = atan(p.z, p.x), l = length(p.xz) + .001; vec3 o = p;
      if (dn.y > -.5 && tr > .01) {
        // boca e olhos: as pálpebras e os lábios juntam-se numa linha
        if (o.z > 2. && dn.y < .5) {
          float x = o.x, fx = 1. - (x < 0. ? smoothstep(18.5, 24., -x) : smoothstep(22., 28., x)), yu = 57.5 + (x < 0. ? .029 : .016) * x * x, yl = min(43.5 + (x < 0. ? .028 : .045) * x * x, yu - .5), c = uR.x * fx, y = p.y;
          if (y > yl && y < yu) y = yu - (yu - y) * (1. - c); else if (y <= yl) y += c * (yu - yl) * smoothstep(yl - 28., yl, y);
          if (uS > .001) { float m = uS * (1. - smoothstep(yu + 1., yu + 9., o.y)) * smoothstep(26., 42., o.y) * (1. - smoothstep(19., 33., abs(x))) * smoothstep(3., 13., o.z); p.x *= 1. - .4 * m; y -= m * .021 * x * x; p.z += m * .006 * x * x; } // espanto: a boca junta-se num 'o'
          float e = x < 1. ? (x + 7.) / 9. : (x - 9.) / 9., fe = uR.y * (1. - smoothstep(.8, 1.12, abs(e))), yv = 57.5 + (x < 0. ? .036 : .016) * x * x, ye = max(67. + 5. * (1. - e * e), yv + 5.), d = o.y - ye, h = d > 0. ? 83. - ye : ye - max(61.5, yv + 2.4), H = d > 0. ? h + 9. : ye - yv - .6; d = abs(d); // a pálpebra desce de cima; a testa estica-se atrás dela. yv é o lábio de cima, que não pode subir com ela
          if (abs(fe) > .001 && d < H) y = mix(y, ye + sign(o.y - ye) * (d < h ? d * .1 : h * .1 + (d - h) * (H - h * .1) / (H - h)), fe);
          p.y = y; vec2 q = vec2(abs(x) - 17., o.y - 56.) / 10.; float b = exp(-dot(q, q)) * smoothstep(4., 14., o.z); p.xz *= 1. + b * .24 * max(0., uR.w * sign(x)); p.y += b * 2. * max(0., uR.w * sign(x));
        }
        float g = exp(-pow((o.y - uN.w) / 7., 2.)) * uR.z * tr; p.xz *= 1. + g * .16;
        if (uN.y > .001) { float s = .5 + .5 * cos(a * 5. + o.y * .11), s2 = .5 + .5 * cos(a * 3. - o.y * .09 + 2.); p.xz *= 1. - uN.y * tr * (.05 + .20 * (1. - s) * (1. - .5 * s2)); }
        if (uN.x < 135.) { float s = .5 + .5 * cos(a * 5. + uN.x * .11), F = uN.x + 13. * s - 7. * (.5 + .5 * cos(a * 3. + 1.)) - 20. * step(.5, dn.y), v = p.y - F, k = clamp(-v / 20., 0., 1.), q = sqrt(max(0., 1. - (1. - k) * (1. - k))); vec2 dir = p.xz / l; vec3 w = p; w.y = min(p.y, F); w.xz = mix(dir * 9. * s, p.xz * (step(.5, dn.y) > .5 ? k : 1.), q); p = mix(p, w, smoothstep(0., .3, tr)); }
        float t = uN.z * p.y * .01 * tr, cc = cos(t), ss = sin(t); p.xz = vec2(cc * p.x + ss * p.z, -ss * p.x + cc * p.z);
      }
    }\n`;
  function veste(m, U, cor) { // junta a forma a um material que já existe, sem mexer no original
    const antes = m.onBeforeCompile, ch = m.customProgramCacheKey(); m.onBeforeCompile = s => {
      antes(s); Object.assign(s.uniforms, U); s.vertexShader = FORMA + (cor ? 'varying float vMaca;\n' : '') + s.vertexShader.replace('#include <skinning_vertex>', `formaDonny(transformed);${cor ? ' vMaca = step(dn.y, -.5);' : ''}\n#include <skinning_vertex>`);
      if (cor) s.fragmentShader = 'uniform float uV; varying float vMaca;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float cz = dot(diffuseColor.rgb, vec3(.5, .4, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .72, .08) * (.35 + cz * 1.7), uV * step(.5, vMaca)); }'); // a maçã nasce verde e fica vermelha
    }; m.customProgramCacheKey = () => ch + 'donny'; m.needsUpdate = true; return m;
  }

  /* ---------- o que sai do chão ---------- */
  const N = 46, K = 9, PT = 90, t0 = new V(), t1 = new V(), n0 = new V(), b0 = new V(), c0 = new V(), eixo = new V(), CHAO = -27;
  const ESC = [.30, .088, .040], CLA = [.66, .26, .095];
  function perfil(g) { // raio do tronco dele a cada altura e a cada ângulo, medido no modelo, para a trança ter mesmo a forma dele
    const P = g.attributes.position.array, D = g.attributes.dn.array, T = []; for (let y = 0; y < 14; y++) T.push(new Float32Array(24).fill(0)); for (let i = 0; i < P.length / 3; i++) { if (D[i * 2] < .9 || D[i * 2 + 1]) continue; const y = Math.floor(P[i * 3 + 1] / 8), a = Math.floor((Math.atan2(P[i * 3 + 2], P[i * 3]) / 6.2832 + 1) * 24) % 24; if (y >= 0 && y < 14) T[y][a] = Math.max(T[y][a], Math.hypot(P[i * 3], P[i * 3 + 2])); }
    return (y, a) => { const u = Math.max(0, Math.min(12.99, y / 8 - .5)), v = ((a / 6.2832 % 1 + 1) % 1) * 24, i = u | 0, j = v | 0, f = (p, q) => T[p][q % 24] || 24, r = mis(mis(f(i, j), f(i, j + 1), v - j), mis(f(i + 1, j), f(i + 1, j + 1), v - j), u - i); return Math.max(17, Math.min(34, r)); };
  }
  function raizes(raio) {
    const L = [], cs = Math.cos, sn = Math.sin;
    // de fora: rompem o chão à volta da lata, passam por cima da borda, juntam-se no meio e sobem enroladas. [ângulo, grossura, atraso, voltas, até que altura, distância]
    [[.30, 9.5, 0, .62, 98, 108], [2.85, 10.5, .07, .55, 90, 112], [4.05, 7, .20, -.7, 100, 104], [5.35, 8, .13, .66, 78, 110], [-.32, 5.5, .28, -.95, 86, 118], [3.5, 5.8, .24, .9, 104, 120], [1.02, 5, .36, -.8, 70, 100], [2.2, 4.6, .40, .85, 66, 98]].forEach(([a, r, at, voltas, alto, d], i) => {
      const X = [], w = (acaso(i) - .5) * .34, p = (R, y, da = 0) => X.push([cs(a + da) * R, y, sn(a + da) * R]); p(d + 5, CHAO - 26); p(d + 3, CHAO - 2, w * .1); p(d - 5, CHAO + 22, w * .3); p(88, 9 + r * .8, w * .6); p(74, 4.5 + r, w); p(58, r * .7 + 1, w * .5); p(43, r * .7 + 1.5, -w * .4);
      for (let j = 0; j <= 16; j++) { const k = j / 16, y = 8 + (alto - 8) * k, b = a + voltas * 6.2832 * k ** .9; p(raio(y, b) + r * (.25 - .3 * k) + sn(k * 11 + i) * 1.1, y, b - a); } L.push({ X, r, at: TP.racha + at, dura: 1.34, some: i * .035, fora: 1 }); });
    // de dentro: rebentam a tampa junto aos pés e entrançam-se para o outro lado
    [[.75, 6.5, .10, -.75, 84, 46], [1.75, 7.5, .22, .5, 62, 40], [3.0, 6, .32, -.55, 92, 48], [4.6, 8, .16, -.6, 96, 38], [5.9, 6.2, .38, .8, 88, 47], [2.45, 4.2, .5, -1.1, 80, 52], [.1, 3.8, .55, 1.15, 74, 54]].forEach(([a, r, at, voltas, alto, d], i) => {
      const X = [[cs(a) * d, -20, sn(a) * d], [cs(a) * (d + 2), -3, sn(a) * (d + 2)], [cs(a + .1) * (d - 1), 11 + r, sn(a + .1) * (d - 1)]]; for (let j = 1; j <= 16; j++) { const k = j / 16, y = 12 + r + (alto - 12 - r) * k, b = a + .1 + voltas * 6.2832 * k, R = raio(y, b) + r * (.25 - .3 * k); X.push([cs(b) * mis(d - 2, R, S(k * 4)), y, sn(b) * mis(d - 2, R, S(k * 4))]); } L.push({ X, r, at: TP.racha + .08 + at, dura: .95, some: .12 + i * .03 }); });
    { const X = [[2, -12, 22], [2, 2, 22]]; for (let j = 0; j <= 12; j++) { const k = j / 12, R = 2 + 6 * k * (1.3 - k); X.push([2 + sn(k * 8) * R * 1.4, 6 + 26 * k, 22 + cs(k * 8) * R - R]); } L.push({ X, r: 3, at: TP.rebento, dura: .42, some: 0, rebento: 1 }); }
    for (const q of L) { q.P = new THREE.CatmullRomCurve3(q.X.map(p => new V(...p)), false, 'centripetal').getSpacedPoints(PT); q.sem = acaso(q.r * 7 + q.at * 31) * 60; q.mexe = q.rebento ? 1.5 : 2.2; } return L;
  }
  const ponto = (R, u, out) => { const x = lim(u) * PT * .99999, i = x | 0; return out.copy(R.P[i]).lerp(R.P[i + 1], x - i); };

  const O_cinto = b => b.O.anca.children.filter(o => !o.isBone); // o cinturão, se tiver ganho algum
  function prepara(b, tint) {
    const pele = b.tr.children.filter(m => m.isSkinnedMesh), g = pele[0].geometry, nome = ESC_ARVORE.ossos.map(o => o[0]), n = g.attributes.position.count;
    if (!g.attributes.dn) { // [quanto o ponto é do tronco, 1 = folha, -1 = maçã]
      const J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, D = new Float32Array(n * 2), T = nome.map(x => /^(anca|peito|cabeca|copa|folhaT|coxa.|canela.)$/.test(x) ? 1 : 0), M = nome.indexOf('maca'); let c;
      for (let i = 0; i < n; i++) { let t = 0, s = 0, m = 0; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k]; s += w; t += w * T[J[i * 4 + k]]; if (J[i * 4 + k] === M) m += w; } D[i * 2] = s ? t / s : 0; D[i * 2 + 1] = m > s / 2 ? -1 : i >= ESC_ARVORE.cap[0] && i < ESC_ARVORE.cap[1] ? 1 : 0; }
      g.setAttribute('dn', new THREE.BufferAttribute(D, 2));
    }
    const U = { uN: { value: new THREE.Vector4(200, 0, 0, 0) }, uR: { value: new THREE.Vector4() }, uV: { value: 0 }, uS: { value: 0 } }, casca = b.mat.clone(), cru = b.mat.onBeforeCompile, chave = b.mat.customProgramCacheKey();
    casca.onBeforeCompile = s => { cru(s); s.vertexShader = s.vertexShader.replace('vN = transformedNormal;', 'vN = normalMatrix * normal;'); }; casca.customProgramCacheKey = () => chave + 'solta';
    veste(b.mat, U, true); const tr = pele[1].material, traco = tr.clone(); traco.onBeforeCompile = tr.onBeforeCompile; traco.customProgramCacheKey = tr.customProgramCacheKey; pele[1].material = veste(traco, U); // a linha à volta é partilhada com as outras personagens: esta é só dele
    const fundo = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); pele[0].customDepthMaterial = veste(fundo, U); // e a sombra cresce com ele

    const gr = new THREE.Group(), geo = new THREE.BufferGeometry(), R = raizes(perfil(g)), nv = R.length * (N + 1) * K, A = (k, a, s) => { const q = new THREE.BufferAttribute(a, s); geo.setAttribute(k, q); return q; }, ix = []; b.tr.add(gr);
    for (let r = 0; r < R.length; r++) for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const o = r * (N + 1) * K, a = o + i * K + j, c = o + i * K + (j + 1) % K; ix.push(a, c, a + K, c, c + K, a + K); }
    A('position', new Float32Array(nv * 3), 3); const nor = A('normal', new Float32Array(nv * 3), 3); geo.setAttribute('sn', nor); A('color', new Float32Array(nv * 3), 3); const mt = new Float32Array(nv * 2); for (let i = 0; i < nv; i++) { mt[i * 2] = .08; mt[i * 2 + 1] = .9; } A('mt', mt, 2); geo.setIndex(ix);
    for (const m of [casca, LINHAF]) { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.castShadow = m === casca; gr.add(q); }
    const lote = (q, k, li) => { const a = [MAT, li && LINHAF].filter(Boolean).map(m => { const i = new THREE.InstancedMesh(q, m, k); i.count = 0; i.frustumCulled = false; gr.add(i); return i; }); a[0].castShadow = true; return a; };
    // madeira: lascas de tronco, com casca por fora e madeira clara no corte
    const farpa = (l, a) => [[-a * .5, -l * .32], [-a * .15, -l * .5], [a * .1, -l * .36], [a * .42, -l * .44], [a * .5, l * .2], [a * .22, l * .33], [a * .12, l * .5], [-a * .16, l * .3], [-a * .34, l * .38], [-a * .55, l * .1]];
    const lasca = new Obra().add(placa(farpa(32, 11), 3.4), '#9a5232', 0, 0, -1.6, { ao: 0 }).add(placa(farpa(29, 9), 2.4), '#e2a768', 0, 0, 1.2, { ao: 0, linha: false }).add(caixa(.7, 15, .5, .2), '#b97a42', -1.6, 0, 2.5, { ao: 0, linha: false }).add(caixa(.7, 11, .5, .2), '#b97a42', 1.5, 2, 2.5, { ao: 0, linha: false }).geo(), terra = new Obra().add(ovo(2, 1.6, 1.8, 2.2), '#ffffff', 0, 0, 0, { ao: .2 }).geo(), folha = new Obra().add(placa([[0, 0], [5, 3.6], [11, 4.6], [17, 2.8], [21, 0], [17, -2.8], [11, -4.6], [5, -3.6]], 1.6), '#ffffff', 0, 0, 0, { r: [-1.57, 0, 0], ao: 0 }).add(caixa(18, .8, .9, .3), '#8f9f86', 10, 1.2, 0, { ao: 0, linha: false }).geo();
    const cf = new THREE.Color(PAL.arvore[tint][2]), FOLHA = [.72, 1, .55].map(k => cf.clone().multiplyScalar(k)); // na cor das folhas dele
    const sk = pele[0].skeleton, osso = {}; for (const n of ['peito', 'cabeca']) osso[n] = sk.boneInverses[sk.bones.indexOf(b.O[n])]; return b.entrada = { osso, FOLHA, cinto: O_cinto(b), U, gr, geo, R, casca, lascas: lote(lasca, 16, 1), terra: lote(terra, 150), folhas: lote(folha, 40, 1), maca: [lote(pedaco(3, true, 4.6, 3, 2.1), 14, 0), lote(pedaco(8, false, 2.9, 2.3, 1.7), 8, 0)], trinca: [], mola: { x: 0, vx: 0, z: 0, vz: 0, ax: 0, az: 0 }, T: -1 };
  }

  const tj = new THREE.Object3D(), corT = new THREE.Color(), BARRO = ['#6b4028', '#8a5636', '#a9714a', '#59331f'].map(c => new THREE.Color(c)), BRANCO = new THREE.Color('#ffffff'), SUMO = new THREE.Color('#ffe7a0');
  const TRINCA = [[5.8, 7, 9], [5.96, 4, 4], [6.21, 3, 3], [6.46, 2, 3]]; // cada dentada: [quando, quantas lascas, quantas gotas]
  // um pedaço de maçã: casca vermelha curva por fora (se tiver), polpa clara e irregular por dentro
  function pedaco(semente, casca, comp, larg, grosso) {
    const P = [], C = [], A = 11, F = 3, cor = h => new THREE.Color(h), V1 = cor('#d3142c'), V2 = cor('#ee3a3f'), B1 = cor('#fff3cf'), B2 = cor('#f3d793'), q = new THREE.Color(), beira = i => .78 + .34 * acaso((i % A) * 5 + semente);
    const pt = (f, i, dentro) => { const a = i / A * 6.2832, d = f / F, x = Math.cos(a) * comp * d * beira(i), y = Math.sin(a) * larg * d * beira(i), z = -(x * x + y * y) / 22; return [x, y, dentro ? z - grosso * (.22 + .78 * (1 - d * d)) * (.75 + .5 * acaso((i % A) * 3 + f * 7 + semente)) : casca ? z : z + grosso * .7 * (1 - d * d) * (.7 + .6 * acaso((i % A) * 11 + f * 5 + semente))]; };
    const tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (const p of [a, b, c]) { k(p); C.push(q.r, q.g, q.b); } };
    const fora = p => casca ? q.copy(V1).lerp(V2, .5 + .5 * Math.sin(p[0] * 2.1 + semente)) : q.copy(B1).lerp(B2, .25), polpa = p => q.copy(B1).lerp(B2, lim(Math.hypot(p[0] / comp, p[1] / larg) - .15) * .9);
    for (let i = 0; i < A; i++) { for (let f = 0; f < F; f++) for (const de of [0, 1]) { const a = pt(f, i, de), b = pt(f + 1, i, de), c = pt(f + 1, i + 1, de), d = pt(f, i + 1, de), k = de ? polpa : fora; if (de) { tri(a, c, b, k); if (f) tri(a, d, c, k); } else { tri(a, b, c, k); if (f) tri(a, c, d, k); } } const a = pt(F, i, 0), b = pt(F, i + 1, 0), c = pt(F, i + 1, 1), d = pt(F, i, 1); tri(a, d, c, polpa); tri(a, c, b, polpa); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); g.setAttribute('sn', g.attributes.normal); return g;
  }
  const poe = (L, i, x, y, z, rx, ry, rz, sx, sy, sz, cor) => { tj.position.set(x, y, z); tj.rotation.set(rx, ry, rz); tj.scale.set(sx, sy, sz); tj.updateMatrix(); for (const m of L) m.setMatrixAt(i, tj.matrix); L[0].setColorAt(i, cor || BRANCO); };
  const mostra = (L, n) => { for (const m of L) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } if (L[0].instanceColor) L[0].instanceColor.needsUpdate = true; };

  function desenhaRaizes(D, T, torce) {
    const pos = D.geo.attributes.position.array, nor = D.geo.attributes.normal.array, cor = D.geo.attributes.color.array; let n = 0;
    for (const R of D.R) {
      const x = lim((T - R.at) / R.dura), g = R.rebento ? S(x) : 1 - (1 - x) ** 2.1; if (g < .012) continue; // rebenta depressa e abranda ao chegar
      const entra = R.rebento ? S2(1.25, 1.6, T) : S2(TP.torce[0] + .02 + R.some, TP.abre + .02 + R.some * .5, T), puxa = R.rebento ? 0 : S2(TP.torce[0] - .22 + R.some, TP.abre + .05 + R.some, T) * (R.fora ? .62 : .3), funde = S2(TP.abre - .1, TP.abre + .16, T); if (entra > .995) continue; // o resto que ainda está no chão é puxado para dentro do tronco
      const tau = Math.max(0, T - R.at - R.dura * .6), chi = R.mexe * Math.exp(-4 * tau) * Math.sin(tau * 13), gros = R.r * (.5 + .5 * Math.min(1, g * 1.6)) * (1 - entra) ** .6, base = n * (N + 1) * K, treme = Math.sin(T * 47 + R.sem) * .5 * S2(TP.torce[0], TP.abre, T) * (1 - entra);
      for (let i = 0; i <= N; i++) {
        const k = i / N, u = mis(puxa, Math.max(puxa + .01, g), k); ponto(R, u, c0); ponto(R, u + .014, t1); ponto(R, u - .014, t0); t1.sub(t0).normalize();
        const alto = lim(c0.y / 40), sol = (1 - S((g - u) * 5)) * (1 - S2(TP.torce[0], TP.abre, T)); c0.x += (Math.sin(T * 5.2 + R.sem + u * 6) * 1.6 + chi) * sol + treme; c0.z += (Math.cos(T * 4.4 + R.sem * 2 + u * 6) * 1.6 + chi) * sol;
        // a ponta solta-se do tronco enquanto procura caminho, e volta a encostar-se
        const larga = 1 + .22 * sol * alto - (.10 * S2(TP.torce[0], TP.abre, T) + .42 * funde) * Math.min(1, lim(c0.y / 16)); c0.x *= larga; c0.z *= larga;
        const w = torce * c0.y * .01, cw = Math.cos(w), sw = Math.sin(w), cx = cw * c0.x + sw * c0.z; c0.z = -sw * c0.x + cw * c0.z; c0.x = cx;
        b0.crossVectors(t1, eixo.set(c0.x, 0, c0.z).normalize()).normalize(); n0.crossVectors(b0, t1).normalize();
        const po = Math.sqrt(Math.max(0, 1 - Math.max(0, (k - .74) / .26) ** 2)), rr0 = gros * (1 - .55 * k) * (.12 + .88 * po) * (i === N ? .05 : 1) * (puxa > .01 ? Math.sqrt(lim(.02 + k * 7)) : 1) + .05;
        for (let j = 0; j < K; j++) {
          const a = j / K * 6.2832 + u * 5, ca = Math.cos(a), sa = Math.sin(a), sul = Math.sin(a * 3 + R.sem), rr = rr0 * (1 + .11 * sul + .08 * Math.sin(u * 37 + R.sem + a)), o = (base + i * K + j) * 3, nx = n0.x * ca + b0.x * sa, ny = n0.y * ca + b0.y * sa, nz = n0.z * ca + b0.z * sa;
          pos[o] = c0.x + nx * rr; pos[o + 1] = c0.y + ny * rr; pos[o + 2] = c0.z + nz * rr; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; const m = lim(.32 + sul * .2 + .3 * S((u - g + .16) / .16) * (1 - S((T - R.at - R.dura) * 2))); for (let q = 0; q < 3; q++) cor[o + q] = mis(ESC[q], CLA[q], m);
        }
      } n++;
    }
    D.geo.setDrawRange(0, n * N * K * 6); for (const k of ['position', 'normal', 'color']) D.geo.attributes[k].needsUpdate = true;
  }

  function desenhaBocados(D, T) {
    let n = 0, m = 0, f = 0;
    // terra: um montinho em cada buraco e torrões que saltam e caem
    D.R.forEach((R, i) => {
      if (R.rebento && T > 1.6) return; const p = R.P[0], y0 = R.fora ? CHAO : 0, k = salta(T - R.at + .06, .16) * (1 - S2(TP.abre + .1 + R.some * 3, TP.abre + .6 + R.some * 3, T)); if (T < R.at - .06 || k < .01) return;
      for (let j = 0; j < 6; j++) { const a = j * 1.047 + acaso(i * 9 + j), q = R.r * (.75 + acaso(i + j * 3) * .35), s = R.r * (.34 + .2 * acaso(i * 5 + j)) * k; poe(D.terra, n++, p.x + Math.cos(a) * q, y0 + s * .25, p.z + Math.sin(a) * q, a, a * 2, 0, s, s * .8, s, BARRO[(i + j) % 4]); }
      for (let j = 0; j < 3; j++) { const t = T - R.at - .03 * j, vy = 95 + acaso(i * 3 + j) * 95, y = y0 + vy * t - 260 * t * t; if (t < 0 || y < y0) continue; const a = acaso(i * 7 + j * 2) * 6.28, v = 22 + acaso(i + j) * 38, s = 1.3 + acaso(i * 2 + j) * 1.6; poe(D.terra, n++, p.x + Math.cos(a) * v * t, y, p.z + Math.sin(a) * v * t, t * 9, t * 7, 0, s, s, s, BARRO[(i * 2 + j) % 4]); } });
    // sumo: gotinhas que saem com cada dentada e desaparecem logo
    TRINCA.forEach(([at, , gotas], q) => { const o = D.trinca[q]; if (o) for (let j = 0; j < gotas; j++) { const t = T - at - acaso(j + q * 7) * .03, a = (acaso(j * 3 + q) - .5) * 2.4, vel = 38 + acaso(j * 5 + q) * 46, s = (.32 + .34 * acaso(j * 2 + q)) * S(t * 30) * (1 - S((t - .22) / .2)); if (t > 0 && t < .42) poe(D.terra, n++, o.x + Math.sin(a) * (7 + vel * t), o.y + (18 + acaso(j * 7 + q) * 48) * t - 250 * t * t, o.z + Math.cos(a) * vel * t, 0, 0, a, s, s * 1.5, s, SUMO); } });
    mostra(D.terra, n);
    // madeiras: saltam do chão com as raízes, dão a volta ao tronco e encaixam nele
    for (let i = 0; i < 12; i++) {
      const at = TP.racha + .22 + i * .072, t = (T - at) / (.74 + .1 * acaso(i)), some = S2(TP.torce[0] + .12 + i * .02, TP.abre + .04, T); if (t <= 0 || some >= 1) continue; const a0 = i * 2.4 + .5, d = 70 + acaso(i * 3) * 22, h = 12 + (i * 41 % 72), k = lim(t), a = a0 + 1.9 * sai(k), R = mis(d, 27, S(k)) - some * 12, y = mis(-14, h, sai(k)) + Math.sin(k * Math.PI) * 34, q = S(k * 5) * (.62 + .45 * acaso(i * 5)) * (1 - some * .7), g = (1 - S(k)) * 9, bate = 1 + .25 * abana(T - at - .8, 22, 9);
      poe(D.lascas, m++, Math.cos(a) * R, y, Math.sin(a) * R, .12 + g * .6, Math.PI / 2 - a + g * .4, (acaso(i * 11) - .5) * .7 + g * .3, q * bate, q, q);
    } mostra(D.lascas, m);
    // lascas de maçã: saltam dos lábios a rodar, caem com peso, dão um saltinho na base e ficam pousadas um instante
    const c = [0, 0]; let e = 0; TRINCA.forEach(([at, quantas], q) => { const o = D.trinca[q]; for (let j = 0; j < quantas; j++) {
      const i = e++, t = T - at - acaso(i * 3 + 1) * .05; if (!o || t <= 0) continue; const pele = i % 3 !== 2, tam = (pele ? .7 : .55) + .32 * acaso(i * 7 + 2), a = ((j + .5) / quantas - .5) * 2.7 + (acaso(i * 5) - .5) * .6, vel = 50 + 30 * acaso(i * 11 + 4), vy = 52 + 64 * acaso(i * 13 + 6), chao = .5 + tam * .6, x0 = o.x + Math.sin(a) * 9, z0 = o.z + Math.cos(a) * 2;
      const cai = (vy + Math.sqrt(vy * vy + 1000 * (o.y - chao))) / 500, vb = .25 * (500 * cai - vy), pula = vb / 250, tb = t - cai, k = lim(tb / (pula * 1.5)), anda = t < cai ? t : cai + pula * .5 * sai(k), y = t < cai ? o.y + vy * t - 250 * t * t : chao + Math.max(0, vb * tb - 250 * tb * tb);
      const some = S((T - 7.05 - acaso(i * 17) * .4) / .28), s = tam * S(t / .07) * (1 - some); if (some >= 1) continue; const falta = Math.max(0, cai + pula - t), gira = (acaso(i * 19) < .5 ? -1 : 1) * (7 + 6 * acaso(i * 23));
      const L = D.maca[pele ? 0 : 1], m = pele ? 0 : 1; poe(L, c[m]++, x0 + Math.sin(a) * vel * anda, y, z0 + Math.cos(a) * vel * .56 * anda, (i % 2 ? 1 : -1) * 1.45 + falta * gira, falta * gira * .35, acaso(i * 29) * 6.28, s, s, s);
    } }); mostra(D.maca[0], c[0]); mostra(D.maca[1], c[1]);
    // folhas: rebentam com a copa, caem quando se sacode e uma salta quando trinca a maçã
    const cai = (at, n, x, y, z, va, vy, s0, fases) => { for (let i = 0; i < n; i++) { const t = T - at - acaso(i + at) * .08; if (t <= 0 || t > 1.5) continue; const a = i / n * 6.283 + acaso(i * 3 + at), v = va * (.6 + .7 * acaso(i * 7 + at)), tr = (1 - Math.exp(-t * 3)) / 3, q = s0 * S(t * 9) * (1 - S((t - 1) / .5)) * (.7 + .5 * acaso(i * 2)); poe(D.folhas, f++, x + Math.cos(a) * v * tr + Math.sin(t * 5 + i) * 4 * t, y + vy * (.6 + .6 * acaso(i)) * tr - 34 * t * t, z + Math.sin(a) * v * tr, Math.sin(t * 6 + i) * .9, a + t * 2, Math.cos(t * 5 + i) * .8, q, q, q, D.FOLHA[i % 3]); } };
    cai(TP.abre + .06, 13, 0, 92, 0, 190, 150, .62); cai(TP.susto + .08, 5, 0, 96, 4, 120, 110, .5);
    mostra(D.folhas, f);
  }

  /* ---------- a pose, somada à de parado ---------- */
  const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), v = new V(), v2 = new V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), um = new V(1, 1, 1), DENTRO = new V(0, -9.5, 0), LABIOS = new V(0, 57, 25), LABIO = new V(0, 60, 41), LINGUA = new V(0, 49, 10), CEU = new V(0, 57, 8), FUNDO = new V(); // meio da maçã a contar do pé; meio da boca a contar da cabeça
  // guarda onde estão os pés antes de mexer no tronco; fixa() volta a pô-los lá
  function ondePes(O) { const p = [O.peD, O.peE, O.peT]; O.anca.updateMatrix(); const M = p.map(o => { o.updateMatrix(); return new THREE.Matrix4().multiplyMatrices(O.anca.matrix, o.matrix); }); p.fixa = () => { O.anca.updateMatrix(); M1.copy(O.anca.matrix).invert(); p.forEach((o, i) => M2.multiplyMatrices(M1, M[i]).decompose(o.position, o.quaternion, v2)); Figura.kit.raizes(O); }; return p; }

  /* ---------- parado no ecrã inicial ----------
     Respira, passa uma brisa que lhe sabe bem, e de vez em quando olha para a fruta. Volta sempre à frente, a sorrir. Se lhe tocam, dá lugar à chicotada */
  const VOLTA = 17; // segundos até repetir
  function parado(b, T, dt, ataca) {
    const D = b.entrada; if (!D) return; const O = b.O, d = Math.min(dt, .05), c = T % VOLTA, w = D.calma = (D.calma ?? 0) + ((ataca ? 0 : 1) - (D.calma ?? 0)) * (1 - Math.exp(-d * (ataca ? 14 : 1.6))), pes = ondePes(O), janela = (a, z, s = .8) => S2(a, a + s, c) * (1 - S2(z - s, z, c)) * w;
    const ar = Math.sin(T * 1.55) * w, peso = Math.sin(T * .62) * w, brisa = janela(2.6, 6.4, 1.2), onda = Math.sin((c - 2.6) * 2.5) * brisa, maca = janela(8.2, 11), outra = janela(12.8, 15.2), mimo = maca * S2(8.9, 9.5, c) * (1 - S2(9.9, 10.5, c));
    const alto = 1 + .009 * ar; b.tr.scale.set(alto ** -.6, alto, alto ** -.6);
    O.anca.rotation.z += peso * .022 - brisa * .03 - onda * .02; O.peito.rotation.z += peso * .016 - brisa * .025 - onda * .02; O.peito.rotation.x -= ar * .012;
    O.cabeca.rotation.x += -ar * .02 - brisa * .07 + maca * .05 + outra * .08 + mimo * .04; O.cabeca.rotation.y += -maca * .4 + outra * .38; O.cabeca.rotation.z += -peso * .03 + brisa * .06 + maca * .07 - outra * .08;
    O.bracoD.rotation.z += -ar * .035 - brisa * .08 - onda * .05 - mimo * .22; O.anteD.rotation.z += -onda * .06 - mimo * .12; O.bracoE.rotation.z += ar * .035 - brisa * .05 - onda * .05 + outra * .13; O.anteE.rotation.z += -onda * .07 + outra * .06;
    O.copa.rotation.z += -brisa * .05 - Math.sin((c - 2.9) * 2.5) * brisa * .05; O.folhaT.rotation.z += -brisa * .1 - Math.sin((c - 3.1) * 2.5) * brisa * .14; for (const k of ['maca', 'laranja', 'pera']) O[k].rotation.z += -Math.sin((c - 3.1) * 2.5) * brisa * .12; pes.fixa();
    const gosto = janela(3.3, 5.7, .7); D.U.uR.value.y = gosto * .95; if (gosto > .001) for (const o of [O.olhoD, O.olhoE]) o.scale.multiplyScalar(Math.max(.001, 1 - S(gosto * 1.25))); // fecha os olhos devagar, a gozar a brisa
  }

  function entra(b, T, dt, tint = 0, ataca = false) {
    if (T >= TP.fim) { if (b.entrada && !b.entrada.limpo) { const D = b.entrada; D.gr.visible = false; D.U.uN.value.set(200, 0, 0, 0); D.U.uR.value.set(0, 0, 0, 0); D.U.uV.value = D.U.uS.value = 0; b.tr.scale.set(1, 1, 1); D.limpo = true; } parado(b, T - TP.fim, dt, ataca); return; }
    const D = b.entrada || prepara(b, tint), O = b.O, A = TP.abre, X = TP, L = TP.alivio, d = Math.min(dt, .05); if (T < D.T) { Object.assign(D.mola, { x: 0, vx: 0, z: 0, vz: 0, ax: 0, az: 0 }); D.sai = null; D.trinca.length = 0; } D.T = T; D.limpo = false; D.calma = 0; D.gr.visible = T < X.come + 1.6 || (T > X.susto && T < L + 1.8); for (const m of b.tr.children) if (m.isSkinnedMesh) m.visible = T >= X.tronco[0];
    const pes = ondePes(O);

    // tronco a formar-se
    const frente = via(T, [X.tronco[0], -14], [1.5, 26], [1.95, 66], [X.tronco[1], 112], [A + .14, 140]), veios = 1 - S2(A - .02, A + .3, T), torce = via(T, [X.torce[0], 0], [X.torce[1] - .05, 1.25], [A + .13, -.22], [A + .3, .07], [A + .45, 0]);
    // peso: encolhe-se para ganhar força, estica ao abrir, assenta
    const ma = X.mastiga, dentada = T => { const m = T > ma[0] && T < ma[1] ? (T - ma[0]) / (ma[1] - ma[0]) * 3 : -1; return m < 0 ? [m, 0, 0] : [m, Math.sin((m % 1) * Math.PI) ** 1.4, Math.floor(m) % 2 ? 1 : -1]; }, [mast, dente, lado] = dentada(T);
    const P = amacia(T, T => { const [, dente, lado] = dentada(T); return {
      alto: via(T, [X.torce[0], 1], [X.torce[1] - .04, .84], [A + .13, 1.17], [A + .29, .93], [A + .43, 1.03], [A + .57, 1]) + via(T, [X.balanco, 0], [X.larga - .13, -.085], [X.larga + .03, .085], [X.larga + .25, 0]) + via(T, [X.come - .16, 0], [X.come - .02, .05], [X.come + .08, -.1], [X.come + .26, .02], [X.come + .4, 0]) - .035 * Math.exp(-(((T - X.engole - .2) / .09) ** 2)) + via(T, [X.olhos, 0], [X.olhos + .5, .028], [X.olhos + .92, 0]) + via(T, [X.susto - .1, 0], [X.susto, -.06], [X.susto + .12, .085], [X.susto + .3, .03], [X.nasce[1] - .1, .022], [L + .2, .012], [L + .95, .05], [L + 1.1, .05], [L + 1.55, -.012], [L + 2.05, -.034], [L + 2.9, 0]),
      inc: via(T, [A, .1], [A + .14, -.16], [A + .32, .05], [A + .5, 0], [X.balanco, 0], [X.larga - .12, .17], [X.larga + .06, -.14], [5.1, -.2], [X.come - .1, -.27], [X.come + .1, .12], [X.come + .32, 0], [X.engole, 0], [X.engole + .1, -.09], [X.engole + .3, .03], [X.engole + .62, -.03], [X.susto - .1, 0], [L, 0], [L + .92, -.075], [L + 1.05, -.075], [L + 1.5, .03], [L + 1.95, .085], [L + 2.85, 0]),
      pende: via(T, [X.olha - .06, 0], [X.olha + .16, .05], [X.balanco, .05], [X.larga - .12, .13], [X.larga + .06, -.09], [X.larga + .4, .02], [X.come - .1, .03], [X.come + .1, 0]) + via(T, [X.susto - .1, 0], [X.susto, .03], [X.susto + .13, -.2], [X.susto + .34, -.14], [L - .1, -.12], [L + .75, 0]),
      torce: via(T, [X.balanco, 0], [X.larga - .12, -.3], [X.larga + .07, .24], [X.larga + .4, .02], [X.come, 0]),
      // cabeça: cx - olha para cima, cy - olha para a direita dele (onde está a maçã)
      cx: via(T, [A, .22], [X.olhos - .05, .2], [X.olhos + .52, -.09], [X.olhos + .9, 0], [X.olha, 0], [X.olha + .14, .06], [X.balanco, .02], [X.larga - .1, .1], [X.larga + .1, -.2], [5.05, -.46], [X.come - .24, -.4], [X.come - .04, -.34], [X.come + .09, .16], [X.mastiga[0], 0], [X.engole - .04, .1], [X.engole + .08, -.2], [X.engole + .36, .03], [X.engole + .68, -.04], [X.susto - .1, 0], [X.susto, .07], [X.susto + .13, -.13], [X.susto + .4, .02], [L, .03], [L + .5, -.02], [L + 1.05, -.1], [L + 1.2, -.095], [L + 1.7, .06], [L + 2.1, .1], [L + 2.9, 0]) + dente * .09,
      cy: via(T, [X.olha - .04, 0], [X.olha + .14, -.46], [X.balanco + .1, -.46], [X.larga - .08, -.36], [X.larga + .12, -.3], [5.05, -.16], [X.come - .1, 0], [X.susto - .16, 0], [X.susto - .02, -.2], [X.susto + .12, -.5], [L - .05, -.44], [L + .3, -.25], [L + .85, 0]),
      cz: via(T, [X.olhos, 0], [X.olhos + .4, -.07], [X.olha, 0], [X.olha + .16, .1], [X.balanco, .1], [X.larga, 0], [X.engole + .1, 0], [X.engole + .55, .06], [X.susto - .06, .01], [X.susto + .14, -.09], [X.nasce[1] - .3, .1], [L, .1], [L + .8, .01], [L + 1.2, 0], [L + 2.05, .055], [L + 2.95, 0]) + dente * lado * .05,
      // ramos: rD - levanta o direito, rE + levanta o esquerdo; f = para trás e para a frente; p = ponta
      rD: via(T, [A, .5], [A + .16, -.82], [A + .36, .16], [A + .54, -.05], [X.olhos + .55, -.17], [X.olhos + .95, 0], [X.olha + .2, -.16], [X.balanco, -.16], [X.larga - .13, .5], [X.larga + .05, -.92], [X.larga + .26, -.6], [5.2, -.28], [X.come - .06, -.3], [X.come + .1, .22], [X.come + .34, 0], [X.susto - .02, 0], [X.susto + .12, .2], [X.susto + .4, .07], [L, .05], [L + .95, -.13], [L + 1.12, -.13], [L + 1.7, .1], [L + 2.05, .13], [L + 2.9, 0]),
      rE: via(T, [A, -.5], [A + .19, .82], [A + .4, -.16], [A + .58, .05], [X.olhos + .6, .17], [X.olhos + 1, 0], [X.balanco, 0], [X.larga - .12, -.24], [X.larga + .08, .4], [X.larga + .5, .22], [X.come - .06, .34], [X.come + .1, -.2], [X.come + .34, 0], [X.susto - .02, 0], [X.susto + .13, .95], [X.susto + .36, .72], [L - .1, .6], [L + .5, .2], [L + .98, .16], [L + 1.12, .16], [L + 1.72, -.1], [L + 2.1, -.13], [L + 2.92, 0]),
      fD: via(T, [X.balanco, 0], [X.larga - .13, .34], [X.larga + .05, -.12], [X.larga + .4, 0]),
      pD: via(T, [X.balanco, 0], [X.larga - .1, .34], [X.larga + .08, -.42], [X.larga + .3, .12], [X.larga + .5, 0]),
      y: -dente * 1.1 + via(T, [X.engole + .1, 0], [X.engole + .2, 2], [X.engole + .36, 0]),
    }; });
    b.tr.scale.set(P.alto ** -.55, P.alto, P.alto ** -.55);
    // o susto deixa-o a tremer um bocadinho enquanto a maçã incha
    const tre = Math.sin(T * 44) * S2(X.susto + .14, X.susto + .3, T) * (1 - S2(X.nasce[1] - .25, X.nasce[1] + .1, T));
    P.pende += tre * .007; P.cy += tre * .012; P.rD += tre * .012; P.rE += tre * .02;
    O.anca.position.y += P.y; O.anca.rotation.x += P.inc * .5; O.anca.rotation.y += P.torce * .4; O.anca.rotation.z += P.pende * .6; O.peito.rotation.x += P.inc * .4; O.peito.rotation.y += P.torce * .6; O.peito.rotation.z += P.pende * .35;
    O.cabeca.rotation.x += P.cx; O.cabeca.rotation.y += P.cy; O.cabeca.rotation.z += P.cz; O.bracoD.rotation.z += P.rD; O.bracoD.rotation.y += P.fD; O.anteD.rotation.z += P.pD + P.rD * .25; O.bracoE.rotation.z += P.rE; O.anteE.rotation.z += P.rE * .3;
    pes.fixa(); pes.forEach((o, i) => { const at = 1.2 + i * .1; o.scale.setScalar(T < at ? .001 : mis(.35, 1, sai((T - at) / .55))); }); // os pés não saem do sítio; crescem com as raízes que lá chegam

    // mola: copa, folhas e fruta chegam depois do corpo e ainda balançam quando ele pára
    const m = D.mola, az = (P.pende + P.cz) * 60 + (P.torce + P.cy) * 16, ax = (P.inc + P.cx) * 60; m.vz += (m.az - az) * 6 - m.z * 170 * d - m.vz * 8 * d; m.z += m.vz * d; m.vx += (m.ax - ax) * 6 - m.x * 170 * d - m.vx * 8 * d; m.x += m.vx * d; m.az = az; m.ax = ax; const mz = Math.max(-10, Math.min(10, m.z)) * .02, mx = Math.max(-10, Math.min(10, m.x)) * .02, vivo = T > A ? 1 : 0;
    O.copa.rotation.z += mz * vivo; O.copa.rotation.x += mx * vivo; O.folhaT.rotation.z += mz * 2.4 * vivo; O.folhaT.rotation.x += mx * 2 * vivo; for (const k of ['maca', 'laranja', 'pera']) { O[k].rotation.z += mz * 2.4 * vivo; O[k].rotation.x += mx * 1.6 * vivo; }

    // ramos, copa e fruta a abrir
    const bD = salta(T - A + .04, .17), bE = salta(T - A - .01, .17), mD = salta(T - A - .06, .17), mE = salta(T - A - .10, .17); O.bracoD.scale.setScalar(bD); O.bracoE.scale.setScalar(bE); O.anteD.scale.setScalar(mD); O.anteE.scale.setScalar(mE); O.folhaT.scale.setScalar(salta(T - A - .16, .16)); O.laranja.scale.setScalar(salta(T - A - .30, .15)); O.pera.scale.setScalar(salta(T - A - .40, .15)); O.maca.scale.setScalar(salta(T - A - .20, .15));

    for (const c of D.cinto) { D.ec ??= c.scale.x; c.scale.setScalar(D.ec * salta(T - A - .22, .16)); }

    // cara: boca (0 aberta, 1 fechada, negativo muito aberta) e olhos (1 fechados)
    const come = X.come, fecha = via(T, [X.olhos - .02, .97], [X.olhos + .5, 0], [X.balanco, 0], [X.larga - .16, .5], [X.larga + .04, 0], [come - .3, -.1], [come - .14, -.95], [come + .025, -.95], [come + .09, .98], [X.mastiga[0], .95], [X.engole + .16, .95], [X.engole + .46, 0], [X.susto, 0], [X.susto + .1, -.12], [X.susto + .4, .12], [L, .15], [L + .8, .5], [L + 1.08, .52], [L + 1.35, .12], [L + 1.75, .16], [L + 2.6, 0]) - (mast < 0 ? 0 : dente * .3);
    const feliz = via(T, [X.olhos, 1], [X.olhos + .22, .5], [X.olhos + .34, .5], [X.olhos + .6, 0], [come - .02, 0], [come + .08, 1], [X.engole + .24, 1], [X.engole + .46, 0], [X.susto - .06, 0], [X.susto + .1, -.2], [L, -.12], [L + .35, 0], [L + .85, 0], [L + 1.2, .95], [L + 1.95, .95], [L + 2.35, 0]);
    const abre = via(T, [X.olhos + .02, .001], [X.olhos + .16, .75], [X.olhos + .6, 1.06], [X.larga, 1.1], [X.larga + .12, 1.32], [come - .1, 1.3], [come + .04, .001], [X.engole + .24, .001], [X.engole + .44, 1.04], [X.susto - .04, 1.04], [X.susto + .1, 1.42], [X.nasce[1], 1.34], [L + .5, 1], [L + .92, .95], [L + 1.16, .001], [L + 2, .001], [L + 2.32, .97], [L + 2.7, 1]);
    const pisca = T > X.olhos + .7 && feliz === 0 ? Math.min(1, O.olhoD.scale.y) : 1; for (const o of [O.olhoD, O.olhoE]) o.scale.set(mis(1, abre, .4) * (abre < .02 ? .001 : 1), Math.max(.001, abre * pisca), abre < .02 ? .001 : 1);
    D.U.uN.value.set(frente > 134 ? 200 : frente, veios, torce, via(T, [X.engole, 58], [X.engole + .46, 12])); D.U.uR.value.set(fecha, feliz, S2(X.engole, X.engole + .08, T) * (1 - S2(X.engole + .34, X.engole + .5, T)), mast < 0 ? via(T, [come + .04, 0], [come + .1, 1], [X.mastiga[0], .9], [X.engole + .02, .6], [X.engole + .1, 0]) * (T < X.mastiga[0] ? -1 : 0) : lado * (.55 + .45 * dente));

    /* a maçã: sai do ramo no sítio onde está, sobe a rodar, pára um instante no alto e cai na boca */
    b.tr.updateMatrixWorld(true); M1.copy(b.tr.matrixWorld).invert(); const noCorpo = (o, p) => p.applyMatrix4(o.matrixWorld).applyMatrix4(M1), naBoca = (p, k) => noCorpo(O.peito, p.clone().applyMatrix4(D.osso.peito)).lerp(noCorpo(O.cabeca, p.clone().applyMatrix4(D.osso.cabeca)), k); D.U.uV.value = 0; D.U.uS.value = via(T, [X.susto - .02, 0], [X.susto + .1, 1], [X.nasce[1], .85], [L, .75], [L + .55, 0]);
    if (T >= X.larga) {
      if (!D.sai) { M2.multiplyMatrices(M1, O.maca.matrixWorld).decompose(v, qa, v2); D.sai = { p: DENTRO.clone().applyQuaternion(qa).add(v), q: qa.clone() }; }
      TRINCA.forEach(([at], q) => { if (T >= at && !D.trinca[q]) D.trinca[q] = naBoca(LABIOS, .5); }); // de onde salta cada dentada
      if (T < come + .07) {
        // cai à frente da cara até aos lábios; depois, com o mesmo balanço, escorrega inteira para dentro, assenta na língua e a boca fecha-se por cima
        const toca = come - .11, w = lim((T - toca) / .14), fim = S2(come + .02, come + .07, T), labio = naBoca(LABIO, .5), u0 = lim((T - X.larga) / (toca - X.larga)), u = u0 + 1.2 * u0 * (1 - u0) ** 3, h = 4 * u * (1 - u), est = 1 + .13 * Math.abs(1 - 2 * u) * (1 - S(w * 1.5)), e = 1 - .4 * S(fim * 1.6 - .6); // o que encolhe já está tapado pelos lábios
        const p = v.set(mis(D.sai.p.x, labio.x, u), mis(D.sai.p.y, labio.y, u) + h * ARCO, mis(D.sai.p.z, labio.z, u) + h * 13); if (w > 0) { const f = naBoca(FUNDO.copy(LINGUA).lerp(CEU, fim), .25 + .25 * fim), q = 1 - w; p.lerp(f, w * w * (3 - 2 * w)); p.y -= 25 * w * q * q; p.z -= 4 * w * q * q; }
        qb.setFromAxisAngle(v2.set(.35, .1, -1).normalize(), u * Math.PI * 4); qa.copy(D.sai.q).slerp(new THREE.Quaternion(), u).premultiply(qb); if (w > 0) qa.premultiply(qb.setFromAxisAngle(v2.set(1, 0, 0), w * (2 - w) * .5));
        const c = DENTRO.clone().multiplyScalar(e).applyQuaternion(qa), al = p.clone().sub(c); M2.compose(al, qa, v2.set(e / Math.sqrt(est), e * est, e / Math.sqrt(est))); O.maca.parent.updateWorldMatrix(true, false); M1.multiply(O.maca.parent.matrixWorld).invert().multiply(M2).decompose(O.maca.position, O.maca.quaternion, O.maca.scale);
      } else { // nasce outra no mesmo sítio: um botão verde que incha, fica vermelho e dá um saltinho
        const [a, z] = X.nasce, k = lim((T - a) / (z - a)); O.maca.position.copy(O.maca.p0); O.maca.scale.setScalar(k <= 0 ? .001 : k < 1 ? mis(.001, .3, S(k * 5)) + .58 * S((k - .18) / .82) + .035 * Math.sin(k * 26) * S(k * 3) : 1 + .26 * Math.exp(-(T - z) * 7) * Math.sin((T - z) * 19 + .35) - .12 * Math.exp(-(T - z) * 14)); D.U.uV.value = 1 - S((k - .62) / .38);
      }
    } else O.maca.position.copy(O.maca.p0);
    if (D.gr.visible) { desenhaRaizes(D, T, torce); desenhaBocados(D, T); }
  }
  // câmara do ecrã inicial: chega-se ao chão, abre quando ele rebenta e quando atira, e treme um pouco nas pancadas. perto = 1 é a distância normal
  function camara(T) {
    if (T >= TP.fim) return { perto: 1, x: 0, y: 0 }; const A = TP.abre, tr = .9 * S2(TP.racha, TP.racha + .1, T) * (1 - S2(1.3, 1.9, T)) + 2.6 * Math.exp(-Math.max(0, T - A) * 9) * (T > A ? 1 : 0) + 1.6 * Math.exp(-Math.max(0, T - TP.come) * 11) * (T > TP.come ? 1 : 0);
    return { perto: via(T, [0, .9], [TP.racha, .88], [1.7, .97], [TP.torce[1], .93], [A + .16, 1.05], [A + .6, 1], [TP.balanco, .97], [TP.larga + .3, 1.09], [TP.come - .3, 1.06], [TP.come + .12, .9], [TP.engole, .92], [TP.susto, .95], [TP.susto + .2, .9], [TP.alivio, .92], [TP.fim, 1]), x: Math.sin(T * 71) * tr, y: Math.cos(T * 83) * tr };
  }
  const larga = b => b.entrada?.geo.dispose(); // quando ele sai do ecrã
  return { entra, larga, camara, FIM: TP.fim, TEMPOS: TP };
})();
