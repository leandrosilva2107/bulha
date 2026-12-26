// Cena 3D da partida e palco dos menus.
const luzes = (sc, sombra) => {
  sc.add(new THREE.HemisphereLight('#ffffff', '#b7a0e0', 1.75)); const s = new THREE.DirectionalLight('#fff4dc', 2.3); sc.add(s, s.target);
  if (sombra) { s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0006; s.shadow.normalBias = 1.5; s.shadow.radius = 2; } return s;
};
const Cena = (() => {
  let torrV, terra, R, sc, cam, sol, g, bon, D = 1000, W, H, dpr, carr, cx, itens, emp, tiros, part, feras = [], atual = [], luas = [], anel, aros = [], zonaM, proxM, coroa, voam = [], caixas, fen, tijolos, plantas = [], tmp = new THREE.Object3D(), col = new THREE.Color(), v = new V3(), chao, lento = 0, foco = { x: 0, z: 0 };
  const PITCH = CFG.camara.inclina * Math.PI / 180, FOV = CFG.camara.abre, FEC = 1.06, plano = (geo, cor, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; return m; };
  const saltito = p => { const u = Math.min(1, p.pulinho.t / p.pulinho.dur); return 4 * u * (1 - u) * 74 + (p.pulinho.q ? u : 1 - u) * 26 * (u < 1 ? 1 : 0); }; // salto para dentro (ou para fora) de um arbusto, caixote ou cesto
  const longe = (x, y, p) => Math.abs(p.x - x) > 1350 || Math.abs(p.y - y) > 1150; // fora do ecrã: não se desenha o boneco (num mapa grande são muitos)
  function init(cv) { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; cam = new THREE.PerspectiveCamera(FOV, 1, 100, 9000); }
  function size(w, h, d, Z) { W = w; H = h; dpr = d; R.setPixelRatio(d); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); D = h / Z * FEC / (2 * Math.tan(FOV * Math.PI / 360)); }

  const lote = (geo, n, mat = MAT, li = LINHAF) => { const a = [mat, li].filter(Boolean).map(m => { const i = new THREE.InstancedMesh(geo, m, n); i.count = 0; i.frustumCulled = false; sc.add(i); return i; }); a[0].castShadow = true; return a; };
  const poe = (l, lista, f) => { let n = 0; for (const e of lista) { if (n >= l[0].instanceMatrix.count) break; tmp.position.set(0, 0, 0); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); if (f(e, tmp, n) === false) continue; tmp.updateMatrix(); for (const i of l) i.setMatrixAt(n, tmp.matrix); n++; } for (const i of l) { i.count = n; i.instanceMatrix.needsUpdate = true; } };
  function abre(jogo) {
    if (sc) sc.traverse(o => { if (o.isMesh && o.geometry.userData.meu) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); chao?.dispose(); chao = null;
    g = jogo; const m = g.m, TM = m.id === 'treino' ? 2 : 0; sc = new THREE.Scene(); sc.background = new THREE.Color('#17554f'); sol = luzes(sc, true); const e = 1150; Object.assign(sol.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 100, far: 3600 }); sol.shadow.camera.updateProjectionMatrix();
    ZU.cor.value.set(...[.78, .95, 1]); ZU.forca.value = .68;
    if (m.zona) { sc.background = new THREE.Color('#8d7a86'); Zona.abre(sc, m.id); } else { const c = document.createElement('canvas'), k = Math.min(1, 2048 / Math.max(m.w, m.h)); c.width = m.w * k; c.height = m.h * k; const x = c.getContext('2d'); x.scale(k, k); drawFloor(x, m); chao = new THREE.CanvasTexture(c); chao.colorSpace = THREE.SRGBColorSpace; chao.anisotropy = 8;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), zonar(new THREE.MeshLambertMaterial({ map: chao }))); f.rotation.x = -Math.PI / 2; f.position.set(m.w / 2, 0, m.h / 2); f.receiveShadow = true; sc.add(f);
    const ce = cenario(m); for (const q of ce.children) q.geometry.userData.meu = 1; sc.add(ce); }
    const maior = b => { b.M = { ...b.M, esc: b.M.esc }; tamanhoDe(b); }; // só o tamanho de quem está nesta partida
    bon = g.ps.map(p => { const b = criaBoneco(p.kind, p.tint || 0, corCinto(p.med || 0)); maior(b); b.position.set(p.x, 0, p.y); b.ry = Math.PI / 2 - p.aim; sc.add(b); return b; }); voam = [];
    feras = g.ps.map((p, i) => { if (p.kind !== 'lobo') return null; const b = criaBoneco('lobis', p.tint || 0, corCinto(p.med || 0)); maior(b); b.visible = false; sc.add(b); return b; }); atual = bon.slice();
    // lua: uma bola pequena, com volume, mares e crateras que dão a volta à esfera, e um brilho curto à volta
    luas = [0, 1, 2].map(() => { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 }, g: { value: 0 } }, vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 p; uniform float o, g;
      float h(vec3 v) { v = fract(v * vec3(.1031, .1030, .0973)); v += dot(v, v.yxz + 33.33); return fract((v.x + v.y) * v.z); } float n(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 u = vec2(0., 1.); return mix(mix(mix(h(i), h(i + u.yxx), f.x), mix(h(i + u.xyx), h(i + u.yyx), f.x), f.y), mix(mix(h(i + u.xxy), h(i + u.yxy), f.x), mix(h(i + u.xyy), h(i + u.yyy), f.x), f.y), f.z); }
      float crat(vec3 s, vec3 c, float r) { float d = distance(s, normalize(c)) / r; return smoothstep(1., .8, d) * -.6 + smoothstep(.24, 0., abs(d - 1.)) * .5; }
      void main() { float r = length(p) / .62; if (r > 1.6) discard; float d = smoothstep(1.02, .98, r); vec3 nn = vec3(p / .62, sqrt(max(0., 1. - r * r))), s = vec3(nn.x * cos(g) + nn.z * sin(g), nn.y, nn.z * cos(g) - nn.x * sin(g));
        float m = smoothstep(.47, .66, n(s * 1.9 + 4.) * .7 + n(s * 4.6 + 1.) * .3), k = crat(s, vec3(-.45, .5, .8), .2) + crat(s, vec3(.5, -.35, .8), .26) + crat(s, vec3(.35, .55, .75), .13) + crat(s, vec3(-.3, -.6, .7), .15) + crat(s, vec3(-.75, -.1, .6), .12), luz = smoothstep(-.35, .9, dot(nn, normalize(vec3(-.5, .6, .75))));
        vec3 c = mix(vec3(1., .965, .84), vec3(.86, .77, .60), m * .6) * (1. + k * .16); c *= mix(vec3(.60, .52, .58), vec3(1.04), luz);
        float ha = exp(-max(0., r - 1.) * 7.) * .42 * smoothstep(1.6, 1.15, r); gl_FragColor = vec4(mix(vec3(1., .88, .56), c, d), max(d, ha) * o); }` })); q.renderOrder = 7; q.visible = false; sc.add(q); return q; });
    carr = m.zona && g.carts.length ? lote(Zona.carro(), 4, Zona.MATS, null) : lote(G3.carrinho(), 14); cx = lote(G3.caixote(), 26); emp = lote(G3.empilhador(), 2, MAT, LINHA); caixas = lote(G3.cartao(), 20, MAT, LINHA); itens = Object.fromEntries(['sandes', 'bebida', 'cartao'].map(q => [q, lote(G3[q](), 30)])); tiros = { bola: lote(G3.bola(), 20), maca: lote(G3.maca(), 40), laranja: lote(G3.laranja(), 40), pera: lote(G3.pera(), 40) }; Vinhas.cria(sc, lote); torrV = lote(G3.torrao(), 120); terra = [0, 1, 2, 3].map(() => { const a = plano(new THREE.CircleGeometry(1, 44), '#4a2a1c', .16), b = new THREE.Mesh(new THREE.RingGeometry(.955, 1, 64), new THREE.MeshBasicMaterial({ color: '#8fc233', transparent: true })); a.add(b); a.anel = b; a.position.y = 1.6; a.visible = false; sc.add(a); return a; });
    fen = { pico: lote(G3.pico(TM), 110, MAT, LINHAF), pedra: lote(G3.pedra(TM), 220, MAT, LINHAF) }; const mf = zonar(new THREE.MeshBasicMaterial({ color: ['#2a2542', '#472619', '#4a2610'][TM], side: THREE.DoubleSide })); for (const [k, geo, n] of [['risco', new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), 420], ['buraco', new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), 12]]) { const i = new THREE.InstancedMesh(geo, mf, n); i.count = 0; i.frustumCulled = false; sc.add(i); fen[k] = [i]; }
    tijolos = lote(G3.tijolo(), 900, novoMat(), LINHAF); tijolos[0].setColorAt(0, col.set('#fff')); plantas = [0, 1, 2, 3].map(() => { const q = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), zonar(new THREE.MeshBasicMaterial({ map: planta() }))); p.position.y = 2.6; p.renderOrder = 1; q.add(p); for (let i = 0; i < 2; i++) { const r = new Obra().add(cil(8, 8, 78, 14), '#3f73e8', 0, 8, 0, { r: [1.5708, 0, 0], ao: .15 }).malha(MAT, LINHAF); q.add(r); } q.visible = false; sc.add(q); return q; });
    criaRasgos(); criaRastos();
     part = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshToonMaterial({ gradientMap: grad }), 280); part.setColorAt(0, col.set('#fff')); part.frustumCulled = false; part.count = 0; sc.add(part);
    anel = plano(new THREE.RingGeometry(31, 37, 32), '#ffd21f', 1); anel.position.y = 2; anel.renderOrder = 2; sc.add(anel); Mira.cria(sc);
    // círculo vermelho e suave por baixo de cada adversário
    aros = g.ps.map(p => { if (p === g.me) return null; const q = plano(new THREE.CircleGeometry(44, 40), '#ff3d2e', .13), b = new THREE.Mesh(new THREE.RingGeometry(43.5, 46.5, 48), new THREE.MeshBasicMaterial({ color: '#ff3d2e', transparent: true, opacity: .9, depthWrite: false })); q.add(b); q.position.y = 1.9; q.scale.setScalar(Math.max(.7, p.c.raio / 26)); q.renderOrder = b.renderOrder = 1; q.visible = false; sc.add(q); return q; });
    zonaM = [0, 1, 2, 3].map(() => { const q = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false })); sc.add(q); return q; }); proxM = new THREE.InstancedMesh(new THREE.BoxGeometry(34, 3, 7), new THREE.MeshBasicMaterial({ color: '#fff' }), 260); proxM.frustumCulled = false; sc.add(proxM); proxM.chave = '';
    coroa = malha(G3.coroa()); sc.add(coroa); pocas = g.ps.map(p => p.kind === 'sombra' ? criaPoca() : null); R.compile(sc, cam);
  }
  const lado = (z, h, e, arr) => { const w = z.x1 - z.x0, d = z.y1 - z.y0, X = (z.x0 + z.x1) / 2, Y = (z.y0 + z.y1) / 2;[[X, z.y0, w, e], [X, z.y1, w, e], [z.x0, Y, e, d], [z.x1, Y, e, d]].forEach(([x, y, a, b], i) => { arr[i].position.set(x, h / 2, y); arr[i].scale.set(Math.max(1, a), h, Math.max(1, b)); }); };
  function ko(p) { const b = atual[p.i], a = Math.random() * 6.3; b.caiu = true; const q = Math.hypot(p.vx, p.vy); voam.push({ b, t: 0, vx: q > 120 ? p.vx * .7 : Math.cos(a) * 160, vz: q > 120 ? p.vy * .7 : Math.sin(a) * 160, vy: 560 }); }
  // o: {parts, now, aim, sup, shake, calm}
  function desenha(dt, camx, camy, o) {
    const m = g.m, me = g.me, t = o.now; foco.x = camx; foco.z = camy; const q = o.shake * 26, j = () => (Math.random() - .5) * q, tx = camx + j(), tz = camy + j(); cam.position.set(tx, Math.sin(PITCH) * D, tz + Math.cos(PITCH) * D); cam.lookAt(tx, 20, tz); cam.updateMatrixWorld();
    sol.target.position.set(camx, 0, camy); sol.position.set(camx - 620, 1500, camy + 380);
    const z = g.zone; ZU.zona.value.set(z.x0, z.y0, z.x1, z.y1); const on = z.x0 > 1 || g.closing; for (const x of zonaM) { x.visible = on; x.material.opacity = .4 + Math.sin(t * 5) * .12; } if (on) lado(z, 46, 7, zonaM);
    const mostra = g.stage < 5, ch = mostra ? g.stage + '' + g.next.x0 : ''; if (proxM.chave !== ch) { proxM.chave = ch; const n = g.next, L = []; if (mostra) { for (let x = n.x0 + 20; x < n.x1; x += 62) L.push([x, n.y0, 0], [x, n.y1, 0]); for (let y = n.y0 + 20; y < n.y1; y += 62) L.push([n.x0, y, 1], [n.x1, y, 1]); } poe([proxM], L, ([x, y, r], T) => { T.position.set(x, 2, y); T.rotation.y = r * Math.PI / 2; }); }
    g.ps.forEach((p, i) => {
      const vira = p.kind === 'lobo' && p.fera > 0 && !(p.sup > CFG.fera.vira * .55); let b = atual[i]; if (feras[i] && p.alive && b !== (vira ? feras[i] : bon[i])) { const n = vira ? feras[i] : bon[i]; n.ry = b.ry; if (!b.caiu) b.visible = false; n.gal = n.corre = 0; if (!b.caiu) Figura.herda(n, b); b = atual[i] = n; }
      if (!p.alive) { return; } const ang = Math.atan2(Math.sin(p.x - b.position.x), 1); b.visible = !longe(camx, camy, p) && !(p.box > 0) && (p === me || !(p.esc >= 0) || visible(g, me, p)); b.position.set(p.x + (p.preso > 0 ? Math.sin(t * 46) * 1.8 : 0), p.pulinho ? saltito(p) : 0, p.y); if (b.caiu) { b.caiu = false; b.rotation.set(0, 0, 0); b.scale.setScalar(b.M.esc); voam = voam.filter(w => w.b !== b); }
      if (p.poca && p.poca.fase !== 'desce') { b.ry = Math.PI / 2 - p.aim; b.visible = false; }
      animaBoneco(b, { a: p.aim, walk: p.walk, dir: p.rumo, mv: p.moved > 30, lado: p.lado, preso: p.preso > 0, casca: p.casca, braco: p.braco, sai: p.sai > 0 ? Math.max(.001, 1 - p.sai / CFG.poca.sai) : 0, funde: p.poca ? (p.poca.fase === 'desce' ? Math.min(1, p.poca.t / CFG.poca.derrete) : 1) : p.sai > 0 ? Math.max(0, 1 - (1 - p.sai / CFG.poca.sai) / .3) : 0, escudo: p.escudo > 0 ? Math.max(.001, 1 - p.escudo / ESCUDO) : 0, chega: p.chega > 0 ? Math.max(.001, 1 - p.chega / CHEGA) : 0, pisa: p.c.pesado ? (x, z) => g.ev.push({ k: 'passo', p, x, y: z }) : null, fruta: p.frutas && [frutaNoRamo(p, 'maca'), frutaNoRamo(p, 'laranja'), frutaNoRamo(p, 'pera')], atk: p.c.elastico ? 0 : p.c.fruta ? (p.atk > 0 ? p.atk / ATIRA : 0) : p.c.garras ? (p.atk > 0 ? 1 - p.atk / ARR : 0) : p.c.bola ? (p.salto > 0 ? 1 - p.salto / SALTO : 0) : p.atk > 0 ? p.atk / .22 : 0, segura: p.segura, forca: p.golpe ? p.golpe.k : p.salto > 0 ? 0 : p.segura || 0, sup: p.kind === 'obras' ? (p.mapa > 0 ? 1 - p.mapa / MAPA : 0) : p.sup > 0 ? 1 - p.sup / (p.kind === 'lobo' ? CFG.fera.vira : .95) : 0, pulo: p.pulo ? Math.max(.001, p.pulo.t / CFG.fera.voa) : 0, morde: p.morde > 0 ? p.morde / MORDE : 0, pulinho: p.pulinho ? Math.max(.001, Math.min(1, p.pulinho.t / p.pulinho.dur)) : 0, toing: p.toing, voo: p.voo, cima: true, hurt: p.hurt, eu: p === me, vem: p.by ? Math.atan2(p.x - p.by.x, p.y - p.by.y) + Math.PI / 2 : 0, dash: p.dash, t: t + i, festa: g.over }, dt); { const k = Golpes.soco(p, dt); tamanhoDe(b, 1 + .1 * k, 1 - .15 * k); }
    });
    for (const w of voam) { w.t += dt; w.vy -= 1500 * dt; const b = w.b; b.visible = true; b.position.x += w.vx * dt; b.position.z += w.vz * dt; b.position.y = Math.max(0, b.position.y + w.vy * dt); b.rotation.x += dt * 9; b.rotation.z += dt * 5; tamanhoDe(b, Math.max(.001, 1 - Math.max(0, w.t - .35) * 2)); if (w.t > .85) { b.visible = false; w.fim = 1; } } voam = voam.filter(w => !w.fim);
    poe(caixas, g.ps, (p, T) => { if (!p.alive || !(p.box > 0)) return false; const mv = p.moved > 30; T.position.set(p.x, mv ? Math.abs(Math.sin(t * 12)) * 7 : 0, p.y); T.rotation.set(0, Math.PI / 2 - p.aim, mv ? Math.sin(t * 12) * .08 : 0); });
    poe(carr, g.carts, (c, T) => { T.position.set(c.x, 0, c.y); T.rotation.y = -c.a; }); poe(cx, g.crates, (c, T) => { const k = c.shake > 0 ? Math.sin(c.shake * 90) : 0; T.position.set(c.x + k * 4, 0, c.y); T.rotation.y = ((c.x * 7 + c.y) % 10 - 5) * .05; T.scale.set(1 + k * .06, 1 - k * .1, 1 + k * .06); });
    poe(emp, g.trucks, (c, T) => { T.position.set(c.x, 0, c.y); T.rotation.y = c.d > 0 ? 0 : Math.PI; }); for (const k in itens) poe(itens[k], g.items, (i, T) => { if (i.k !== k) return false; const s = Math.min(1, i.t * 4) * (k === 'cartao' ? .62 : 1.2); T.position.set(i.x, 9 + Math.sin(t * 4 + i.x) * 5, i.y); T.rotation.y = t * 1.8; T.scale.set(s, s, s); });
    for (const k in tiros) poe(tiros[k], g.shots, (s, T) => { if (s.k !== k) return false; if (s.lado) { const q = Math.max(0, 1 - s.t / .16), l = q * q, e = 1.1 + .35 * Math.min(1, s.t * 8); T.position.set(s.x + s.ox * l, 36 + 18 * q, s.y + s.oy * l); T.rotation.set(0, -Math.atan2(s.vy, s.vx), -s.t * 15); T.scale.setScalar(e); return; } /* a fruta sai do ramo e acerta-se logo com a linha */ T.position.set(s.x, 34, s.y); T.rotation.set(.4, -Math.atan2(s.vy, s.vx) + s.rot, 0); });
    if (m.zona) Zona.desenha(g, dt); fendas(); raizame(t); murar(dt); poceia(dt, t, camx, camy); rastos(t); rasgos(me.alive ? o.salto : null, o.now, dt);
    { const L = g.ps.filter(p => p.kind === 'lobo' && p.alive && p.fera > 0 && p.sup > 0); luas.forEach((q, i) => { const p = L[i]; q.visible = !!p; if (!p) return; const k = 1 - p.sup / CFG.fera.vira, sv = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, e = sv(k / .5); q.quaternion.copy(cam.quaternion); const ld = q.ld = k < .05 || !q.ld ? (Math.cos(p.aim) < -.1 ? -1 : 1) : q.ld, w = .15 + 1.0 * e; q.position.set(p.x + ld * (24 + 78 * Math.cos(1.45 - w)), 60 + 150 * Math.sin(w), p.y - 70); q.scale.setScalar(66 + 6 * e); q.material.uniforms.g.value = -.5 + k * .5; q.material.uniforms.o.value = sv(k / .26) * sv((1 - k) / .24); }); } // lua cheia atrás do lobo enquanto se transforma
    poe([part], o.parts, (p, T, n) => { T.position.set(p.x, Math.max(3, p.h), p.y); const s = p.r * Math.min(1, p.t * 3.5); T.scale.set(s, s, s); T.rotation.set(p.t * 9, p.t * 7, 0); part.setColorAt(n, col.set(p.c)); }); part.instanceColor.needsUpdate = true;
    aros.forEach((q, i) => { if (!q) return; const p = g.ps[i]; q.visible = p.alive && (atual[i].visible || !!p.poca && !longe(camx, camy, p)); if (q.visible) { q.position.x = p.x; q.position.z = p.y; } });
    anel.visible = me.alive; anel.position.set(me.x, 2, me.y); if (me.alive) miras(me, o); else Mira.limpa();
    const li = g.leader; coroa.visible = !!li && !(li.box > 0); if (li) { coroa.position.set(li.x, (li.c.alt || (li.c.recarga ? 138 : 120)) + 8 + Math.sin(t * 4) * 3, li.y); coroa.rotation.y = t * 2; }
    R.render(sc, cam); if (dt > .036) lento++; else lento = Math.max(0, lento - .5); // telemóvel lento: baixa a nitidez e, no fim, tira as sombras
    if (lento > 45) { lento = 0; if (dpr > 1) { size(W, H, Math.max(1, dpr * .75), D0()); R.render(sc, cam); /* mudar o tamanho limpa a imagem */ } else sol.castShadow = false; }
  }
  // folha azul com a parede desenhada a branco
  let folha; const planta = () => { if (folha) return folha; const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2f62d6'; x.fillRect(0, 0, 512, 128); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2; for (let i = 0; i <= 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i / 4); x.lineTo(512, i / 4); x.stroke(); } x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112); x.lineWidth = 4; for (let r = 0; r < 3; r++) { x.strokeRect(40, 30 + r * 23, 432, 23); for (let i = 0; i < 9; i++) { const u = 40 + (i + (r % 2 ? .5 : 0)) * 48; x.beginPath(); x.moveTo(u, 30 + r * 23); x.lineTo(u, 53 + r * 23); x.stroke(); } } folha = new THREE.CanvasTexture(c); folha.colorSpace = THREE.SRGBColorSpace; return folha; };
  // Parede: a planta voa e desenrola-se, os tijolos saltam dela e empilham-se fila a fila
  const S01 = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, VERM = ['#d9533c', '#c8452f', '#e0654a', '#bb3f2c'];
  const FILAS = 6; // altura da parede, em filas de tijolos
  function murar(dt) {
    const tj = [], rn = (s, i) => { const q = Math.sin(s * 12.9 + i * 78.2) * 43758.5; return q - Math.floor(q); };
    plantas.forEach((q, i) => {
      const w = g.paredes[i]; q.visible = !!w && w.t < 1.5 && !w.fim; if (!q.visible) return; const B = w.t < LARGA && atual[g.ps.indexOf(w.by)]; if (B && B.O?.planta) { B.updateMatrixWorld(true); w.mao = tmp.position.setFromMatrixPosition(B.O.planta.matrixWorld).toArray(); } const [x0, h0, y0] = w.mao || [w.x0, 45, w.y0], v = Math.max(0, Math.min(1, (w.t - LARGA) / .17)), ab = S01((w.t - LARGA - .15) / .18) * (1 - S01((w.t - 1.1) / .3)), M = w.L / 2 + 16, [pl, r1, r2] = q.children;
      q.visible = w.t >= LARGA; q.position.set(x0 + (w.x - x0) * v, h0 * (1 - v * v) + Math.sin(v * Math.PI) * 34, y0 + (w.y - y0) * v); q.rotation.y = -Math.atan2(w.s, w.c) + (1 - v) * 6.2832; /* sai da mão, dá uma volta no ar e pousa já direito */ pl.visible = ab > .01; pl.scale.set(Math.max(.01, M * 2 * ab), 1, 74); [r1, r2].forEach((r, k) => { const e = k ? 1 : -1; r.position.x = e * M * ab; r.rotation.z = -e * M * ab / 7; r.scale.setScalar((.35 + .65 * (1 - ab * .5)) * (.55 + .45 * v)); r.visible = w.t < 1.38; });
    });
    for (const w of g.paredes) {
      const n = Math.round(w.L / 27), N = n * FILAS, q = w.q ||= [], fora = w.fim ? N : Math.floor((1 - w.hp / w.max) * N * .55), pulo = w.t > .94 && w.t < 1.18 ? Math.sin((w.t - .94) / .24 * Math.PI) * .13 : 0, ab = w.abana > 0 ? Math.sin(w.abana * 75) * w.abana * 14 : 0;
      if (!w.ordem) w.ordem = Array.from({ length: N }, (_, i) => i).sort((a, b) => (b / n | 0) + rn(w.sem, b) * 2.2 - (a / n | 0) - rn(w.sem, a) * 2.2); for (let i = 0; i < fora; i++) q[w.ordem[i]] ??= w.t;
      for (let i = 0; i < N; i++) {
        const l = i / n | 0, c = i % n, imp = l % 2, u = (c - (n - 1) / 2) * 27 + (imp ? 6.7 : -6.7), t0 = .36 + l * .07 + rn(w.sem, i) * .05 + Math.abs(c - (n - 1) / 2) * .012, k = (w.t - t0) / .24; if (k <= 0) continue;
        const cor = l === FILAS - 1 ? (c + (w.sem & 1)) % 2 ? '#ffd21f' : '#3a3350' : VERM[rn(w.sem, i + 7) * 4 | 0], y = 8 + l * 15.5; let U = u, V = 0, Y = y, rx = 0, ry = 0, rz = 0, e = 1, sy = 1;
        if (k < 1) { const s = S01(k); U = u * (.25 + .75 * s); Y = 4 + (y - 4) * s + Math.sin(k * Math.PI) * (62 + rn(w.sem, i + 3) * 40); V = Math.sin(k * Math.PI) * (rn(w.sem, i + 5) - .5) * 60; rx = (1 - s) * 5; rz = (1 - s) * (rn(w.sem, i) - .5) * 9; e = .4 + .6 * s; }
        else { const b = Math.max(0, 1 - (k - 1) * 1.6); sy = 1 - Math.sin(b * Math.PI) * .22; Y = y * (1 + pulo); V = ab * (.3 + l * .22); }
        if (q[i] != null) { const f = w.t - q[i], F = w.fim && w.explode ? 2.6 : 1, sg = rn(w.sem, i + 11) < .5 ? -1 : 1; V += sg * f * (90 + rn(w.sem, i + 2) * 130) * F; U += (rn(w.sem, i + 9) - .5) * f * 160 * F; Y = Math.max(7, y + f * 190 * F - f * f * 720); rx += f * 7 * sg; rz += f * 5; e = Math.max(0, 1 - Math.max(0, f - .5) * 2.2); if (e <= 0) continue; }
        tj.push([w.x + U * w.c - V * w.s, Y, w.y + U * w.s + V * w.c, rx, -Math.atan2(w.s, w.c) + ry, rz, e, sy, cor]);
      }
    }
    poe(tijolos, tj, ([x, y, z, rx, ry, rz, e, sy, cor], T, n) => { T.rotation.order = 'YXZ'; T.position.set(x, y, z); T.rotation.set(rx, ry, rz); T.scale.set(e, e * sy, e); tijolos[0].setColorAt(n, col.set(cor)); }); tmp.rotation.order = 'XYZ'; if (tijolos[0].instanceColor) tijolos[0].instanceColor.needsUpdate = true;
  }
  // Arranhadela. Mira: uma garra curva, bem visível, com a faixa dos bicos (crítico) a amarelo. Golpe: um rasgo de vento
  let rasg = [], quedaV = [], pontos = [], cheiro;
  function criaRasgos() {
    const mat = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true, depthWrite: false }), cheio = P => new THREE.ShapeGeometry(new THREE.Shape(P.map(([f, l]) => new THREE.Vector2(f, l)))).rotateX(Math.PI / 2);
    const fio = (P, e) => { const p = [], ix = [], n = P.length; P.forEach((a, i) => { const b = P[(i + 1) % n], z = P[(i + n - 1) % n], n1 = [a[1] - z[1], z[0] - a[0]], n2 = [b[1] - a[1], a[0] - b[0]], d1 = Math.hypot(...n1) || 1, d2 = Math.hypot(...n2) || 1; let u = n1[0] / d1 + n2[0] / d2, v = n1[1] / d1 + n2[1] / d2; const d = Math.hypot(u, v) || 1, k = e * Math.min(2.2, 2 / d) / d; p.push(a[0] + u * k, 0, a[1] + v * k, a[0] - u * k, 0, a[1] - v * k); const q = i * 2, w = (i + 1) % n * 2; ix.push(q, q + 1, w, q + 1, w + 1, w); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
    // O golpe NÃO é a forma da mira (pedido do Jorge): é um rasgo de vento que varre de um lado ao outro, um crescente grosso e dois finos atrás
    const leque = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), sh = (fs, r, n, y, mais) => Array.from({ length: n }, () => { const m = new THREE.Mesh(leque, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Color() }, s: { value: 0 } }, vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 p; uniform float t, s; uniform vec3 c;
      float rnd(float n) { return fract(sin(n * 127.1 + s * 3.7) * 43758.5); } float ruido(float x) { float i = floor(x), f = fract(x); return mix(rnd(i), rnd(i + 1.), f * f * (3. - 2. * f)); }
      ${fs}` })); m.position.y = y; m.renderOrder = r; m.frustumCulled = false; m.visible = false; sc.add(m); return m; });
    rasg = sh(`
      // lamina: anda da mão (a > 0) para o outro lado; quanto mais longe da frente, mais fina e transparente
      float lam(float r, float a, float R, float larg, float atras, float comp) { float k = (cab(t) + atras - a), v = k; float u = (a - (1.25 - v0(t - atras * .05))) / comp; if (u < 0. || u > 1.) return 0.; float e = larg * pow(1. - u, .75) * smoothstep(0., .3, u) * vivo(t); if (e < .003) return 0.; float rr = R - .16 * u * u - .025 * ruido(u * 6. + R * 20.) * u; return smoothstep(e, e * .55, abs(r - rr + e * .5)); }
      void main() { float r = length(p), a = atan(p.y, p.x); if (r > 1. || r < .12) discard;
        float A = lam(r, a, .93, .12, 0., 1.15), B = lam(r, a, .72, .07, .12, .9), C = lam(r, a, .54, .05, .22, .7), D = 0.;
        float u = (a - (1.25 - v0(t))) / 1.2, veu = u > 0. && u < 1. ? (1. - u) * smoothstep(0., .3, u) * smoothstep(.3, .9, r) * smoothstep(.96, .86, r) * vivo(t) * .18 : 0.;
        float nucleo = max(max(A * smoothstep(.78, .9, r), B), max(C, D)), o = max(max(A * .8, nucleo * .95), veu); if (o < .02) discard;
        gl_FragColor = vec4(mix(c, vec3(1.), nucleo * .9), o); }`.replace('// lamina', `float v0(float x) { float k = clamp(x / .13, 0., 1.); return 1.95 * (1. - pow(1. - k, 2.2)); } float cab(float x) { return v0(x); } float vivo(float x) { return smoothstep(.24, .1, x) * smoothstep(0., .02, x); }
      // lamina`), 6, 14, 48);
    // Queda do lobisomem: um só anel fino que abre depressa e desaparece
    quedaV = sh(`void main() { float r = length(p) / .62, k = .25 + .75 * (1. - pow(1. - clamp(t / .3, 0., 1.), 3.)), l = .11 * (1. - .6 * k), o = smoothstep(k - l, k, r) * smoothstep(k + .02, k, r) * smoothstep(.32, .12, t) * .5; if (o < .01) discard; gl_FragColor = vec4(mix(c, vec3(1.), .7), o); }`, 6, 4, 4);
    for (const m of quedaV) m.material.depthTest = true; // por baixo das personagens
    pontos = Array.from({ length: 9 }, () => { const q = new THREE.Group(); [[1.5, INK], [1, '#ffffff']].forEach(([r, c], i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(5 * r, 16), mat(c)); m.material.depthTest = false; m.renderOrder = 7 + i; m.position.z = i * .1; q.add(m); }); q.visible = false; sc.add(q); return q; });
    // Faro: sinal suave no chão, por baixo da presa, quando ela aparece no ecrã
    cheiro = sh('void main() { float r = length(p), o = smoothstep(1., .15, r) * s; gl_FragColor = vec4(mix(c, vec3(1., .75, .3), smoothstep(.6, 0., r)), o); if (o < .01) discard; }', 1, 1, 2)[0]; cheiro.material.depthTest = true; cheiro.material.uniforms.c.value.set('#ff3a12');
  }
  // Rasto do martelo: uma fita clara que segue a cabeça do martelo na descida e se desfaz em pouco mais de um décimo de segundo
  let fitas = []; const NF = 40, DURA = .15;
  function criaRastos() {
    fitas = Array.from({ length: 4 }, () => { const G = new THREE.BufferGeometry(), ix = []; G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NF * 6), 3)); G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NF * 8), 4)); for (let i = 0; i < NF - 1; i++) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } G.setIndex(ix); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; sc.add(m); return m; });
  }
  function rastos(t) {
    let n = 0; const pt = new THREE.Vector3();
    g.ps.forEach((p, i) => {
      const b = atual[i]; if (p.kind !== 'obras') return; const F = b.fita ||= [], T = p.salto > 0 ? SALTO - p.salto : -1;
      if (!p.alive || !b.visible) { F.length = 0; return; } if (T > .24 && T < BATE + .05) { const M = b.O.martelo; b.updateMatrixWorld(true); F.push([t, ...pt.set(-3, 41, 0).applyMatrix4(M.matrixWorld).toArray(), ...pt.set(-3, 24, 0).applyMatrix4(M.matrixWorld).toArray()]); }
      while (F.length && t - F[0][0] > DURA) F.shift(); if (F.length < 2 || n >= fitas.length) return;
      const m = fitas[n++], P = m.geometry.attributes.position, C = m.geometry.attributes.color, U = F.length - 1; m.visible = true;
      for (let j = 0; j < NF; j++) { const x = j / (NF - 1) * U, k = Math.min(U - 1, x | 0), f = x - k, A = F[Math.max(0, k - 1)], B = F[k], D = F[k + 1], E = F[Math.min(U, k + 2)], cr = c => .5 * (2 * B[c] + (D[c] - A[c]) * f + (2 * A[c] - 5 * B[c] + 4 * D[c] - E[c]) * f * f + (3 * B[c] - A[c] - 3 * D[c] + E[c]) * f * f * f), v = Math.max(0, 1 - (t - B[0] - (D[0] - B[0]) * f) / DURA), y = c => Math.max(2, cr(c)), w = 1 - v;
        const a = [cr(1), y(2), cr(3)], z = [cr(4), y(5), cr(6)]; P.setXYZ(j * 2, ...a); P.setXYZ(j * 2 + 1, ...z.map((q, i) => q + (a[i] - q) * w * .8)); C.setXYZW(j * 2, 1, 1, 1, .92 * v ** 1.4); C.setXYZW(j * 2 + 1, 1, .95, .85, .16 * v); }
      P.needsUpdate = C.needsUpdate = true;
    });
    for (; n < fitas.length; n++) fitas[n].visible = false;
  }
  function rasgos(sal, now, dtr) {
    const me = g.me;
    rasg.forEach((m, i) => { const q = g.garras[g.garras.length - 1 - i]; m.visible = !!q; if (!q) return; const e = q.r * .8; m.position.set(q.by.x, 48, q.by.y); m.rotation.y = -q.a; m.scale.set(e, 1, -q.lado * e); m.material.uniforms.t.value = q.t; m.material.uniforms.s.value = q.by.walk % 9; m.material.uniforms.c.value.set(q.by === me ? '#38b6ff' : '#ff5a4a'); });
    quedaV.forEach((m, i) => { const q = g.quedas[g.quedas.length - 1 - i]; m.visible = !!q; if (!q) return; const e = CFG.fera.boca / .62; m.position.x = q.x; m.position.z = q.y; m.rotation.y = -q.a; m.scale.set(e, 1, e); m.material.uniforms.t.value = q.t; m.material.uniforms.s.value = q.a; m.material.uniforms.c.value.set(q.by === me ? '#4f7dff' : '#ff4a3a'); });
    pontos.forEach((q, i) => { q.visible = !!sal; if (!sal) return; const u = (i + 1 + (now * 2.4) % 1) / 11; q.position.set(me.x + Math.cos(sal.a) * sal.d * u, 26 + Math.sin(u * Math.PI) * 78 - u * 20, me.y + Math.sin(sal.a) * sal.d * u); q.quaternion.copy(cam.quaternion); for (const m of q.children) m.material.opacity = sal.espera ? .35 : 1; });
    { const o = presa(g, me), u = cheiro.material.uniforms.s, d = Math.min(.05, dtr); u.value += ((o ? .68 + .14 * Math.sin(now * 5) : 0) - u.value) * (1 - Math.exp(-6 * d)); if (o) cheiro.position.set(o.x, 2, o.y); cheiro.visible = u.value > .02; const e = 62 + (o ? o.r * .5 : 0); cheiro.scale.set(e, 1, e); }
  }
  const D0 = () => H * FEC / (2 * Math.tan(FOV * Math.PI / 360)) / D;
  // racha a correr pelo chão e, no fim, a bola de chão a levantar em bicos
  function fendas() {
    const lj = [], rs = [], bc = [], pc = [], vai = (t, a = .1, fim = .5) => t < 0 ? 0 : t < a ? 1.18 * Math.sin(t / a * 1.75) : Math.max(0, 1 - Math.max(0, t - fim) / .38), rn = (s, i) => { const q = Math.sin(s * 12.9 + i * 78.2) * 43758.5; return q - Math.floor(q); };
    for (const f of g.fendas) {
      const c = Math.cos(f.a), s = Math.sin(f.a), P = (d, l) => [f.x + c * d - s * l, f.y + s * d + c * l], fim = f.d - f.r * .4, onda = d => Math.sin(d * .06 + f.sem) * 7 + Math.sin(d * .13 + f.sem * 2) * 3;
      for (let d = 40; d < fim; d += 6) { const k = vai(f.t - (d - 40) / RACHA, .07, .36); if (k > .02) rs.push([...P(d, onda(d)), Math.min(1, k) * (6.5 + Math.sin(d * .21 + f.sem) * 2)]); }
      for (let d = 52, i = 0; d < fim; d += 15, i++) { const k = vai(f.t - (d - 40) / RACHA, .08, .32); if (k > .02) for (const l of [-1, 1]) lj.push([...P(d + rn(f.sem, i * 5 + l) * 9, onda(d) + l * (14 + rn(f.sem, i + l) * 5)), rn(f.sem, i * 2 + l) * 6.3, l * .5, k, .42 + rn(f.sem, i * 3 + l) * .34, f.a]); }
      const t = f.t - f.t0; if (t < 0) continue; const k = vai(t); bc.push([...P(f.d, 0), f.r * .95 * Math.min(1, k)]);
      // três bicos, do maior para o mais pequeno, como no desenho do Jorge
      [[-.36, -.06, 1.7, .5], [.16, .08, 1.25, .44], [.58, -.04, .8, .34]].forEach(([d, l, h, w], i) => pc.push([...P(f.d + d * f.r, l * f.r), f.r * h * vai(t - i * .035), f.r * w, f.a, .14, i]));
      for (let i = 0; i < 13; i++) { const q = i / 13 * 6.283 + rn(f.sem, i) * .3, R = f.r * (.84 + rn(f.sem, i + 4) * .1); lj.push([f.x + c * f.d + Math.cos(q) * R, f.y + s * f.d + Math.sin(q) * R, rn(f.sem, i) * 6.3, .55, vai(t - .02), (.55 + rn(f.sem, i + 9) * .5) * f.r / 58, q]); }
    }
    poe(fen.risco, rs, ([x, y, r], T) => { T.position.set(x, 1.2, y); T.scale.set(r, 1, r); });
    poe(fen.buraco, bc, ([x, y, r], T) => { T.position.set(x, 1, y); T.scale.set(Math.max(.01, r), 1, Math.max(.01, r)); });
    poe(fen.pedra, lj, ([x, y, a, inc, k, e], T) => { if (k <= .02) return false; T.rotation.set(inc * Math.sin(a), a, inc * Math.cos(a)); T.position.set(x, k * 13 * e - 5, y); const q = e * Math.min(1, .3 + k); T.scale.set(q, q, q); });
    poe(fen.pico, pc, ([x, y, h, w, a, inc, i], T) => { if (h <= .5) return false; T.rotation.order = 'YXZ'; T.position.set(x, -2, y); T.rotation.y = -a; T.rotation.z = inc - i * .22; T.scale.set(w / 11, h / 22, w / 11); }); tmp.rotation.order = 'XYZ';
  }
  // Super do Elástico: a poça que corre pelo chão. Uma pele lisa que se alonga com a velocidade, dois olhos a boiar à frente e um rasto que seca. Antes de sair cresce num monte. Por baixo dos móveis, quem joga vê-a através deles
  let pocas = []; const PN = 9, PA = 36;
  function criaPoca() {
    const G = new THREE.BufferGeometry(), I = [], M = new THREE.MeshPhongMaterial({ color: '#1c1230', specular: '#8d78bd', shininess: 46 }); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array((PN * PA + 1) * 3), 3)); for (let i = 0; i < PA; i++) { const j = (i + 1) % PA; I.push(0, 1 + i, 1 + j); for (let k = 0; k < PN - 1; k++) { const a = 1 + k * PA, b = a + PA; I.push(a + i, b + i, a + j, a + j, b + i, b + j); } } G.setIndex(I); G.userData.meu = 1;
    const q = new THREE.Group(), pele = new THREE.Mesh(G, M), olho = new THREE.SphereGeometry(1, 12, 8), OM = new THREE.MeshBasicMaterial({ color: '#ff2a3c' }), raioX = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: '#8a5cff', transparent: true, opacity: .5, depthFunc: THREE.GreaterDepth, depthWrite: false })); pele.frustumCulled = raioX.frustumCulled = false; pele.castShadow = true; raioX.renderOrder = 6;
    const olhos = [-1, 1].map(l => { const o = new THREE.Mesh(olho, OM); o.l = l; q.add(o); return o; }), gotas = Array.from({ length: 9 }, () => { const o = new THREE.Mesh(olho, M); o.t = 9; o.visible = false; sc.add(o); return o; }); q.add(pele, raioX); q.visible = false; sc.add(q); return { q, pele, raioX, olhos, gotas, G, k: 0, n: 0, m: 0, vx: 0, vz: 0, deixa: 0 };
  }
  function poceia(dt, t, camx, camy) {
    const sv = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    g.ps.forEach((p, i) => {
      const o = pocas[i]; if (!o) return; const P = CFG.poca, c = p.alive && p.poca, ha = !!c || p.alive && p.sai > 0, perto = !longe(camx, camy, p);
      for (const d of o.gotas) { d.t += dt; const k = 1 - d.t / .62; d.visible = k > 0; if (d.visible) d.scale.set(d.r * sv(k), Math.max(.01, 1.6 * k), d.r * sv(k)); }
      o.q.visible = ha && perto; if (!ha) { o.k = o.m = 0; o.vx = o.vz = 0; return; }
      const alvo = c ? c.fase === 'desce' ? sv(c.t / P.derrete * 1.2) : 1 : sv(p.sai / P.sai * 1.15), mont = c && c.fase === 'monta' ? sv((c.t - (c.dm - P.avisa)) / P.avisa) : 0, e = 1 - Math.exp(-16 * dt); o.k = alvo; o.m = c ? mont : o.m * Math.exp(-22 * dt); o.vx += ((c && c.fase === 'corre' ? c.vx : 0) - o.vx) * e; o.vz += ((c && c.fase === 'corre' ? c.vy : 0) - o.vz) * e;
      const v = Math.hypot(o.vx, o.vz), l = v / (p.sp * P.mais), A = o.G.attributes.position, R = 40 * o.k * (1 - .16 * o.m), H = 6 + 1.6 * Math.sin(t * 9), a0 = Math.PI / 2 - p.aim; o.q.position.set(p.x, .6, p.y); o.q.rotation.y = a0; // +z é a frente
      const alto = (r, z) => H * (1 - r ** 3) * o.k + o.m * 58 * Math.exp(-((r * 1.75) ** 2)) + l * 5 * Math.exp(-(((r - .55) / .3) ** 2)) * Math.max(0, z);
      A.setXYZ(0, 0, alto(0, 0), 0); for (let k = 0; k < PN; k++) { const r = (k + 1) / PN; for (let j = 0; j < PA; j++) { const a = j / PA * 6.2832, x = Math.sin(a), z = Math.cos(a), w = 1 + r * (.07 * Math.sin(a * 3 + t * 5) + .05 * Math.sin(a * 5 - t * 7) + .03 * Math.sin(a * 8 + t * 4)) * (1 - .5 * l), cauda = z < 0 ? 1 + l * .95 * z * z : 1 + l * .1, fino = z < 0 ? 1 - l * .34 * z * z : 1; A.setXYZ(1 + k * PA + j, x * r * R * w * fino * (1 - .12 * l), k === PN - 1 ? 0 : alto(r, z), z * r * R * w * cauda); } } A.needsUpdate = true; o.G.computeVertexNormals();
      o.raioX.visible = p === g.me && !!c && c.fase !== 'desce'; for (const y of o.olhos) { const s = c && c.fase !== 'desce' ? sv(c.fase === 'corre' ? c.t / .16 : 1) : 0; y.visible = s > .02; y.position.set(y.l * 9.5, alto(.36, 1) + 1.6 + o.m * 9, 13 - o.m * 3); y.rotation.set(-.15 + o.m * .9, 0, y.l * .32, 'YXZ'); y.scale.set(7 * s, 2.2 * s + o.m, 3.2 * s); }
      if (c && c.fase === 'corre' && (o.deixa -= dt) <= 0) { o.deixa = .062; const d = o.gotas[o.n++ % o.gotas.length], s = (o.n % 3 - 1) * 9, C = Math.cos(p.aim), S = Math.sin(p.aim); d.t = 0; d.r = 9 + o.n * 5 % 7; d.position.set(p.x - C * 46 - S * s, .8, p.y - S * 46 + C * s); }
    });
  }
  // super da árvore: o círculo no chão, as raízes (vinhas.js) e a terra solta à volta de cada uma
  function raizame(t) {
    const R = CFG.raizes, ts = [], fim = R.nasce + R.prende;
    terra.forEach((a, i) => { const q = g.raizes[i]; a.visible = !!q; if (!q) return; const k = Math.min(1, q.t / R.nasce), f = Math.max(0, Math.min(1, (fim + .4 - q.t) / .3)), s = q.r * (.35 + .65 * (1 - (1 - k) ** 3)); a.position.set(q.x, 1.6 + i * .05, q.y); a.scale.set(s, s, 1); a.material.opacity = .16 * f; a.anel.material.opacity = .9 * f; a.anel.material.color.set(q.by === g.me ? '#ffffff' : '#ff3d2e'); });
    for (const q of g.raizes) {
      if (!q.vinhas) Vinhas.chega(q, R.nasce); if (q.fez && !q.abriu) { q.abriu = true; Vinhas.rebenta(q, R.nasce); }
      const k = Math.min(1, Math.max(0, (q.t - R.nasce) / .1)) * Math.max(0, Math.min(1, (fim + .45 - q.t) / .3)); if (k > .03) q.vinhas.forEach((v, i) => { if (v.at < R.nasce || v.r < 3.4) return; const p = v.P[0]; for (const d of [-1, 1]) ts.push([p.x + d * (v.r + 3), p.z + (i % 3 - 1) * 5, k * (.26 + v.r * .028), i * 2 + d]); });
    }
    Vinhas.desenha(g.raizes.map(q => ({ raizes: q.vinhas, t: q.t, fim })), t, poe);
    poe(torrV, ts, ([x, y, k, a], T) => { T.position.set(x, k * 2 - 1, y); T.rotation.y = a; T.scale.setScalar(k); });
  }
  // Que mira mostrar (o desenho está em mira.js). Só atravessam paredes a martelada, as raízes, a chuva e o salto do lobisomem, porque o golpe também atravessa
  function miras(me, o) {
    Mira.limpa(); const m = (a, q) => Mira.mostra(g, me, a, q), fraca = v => v ? .45 : 1;
    if (o.bola) { const { a, d, r, k, espera } = o.bola, cheia = k >= 1; m(a, { faixa: [34, d - r + 3, 11], circ: [d, r * (cheia ? 1 + Math.sin(o.now * 14) * .03 : 1)], borda: cheia ? '#ffd21f' : 0, op: fraca(espera), cima: true }); } // passa por baixo de tudo: vê-se sempre
    else if (o.garra) m(o.garra.a, { garra: me.lado, corta: true, op: fraca(o.garra.espera) });
    else if (o.braco) m(o.braco.a, { faixa: [34, o.braco.l, 14], corta: true, op: fraca(o.braco.espera) }); // o traço cresce enquanto se segura; mais fino do que o da árvore
    else if (o.salto) m(o.salto.a, { circ: [o.salto.d + FOCINHO, o.salto.r], op: fraca(o.salto.espera), cima: true });
    else if (o.aim != null) m(o.aim, { faixa: [34, me.c.alcance, 23], corta: true, op: fraca(me.stam < me.c.gasta - .001) });
    else if (me.saida) m(me.saida.a = Math.atan2(me.saida.y - me.y, me.saida.x - me.x), { circ: [Math.hypot(me.saida.x - me.x, me.saida.y - me.y), me.r + 4], cima: true }); // onde se vai cair ao sair do esconderijo
    if (!o.sup) return; const [a, d] = o.sup;
    if (me.kind === 'obras') { const e = Math.max(75, Math.min(260, d * .52)), L = me.melhoria === 'maior' ? CFG.parede.maior : CFG.parede.larg, t = CFG.parede.grossa / 2; m(a, { faixa: [e - t, e + t, L / 2], super: true }); }
    else if (me.kind === 'arvore') { const R = CFG.raizes, D = Math.max(70, Math.min(R.alcance, d)); m(a, { faixa: [34, D - R.raio + 3, 11], circ: [D, R.raio], super: true }); }
  }
  function ecra(x, y, h) { v.set(x, h, y).project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; }
  function solo(px, py) { v.set(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(cam).sub(cam.position); const k = -cam.position.y / v.y; return [cam.position.x + v.x * k, cam.position.z + v.z * k]; }
  return { info: () => R.info.render, init, size, abre, desenha, ko, ecra, solo };
})();

