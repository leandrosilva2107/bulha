// A gosma do Yipsilon (super): uma só pele que se espalha no chão, corre, incha, abre-se em meia bola como o escudo dele e é sugada para dentro do corpo
const Gosma = (() => {
  const PN = 20, PA = 56, T2 = Math.PI * 2, lim = x => Math.max(0, Math.min(1, x)), S = x => { x = lim(x); return x * x * (3 - 2 * x); };
  const VERT = `attribute vec2 polar; varying vec2 vQ; varying vec3 vN, vW; void main() { vQ = polar; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FRAG = `varying vec2 vQ; varying vec3 vN, vW; uniform float uK, uT, uO, uB; uniform vec2 uF; uniform vec3 uC;
    float hs(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
    void main() {
      vec2 g = vW.xz * .036, d = vec2(ru(g + uT * .35), ru(g.yx - uT * .3 + 7.)) - .5; vec3 e = normalize(cameraPosition - vW), n = normalize(normalize(vN) + vec3(d.x, 0., d.y) * .5 * (1. - uK * .8));
      float nv = max(0., dot(n, e)), esg = pow(1. - nv, 2.4); vec3 l = normalize(vec3(-.42, .8, .42)), r = reflect(-e, n);
      vec3 c = mix(vec3(.008, .004, .017), vec3(.026, .015, .052), smoothstep(-.1, 1., dot(n, l))); c += vec3(.1, .06, .2) * esg;
      float b = max(0., dot(r, l)); c += vec3(.62, .52, .9) * (smoothstep(.93, .985, b) * .5 + pow(b, 9.) * .05); c += vec3(.05, .035, .11) * smoothstep(.35, .7, ru(g * 1.7 + d * 2.)) * .5; c *= .42;
      vec2 q = vW.xz - uC.xz; q = vec2(q.x * -uF.y + q.y * uF.x, dot(q, uF)); q.x = abs(q.x); vec2 o = (q - vec2(20., 50.)) * .8; o = vec2(o.x * .93 - o.y * .36, o.x * .36 + o.y * .93); float olho = length(o / vec2(11., 3.6 * max(.02, uO)));
      c += vec3(1., .035, .06) * (smoothstep(1.05, .75, olho) * 1.1 + exp(-olho * 1.3) * .22) * step(.03, uO) * smoothstep(0., .3, uO);
      // meia bola: a mesma estrela vermelha rachada do escudo, com a gema em cima
      float a = vQ.y, p = vQ.x, z = a * 6. / 6.28318 + (ru(vec2(p * 9., floor(a * .955 + .5) * 3.)) - .5) * .5 * smoothstep(.1, .5, p), raio = abs(fract(z) - .5) * 2., larg = .085 / (.35 + p * 2.4) * smoothstep(.86, .1, p) * 1.5;
      float ve = (1. - smoothstep(larg * .6, larg, 1. - raio)) * step(p, .84), gema = 1. - smoothstep(.13, .15, p * (1. + .45 * abs(sin(a * 2.)))); float brasa = exp(-p * 3.) * .10;
      c += uK * vec3(1., .04, .085) * (max(ve * .85, gema * 1.2) + brasa) * uB; c = mix(c, vec3(.10, .055, .17), uK * smoothstep(.86, .97, p) * .7);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const mat = () => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uO: { value: 0 }, uB: { value: 1 }, uF: { value: new THREE.Vector2(0, 1) }, uC: { value: new THREE.Vector3() } } });
  function cria(sc) {
    const G = new THREE.BufferGeometry(), n = PN * PA + 1, I = [], Q = new Float32Array(n * 2), M = mat(), M2 = mat(); G.userData.meu = 1;
    for (let k = 0; k < PN; k++) for (let j = 0; j < PA; j++) { Q[(1 + k * PA + j) * 2] = (k + 1) / PN; Q[(1 + k * PA + j) * 2 + 1] = j / PA * T2; }
    for (let i = 0; i < PA; i++) { const j = (i + 1) % PA; I.push(0, 1 + i, 1 + j); for (let k = 0; k < PN - 1; k++) { const a = 1 + k * PA, b = a + PA; I.push(a + i, b + i, a + j, a + j, b + i, b + j); } }
    G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('polar', new THREE.BufferAttribute(Q, 2)); G.setIndex(I);
    const q = new THREE.Group(), pele = new THREE.Mesh(G, M), raioX = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: '#8a5cff', transparent: true, opacity: .5, depthFunc: THREE.GreaterDepth, depthWrite: false })); pele.frustumCulled = raioX.frustumCulled = false; pele.castShadow = true; raioX.renderOrder = 6; raioX.visible = false; q.add(pele, raioX); q.visible = false; sc.add(q);
    const bola = new THREE.SphereGeometry(1, 14, 10), pinga = () => { const o = new THREE.Mesh(bola, M2); o.visible = false; sc.add(o); return o; };
    return { q, pele, raioX, G, M, M2, bolhas: Array.from({ length: 5 }, (_, i) => Object.assign(pinga(), { t: -i * .23 })), rasto: Array.from({ length: 14 }, () => Object.assign(pinga(), { t: 9 })), nos: null, n: 0, deixa: 0, v: [0, 0] };
  }
  // e: { x, y, vx, vy, a (rumo), R (raio), nasce 0..1, incha 0..1, ergue 0..1 ou null }
  function some(o) { o.q.visible = false; o.nos = null; for (const b of o.bolhas) b.visible = false; }
  function seca(o, dt) { for (const d of o.rasto) { d.t += dt; const k = 1 - d.t / .8; d.visible = k > 0; if (k > 0) d.scale.set(d.r * S(k * 1.3), Math.max(.01, 1.8 * k), d.r * S(k * 1.3)); } }
  function passo(o, e, dt, t) {
    dt = Math.min(dt, .033); const u = e.ergue, V = Math.hypot(e.vx, e.vy), l = lim(V / 300), vx = V > 1 ? e.vx / V : 0, vy = V > 1 ? e.vy / V : 0, R = e.R;
    if (!o.nos) { o.nos = Array.from({ length: PA }, () => [e.x, e.y, 0, 0]); o.bolhas.forEach((b, i) => b.t = -.3 - i * .2); }
    // borda: cada ponto é uma massa presa por uma mola. À frente é puxada depressa, atrás fica para trás e estica, por isso a gosma alonga-se, abana ao parar e nunca é um círculo certo
    const cresce = e.nasce < 1 ? S(e.nasce * 1.08) : 1;
    for (let j = 0; j < PA; j++) { const a = j / PA * T2, c = Math.cos(a), s = Math.sin(a), f = (c * vx + s * vy) * l, w = 1 + .075 * Math.sin(a * 3 + t * 1.7) + .06 * Math.sin(a * 5 - t * 2.3 + 1) + .035 * Math.sin(a * 9 + t * 3.1) + (1 - cresce) * .22 * Math.sin(a * 7 + 2) - .07 * e.incha, r = R * cresce * w * (1 - .1 * l * (1 - Math.abs(f))), n = o.nos[j], K = 150 + 110 * f, D = 1.15 * Math.sqrt(K), g = .62 + .38 * f; for (let i = 0; i < 2; i++) { const h = dt / 2; n[2] += ((e.x + c * r - n[0]) * K - (n[2] - e.vx * g) * D) * h; n[3] += ((e.y + s * r - n[1]) * K - (n[3] - e.vy * g) * D) * h; n[0] += n[2] * h; n[1] += n[3] * h; } }
    let k = 0, chupa = 0; if (u != null) { const b = lim(u / .19); k = b < 1 ? 1 - (1 - b) ** 3 : 1; k *= 1 + .1 * Math.sin(lim((u - .1) / .26) * Math.PI) - .05 * Math.sin(lim((u - .26) / .14) * Math.PI); chupa = lim((u - .36) / .52); }
    const A = o.G.attributes.position.array, fx = Math.cos(e.a), fz = Math.sin(e.a), gx = fx * 16, gz = fz * 16, H = 9 * Math.min(1, cresce * 1.6), treme = e.incha * Math.sin(t * 38) * 1.4;
    for (let i = 0; i <= PN * PA; i++) {
      const m = i ? (i - 1) % PA : 0, p = i ? (((i - 1) / PA | 0) + 1) / PN : 0, a = m / PA * T2, c = Math.cos(a), s = Math.sin(a), n = o.nos[m], f = c * vx + s * vy; let x = (n[0] - e.x) * p, z = (n[1] - e.y) * p, y = p === 1 ? 0 : H * Math.sqrt(1 - p ** 7) + (1 - p * p) * (1.1 * Math.sin(p * 9 - t * 5) + .8 * Math.sin(a * 2 + t * 2.4) * p) + l * 9 * Math.max(0, f) * Math.exp(-(((p - .72) / .24) ** 2)) + (e.incha * 20 + treme) * (1 - p * p) ** 1.5;
      if (k > 0) { const q = p * Math.PI / 2, rr = R * 1.04 * Math.sin(q) * (1 + .03 * Math.sin(a * 6 + 1) * p), kk = Math.min(1, k); x += (c * rr - x) * kk; z += (s * rr - z) * kk; y = y * (1 - kk) + R * .9 * Math.cos(q) * k; if (p === 1) y = 0; }
      if (chupa > 0) { // é sugada para a gema: a orla descola do chão em línguas, umas antes das outras, e o topo cai-lhe em cima
        const lg = .5 + .3 * Math.sin(a * 5 + 1.3) + .2 * Math.sin(a * 11), at = .34 * p + .2 * lg * p, h = S((chupa - at) / (1 - .56)), v = h * h * (1.4 - .4 * h); const gira = 1.1 * h * (1 - h) * p, C = Math.cos(gira), Z = Math.sin(gira), X0 = x * C - z * Z, Z0 = x * Z + z * C; x = X0 + (gx - X0) * v; z = Z0 + (gz - Z0) * v; y += (56 - y) * h; }
      A[i * 3] = x; A[i * 3 + 1] = y; A[i * 3 + 2] = z;
    }
    o.G.attributes.position.needsUpdate = true; o.G.computeVertexNormals(); o.q.visible = chupa < 1; o.q.position.set(e.x, .7, e.y);
    const U = o.M.uniforms; U.uK.value = S(k * 1.2); U.uT.value = o.M2.uniforms.uT.value = t; U.uC.value.set(e.x, 0, e.y); U.uF.value.set(fx, fz); U.uB.value = 1 + 1.2 * S(chupa * 2) + (u != null ? 1.4 * (1 - S(u / .3)) : 0);
    const pisca = t % 2.6 < .12 ? .15 : 1; U.uO.value = u != null ? 0 : S((e.nasce - .86) / .14) * pisca * (1 - .5 * e.incha);
    o.bolhas.forEach((b, i) => { if (u != null) { b.visible = false; return; } b.t += dt * (1 + e.incha * 1.5); if (b.t > .55) { b.t = -.12 - (i * 37 % 10) * .05; b.a = (b.a ?? i * 1.9) + 2.4; b.d = .2 + (i * 53 % 50) / 100; } const m = b.t / .55; b.visible = m > 0 && e.nasce > .5; if (!b.visible) return; const n = o.nos[((b.a ?? i * 1.9) / T2 % 1 * PA | 0) % PA], r = (3 + i % 3 * 1.6) * Math.sin(Math.min(1, m * 1.12) * Math.PI / 2) * (m > .9 ? 1.25 : 1), d = b.d || .45; b.position.set(e.x + (n[0] - e.x) * d, H + .5, e.y + (n[1] - e.y) * d); b.scale.set(r, r * .8 * (m > .9 ? .3 : 1), r); });
    if (u == null && l > .3 && (o.deixa -= dt) <= 0) { o.deixa = .07; const d = o.rasto[o.n++ % o.rasto.length], q = (o.n * 7 % 5 - 2) / 2 * R * .5; d.t = 0; d.r = 7 + o.n * 5 % 9; d.position.set(e.x - vx * R * .95 - vy * q, .8, e.y - vy * R * .95 + vx * q); }
  }
  return { cria, passo, some, seca, mat };
})();
