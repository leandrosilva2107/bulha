// Rebuçados: o que se apanha na partida para ficar mais forte. Cada um dá sempre a mesma força e a mesma vida, contadas sobre os valores base, e quem cai larga metade dos que tinha (a outra metade perde-se).
// Máquinas: encostadas a paredes e móveis. Têm 1 rebuçado, que só sai à pancada (`golpes`, seja de quem for); `cada` segundos depois de sair, há outro
const DOCES = { forca: .05, vida: .05, golpes: 3, cada: 30, raio: 28, cai: 62 };
// pelo menos uma por região: talho, vinhos, roupa, padaria, fruta, bebidas, jardim, praça, mercearia, armazém, peixaria, caixas, brinquedos, exterior (duas), atrás do armazém, armazém à direita, serviços, corredor de cima. De qualquer sítio de nascer há uma a menos de 1150
const MAQUINAS = { mercado: [[4044, 2844], [4916, 2900], [5276, 4412], [988, 3444], [1868, 2508], [4196, 3524], [1130, 4894], [2980, 4204], [1684, 4068], [2492, 820], [908, 2298], [3458, 5336], [4280, 4966], [2060, 5944], [3612, 5960], [3588, 364], [3668, 1704], [1792, 5250], [1402, 1968]] };
const forcaDoces = p => 1 + DOCES.forca * (p.doces || 0);
function ganhaDoces(p, n) { p.doces = (p.doces || 0) + n; const a = p.max; p.max = p.base * (1 + DOCES.vida * p.doces); p.hp += p.max - a; } // a barra cresce e a vida ganha entra logo
// a máquina é uma peça do mapa como as outras: tapa tiros e caminhos
const comMaquinas = (id, polis) => !MAQUINAS[id] ? polis : [...polis, ...MAQUINAS[id].map(([x, y]) => { const R = DOCES.raio, P = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * .62832) * R, y + Math.sin(i * .62832) * R]); return { P, h: 146, b: [x - R, y - R, x + R, y + R] }; })];
function poeMaquinas(g) { g.doces = []; g.maquinas = (MAQUINAS[g.m.id] || []).map(([x, y]) => ({ x, y, r: DOCES.raio, t: 0, cheia: true, levou: 0, salta: 0 })); for (const p of g.ps) p.base = p.max; }
// Um golpe chama isto uma vez. toca(q) diz se a forma do golpe chega à máquina; o que estiver pelo meio tapa, menos na martelada, que vai por baixo do chão
const frente = (q, p) => { const d = hyp(p.x - q.x, p.y - q.y) || 1; return [q.x + (p.x - q.x) / d * (q.r + 3), q.y + (p.y - q.y) / d * (q.r + 3)]; };
const chegaMaquina = (g, p, q) => segClear(soMapa(g.m), p.x, p.y, ...frente(q, p));
function bateMaquinas(g, p, toca, tapa = true) { for (const q of g.maquinas || []) if (hyp(q.x - p.x, q.y - p.y) < 620 && toca(q) && (!tapa || chegaMaquina(g, p, q))) bateMaquina(g, q); }
function bateMaquina(g, q) {
  q.salta = .4; if (!q.cheia) return g.ev.push({ k: 'maquina', x: q.x, y: q.y, n: 0 }); // vazia: só abana
  if (++q.levou < DOCES.golpes) return g.ev.push({ k: 'maquina', x: q.x, y: q.y, n: q.levou });
  q.levou = 0; q.cheia = false; q.t = 0; g.doces.push({ x: q.x + rnd(-12, 12), y: q.y + DOCES.cai, x0: q.x, y0: q.y + 24, n: 1, t: 0 }); g.ev.push({ k: 'maquina', x: q.x, y: q.y, n: DOCES.golpes });
}
function largaDoces(g, v) { // quem cai larga metade à sua volta, arredondada para cima; se forem muitos, cada um vale por vários
  const n = Math.ceil((v.doces || 0) / 2); v.doces = 0; if (v.base) v.max = v.base; if (!n || !g.doces) return; const L = Math.min(n, 12), a0 = rnd(0, 6.3);
  for (let i = 0; i < L; i++) { let x = v.x, y = v.y; for (let k = 0; k < 6; k++) { const a = a0 + i / L * 6.283 + k * .5, d = rnd(38, 60 + L * 5) * (1 - k * .13), X = v.x + Math.cos(a) * d, Y = v.y + Math.sin(a) * d; if (cabe(g, X, Y, 14) && segClear(soMapa(g.m), v.x, v.y, X, Y)) { x = X; y = Y; break; } } g.doces.push({ x, y, x0: v.x, y0: v.y, n: (n / L | 0) + (i < n % L ? 1 : 0), t: 0 }); }
}
function doces(g, dt) {
  for (const q of g.maquinas) {
    if (q.salta > 0) q.salta -= dt; if (!q.cheia && (q.t += dt) >= DOCES.cada) q.cheia = true; // no início estão todas cheias
  }
  for (const d of g.doces) {
    d.t += dt; if (d.t < .45) continue; let b = null, m = 1e9; for (const p of g.ps) if (p.alive && !(p.dentro >= 0) && !p.pulinho && !p.poca && !p.pulo) { const l = hyp(p.x - d.x, p.y - d.y); if (l < p.r + 26 && l < m) { m = l; b = p; } }
    if (!b) continue; d.got = true; ganhaDoces(b, d.n); b.apanhou = .3; g.ev.push({ k: 'doce', x: d.x, y: d.y, p: b, n: d.n });
  }
  for (const p of g.ps) if (p.apanhou > 0) p.apanhou -= dt; if (g.doces.some(d => d.got)) g.doces = g.doces.filter(d => !d.got);
}

const Doces = (() => {
  const T = THREE, CORES = ['#ff4f78', '#ffb300', '#5cc4f2', '#5cc98a', '#9a68f0', '#fff4e6'], tmp = new T.Object3D(); let geoD, geoM, geoB, geoV, luz, L = null, col = new T.Color();
  const luzTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
  function rebucado() { // bola às riscas torcidas e o papel enrolado nas pontas
    const o = new Obra(), riscas = 8, A = '#ff4f78', B = '#fff4e6';
    for (let i = 0; i < riscas; i++) { const g = new T.SphereGeometry(12.5, 4, 14, i / riscas * 6.2832, 6.2832 / riscas), P = g.attributes.position, N = g.attributes.normal; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k), a = y * .055, C = Math.cos(a), S = Math.sin(a), X = x * C - z * S, Z = x * S + z * C; P.setXYZ(k, X, y * 1.1, Z); const l = Math.hypot(X, y, Z) || 1; N.setXYZ(k, X / l, y / l, Z / l); } o.add(g, i % 2 ? A : B, 0, 0, 0, { r: [0, 0, 1.5708], ao: 0 }); }
    for (const s of [-1, 1]) { const n = 24, V = [], I = []; for (let j = 0; j <= 3; j++) for (let i = 0; i <= n; i++) { const t = j / 3, a = i / n * 6.2832, f = 1 + .22 * t * Math.cos(a * 6), r = (3 + 8.5 * t ** .8) * f; V.push(s * (12 + t * 12 + 1.2 * t * Math.cos(a * 6)), Math.sin(a) * r, Math.cos(a) * r * .8); } for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); const h = g.clone(), M = h.attributes.normal; h.setIndex(I.map((_, k) => I[k - k % 3 + 2 - k % 3])); for (let k = 0; k < M.count; k++) M.setXYZ(k, -M.getX(k), -M.getY(k), -M.getZ(k)); /* o papel vê-se dos dois lados */ const [fora, dentro] = s > 0 ? [g, h] : [h, g]; o.add(fora, A, 0, 0, 0, { ao: 0, linha: false }).add(dentro, '#ff86a2', 0, 0, 0, { ao: 0, linha: false }); }
    return o.geo();
  }
  function maquina() {
    const o = new Obra(), A = '#ff4f78', C = '#fff4e6', t = (P, c, q) => o.add(torno(P, 28), c, 0, 0, 0, q);
    t([[0, 0], [33, 0], [36, 4], [36, 11], [31, 16], [24, 22], [21, 34], [22, 48], [29, 58], [33, 64], [33, 72], [0, 72]], A); t([[0, 71], [35, 71], [37, 75], [35, 80], [0, 80]], C, { ao: 0 }); t([[0, 150], [21, 149], [23, 153], [19, 160], [9, 165], [8, 170], [0, 173]], A, { ao: .1 });
    o.add(cil(9, 9, 8, 18), C, 0, 41, 22, { r: [1.5708, 0, 0], ao: 0 }).add(cil(5.6, 5.6, 9, 16), '#4a2a66', 0, 41, 22.6, { r: [1.5708, 0, 0], ao: 0, linha: false });
    return o.geo();
  }
  // as bolas são uma peça à parte: a máquina fica mesmo vazia até ter outro rebuçado. O zero fica no fundo do globo
  function bolas() {
    const o = new Obra(); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0, n = 0; n < 62 && i < 400; i++) { const a = R() * 6.283, u = R() * 2 - 1, r = 29, y = u * r; if (y > 13) continue; const k = Math.sqrt(r * r - y * y); o.add(bola(8.6, 9, 7), CORES[n++ % 6], Math.cos(a) * k, 33 + y, Math.sin(a) * k, { ao: .12, linha: false }); } o.add(bola(25, 14, 10).scale(1, .8, 1), '#e9a9c0', 0, 26, 0, { ao: 0, linha: false });
    return o.geo();
  }
  function cria(sc, g) {
    L = null; if (!g.maquinas?.length) return; geoD ??= rebucado(); geoM ??= maquina(); geoB ??= bolas(); geoV ??= new T.SphereGeometry(39, 28, 18); luz ??= luzTex(); for (const q of [geoD, geoM, geoB, geoV]) q.userData.meu = 0;
    const lote = (geo, mat, n, ord) => { const i = new T.InstancedMesh(geo, mat, n); i.count = 0; i.frustumCulled = false; if (ord) i.renderOrder = ord; sc.add(i); return i; }, brilho = (cor, op) => zonar(new T.MeshBasicMaterial({ map: luz, color: cor, transparent: true, opacity: op, depthWrite: false })), chao = r => new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), N = 160;
    const vivo = novoMat(); vivo.emissive.set('#ff9db4'); vivo.emissiveIntensity = .34; // o rebuçado tem luz própria
    L = { doce: lote(geoD, vivo, N), linha: lote(geoD, LINHAF, N), halo: lote(chao(1), brilho('#ff5f8c', .62), N, 2), aura: lote(new T.PlaneGeometry(1, 1), brilho('#fff0f5', .55), N, 3) };
    L.ms = g.maquinas.map(q => { const G = new T.Group(), c = new T.Mesh(geoM, MAT), v = new T.Mesh(geoV, new T.MeshStandardMaterial({ color: '#eafaff', transparent: true, opacity: .1, roughness: .08, depthWrite: false })); c.castShadow = true; c.add(new T.Mesh(geoM, LINHA)); v.position.y = 115; v.renderOrder = 6; const B = new T.Mesh(geoB, MAT); B.position.y = 82; G.add(c, v, B); G.scale.setScalar(.85); G.position.set(q.x, 0, q.y); sc.add(G);
      const d = new T.Group(), f = new T.Mesh(new T.CircleGeometry(66, 48).rotateX(-Math.PI / 2), zonar(new T.MeshBasicMaterial({ color: '#ff3d4e', transparent: true, opacity: .2, depthWrite: false }))), a = new T.Mesh(new T.RingGeometry(63.5, 66, 56).rotateX(-Math.PI / 2), zonar(new T.MeshBasicMaterial({ color: '#ff3d4e', transparent: true, opacity: .5, depthWrite: false }))); d.add(f, a); d.position.set(q.x, 1.8, q.y); sc.add(d); return { G, d, f, a, B, v, k: 1, b: q.cheia ? 1 : 0, vb: 0 }; });
  }
  function desenha(g, t, dt, cam, longe) {
    if (!L) return; g.maquinas.forEach((q, i) => { const m = L.ms[i], ve = !longe({ x: q.x, y: q.y }); m.G.visible = m.d.visible = ve; if (!ve) return; const s = Math.max(0, q.salta) / .4, w = Math.sin(s * 14) * s * .07; m.G.scale.set(.85 * (1 + w), .85 * (1 - w), .85 * (1 + w)); m.k += ((q.cheia ? 1 : .25) - m.k) * (1 - Math.exp(-5 * dt)); const e = q.cheia ? 1 : 0; if (e) { m.vb += ((1 - m.b) * 190 - m.vb * 15) * Math.min(dt, .04); m.b += m.vb * Math.min(dt, .04); } else { m.b = Math.max(0, m.b - dt * 5); m.vb = 0; } /* esvazia depressa; volta a encher com um saltinho */ m.B.visible = m.b > .02; m.B.scale.set(Math.min(1, .55 + m.b * .45), Math.max(.02, m.b), Math.min(1, .55 + m.b * .45)); m.v.material.opacity = .1 + .16 * (1 - Math.min(1, m.b)); m.f.material.opacity = .22 * m.k; m.a.material.opacity = .55 * m.k; });
    let n = 0; for (const d of g.doces) { if (n >= 160) break; if (longe(d)) continue; const k = Math.min(1, d.t / .45), x = d.x0 + (d.x - d.x0) * k, z = d.y0 + (d.y - d.y0) * k, b = k < 1 ? 22 + 4 * k * (1 - k) * 58 : 22 + Math.sin(t * 2.6 + d.x) * 3, e = d.n > 1 ? 1.18 : 1;
      tmp.position.set(x, b, z); tmp.rotation.set(-.5, .35 + Math.sin(t * 1.3 + d.y) * .5, .42); tmp.scale.setScalar(e); tmp.updateMatrix(); L.doce.setMatrixAt(n, tmp.matrix); L.linha.setMatrixAt(n, tmp.matrix);
      const p = 1 + Math.sin(t * 3 + d.x) * .08; tmp.rotation.set(0, 0, 0); tmp.position.set(x, 2.3, z); tmp.scale.setScalar(36 * p * e); tmp.updateMatrix(); L.halo.setMatrixAt(n, tmp.matrix); tmp.quaternion.copy(cam.quaternion); tmp.position.set(x, b - 10, z - 8); tmp.scale.setScalar(66 * p * e); tmp.updateMatrix(); L.aura.setMatrixAt(n, tmp.matrix); n++; }
    for (const q of ['doce', 'linha', 'halo', 'aura']) { L[q].count = n; L[q].instanceMatrix.needsUpdate = true; }
  }
  // círculo suave debaixo de cada um: branco o teu, vermelho os outros. Quantos rebuçados tem vê-se por cima do nome
  function circulo(sc, r) { const q = new T.Group(), m = (g, op) => { const a = new T.Mesh(g.rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: op, depthWrite: false })); a.renderOrder = 1; q.add(a); return a; }; q.d = m(new T.CircleGeometry(r, 48), .16); q.a = m(new T.RingGeometry(r - 1.8, r + .8, 56), .4); q.cor = col.set('#fff').clone(); q.n = 0; q.position.y = 2; sc.add(q); return q; }
  function pinta(q, p, dt, eu) { q.position.x = p.x; q.position.z = p.y; q.cor.lerp(col.set(eu ? '#ffffff' : '#ff4a4a'), 1 - Math.exp(-6 * dt)); for (const [m, a, b] of [[q.d, .16, .26], [q.a, .4, .62]]) { m.material.color.copy(q.cor); m.material.opacity = eu ? a : b; } q.scale.setScalar(1 + Math.max(0, p.apanhou || 0) * .5); }
  return { cria, desenha, circulo, pinta };
})();
