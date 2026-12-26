// Raízes que crescem a sério: cada uma é uma curva própria, e a pele é refeita a cada imagem a partir da ponta que avança. Usado no super da árvore
const Vinhas = (() => {
  const N = 22, K = 7, MAXI = 64, PT = 34, V = THREE.Vector3, t0 = new V(), t1 = new V(), n0 = new V(), b0 = new V(), c0 = new V(), cima = new V(0, 1, 0), lado = new V(1, 0, 0);
  const ESCURA = new THREE.Color('#6a3726'), MEIA = new THREE.Color('#a45a3a'), CLARA = new THREE.Color('#dc9860'), S = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  let geo, malhas, folhas;
  function cria(sc, lote) {
    geo = new THREE.BufferGeometry(); const n = MAXI * (N + 1) * K, pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3), cor = new THREE.BufferAttribute(new Float32Array(n * 3), 3), ix = [];
    for (let r = 0; r < MAXI; r++) for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const o = r * (N + 1) * K, a = o + i * K + j, b = o + i * K + (j + 1) % K; ix.push(a, b, a + K, b, b + K, a + K); }
    geo.setAttribute('position', pos); geo.setAttribute('normal', nor); geo.setAttribute('sn', nor); geo.setAttribute('color', cor); geo.setIndex(ix); geo.userData.meu = 1;
    malhas = [MAT, LINHAF].map(m => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.visible = false; sc.add(q); return q; }); malhas[0].castShadow = true; folhas = lote(G3.folhinha(), 90);
  }
  // pts: pontos por onde passa; r: grossura no pé; at/dura: quando começa e quanto demora a crescer; fino: quanto afina
  function raiz(pts, r, at, dura, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => new V(...p)), false, 'centripetal'); return { P: c.getSpacedPoints(PT), r, at, dura, sem: Math.random() * 99, fino: .62, mexe: 0, vx: 0, vz: 0, solta: 0, folhas: [], ...o }; }
  const ponto = (R, u, out) => { const x = Math.max(0, Math.min(.9999, u)) * PT, i = x | 0; return out.copy(R.P[i]).lerp(R.P[i + 1], x - i); };
  // t: tempo do super; fim: quando começam a recolher
  function desenha(grupos, relogio, poe) {
    let n = 0; const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, cor = geo.attributes.color.array, fl = [];
    for (const { raizes, t, fim } of grupos) for (const R of raizes) {
      if (n >= MAXI) break; const acaba = R.ate ?? fim, nx0 = Math.max(0, Math.min(1, (t - R.at) / R.dura)), cresce = R.passa ? 1 - (1 - nx0) ** 2.2 : S(nx0) * .35 + (1 - (1 - nx0) ** 3) * .65, volta = S((t - acaba - R.solta) / .5), u0 = R.passa ? volta : 0, g = R.passa ? cresce * (1 - u0) : cresce * (1 - volta); if (g < .02) continue;
      const tau = Math.max(0, t - R.at - R.dura * .55), chicote = R.mexe * 2.6 * Math.exp(-4.5 * tau) * Math.sin(tau * 11) * (tau > 0 ? 1 : 0); // ao acabar de crescer a ponta ainda balança e assenta
      const base = n * (N + 1) * K, gros = R.r * (.45 + .55 * Math.min(1, cresce * 1.5)) * (1 - volta * .55), aperta = R.eixo ? 1 - .035 * (1 + Math.sin(relogio * 4.5 + R.sem)) * cresce * (1 - volta) : 1; let ang0 = null;
      for (let i = 0; i <= N; i++) {
        const k = i / N, u = u0 + k * g; ponto(R, u, c0); ponto(R, u + .02, t1); ponto(R, u - .02, t0); t1.sub(t0).normalize();
        if (R.mexe) { const w = u * u * R.mexe; c0.x += Math.sin(relogio * 1.7 + R.sem + u * 2.4) * w + R.vx * u * u * chicote; c0.z += Math.cos(relogio * 1.4 + R.sem * 2 + u * 2.4) * w + R.vz * u * u * chicote; }
        if (R.eixo) { c0.x = R.eixo[0] + (c0.x - R.eixo[0]) * aperta; c0.z = R.eixo[1] + (c0.z - R.eixo[1]) * aperta; }
        b0.crossVectors(t1, Math.abs(t1.y) > .93 ? lado : cima).normalize(); n0.crossVectors(b0, t1).normalize();
        const ponta = Math.sqrt(Math.max(0, 1 - Math.max(0, (k - .78) / .22) ** 2)), raio = gros * ((1 - R.fino * k) * ponta * Math.min(1, .25 + k * 14) + (R.passa ? 0 : .3 * Math.exp(-u * 11) * Math.min(1, k * 14))) + .05;
        for (let j = 0; j < K; j++) {
          const a = j / K * 6.2832, ca = Math.cos(a), sa = Math.sin(a), sulco = Math.sin(a * 3 + u * 9 + R.sem), rr = raio * (1 + .13 * sulco + .07 * Math.sin(u * 31 + R.sem + a)), o = (base + i * K + j) * 3, nx = n0.x * ca + b0.x * sa, ny = n0.y * ca + b0.y * sa, nz = n0.z * ca + b0.z * sa;
          pos[o] = c0.x + nx * rr; pos[o + 1] = c0.y + ny * rr; pos[o + 2] = c0.z + nz * rr; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
          const m = Math.max(0, Math.min(1, k * .75 + ny * .28 + sulco * .16)), A = m < .5 ? ESCURA : MEIA, B = m < .5 ? MEIA : CLARA, q = m < .5 ? m * 2 : m * 2 - 1; cor[o] = A.r + (B.r - A.r) * q; cor[o + 1] = A.g + (B.g - A.g) * q; cor[o + 2] = A.b + (B.b - A.b) * q;
        }
      }
      for (const [u, a, e] of R.folhas) { const v0 = Math.max(0, Math.min(1, (g - u) / .22)), v = (S(v0) + Math.sin(v0 * Math.PI) * .22) * e; /* abre, passa um pouco e fica */ if (v > .05) { ponto(R, u, c0); fl.push([c0.x, c0.y + R.r * .6, c0.z, a, v]); } } n++;
    }
    for (const m of malhas) m.visible = n > 0; geo.setDrawRange(0, n * N * K * 6); if (n) for (const k of ['position', 'normal', 'color']) geo.attributes[k].needsUpdate = true;
    poe(folhas, fl, ([x, y, z, a, e], T) => { T.position.set(x, y, z); T.rotation.set(.5, a, .35); T.scale.setScalar(e); });
  }

  /* ---------- as raízes do super ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a), cs = Math.cos, sn = Math.sin;
  const torta = (x0, z0, x1, z1, n, desvio, alto) => { const L = Math.hypot(x1 - x0, z1 - z0) || 1, px = -(z1 - z0) / L, pz = (x1 - x0) / L, f = rnd(0, 6), P = []; for (let i = 0; i <= n; i++) { const k = i / n, w = (sn(k * 7 + f) + .5 * sn(k * 15 + f * 2)) * desvio * Math.min(1, k * 4), y = alto(k, i); P.push([x0 + (x1 - x0) * k + px * w, y, z0 + (z1 - z0) * k + pz * w]); } return P; };
  // caminho até ao alvo: três raízes entrançadas que mergulham e voltam a sair do chão, e a teia que se abre no círculo
  function chega(q, nasce) {
    const L = Math.hypot(q.x - q.x0, q.y - q.y0) || 1, c = (q.x - q.x0) / L, s = (q.y - q.y0) / L, v = []; q.vinhas = v;
    [[6.4, 9, 0], [4.4, 15, .05], [3.2, 20, .09]].forEach(([r, d, at], i) => v.push(raiz(torta(q.x0 + c * 26 - s * (i - 1) * 13, q.y0 + s * 26 + c * (i - 1) * 13, q.x + s * (i - 1) * 16, q.y - c * (i - 1) * 16, Math.max(5, Math.round(L / 34)), d, (k, j) => (j + i) % 3 ? 2.4 : -r * .9), r, at + .07, nasce * .74, { fino: .35, passa: 1, ate: nasce + .12, solta: i * .07 })));
    const n = 8, f = rnd(0, 6); for (let i = 0; i < n; i++) { const a = f + i / n * 6.283 + rnd(-.25, .25), R = q.r * rnd(.62, 1), r = rnd(2.4, 5.2), x = q.x + cs(a) * R, z = q.y + sn(a) * R; v.push(raiz(torta(q.x + cs(a) * 8, q.y + sn(a) * 8, x, z, 5, 9, k => r * .7 * (1 - k) + .6), r, nasce * (.52 + .3 * i / n), rnd(.3, .42), { solta: rnd(.12, .2) }));
      if (i % 2) { const b = a + rnd(.35, .6) * (i % 4 > 1 ? 1 : -1), m = R * .5; v.push(raiz(torta(q.x + cs(a) * m, q.y + sn(a) * m, q.x + cs(b) * R, q.y + sn(b) * R, 4, 4, k => 1.2 - k), r * .6, nasce * .9, .34, { solta: .1 })); } }
  }
  // rebenta: ganchos, arcos e gavinhas em espiral, de tamanhos diferentes, e um abraço enrolado em cada adversário preso
  function rebenta(q, nasce) {
    const v = q.vinhas, P = q.presos, longe = (x, z) => P.every(o => Math.hypot(o.x - x, o.y - z) > o.r + 24);
    for (const o of P) {
      const e = Math.max(.75, o.r / 26), giro = Math.random() < .5 ? 1 : -1, f = rnd(0, 6), alto = Math.min(120, (o.c.alt || 125) * .56);
      [[7.4, 1.25, .95, 34], [5.6, 1.55, .72, 46], [4.2, 1.1, 1, 24], [3.1, 1.9, .55, 40], [2.6, .8, .8, 18]].forEach(([r, voltas, h, sai], i) => { // pé afastado, rasteja até ao corpo e sobe enrolada
        const d = i % 2 ? -giro : giro, a0 = f + i * 1.2566 + rnd(-.2, .2), R0 = o.r * .98, X = [[o.x + cs(a0 - d * .55) * (R0 + sai * e), -r * 1.8, o.y + sn(a0 - d * .55) * (R0 + sai * e)], [o.x + cs(a0 - d * .3) * (R0 + sai * .55 * e), 2 + r * .4, o.y + sn(a0 - d * .3) * (R0 + sai * .55 * e)]], m = 9;
        for (let j = 0; j <= m; j++) { const k = j / m, a = a0 + d * k * voltas * 6.283, R = R0 + r * .45 - k * o.r * .12 + (j === m ? 5 : 0); X.push([o.x + cs(a) * R, 6 + (k ** .85) * alto * h + sn(k * 9 + i) * 2.5, o.y + sn(a) * R]); }
        v.push(raiz(X, r * Math.min(1.5, e), nasce + i * .05, rnd(.4, .52), { fino: .74, eixo: [o.x, o.y], solta: i * .03, folhas: r > 4 ? [[.5, a0, rnd(.8, 1.1)], [.86, a0 + 2, rnd(.6, .9)]] : [[.95, a0, .7]] })); });
    }
    // abrem como um remoinho: rebentam umas a seguir às outras, em espiral do centro para fora, e curvam-se todas para o mesmo lado
    const n = P.length ? 8 : 11, f = rnd(0, 6), roda = Math.random() < .5 ? -1 : 1; for (let i = 0; i < n; i++) {
      const a = f + roda * i * 2.39996, d = q.r * (.4 + .54 * Math.sqrt(i / (n - 1))), x = q.x + cs(a) * d, z = q.y + sn(a) * d; if (!longe(x, z)) continue; const frente = sn(a) > .35 ? .62 : 1, h = [78, 40, 62, 50, 34][i % 5] * rnd(.88, 1.12) * frente, r = rnd(2.7, 3.5) + h * .052, dx = -cs(a), dz = -sn(a), px = -dz, pz = dx, w = roda * rnd(7, 15), at = nasce + i / n * .26, tipo = i % 4;
      let X; if (tipo === 1) { const l = rnd(34, 58); X = [[x, -8, z], [x + dx * l * .12 + px * w * .4, h * .34, z + dz * l * .12 + pz * w * .4], [x + dx * l * .5 + px * w, h * .5, z + dz * l * .5 + pz * w], [x + dx * l * .88 + px * w * .5, h * .26, z + dz * l * .88 + pz * w * .5], [x + dx * l, -6, z + dz * l]]; } // arco que volta a entrar no chão
      else if (tipo === 3) { X = [[x, -8, z]]; for (let j = 0; j <= 9; j++) { const k = j / 9, b = k * 9 + i, R = 3 + 9 * k * (1.25 - k); X.push([x + dx * k * 14 + cs(b) * R, 4 + h * .92 * k, z + dz * k * 14 + sn(b) * R]); } } // gavinha em espiral
      else { const c = tipo ? .7 : 1.15; X = [[x, -9, z], [x - dx * h * .1 + px * w * .3, h * .3, z - dz * h * .1 + pz * w * .3], [x - dx * h * .1 + px * w, h * .66, z - dz * h * .1 + pz * w], [x + dx * h * .14 * c + px * w * 1.2, h * .97, z + dz * h * .14 * c + pz * w * 1.2], [x + dx * h * .42 * c + px * w, h * .94, z + dz * h * .42 * c + pz * w], [x + dx * h * .56 * c + px * w * .6, h * .7, z + dz * h * .56 * c + pz * w * .6], [x + dx * h * .44 * c, h * .56, z + dz * h * .44 * c]]; } // gancho a fechar-se
      v.push(raiz(X, tipo === 3 ? r * .62 : r, at, rnd(.38, .52), { fino: .8, mexe: tipo === 1 ? 0 : 3, vx: px * roda, vz: pz * roda, solta: (1 - i / n) * .2, folhas: Math.random() < .7 ? [[rnd(.4, .6), a, rnd(.7, 1.1)]] : [] }));
      if (!tipo) { const c = X[2]; v.push(raiz([[c[0], c[1] - 3, c[2]], [c[0] + px * 9, c[1] + 6, c[2] + pz * 9], [c[0] + px * 15 + dx * 4, c[1] + 17, c[2] + pz * 15 + dz * 4], [c[0] + px * 11 + dx * 10, c[1] + 24, c[2] + pz * 11 + dz * 10]], r * .5, at + .22, .3, { fino: .84, mexe: 2, vx: px * roda, vz: pz * roda, solta: (1 - i / n) * .1 })); }
    }
  }
  return { cria, desenha, chega, rebenta };
})();
