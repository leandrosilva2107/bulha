// Entrada do Yipsilon no ecrã inicial: cai uma gota, abre-se a poça e ele sobe de dentro dela devagar, da cabeça aos pés, com a tinta a escorrer-lhe pelo corpo. Acendem-se os olhos e a gema, tira um pé e depois o outro, sacode a cabeça e agacha-se.
// O corpo é sempre a escultura inteira (o sombreador em figura.js, `emerge`, trata do que ainda está dentro da poça). Os tempos estão todos em TP; mudar aqui muda tudo o resto.
const Yipsilon = (() => {
  const V3 = THREE.Vector3, lim = x => Math.max(0, Math.min(1, x)), S = x => { x = lim(x); return x * x * (3 - 2 * x); }, pt = (a, b, t) => lim((t - a) / (b - a)), sino = (a, b, t) => Math.sin(Math.PI * pt(a, b, t));
  const TP = { bate: .34, abre: 1.15, sobe: 1.0, fora: 3.3, olhos: 2.62, peD: [3.22, 3.78], peE: [3.7, 4.22], seca: [3.55, 4.75], abana: [4.2, 4.72], agacha: 4.72, fim: 5.7 }, FIM = TP.fim, AX = 15.5; // AX: afastamento dos pés enquanto sobe
  // passa por todos os valores sem parar nem passar do ponto
  function trilho(K) {
    const n = K.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])); for (let i = 0; i < n; i++) m.push(!i || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
    return t => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, v = u * u, w = v * u; return K[i][1] * (2 * w - 3 * v + 1) + h * m[i] * (w - 2 * v + u) + K[i + 1][1] * (3 * v - 2 * w) + h * m[i + 1] * (w - v); };
  }
  const C = {
    fundo: trilho([[TP.sobe, 170], [1.35, 152], [1.9, 104], [2.5, 47], [2.95, 13], [TP.fora, 0]]),                 // quanto falta sair
    tinta: trilho([[1.5, 190], [1.95, 150], [2.6, 84], [3.2, 26], [3.75, -4], [4.1, -26]]),                         // até onde a tinta já escorreu
    luz: trilho([[TP.olhos, 0], [TP.olhos + .12, 1.7], [TP.olhos + .22, .55], [TP.olhos + .42, 1.75], [3.7, 1.15], [4.45, 1.05], [4.72, 1.65], [5.1, 1.1], [FIM, 1]]),
    palpebra: trilho([[TP.olhos - .02, .04], [TP.olhos + .1, .7], [TP.olhos + .2, .45], [TP.olhos + .45, 1.12], [TP.olhos + .75, 1]]),
    cx: trilho([[1.2, .62], [2.2, .55], [2.95, -.17], [3.5, -.1], [4.15, .16], [4.5, .2], [4.9, -.02], [FIM, 0]]), px: trilho([[1.2, .3], [2.2, .24], [3.0, -.17], [3.6, -.12], [4.2, .1], [4.75, .02], [FIM, 0]]),
    hy: trilho([[1.2, 4], [2.9, 6.6], [3.3, 5], [3.72, 3.4], [4.2, .4], [4.5, -1], [FIM, 0]]), hx: trilho([[3.1, 0], [3.42, 5.5], [3.68, 3.4], [3.95, -5.4], [4.25, 0]]),
    bracos: trilho([[1, 1], [2.55, 1], [3.15, 0]]), abre: trilho([[2.5, 0], [3.12, 1], [3.6, .75], [4.2, .2], [4.7, 0]]),
  };
  // o que a pose de sempre recebe de novo em cada instante (lido em animaSombra)
  function pose(T) {
    const s = pt(...TP.abana, T), ab = Math.sin(s * Math.PI * 5) * (1 - s) ** .8 * S(s * 8), l = { T, luz: C.luz(T), palpebra: C.palpebra(T), cx: C.cx(T), cy: ab * .34, cz: ab * -.1, hx: C.hx(T), hy: C.hy(T), px: C.px(T), py: ab * -.05 + C.hx(T) * .012, k: 1 - S((T - TP.agacha) / .8), q: S((T - TP.agacha) / .9), pes: {}, maos: {}, dobra: 0 };
    for (const L of [-1, 1]) { const [a, b] = L < 0 ? TP.peD : TP.peE, u = pt(a, b, T), e = S(u), y = Math.sin(Math.PI * u) ** 1.2 * 15; l.pes[L] = [L * (AX + (19.5 - AX) * e), 12 + y, (L < 0 ? 5 : 0) * Math.sin(Math.PI * u) - 2 + (L < 0 ? 2.5 : -2) * e, .42 * Math.sin(Math.PI * lim(u * 1.5)) * (u < .67 ? 1 : 0) - .3 * sino(.55, 1, u), L * .12]; }
    // braços: sobem recolhidos ao corpo, abrem com as garras esticadas quando o peito sai e voltam a cair
    const c = C.bracos(T), o = C.abre(T); for (const L of [-1, 1]) l.maos[L] = { c, o }; l.dobra = .55 * c - .42 * o; return l;
  }
  let P; function cria(sc) {
    const NR = 26, NA = 72, g = new THREE.BufferGeometry(), I = [], n = NR * NA + 1, M = Gosma.mat(); M.fragmentShader = M.fragmentShader.replace('c *= .42;', 'c = c * vec3(.2, .2, .17) + vec3(.5, .47, .6) * (pow(b, 22.) * .55 + smoothstep(.9, .97, b) * .1) + vec3(.03, .026, .04) * pow(1. - nv, 3.);'); /* o mesmo preto molhado do corpo */ for (let i = 0; i < NA; i++) { const j = (i + 1) % NA; I.push(0, 1 + j, 1 + i); for (let k = 0; k < NR - 1; k++) { const a = 1 + k * NA, b = a + NA; I.push(a + i, a + j, b + i, a + j, b + j, b + i); } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('polar', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(I); P = new THREE.Group(); P.g = g; P.M = M; P.NR = NR; P.NA = NA; const m = new THREE.Mesh(g, M); m.frustumCulled = false; m.receiveShadow = false; P.add(m); P.pele = m;
    const e = new THREE.SphereGeometry(1, 16, 12); P.gotas = Array.from({ length: 20 }, () => { const o = new THREE.Mesh(e, M); o.visible = false; o.castShadow = true; P.add(o); return o; });
    P.fios = [0, 1].map(() => { const c = new THREE.CylinderGeometry(1, 1, 1, 14, 12, true), o = new THREE.Mesh(c, M); o.frustumCulled = false; o.visible = false; P.add(o); return o; }); sc.add(P); return P;
  }
  // gotas: [quando, dura, x, z, altura inicial, para o lado, para a frente, para cima, tamanho]
  const GOTAS = [...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * .9 + .3; return [TP.bate, .5 + .05 * (i % 3), Math.cos(a) * 6, Math.sin(a) * 5, 2, Math.cos(a) * (32 + i * 7 % 17), Math.sin(a) * 26, 66 + i * 29 % 34, 1.5 + i % 3 * .45]; }),
    [2.28, .42, -27, 8, 42, 0, 0, 0, 1.5], [2.52, .46, 28, 7, 47, 0, 0, 0, 1.7], [2.86, .5, -25, 9, 54, 0, 0, 0, 1.3], [3.02, .5, 24, 10, 52, 0, 0, 0, 1.2],
    [3.72, .34, -21, 14, 2, -26, 16, 48, 1.3], [3.72, .38, -17, 16, 2, 4, 26, 56, 1.1], [4.17, .34, 21, 12, 2, 26, 14, 48, 1.3], [4.17, .36, 17, 14, 2, -3, 26, 54, 1.1],
    ...[0, 1, 2, 3, 4].map(i => { const l = i % 2 ? 1 : -1; return [TP.abana[0] + .08 + i * .075, .62, l * 11, 6, 128 + i * 2, l * (52 + i * 6), 14 - i * 5, 26 + i * 6, 1.7 - i * .15]; })];
  // tudo o que é tinta e não é corpo: a gota que cai, a poça com ondas, os salpicos e os fios que prendem os pés
  const ondas = [[TP.bate, 1.], [TP.peD[1], .55, -19.5, 4], [TP.peE[1], .55, 19.5, 2]];
  function poca(sc, T, y0, e, b) {
    if (T >= FIM || T < 0) { if (P) P.visible = false; return; } if (!P) cria(sc); P.visible = true; P.position.set(0, y0, 0); P.scale.setScalar(e); const U = P.M.uniforms; U.uT.value = T; U.uK.value = 0; U.uO.value = 0;
    const ab = pt(TP.bate, TP.abre, T), R = 55 * (1 - (1 - ab) ** 3) * (1 + .07 * Math.sin(Math.PI * lim(ab * 1.15))) , se = S(pt(...TP.seca, T)), Rf = R * (1 - se), alt = 2.7 * S(ab * 3) * S((1 - se) * 4), A = P.g.attributes.position.array, Q = P.g.attributes.polar.array; P.pele.visible = R > .5 && se < .99;
    const F = C.fundo(T), sai = S(pt(TP.sobe - .28, 1.5, T)) * (1 - S(pt(2.2, 3.3, T))), incha = S(pt(.86, 1.16, T)) * (1 - S(pt(1.16, 1.75, T))), treme = T < TP.sobe ? 0 : 1 - S(pt(2.6, 3.5, T));
    for (let i = 0; i < P.NR * P.NA + 1; i++) {
      const j = i ? (i - 1) % P.NA : 0, p = i ? (((i - 1) / P.NA | 0) + 1) / P.NR : 0, a = j / P.NA * 6.28319, c = Math.cos(a), s = Math.sin(a);
      const borda = 1 + (.085 * Math.sin(a * 3 + 1 + T * .5) + .06 * Math.sin(a * 5 - T * .7) + .035 * Math.sin(a * 8 + 2)) * (.45 + .55 * S(ab)), r = Rf * p * borda, x = c * r * 1.08, z = s * r * .92;
      let y = alt * Math.sqrt(Math.max(0, 1 - p ** 6)); for (const [t0, f, ox = 0, oz = 0] of ondas) { const u = T - t0; if (u > 0 && u < 1.5) { const d = Math.hypot(x - ox, z - oz), w = d - u * 62; y += f * 2.3 * Math.cos(w * .42) * Math.exp(-((w / 11) ** 2)) * Math.exp(-u * 2.1) * (1 - p ** 4); } }
      y += (incha * 13 * Math.exp(-((r / 15) ** 2)) + sai * 5.5 * Math.exp(-(((r - 17) / 9) ** 2)) + treme * .55 * Math.cos(r * .5 - T * 9) * Math.exp(-r / 34)) * (1 - p ** 4);
      A[i * 3] = x; A[i * 3 + 1] = p === 1 ? -.6 : Math.max(-.6, y); A[i * 3 + 2] = z; Q[i * 2] = p; Q[i * 2 + 1] = a;
    }
    P.g.attributes.position.needsUpdate = true; P.g.computeVertexNormals();
    // a primeira gota, comprida enquanto cai
    P.gotas.forEach((o, i) => { if (!i) { const u = T / TP.bate; o.visible = u < 1; if (o.visible) { const y = 150 * (1 - u * u); o.position.set(0, y + 4, 0); o.scale.set(3.3 - u * .7, 3.6 + u * 4.2, 3.3 - u * .7); } return; }
      const G = GOTAS[i - 1], u = G ? T - G[0] : -1; o.visible = !!G && u > 0 && u < G[1]; if (!o.visible) return; const k = 330, y = G[4] + G[7] * u * 1.7 - .5 * k * u * u * 1.6, vy = G[7] * 1.7 - k * 1.6 * u, n = S(u / .1) * S((G[1] - u) / .08 + .15); o.visible = y > -1; o.position.set(G[2] + G[5] * u, y, G[3] + G[6] * u); const q = Math.min(.9, Math.abs(vy) / 420); o.scale.set(G[8] * n * (1 - q * .3), G[8] * n * (1 + q), G[8] * n * (1 - q * .3)); });
    // fio entre o pé que sobe e a poça: afina e parte
    [[-1, TP.peD], [1, TP.peE]].forEach(([L, [a, c]], i) => { const o = P.fios[i], u = pt(a, c, T), k = u / .52; o.visible = k > .02 && k < 1 && !!b; if (!o.visible) return; const [px, py, pz] = pose(T).pes[L], h = Math.max(.5, py - 12 + 2.5), B = o.geometry.attributes.position, W = Math.max(0, 1 - k) ** 1.1; for (let j = 0; j < B.count; j++) { const lin = j / 15 | 0, v = 1 - lin / 12, an = j % 15 / 14 * 6.28319, r = 8.5 * W * (.16 + Math.abs(2 * v - 1) ** 2.4 * .9) * (v > .5 ? 1.15 : 1); B.setXYZ(j, Math.sin(an) * r * .8, v * h, Math.cos(an) * r * 1.25); } B.needsUpdate = true; o.geometry.computeVertexNormals(); o.position.set(px / 1, .6, pz + 5); });
  }
  // a sombra no chão tem de sair da poça ao mesmo tempo que ele
  function sombra(b) { for (const m of b.tr.children) if (m.isSkinnedMesh && m.material === b.mat && !m.customDepthMaterial) { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = s => { s.uniforms.uW = b.mat.uW; s.vertexShader = Figura.EMERGE + s.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n{ vec3 nn = vec3(0.); float vv; emerge(transformed, nn, vv); }'); }; d.customProgramCacheKey = () => 'emerge'; m.customDepthMaterial = d; } }
  function entra(b, q, T, dt) {
    sombra(b); Figura.anima(b, { ...q, atk: 0, hurt: 0, festa: false, lobby: pose(T) }, dt); b.mat.uW.value.set(C.fundo(T), C.tinta(T), 1, T);
  }
  // a câmara começa em cima da poça e recua à medida que ele cresce
  const cP = trilho([[0, .5], [.9, .54], [2.9, 1], [3.6, 1]]), cY = trilho([[0, -52], [.9, -48], [2.9, 0], [3.6, 0]]);
  return { FIM, TP, pose, poca, entra, camara: T => T < FIM ? { perto: cP(T), x: 0, y: cY(T) } : { perto: 1, x: 0, y: 0 } };
})();
