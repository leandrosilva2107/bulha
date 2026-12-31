// Personagens esculpidas em 3D: uma malha com pele, esqueleto e movimento por cinemática inversa (dados em obras.js e lobo.js)
const Figura = (() => {
  const b64 = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
  const LIN = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color(`rgb(${i},${i},${i})`).r), geos = {}, bases = {}, ESC = { obras: ESC_OBRAS, lobo: ESC_LOBO, lobis: ESC_LOBIS, arvore: ESC_ARVORE, sombra: ESC_SOMBRA };
  // Acabamento comum às personagens: tira as arestas pequenas da malha, amacia as normais e junta manchas de cor parecidas, sem borrar as fronteiras entre cores nem encolher as formas
  const LISO = { obras: null, lobo: null, lobis: null, arvore: null, sombra: null }; // [passagens na forma, nas normais, na cor]; null = a escultura já vem acabada
  function alisa(E, P, N, S1, I, kind) {
    if (!LISO[kind]) { E.liso = b64(E.c, Uint8Array); return; }
    const n = P.length / 3, id = new Int32Array(n), mapa = new Map(), viz = [], C = b64(E.c, Uint8Array), dono = []; let m = 0;
    for (let i = 0; i < n; i++) { const k = P[i * 3] + ',' + P[i * 3 + 1] + ',' + P[i * 3 + 2]; let a = mapa.get(k); if (a === undefined) { mapa.set(k, a = m++); viz.push(new Set()); dono.push(i); } id[i] = a; }
    for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[I[t + k]], b = id[I[t + (k + 1) % 3]]; if (a !== b) { viz[a].add(b); viz[b].add(a); } }
    const V = viz.map(v => [...v]), [nf, nn, nc] = LISO[kind], junta = (A, l) => { const o = A.slice(); for (let i = 0; i < m; i++) { const v = V[i]; if (v.length < 3) continue; for (let k = 0; k < 3; k++) { let t = 0; for (const j of v) t += A[j * 3 + k]; o[i * 3 + k] += (t / v.length - A[i * 3 + k]) * l; } } return o; };
    let p = new Float32Array(m * 3), q = new Float32Array(m * 3); for (let i = 0; i < m; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = P[dono[i] * 3 + k]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[id[i] * 3 + k] += N[i * 3 + k];
    for (let i = 0; i < nf; i++) p = junta(junta(p, .5), -.52); for (let i = 0; i < nn; i++) q = junta(q, .5);
    let c = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[i * 3 + k] = C[i * 4 + k];
    const cm = new Float32Array(m * 3); for (let i = 0; i < m; i++) for (let k = 0; k < 3; k++) cm[i * 3 + k] = c[dono[i] * 3 + k]; let d = cm;
    for (let g = 0; g < nc; g++) { const o = d.slice(); for (let i = 0; i < m; i++) { let w = 1, a = d[i * 3], b = d[i * 3 + 1], e = d[i * 3 + 2]; for (const j of V[i]) { const x = d[j * 3] - d[i * 3], y = d[j * 3 + 1] - d[i * 3 + 1], z = d[j * 3 + 2] - d[i * 3 + 2], u = Math.exp(-(x * x + y * y + z * z) / 1500); w += u; a += d[j * 3] * u; b += d[j * 3 + 1] * u; e += d[j * 3 + 2] * u; } o[i * 3] = a / w; o[i * 3 + 1] = b / w; o[i * 3 + 2] = e / w; } d = o; }
    if (kind === 'lobo') d = junta(junta(d, .6), .35); // as manchas do pelo acabavam em serrilha
    E.liso = C.slice(); for (let i = 0; i < n; i++) { const a = id[i], l = Math.hypot(q[a * 3], q[a * 3 + 1], q[a * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[a * 3 + k]; N[i * 3 + k] = q[a * 3 + k] / l; E.liso[i * 4 + k] = Math.round(d[a * 3 + k]); } }
  }
  function geometria(kind, tint, leve) { // leve: durante a partida, com menos triângulos e uma lista ainda mais curta só para a sombra (feitas por mapas/alivia.py)
    if (leve && ESC[kind].g) { const k = kind + tint + 'g'; if (geos[k]) return geos[k]; const c = geometria(kind, tint), E = ESC[kind], a = b64(E.g, Uint16Array), s = b64(E.s, Uint16Array), I = new Uint16Array(a.length + s.length), g = geos[k] = new THREE.BufferGeometry(); I.set(a); I.set(s, a.length); for (const q in c.attributes) g.setAttribute(q, c.attributes[q]); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, a.length); g.cheio = a.length; g.sombra = s.length; return g; }
    const key = kind + tint; if (geos[key]) return geos[key]; const E = ESC[kind]; let base = bases[kind];
    if (!base) {
      base = bases[kind] = new THREE.BufferGeometry(); const N = b64(E.n, Int8Array), n = N.length / 4, no = new Float32Array(n * 3), sn = new Float32Array(n * 3), A = (k, a, d, z) => base.setAttribute(k, new THREE.BufferAttribute(a, d, z));
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { no[i * 3 + k] = N[i * 4 + k] / 127; sn[i * 3 + k] = no[i * 3 + k] * N[i * 4 + 3] / 100; }
      const po = Float32Array.from(b64(E.p, Int16Array), k => k / 200), J = b64(E.j, Uint8Array), W = b64(E.w, Uint8Array); alisa(E, po, no, sn, b64(E.i, Uint16Array), kind); A('position', po, 3); A('normal', no, 3); A('sn', sn, 3); A('skinIndex', J, 4); A('skinWeight', W, 4, true); base.setIndex(new THREE.BufferAttribute(b64(E.i, Uint16Array), 1));
    }
    const g = geos[key] = new THREE.BufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index);
    const C = E.liso, O = b64(E.o, Uint8Array), n = O.length, cor = new Float32Array(n * 3), mt = new Float32Array(n * 2), T = tint ? new THREE.Color(PAL[kind === 'lobis' ? 'lobo' : kind][tint][2]) : null;
    for (let i = 0; i < n; i++) { let r = LIN[C[i * 4]], v = LIN[C[i * 4 + 1]], a = LIN[C[i * 4 + 2]]; if (T && i >= E.cap[0] && i < E.cap[1] && Math.min(r, v, a) < .72) { const l = .55 + .45 * Math.min(1, (v - .3) / .28); r = T.r * l; v = T.g * l; a = T.b * l; } cor.set([r, v, a], i * 3); mt[i * 2] = C[i * 4 + 3] / 255; mt[i * 2 + 1] = O[i] / 255; }
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.setAttribute('mt', new THREE.BufferAttribute(mt, 2)); return g;
  }
  // clarão de quem leva: coral na personagem de quem joga, branco leve nas outras; apaga-se depressa
  const levou = (b, q) => { b.mat.clarao.value = q.hurt > 0 ? Math.min(1, q.hurt / .15) * (q.eu ? .62 : .42) : 0; if (q.eu) b.mat.corClarao.setRGB(1, .36, .27); else b.mat.corClarao.setRGB(1, 1, 1); };
  // luz calculada ponto a ponto: passa devagar da luz para a sombra, sem degraus, e a sombra fica na cor da própria peça. O detalhe (pelo, casca, tecido) é feito aqui, na pose de origem, por isso acompanha o corpo
  const LUZ = new V3(-.58, .70, .42).normalize(), LUZ0 = LUZ.clone(), uAc = { value: new V3(1, 1, 1) }, uAe = { value: new V3(1, 1, 1) }, ALTO = { obras: 90, lobo: 100, lobis: 100, arvore: 100, sombra: 158 }, TIPO = { obras: 0, lobo: 1, lobis: 1, arvore: 2, sombra: 3 };
  // braço de borracha: enquanto estica, cada ponto do braço vai para uma curva lisa entre o ombro (uS0) e o pulso (uS1), em vez de dobrar só nos ossos. uSp = [lado, quanto, onda, fase]; uSf = grossura
  function borracha(m, U) {
    const antes = m.onBeforeCompile, ch = m.customProgramCacheKey(); m.onBeforeCompile = s => { antes(s); Object.assign(s.uniforms, U); const n = ESC.sombra.ossos.map(o => o[0]); s.vertexShader = `#define BD ${n.indexOf('bracoD')}.\n#define BE ${n.indexOf('bracoE')}.\nuniform vec3 uS0, uS1, uSY, uSZ; uniform vec4 uSp; uniform float uSf;
      void borracha(inout vec3 p, vec3 o) { float i0 = uSp.x < 0. ? BD : BE, m = 0.; for (int i = 0; i < 4; i++) if (skinIndex[i] >= i0 && skinIndex[i] < i0 + 8.) m += skinWeight[i]; float s = (o.x * uSp.x - 21.) / 42.; if (uSp.y < .001 || m < .01 || s < -.2 || s >= 1.) return; float k = smoothstep(-.12, .1, s) * uSp.y * m, e = sin(3.1416 * clamp(s, 0., 1.)), g = uSf + (1. - uSf) * (1. - smoothstep(0., .22, s)) + (1.12 - uSf) * smoothstep(.72, 1., s);
        vec3 q = mix(uS0, uS1, s) + uSY * (sin(s * 7. - uSp.w) * uSp.z * e + (o.y - 115.5) * g) + uSZ * (cos(s * 5.5 - uSp.w * .8) * uSp.z * .8 * e + o.z * g); p = mix(p, q, k); }\n` + s.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\nborracha(transformed, position);'); }; m.customProgramCacheKey = () => ch + 'b'; return m;
  }
  // sair da poça (só no ecrã inicial): uW = [quanto falta sair, altura até onde a tinta já escorreu, ligado, tempo]. O que está acima da poça é o corpo tal e qual; junto a ela a pele abre-se num rebordo de líquido, e abaixo fica escondida
  const EMERGE = `uniform vec4 uW;
    void emerge(inout vec3 p, inout vec3 n, out float mo) { vec3 o = p; float a = o.x * .31, c = o.z * .27, fio = 5.5 * sin(a + sin(c * 1.3)) * cos(c + a * .4) + 3. * sin(o.x * .7 - o.z * .5); mo = 1. - smoothstep(uW.y - 9., uW.y + 7., o.y + fio);
      vec2 l = normalize(n.xz + vec2(1e-4)); float lado = length(n.xz); p += n * mo * (.55 + .45 * sin(o.y * .2 + uW.w * 7. + a)) * smoothstep(2., 14., o.y);   // a tinta tem espessura e desce em ondas
      float y = p.y - uW.x, h = 15., t = max(0., (h - y) / h), e = smoothstep(0., 12., uW.x); if (t > 0.) { float u = min(t, 2.6); vec3 q = vec3(p.xz + l * lado * 5.2 * u * u / (1. + u * .5) * .62, h * exp(-t)).xzy; q.y -= 1.2 * smoothstep(2., 4., t); q.xz *= 1. - .5 * smoothstep(3.5, 7., t); p = mix(vec3(p.x, y, p.z), q, e); n = normalize(mix(n, vec3(l.x * .5, .9, l.y * .5), smoothstep(0., 1.3, t) * e)); } else p.y = y; mo = max(mo, smoothstep(0., .8, t) * e); }\n`;
  const GOSMA = `${EMERGE}uniform vec4 uD; varying float vG;
    // derreter: o corpo afunda-se como cera. O que chega perto do chão alarga e escorre para a poça; uns fios descem mais depressa do que outros. uD = [quanto já desceu, altura a que começa a alargar, tempo, força dos fios]
    void derrete(inout vec3 p, inout vec3 n) { float l = length(p.xz) + .001; vec2 d = p.xz / l; float fio = .5 + .5 * sin(p.x * .13 + 1.) * sin(p.z * .12 + 1.7), y = p.y - uD.x * (1. - uD.w * .5 + uD.w * fio), h = uD.y, m = clamp((h - y) / h, 0., 2.2);
      if (m > 0.) { p.xz *= 1. + m * m * .1; p.xz += d * m * m * 3.; y = h * exp(-m * 1.25); n = normalize(mix(n, normalMatrix * normalize(vec3(d.x * .7, .8, d.y * .7)), smoothstep(0., 1.1, m))); }
      p.xz += vec2(sin(p.y * .07 + uD.z), cos(p.y * .06 + uD.z * .8)) * 2.4 * min(1., uD.x / 30.); p.xz *= 1. - .62 * smoothstep(18., 85., uD.x) * smoothstep(.2, 1.6, m); y -= 9. * smoothstep(80., 135., uD.x); p.y = y; vG = max(vG, .55 * smoothstep(-.35, .7, (h - y) / h)); }
void gosma(inout vec3 p, inout vec3 n) { vG = 0.; if (uD.x > .01) derrete(p, n); if (uW.z > .5) { vec3 m = normalize(n * normalMatrix); emerge(p, m, vG); n = normalize(normalMatrix * m); } }\n`;
  function material(kind) {
    const m = zonar(new THREE.MeshBasicMaterial({ vertexColors: true })), z = m.onBeforeCompile, f = { value: 0 }, fc = { value: new THREE.Color(1, 1, 1) }, uG = { value: 1 }, uW = { value: new THREE.Vector4(0, 0, 0, 0) }, uD = { value: new THREE.Vector4(0, 30, 0, 0) }, tipo = TIPO[kind] ?? 0;
    m.onBeforeCompile = s => { z(s); s.uniforms.uF = f; if (tipo === 3) { s.uniforms.uG = uG; s.uniforms.uW = uW; s.uniforms.uD = uD; } s.uniforms.uC = fc; s.uniforms.uL = { value: LUZ }; s.uniforms.uAc = uAc; s.uniforms.uAe = uAe;
      s.vertexShader = 'attribute vec2 mt; varying vec2 vMt; varying vec3 vN, vP, vO;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvMt = mt; vN = transformedNormal; vP = mvPosition.xyz; vO = position;');
      if (tipo === 3) s.vertexShader = GOSMA + s.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\ngosma(transformed, transformedNormal);');
      s.fragmentShader = `${tipo === 3 ? 'uniform float uG; varying float vG;' : ''} uniform float uF; uniform vec3 uL, uC, uAc, uAe; varying vec2 vMt; varying vec3 vN, vP, vO;
        float hs(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        float ru(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 u = vec2(0., 1.); return mix(mix(mix(hs(i), hs(i + u.yxx), f.x), mix(hs(i + u.xyx), hs(i + u.yyx), f.x), f.y), mix(mix(hs(i + u.xxy), hs(i + u.yxy), f.x), mix(hs(i + u.xyy), hs(i + u.yyy), f.x), f.y), f.z); }
        ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 n = normalize(vN), l = normalize((viewMatrix * vec4(uL, 0.)).xyz), e = normalize(-vP), cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); vec3 c = diffuseColor.rgb; float px = length(fwidth(vO)), perto = smoothstep(2.6, .7, px), bac = 1. - smoothstep(.25, .5, vMt.x), g = 0.;
          // Uma receita só para todas as personagens, para parecerem do mesmo jogo: superfície lisa, luz quente de cima e da esquerda, sombra violeta, contraluz fria e os pés um pouco mais escuros do que a cabeça. Cada uma só junta o seu pormenor (veio da casca, pelo) muito ao de leve
          ${tipo === 1 ? `float br = smoothstep(17., 25., abs(vO.x)) * smoothstep(48., 56., vO.y); vec3 q = mix(vO * vec3(.3, .1, .3), vO * vec3(.1, .3, .3), br); g = (ru(q) - .5) * bac * perto; c *= 1. + g * .14;`
          : tipo === 2 ? `g = (ru(vec3(vO.x * .3, vO.y * .06, vO.z * .3)) - .5) * bac * perto; c *= 1. + g * .2;`
          : tipo === 3 ? `float luz = (1. - vG) * smoothstep(.22, .45, c.r - max(c.g, c.b * .9)); c = mix(c, vec3(.012, .008, .022), vG); vec3 c0 = c; c *= mix(vec3(1.55, 1.22, 1.8), vec3(1.), vG);` : ''}
          float d = dot(n, l), ao = smoothstep(.0, .75, vMt.y), h = .5 + .5 * dot(n, cima), t = smoothstep(-.3, .72, d - (1. - ao) * .22), cinza = dot(c, vec3(.3, .5, .2));
          c = mix(vec3(cinza), c, 1.1) * mix(.8, 1.04, smoothstep(0., ${ALTO[kind] || 90}., vO.y));
          vec3 escura = c * mix(vec3(.36, .29, .50), vec3(.60, .53, .76), h) * uAe + vec3(.010, .005, .022), clara = c * vec3(1.16, 1.10, 1.02) * uAc; ${tipo === 3 ? 'escura *= .5; clara *= 1.5; t = smoothstep(-.1, .95, d - (1. - ao) * .22); // é quase preto: precisa de mais distância entre a luz e a sombra para se ver o volume' + String.fromCharCode(10) : ''}
          vec3 r = mix(escura, clara, t) * mix(vec3(.58, .50, .64), vec3(1.), ao);
          float b = max(0., dot(n, normalize(l + e))), esg = pow(1. - max(0., dot(n, e)), 2.6), tras = smoothstep(-.2, .7, dot(n, normalize((viewMatrix * vec4(.62, .42, -.66, 0.)).xyz)));
          r += mix(c, vec3(1.), .5) * (pow(b, 9.) * .07 + vMt.x * pow(b, 48.) * .34) * ao; r += (c * .55 + vec3(.13, .11, .22)) * esg * tras * .9 * ao;
          ${tipo === 3 ? `r += vec3(.55, .48, .7) * vG * (pow(b, 26.) * .7 + pow(b, 5.) * .07);
          vec3 gv = vec3(0., 109.5, 20.) - vO; float cl = exp(-length(gv) / 11.) + .55 * exp(-length(vec3(6.2, 144., 16.) - vec3(abs(vO.x), vO.yz)) / 4.5); r += vec3(.85, .03, .06) * cl * .12 * ao * uG * (1. - vG);
          vec3 q = mix(c0, c0 * (1. + .35 * smoothstep(-.2, .9, d)), .8) * uG + vec3(.35, .05, .08) * max(0., uG - 1.); r = mix(r, mix(c0 * .12, q, clamp(uG * 1.3, 0., 1.)), luz * (1. - vG));` : ''} diffuseColor.rgb = r; }`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uC, uF);'); };
    m.customProgramCacheKey = () => 'esc' + kind; m.clarao = f; m.corClarao = fc.value; m.brilho = uG; m.uW = uW; m.derrete = uD.value; if (tipo === 3) borracha(m, m.fio = { uS0: { value: new V3() }, uS1: { value: new V3() }, uSY: { value: new V3() }, uSZ: { value: new V3() }, uSp: { value: new THREE.Vector4(1, 0, 0, 0) }, uSf: { value: 1 } }); return m;
  }
  // linha muito fina à volta, na cor da própria peça mas mais escura: separa a personagem do chão sem pesar. Um pouco recuada, para não furar a peça do lado
  const TRACO = linha(.55), TRACOL = linha(.36); function linha(g) { const TRACO = zonar(new THREE.MeshBasicMaterial({ color: '#756b7c', vertexColors: true, side: THREE.BackSide }), g), zt = TRACO.onBeforeCompile; TRACO.onBeforeCompile = s => { zt(s); s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 rc = projectionMatrix * vec4(mvPosition.xyz - vec3(0., 0., 2.4), 1.); gl_Position.z = rc.z / rc.w * gl_Position.w;'); }; TRACO.customProgramCacheKey = () => 'traco' + g; return TRACO; }
  function cria(kind, tint, cinto, leve) {
    const E = ESC[kind], b = new THREE.Group(), giro = new THREE.Group(), tr = new THREE.Group(), O = {}, L = []; b.add(giro); giro.add(tr); const mat = material(kind);
    for (const [n, pai, x, y, z] of E.ossos) { const o = O[n] = new THREE.Bone(); o.at = new V3(x, y, z); if (pai >= 0) { o.position.copy(o.at).sub(L[pai].at); L[pai].add(o); } else { o.position.copy(o.at); tr.add(o); } o.p0 = o.position.clone(); L.push(o); }
    tr.updateMatrixWorld(true); const esq = new THREE.Skeleton(L), g = geometria(kind, tint, leve); // o esqueleto nasce na origem
    for (const m of kind === 'sombra' ? [mat] : [mat, TRACOL]) { const s = new THREE.SkinnedMesh(g, m); s.frustumCulled = false; s.castShadow = m === mat; if (g.sombra && m === mat) { s.onBeforeShadow = () => g.setDrawRange(g.cheio, g.sombra); s.onAfterShadow = () => g.setDrawRange(0, g.cheio); } tr.add(s); s.bind(esq, new THREE.Matrix4()); }
    if (cinto) { const c = malha(fitaCinto(cinto)); c.position.y = 11; if (kind !== 'obras') { c.scale.setScalar(kind === 'lobis' ? .57 : kind === 'arvore' ? .7 : kind === 'sombra' ? .4 : .58); c.position.y = kind === 'arvore' ? 9 : kind === 'sombra' ? 2 : 5; } O.anca.add(c); }
    return Object.assign(b, { giro, tr, O, mat, kind, M: kind === 'lobis' ? { cab: 86, esc: 1.6 } : kind === 'lobo' ? { cab: 86, esc: .98 } : kind === 'arvore' ? { cab: 62, esc: 1, mag: .85 } : kind === 'sombra' ? { cab: 124, esc: .86, mag: .92 } : { cab: 74, esc: .9, mag: .86 }, fig: true, ry: 0, mola: { y: 0, v: 0, ant: null }, br: [] });
  }
  const fitas = {}, fitaCinto = cor => fitas[cor] ||= new Obra().add(new THREE.TorusGeometry(27.6, 2, 8, 36), cor, 0, 0, 0, { r: [1.5708, 0, 0], s: [1, .82, 1.7], ao: 0 }).add(ovo(8, 7.5, 5), cor, 12, 0, 22, { ao: 0 }).add(ovo(5, 14, 3), cor, 9, -7, 23, { r: [0, 0, -.35], ao: 0 }).add(ovo(5, 14, 3), cor, 15, -7, 22.5, { r: [0, 0, .35], ao: 0 }).geo();

  /* ---------- movimento ---------- */
  const lim = k => Math.max(0, Math.min(1, k)), S = k => { k = lim(k); return k * k * (3 - 2 * k); }, sai = k => 1 - (1 - lim(k)) ** 3, mis = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const v1 = new V3(), v2 = new V3(), v3 = new V3(), dir = new V3(), per = new V3(), per2 = new V3(), cot = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), mm = new THREE.Matrix4(), mi = new THREE.Matrix4(), I = new V3();
  // dobra dois ossos até a ponta chegar ao alvo; polo diz para onde aponta o cotovelo ou o joelho. Tudo no espaço do osso-pai
  function dobra(A, B, C, alvo, polo) {
    const a = B.p0.length(), c = C.p0.length(); dir.copy(alvo).sub(A.position); const d = Math.max(Math.abs(a - c) + .5, Math.min(a + c - .02, dir.length())); dir.normalize(); per.copy(polo).addScaledVector(dir, -polo.dot(dir)).normalize(); const x = (a * a - c * c + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    cot.copy(dir).multiplyScalar(x).addScaledVector(per, h); q1.setFromUnitVectors(v1.copy(B.p0).normalize(), v2.copy(cot).normalize()); v2.copy(dir).multiplyScalar(d).sub(cot).normalize(); q2.setFromUnitVectors(v1.copy(C.p0).normalize(), v2); A.quaternion.copy(q1); B.quaternion.copy(q1).invert().multiply(q2); return q2;
  }
  // mão: alvo do pulso, f = para onde aponta o punho, u = para onde aponta o cabo. L = lado (-1 direita, 1 esquerda)
  function mao(O, L, alvo, f, u, polo, livre) {
    const l = L < 0 ? 'D' : 'E', P = O.peito, M = O['mao' + l]; v3.set(...alvo); const F = new V3(...f), U = new V3(...u), K = new V3(...polo); if (livre) { mi.copy(P.rel).invert(); v3.applyMatrix4(mi); F.transformDirection(mi); U.transformDirection(mi); }
    const w = dobra(O['braco' + l], O['ante' + l], M, v3, K); F.normalize().multiplyScalar(L); U.addScaledVector(F, -U.dot(F)).normalize(); mm.makeBasis(F, U, I.crossVectors(F, U)); q3.setFromRotationMatrix(mm); M.quaternion.copy(w).invert().multiply(q3);
  }
  function pe(O, L, x, y, z, inc, vira, joelho = 0, abre = .35) { // joelho: 0 = polo na anca (em pé), 1 = para a frente do corpo (a quatro patas)
    // x,y,z do tornozelo no espaço do corpo
    const l = L < 0 ? 'D' : 'E', A = O.anca; mi.copy(A.rel).invert(); v3.set(x, y, z).applyMatrix4(mi); const w = dobra(O['coxa' + l], O['canela' + l], O['pe' + l], v3, joelho > 0 ? I.set(L * .35, 0, 1).lerp(per2.set(L * .22, .25, 1).transformDirection(mi), joelho) : I.set(L * abre, 0, 1)); q3.setFromEuler(new THREE.Euler(inc, vira, 0, 'YXZ')); O['pe' + l].inc = inc; O['pe' + l].quaternion.copy(w).invert().multiply(q1.setFromRotationMatrix(mi)).multiply(q3);
  }
  // dedos com duas dobras: a pose diz quanto fecha a mão (osso dedos) e as pontas acompanham, cada dedo com a sua medida; o polegar fecha para a palma. As pontas dos pés ficam no chão quando o calcanhar sobe
  function articula(O, t = 0) {
    for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1, G = O['dedos' + l], Z = O['polb' + l], F = O['ponta' + l], V = i => Math.sin(t * 1.1 + i * 1.3 + L); if (O['dedo1b' + l]) {
        if (F) { // Yipsilon: três dedos; as pontas seguem o osso ponta, com vida própria quando a mão está aberta
          const viva = lim(1 - F.rotation.z * -L * .8); for (let i = 1; i < 4; i++) { const s = V(i * 1.4) * .05 * viva; O['dedo' + i + l].rotation.z = -L * s; const o = O['dedo' + i + 'b' + l]; o.quaternion.copy(F.quaternion).multiply(q3.setFromAxisAngle(v1.set(0, 0, 1), -L * s * 1.3)); o.scale.copy(F.scale); } Z.rotation.set(0, L * (.1 + V(5) * .05) * viva, 0);
        } else if (G) { // Pseudo e lobisomem
          const f = -L * G.rotation.z, viva = 1 - lim(Math.abs(f) * 1.6); for (let i = 1; i < 5; i++) { const s = V(i) * .035 * viva; O['dedo' + i + l].rotation.z = -L * (f * (.1 * (i - 2.2)) + s); O['dedo' + i + 'b' + l].rotation.z = -L * (Math.max(-.12, f) * (.5 + .05 * i) + s * 1.4); }
          const e = Z.dob ||= new V3().crossVectors(v1.copy(Z.p0).normalize(), v2.set(L * .45, -.7, -.55)).normalize(), k = Math.max(0, f); O['pol' + l].quaternion.setFromAxisAngle(e, k * .22 + .03); Z.quaternion.setFromAxisAngle(e, k * .5 + .06);
        } else { // Zé Bob: a luva está esculpida fechada à volta do cabo; a mão vazia fica meio aberta
          const o = O['mao' + l], livre = l === 'E' ? 1 - lim(O.planta.scale.x * 4) : 0, a = o.abre ?? livre * .34; for (let i = 1; i < 5; i++) { const s = a * (1 + .12 * (i - 2.5) + V(i) * .1); O['dedo' + i + l].rotation.y = L * s * .8; O['dedo' + i + 'b' + l].rotation.y = L * s * 1.5; } O['pol' + l].rotation.set(-a * .5, -L * a * .7, 0); Z.rotation.set(0, -L * a * .5, 0);
        } }
      const P = O['pe' + l]; if (P && P.inc !== undefined && O['pon1' + l]) { const k = -.56 * lim(P.inc / .9); for (let i = 1; i < 6; i++) { const o = O['pon' + i + l]; if (o) o.rotation.x = k * (1 + .06 * (i - 2)); } } }
  }
  const rel = (o, pai) => { o.updateMatrix(); o.rel = (o.rel || new THREE.Matrix4()).copy(o.matrix); if (pai) o.rel.premultiply(pai.rel); };
  // Passada presa ao chão. Cada raiz pousa num ponto do mundo e fica lá até ser a vez dela; então faz um arco suave até à frente do corpo. O ritmo vem da distância andada, por isso nunca desliza
  // L: [osso, x, z de descanso, desfasamento, passos por ciclo]; com 2 passos por ciclo a raiz dá passos mais curtos e não fica esticada para trás
  function passada(b, q, dt, L) {
    const e = b.scale.x || 1, C = 124 * e, X = b.position.x, Z = b.position.z, c = Math.cos(b.ry), s = Math.sin(b.ry), casa = F => { const hz = F.hz * (F.r > 1 && b.passo?.anda ? .55 : 1); return [X + (c * F.hx + s * hz) * e, Z + (-s * F.hx + c * hz) * e]; }; let P = b.passo;
    if (!P || Math.hypot(X - P.x, Z - P.z) > 90 || q.voo > 0 || q.festa || dt > .4) { P = b.passo = { x: X, z: Z, dx: 0, dz: 1, v: 0, f: 0, y: 0, vy: 0, anda: false, pes: L.map(([o, hx, hz, d, r = 1]) => ({ o, hx, hz, d, r, no: false, y: 0, inc: 0, m: 0 })) }; for (const F of P.pes) { [F.x, F.z] = casa(F); F.w = b.ry; } }
    const mx = q.preso ? 0 : X - P.x, mz = q.preso ? 0 : Z - P.z, d = Math.hypot(mx, mz), k = 1 - Math.exp(-10 * dt); P.x = X; P.z = Z; P.v += ((dt > 0 ? d / dt : 0) - P.v) * k; if (d > .02) { P.dx += (mx / d - P.dx) * k * 1.6; P.dz += (mz / d - P.dz) * k * 1.6; const n = Math.hypot(P.dx, P.dz) || 1; P.dx /= n; P.dz /= n; }
    const anda = P.v > 22; if (anda && !P.anda) { const a = P.pes.slice(0, 2).map(F => (F.x - X) * P.dx + (F.z - Z) * P.dz); P.f = a[0] <= a[1] ? .5 : 0; for (const F of P.pes) if (F.no) { if (F.m > .5) F.m = 1 - F.m; F.m0 = -1; } } P.anda = anda; P.f = (P.f + d / C) % 1; let pousou = 0;
    P.pes.forEach((F, i) => {
      const fr = (P.f * F.r + F.d) % 1, A = C * .25 / F.r, H = casa(F), alto = i < 2 ? 13 : 5; let vai = null, larga = false; const m1 = F.m;
      if (anda) { if (fr >= .5) { if (!F.no) { F.no = true; F.m = 0; F.m0 = -1; } if (F.m0 < 0) { F.m0 = Math.min(.9, (fr - .5) * 2); F.ms = F.m; } F.m = Math.max(F.m, F.ms + (1 - F.ms) * lim(((fr - .5) * 2 - F.m0) / (1 - F.m0))); vai = [H[0] + P.dx * A, H[1] + P.dz * A]; } else if (F.no) { if (F.m >= .9) F.m = 1; else F.m += dt / .16; vai = [H[0] + P.dx * A * (1 - fr * 2), H[1] + P.dz * A * (1 - fr * 2)]; larga = F.m >= 1; } }
      else { if (!F.no && !P.pes.some(o => o.no) && (Math.hypot(F.x - H[0], F.z - H[1]) > 7 * e || Math.abs(Math.atan2(Math.sin(b.ry - F.w), Math.cos(b.ry - F.w))) > .4)) { F.no = true; F.m = 0; F.m0 = 0; } if (F.no) { F.m += dt / .34; vai = H; if (F.m >= 1) larga = true; } }
      if (F.no && vai) { const m = lim(F.m), a = S(lim(Math.min(m1, m))), u = a > .999 ? 1 : lim((S(m) - a) / (1 - a)); F.x += (vai[0] - F.x) * u; F.z += (vai[1] - F.z) * u; F.w += Math.atan2(Math.sin(b.ry - F.w), Math.cos(b.ry - F.w)) * u; F.y = alto * Math.sin(Math.PI * m ** .85) ** 1.25; F.inc = Math.sin(m * 6.2832) * (i < 2 ? .2 : .08); }
      if (larga) { F.no = false; F.y = F.inc = 0; if (i < 2) { pousou++; if (anda && q.pisa) q.pisa(F.x, F.z); } }
      const wx = F.x - X, wz = F.z - Z, D = Math.hypot(wx - H[0] + X, wz - H[1] + Z); if (D > A * 2.4) { const r = A * 2.4 / D; F.x = H[0] + (F.x - H[0]) * r; F.z = H[1] + (F.z - H[1]) * r; } // nunca fica para trás de mais
      const ax = F.x - X, az = F.z - Z; F.lx = (c * ax - s * az) / e; F.lz = (s * ax + c * az) / e; F.ly = Math.atan2(Math.sin(F.w - b.ry), Math.cos(F.w - b.ry)); F.dx = c * P.dx - s * P.dz; F.dz = s * P.dx + c * P.dz;
    });
    P.vy += pousou * -20 * lim(P.v / 90); const h = Math.min(dt, .05); P.vy += (-P.y * 150 - P.vy * 15) * h; P.y += P.vy * h; return P; // o corpo cede e recupera com cada raiz que pousa
  }
  // pernas do Donny: a coxa e o joelho dobram-se para o tornozelo chegar aonde o pé está, e os dedos do pé dobram quando ele levanta. Chamar sempre que se mexe na anca ou nos pés
  const DEDOS = ['pon1', 'pon2', 'pon3', 'pon4', 'pon5'];
  function raizes(O, t = 0) {
    O.anca.updateMatrix(); for (const l of ['D', 'E']) {
      const X = O['coxa' + l], J = O['canela' + l], o = O['pe' + l]; if (!X) return; const c = J.tb ||= (() => { const p0 = o.at.clone().sub(J.at), d = p0.clone().add(J.p0).normalize(); return { p0, polo: J.p0.clone().addScaledVector(d, -J.p0.dot(d)) }; })(); X.position.copy(X.p0); dobra(X, J, c, o.position, c.polo);
      const u = Math.sin(lim((v3.copy(o.position).applyMatrix4(O.anca.matrix).y - o.at.y) / 13) * 1.57); DEDOS.forEach((n, j) => { const g = O[n + l]; q3.setFromAxisAngle(v1.set(g.p0.z, 0, -g.p0.x).normalize(), u * (.34 + .05 * j) + Math.sin(t * 1.3 + j) * .012); g.quaternion.copy(q3); });
    }
  }
  // árvore: anda a arrastar as raízes, uma de cada vez, com o tronco a pender como uma vara e a copa atrasada; atira a fruta com uma chicotada do ramo
  // q.fruta = [maçã, laranja, pera], de 0 (acabou de ser atirada) a 1 (madura)
  function animaArvore(b, q, dt) {
    const O = b.O, t = q.t, dm = Math.min(dt, 1), k = q.atk > 0 ? lim(q.atk) : 0, rumo = q.mv && q.dir !== undefined ? Math.atan2(Math.sin(q.a - q.dir), Math.cos(q.a - q.dir)) : 0, chega = (v, x, r) => v + (x - v) * (1 - Math.exp(-r * dm));
    const A0 = O.anca.p0, W = passada(b, q, dm, [[O.peD, -30, 1, 0], [O.peE, 22, 1, .5], [O.peT, -3, -20, .25, 2]]), fa = W.f * 6.2832, R = b.corre = chega(b.corre ?? 0, lim(W.v / 90), 9), G = b.mira = chega(b.mira ?? 0, q.segura > 0 ? 1 : 0, 14), P0 = 1 - R, resp = Math.sin(t * 1.9), s = Math.sin(fa), co = Math.cos(fa), cf = Math.cos(rumo), Lb = q.lado || -1;
    b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1);
    // o peso passa de uma raiz para a outra: a anca vai para cima da que está assente, sobe a meio do passo e cede quando a outra pousa
    let quad = R * co * .24 * cf, ladoX = R * s * -3.6, hy = P0 * resp * .4 + W.y - R * (1.2 + 1.7 * Math.cos(fa * 2)), rz = P0 * Math.sin(t * .95) * .025 + R * s * .1, inc = R * .09 * cf - G * .06 - W.y * .012, tor = R * co * -.14 * cf, ar = 0, hz = R * 1.5 * cf, cima = 0;
    let fD = -.05 + R * Math.cos(fa + .5) * .22 + G * (Lb < 0 ? -.55 : 0), fE = .05 + R * Math.cos(fa + .5) * .22 + G * (Lb > 0 ? .55 : 0), rD = Math.sin(t * 1.9 + .8) * .05 + R * Math.sin(fa * 2) * .08, rE = Math.sin(t * 1.9 + 1.7) * .05 - R * Math.sin(fa * 2 + .6) * .08, dD = 0, dE = 0;
    if (k > 0) { // chicotada: o ramo que atira varre de trás para a frente, passa do ponto e volta a abanar
      const v = 1 - k, vai = 1 - (1 - lim(v / .3)) ** 3, volta = S((v - .4) / .6), th = (-.75 + 2.15 * vai) * (1 - volta), ab = Math.sin(v * 16) * .12 * volta * k * 2; if (Lb < 0) { fD = th + ab; dD = (.5 - .8 * vai) * (1 - volta); } else { fE = -th - ab; dE = -(.5 - .8 * vai) * (1 - volta); }
      tor += -Lb * (-.28 + .62 * vai) * (1 - volta); inc += (.16 * vai) * (1 - volta); hz += 4 * vai * (1 - volta); rz += Lb * .05 * (1 - volta);
    }
    if (q.sup > 0) { // super: ergue os braços, crava-os no chão e fica a empurrar as raízes por baixo da terra
      const u = q.sup, er = S(u / .17) * (1 - S((u - .16) / .15)), cr = S((u - .16) / .15) + Math.sin(Math.min(1, Math.max(0, u - .27) / .3) * Math.PI) * .12, fim = S((u - .68) / .32), V = 1 - fim, tr = S((u - .3) / .1) * V * Math.sin(u * 21) * .022; // respira fundo e empurra devagar, sem tremer
      hy += (er * 3 - cr * 11) * V; inc += (-er * .22 + cr * .4) * V; hz += cr * 5 * V; rD = rD * fim + (-er * .95 + cr * .75) * V + tr; rE = rE * fim + (er * .95 - cr * .75) * V - tr; fD = fD * fim + cr * .7 * V; fE = fE * fim - cr * .7 * V; cima -= cr * .3 * V; tor *= fim; rz = rz * fim + tr;
    }
    if (q.festa) { const h = Math.abs(Math.sin(t * 5)); ar = h * 15; rz = Math.sin(t * 5) * .16; hy = -2 + h * 3; rD = -.75 + Math.sin(t * 10) * .18; rE = .75 - Math.sin(t * 10) * .18; }
    if (q.triste) { inc = .2; rD = .5; rE = -.5; hy = -2; cima = .25; }
    if (q.hurt > 0) { const h = Math.min(1, q.hurt / .15); inc -= h * .22; hz -= h * 4; tor += h * .1; }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .3; }
    const A = O.anca; A.position.set(ladoX, A0.y + hy + ar, hz); A.rotation.set(inc * .5, tor * .3 + quad - (b.torce || 0) * .35, rz * .6); O.peito.rotation.set(inc * .4, tor * .4 - quad * .85 - (b.torce || 0) * .65, rz * .3);
    // mola: a copa e a cabeça atrasam-se em relação ao corpo
    const m = b.mola, d = Math.min(dt, .05), al = rz * 60 + tor * 30, ax = inc * 60 + hz; if (m.ant === null || dt > .2) { m.y = m.v = m.x = m.w = 0; } else { m.v += (m.ant - al) * 7 - m.y * 150 * d - m.v * 9 * d; m.y += m.v * d; m.w += (m.antx - ax) * 7 - m.x * 150 * d - m.w * 9 * d; m.x += m.w * d; } m.ant = al; m.antx = ax; const oz = Math.max(-9, Math.min(9, m.y)) * .022, ox = Math.max(-9, Math.min(9, m.x)) * .022;
    O.cabeca.rotation.set(-inc * .55 - (q.cima ? .5 : 0) + cima + ox * .6, tor * .2 + P0 * Math.sin(t * .7) * .07 - (b.olha || 0), -rz * .55 + oz * .7); O.copa.rotation.set(ox, 0, oz + Math.sin(t * 1.5) * .025); O.folhaT.rotation.set(ox * 2 + Math.sin(t * 2.3) * .06, 0, oz * 3 + Math.sin(t * 1.7) * .09);
    O.bracoD.rotation.set(0, fD * .7, rD + oz * .8); O.anteD.rotation.set(0, fD * .5 + dD, rD * .8 + oz); O.bracoE.rotation.set(0, fE * .7, rE + oz * .8); O.anteE.rotation.set(0, fE * .5 + dE, rE * .8 + oz);
    // cada raiz fica no sítio do chão onde pousou, faça o corpo o que fizer
    A.updateMatrix(); mi.copy(A.matrix).invert(); for (const F of W.pes) { const o = F.o; o.position.set(F.lx, A0.y + o.p0.y + F.y + ar, F.lz).applyMatrix4(mi); q3.setFromEuler(new THREE.Euler(F.inc * F.dz, F.ly, -F.inc * F.dx, 'YXZ')); o.quaternion.copy(A.quaternion).invert().multiply(q3); }
    raizes(O, t);
    // mãos: o pulso atrasa-se do braço, os galhos fecham-se como dedos ao apontar e abrem-se ao atirar
    if (O.maoD) for (const [l, L] of [['D', -1], ['E', 1]]) {
      const meu = Lb === L ? 1 : 0, ab = k > 0 && meu ? S(k * 1.6) : 0, f = chega(b['de' + l] ?? 0, G * meu * .34 - ab * .3 + (q.festa ? -.18 : 0) + (q.triste ? .3 : 0), 14); b['de' + l] = f; O['mao' + l].rotation.set(0, -L * f * .35, (L < 0 ? rD : rE) * .35 + oz * .5 + Math.sin(t * 1.9 + L) * .02 * P0);
      for (let j = 1; j < 5; j++) { const v = Math.sin(t * 1.5 + j * 1.1 + L) * .03; O['dedo' + j + l].rotation.set(0, -L * (f * (j === 4 ? -1 : 1) + v), (j === 3 ? L : -L * .4) * f + v * L); }
    }
    // casca grossa: as placas saem de dentro do tronco, uma a seguir à outra
    ['cascaA', 'cascaB', 'cascaC'].forEach((n, i) => { const o = O[n], k = lim(((q.casca || 0) - i * .28) / .4), p = b['k' + i] = chega(b['k' + i] ?? 0, k, k ? 9 : 40), e = p < .03 ? .001 : .72 + .28 * S(p) + Math.sin(S(p) * 3.14) * .05; o.scale.set(e, p < .03 ? .001 : .8 + .2 * S(p), e); });
    // fruta: nasce pequena, cresce e dá um saltinho quando fica madura
    const fr = q.fruta || [1, 1, 1], an = b.fr ||= fr.slice(), pu = b.pu ||= [0, 0, 0]; ['maca', 'laranja', 'pera'].forEach((n, i) => { const f = fr[i], o = O[n]; if (f >= 1 && an[i] < 1) pu[i] = 1; an[i] = f; pu[i] = Math.max(0, pu[i] - dm * 2.6); o.scale.setScalar(f <= .02 ? .001 : f >= 1 ? 1 + Math.sin(pu[i] * 9.4) * .28 * pu[i] : .12 + .62 * S(f)); o.rotation.set(-inc + ox * 2, 0, Math.sin(t * 2 + i * 2) * .07 + oz * 3 - rz); });
    // olhos sonolentos: pisca devagar, abre-os um pouco quando aponta
    const c = t % 4.1, pis = q.triste ? .45 : c < .22 ? Math.abs(c - .11) / .11 : 1, ab = Math.max(.06, pis) * (1 + .22 * Math.max(G, k > 0 ? 1 : 0)); O.olhoD.scale.set(1, ab, 1); O.olhoE.scale.set(1, ab, 1);
    levou(b, q);
  }
  // lobo: parado de braços caídos e mal-disposto; corre inclinado, com as garras para trás; arranha com uma mão de cada vez
  // C = comprimento da passada à velocidade v; st = parte do ciclo com a pata no chão; H, H1 = altura da anca a correr e a atacar; z = recuo da anca; pe, mao = onde pousam, a contar da anca
  // lt, lf = largura atrás e à frente; y, ym = altura do tornozelo e do pulso no chão; omb = quanto a omoplata desliza; nuca = inclinação da cabeça; parte = ponto do ciclo em que arranca
  const LOBOS = {
    lobo: { C: 104, v: 236, st: .25, H: 29, H1: 38, inc: 1.4, z: -20, pe: -7, mao: 28, lt: 9.5, lf: 11, y: 12.5, ym: 9.5, sobe: 8, altT: 11, altF: 12, salta: 2.6, omb: 5, nuca: .02, parte: .45 },
    lobis: { C: 106, v: 255, st: .3, H: 38, H1: 42, inc: 1.32, z: -24, pe: -8, mao: 34, lt: 9.5, lf: 12, y: 19, ym: 10, sobe: 7, altT: 12, altF: 14, salta: 3, omb: 5, nuca: .1, parte: .45 },
  };
  function animaLobo(b, q, dt) {
    const O = b.O, t = q.t, k = q.atk > 0 ? q.atk : 0, fa = q.walk * 1.3, s = Math.sin(fa), resp = Math.sin(t * 2.4), dm = Math.min(dt, 1), rumo = q.mv && q.dir !== undefined ? Math.atan2(Math.sin(q.a - q.dir), Math.cos(q.a - q.dir)) : 0, L0 = q.lado || -1;
    b.corre = (b.corre ?? 0) + ((q.mv ? 1 : 0) - (b.corre ?? 0)) * (1 - Math.exp(-14 * dm)); b.mira = (b.mira ?? 0) + ((q.segura > 0 ? 1 : 0) - (b.mira ?? 0)) * (1 - Math.exp(-14 * dm)); const R = b.corre, P0 = 1 - R, G = b.mira;
    b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1);
    const curva = Math.max(-1, Math.min(1, Math.atan2(Math.sin(b.ry - (b.ry0 ?? b.ry)), Math.cos(b.ry - (b.ry0 ?? b.ry))) / Math.max(dt, .008) / 9)); b.ry0 = b.ry; b.vira = (b.vira ?? 0) + (curva - (b.vira ?? 0)) * (1 - Math.exp(-10 * dm)); const on = f => Math.sin(fa - f) * R; // on(f): a mesma passada, com atraso, para o corpo ondular da anca até às garras
    let hy = P0 * (-3.4 + resp * .5) + R * (Math.cos(fa * 2 + .9) * 2.4 - 9.5) - G * 3, hz = 0, hx = P0 * Math.sin(t * 1.1) * 1.4 + on(0) * -2.2, inc = P0 * .12 + R * .56 + G * .1, ry = on(0) * .24, rz = P0 * (.03 + Math.sin(t * 1.1) * .025) + Math.cos(fa) * R * -.08 - b.vira * .3 * R, px = P0 * .06 + R * (.2 + Math.sin(fa * 2 + .4) * .05) + G * .1 + resp * .02, py = on(.55) * -.5, cabX = -.06 * P0 - R * .04, cabY = P0 * Math.sin(t * .7) * .24 + R * (Math.sin(t * 1.9) * .14 + b.vira * .25), cabZ = P0 * (.07 + Math.sin(t * 1.1 + .6) * .05) + on(.9) * .07, ar = 0, raiva = Math.max(G * .8, 0), dobraD = [-1, 1].map(L => .45 + P0 * Math.sin(t * 2.3 + L) * .16 + on(1.5) * L * .28);
    const mao0 = L => { const w = L * Math.sin(fa - .7), w2 = L * Math.sin(fa - 1.25); let m = mis([L * 24.5, -1 + resp * .7, 9], [L * 22.5, 0 - w * 9 + Math.abs(w) * 2, 13 - w * 11], R), f = mis([L * .3, -1, .45], [L * .12, -.75 - w2 * .4, .66 - w2 * .55], R), u = mis([L, .3, -.1], [L * .85, .35, .45], R); m = mis(m, [L * 25, 6, 13], G); f = mis(f, [L * .15, .1, 1], G); u = mis(u, [L * .5, 1, -.1], G); return [m, f, u, [L * .7, -.2, -1]]; }, M = { '-1': mao0(-1), 1: mao0(1) };
    const pes = {}; for (const L of [-1, 1]) {
      const a = (((fa / 6.2832 + (L < 0 ? 0 : .5)) % 1) + 1) % 1, st = .37; let z, y, i; if (a < st) { const m = a / st; z = 24 - 46 * m; i = m < .3 ? -.22 * (1 - m / .3) : S((m - .4) / .6) * .85; y = i > 0 ? i * 9 : 0; } else { const m = (a - st) / (1 - st); z = -22 + 46 * S(m) + Math.sin(m * 6.283) * -3; y = Math.sin(m * Math.PI) * 13 + 7.6 * (1 - S(m * 1.6)); i = .85 * (1 - S(m * 1.25)) + .45 * Math.sin(m * Math.PI) - .22 * S(m); }
      pes[L] = [L * (14.5 - R * 6 + G * 2 + (k ? 2 : 0)) + Math.sin(rumo) * z * R, (b.kind === 'lobis' ? 17 : 9) + y * R, -2 + R * Math.cos(rumo) * z - G * L * 5, i * R * Math.cos(rumo), L * .12 * (1 - R)];
    }
    // CORRIDA a quatro patas: pousam as duas mãos (uma logo a seguir à outra), o corpo encolhe e os pés passam para a frente, pousam os dois pés, empurram e o corpo estica no ar.
    // O ciclo anda com a distância percorrida, por isso a pata que está no chão fica mesmo parada no chão. E = quanto está levantado por causa do ataque
    const W4 = LOBOS[b.kind], esc = b.scale.y || 1; b.gal = q.pulo > 0 ? b.gal ?? 0 : (b.gal ?? 0) + ((q.mv ? 1 : 0) - (b.gal ?? 0)) * (1 - Math.exp(-(q.mv ? 13 : 9) * dm)); const alvoE = k > 0 && k < .8 ? 1 : 0; b.ergue = (b.ergue ?? 0) + (alvoE - (b.ergue ?? 0)) * (1 - Math.exp(-(alvoE ? 26 : 6.5) * dm));
    { let d = Math.hypot(b.position.x - (b.x0 ?? b.position.x), b.position.z - (b.z0 ?? b.position.z)); const w = Math.max(0, q.walk - (b.w0 ?? q.walk)) * 26; if (q.pulo > 0) d = 0; else if (d < w * .05 || d > w * 1.6 + 1) d = w; b.x0 = b.position.x; b.z0 = b.position.z; b.w0 = q.walk; b.vel ??= 0; if (dt > 0 && !(q.pulo > 0)) b.vel = (b.vel ?? 0) + (d / dt - (b.vel ?? 0)) * (1 - Math.exp(-9 * dm)); if (!q.mv && b.gal < .05) b.fase = W4.parte; b.passoC = W4.C * (.5 + .5 * Math.min(1.15, b.vel / W4.v)); b.fase = ((b.fase ?? 0) + d / esc / b.passoC) % 1; }
    const Q = b.gal, E = b.ergue, u = b.fase, cs = b.passoC, Af = .45 + .55 * Math.min(1.1, b.vel / W4.v), vivo = Af * (.93 + .05 * Math.sin(t * 1.7) + .04 * Math.sin(t * 2.9 + 1)), ci = (f, p) => Math.cos((u - p) * f * 6.2832), est = ci(1, .87) * vivo, mq = {}, Lw = Q * (1 - E), junta = (a, baixo, alto) => a * (1 - Q) + Q * (baixo * (1 - E) + alto * E);
    if (Q > .001) {
      // pata no chão recua à velocidade do corpo; no ar sai e chega já com essa velocidade, sem esticões. Devolve [z, altura, no chão 0-1, no ar 0-1]
      const pata = (f, c, st, alt) => { const a = ((u - f) % 1 + 1) % 1, za = c + cs * st / 2, zb = c - cs * st / 2; if (a < st) return [za - cs * a, 0, a / st, 0]; const m = (a - st) / (1 - st), v = -cs * (1 - st) * .55, m2 = m * m, m3 = m2 * m; return [zb * (2 * m3 - 3 * m2 + 1) + v * (m3 - 2 * m2 + m) + za * (3 * m2 - 2 * m3) + v * (m3 - m2), Math.sin(Math.PI * m ** .9) ** 1.2 * alt, 1, m]; };
      hy = junta(hy, W4.H - 46 - .8 * est + W4.salta * ci(2, .87) * vivo, W4.H1 - 46 + 1.6 * ci(2, .1)); hz = junta(hz, W4.z + 2.5 * est, W4.z * .45); hx = junta(hx, ci(1, .2) * 1, on(0) * -1.6);
      inc = junta(inc, W4.inc + .11 * est + .1 * ci(1, .17) * vivo, .74 + Math.abs(b.torce || 0) * -.2); px = junta(px, .06 - .28 * est, .14); ry = junta(ry, .05 * ci(1, .12), on(0) * .14); py = junta(py, -.06 * ci(1, .3), on(.55) * -.2); rz = junta(rz, .04 * ci(1, .05) - b.vira * .34, -b.vira * .2);
      for (const L of [-1, 1]) {
        const i = L > 0 ? 1 : 0, f = .4 + (L < 0 ? .085 : 0), [z, y, s0, m] = pata(f + (L < 0 ? .415 : 0) * E, W4.z * (1 - E) + W4.pe, W4.st, W4.altT * vivo), emp = S((s0 - .5) / .5), dob = m ? Math.sin(Math.PI * m ** .75) : 0;
        pes[L] = mis(pes[L], [L * (W4.lt + dob * 2), W4.y + y + (m ? (1 - S(m * 1.8)) * W4.sobe : emp * W4.sobe), z, m ? .95 * (1 - S(m * 1.35)) + .85 * dob + .12 * S(m * 2 - 1) : .18 * (1 - emp) + .95 * emp, L * .06], Q);
        const [fz, fy, f0, n] = pata(L > 0 ? 0 : .085, W4.z + W4.mao, W4.st, W4.altF * vivo), sai0 = S((f0 - .55) / .45), do2 = n ? Math.sin(Math.PI * n ** .7) : 0, cai0 = n ? 1 - S(n * 1.7) : 0, q0 = n ? cai0 : sai0;
        mq[L] = [[L * (W4.lf + do2 * 2.5), W4.ym + fy + q0 * 5, fz], [L * .08, -.1 - q0 * .9 - do2 * 1.1 + .2 * S(n * 3 - 2), 1 - do2 * .75 - q0 * .3], [0, 1, .15 + q0 * .8 + do2 * .7], [L * .45, .15, -1]]; dobraD[i] = dobraD[i] * (1 - Lw) + (.06 + .5 * do2) * Lw;
        O['braco' + (i ? 'E' : 'D')].glide = Math.max(-1, Math.min(1, (fz - (W4.z + W4.mao)) / (cs * W4.st * .6))) * W4.omb * Lw; // a omoplata acompanha a pata
      }
    } else for (const l of ['D', 'E']) O['braco' + l].glide = 0;
    if (k > 0) { // puxa a mão atrás, rasga em meia-lua à frente e recolhe
      const L = L0, i = L > 0 ? 1 : 0; const puxa = S(k / .2), v = lim((k - .15) / .36), corte = 1 - (1 - v ** 1.9) ** 2.1, fim = S((k - .66) / .34), V = puxa * (1 - fim), th = 1.75 - 2.75 * corte;
      if (Q < 1) { const p = (1 - Q) * E; inc += .5 * p; px += .1 * p; hy -= 4 * p; hz -= 3 * p; }
      hz += (-4 * (1 - corte) + 10 * corte) * V; hy -= (2 + 3 * corte) * V; inc += (.02 + .2 * corte) * V; py = py * (1 - V) + L * (.75 - 1.5 * corte) * V; cabY = cabY * (1 - V) - L * (.35 - .6 * corte) * V; cabX -= .1 * V; raiva = Math.max(raiva, V); hx += -L * 3 * corte * V;
      const m = [L * (6 + Math.sin(th) * 24), 14 + Math.sin(v * Math.PI) * 3 + (1 - corte) * 7, 3 + Math.cos(th) * 23], A = M[L]; A[0] = mis(A[0], m, V); A[1] = mis(A[1], [L * Math.sin(th), -.12, Math.cos(th)], V); A[2] = mis(A[2], [L * Math.cos(th), .3, -Math.sin(th)], V); A[3] = [L, .35, -.5]; dobraD[i] = .45 - .35 * V * (1 - corte) + .25 * V * corte;
      const o = M[-L]; o[0] = mis(o[0], [-L * 26, 2, -9], V * .8); o[1] = mis(o[1], [-L * .6, -.8, -.3], V * .8); pes[L][2] += 9 * corte * V; pes[-L][2] -= 6 * V;
    }
    if (q.festa) { const h = Math.abs(Math.sin(t * 5)); ar = h * 20; hy = -3 + h * 4; inc = -.1; px = -.22; cabX = -.42; cabY = Math.sin(t * 2.5) * .2; cabZ = 0; rz = Math.sin(t * 5) * .07; raiva = 0; for (const L of [-1, 1]) { M[L] = [[L * 27, 32 + Math.sin(t * 10) * 2, 5], [L * .35, 1, .25], [L * .3, .2, -1], [L, 0, -.3]]; pes[L][1] = 9 + ar + h * 2; pes[L][2] = -2 - h * 6 * L; pes[L][3] = h * .5; } dobraD = [.15 + .5 * h, .15 + .5 * h]; }
    if (q.triste) { inc = .14; px = .3; cabX = .4; cabY = Math.sin(t * 1.4) * .2; cabZ = 0; hy = -3; for (const L of [-1, 1]) M[L] = [[L * 19, -9, 9], [L * .05, -1, .2], [L, 0, 0], [L * .5, -.2, -1]]; }
    if (q.hurt > 0 && !k) { const h = Math.min(1, q.hurt / .15); inc -= h * .25; hy -= h * 3; cabX -= h * .25; hz -= h * 4; }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .35; for (const L of [-1, 1]) { pes[L][1] += v * 51; pes[L][3] += v * .5; } }
    // LOBISOMEM: postura curvada, braços abertos, respira fundo; queixo que abre
    const FE = b.kind === 'lobis'; let boca = .1 + (FE ? resp * .05 + Q * .12 * (1 + est) : 0) + raiva * .15, pula = 1;
    if (FE && !k) { const V = 1 - Q; inc += V * .2; hy -= V * 3; cabX -= V * .08; for (const L of [-1, 1]) { const m = M[L]; m[0] = mis(m[0], [L * (33 + resp), -4 + resp * 1.4, 15], V); m[1] = mis(m[1], [L * .1, -1, .5], V); pes[L][0] += L * 4 * V; } }
    // TRANSFORMAÇÃO, num movimento seguido: recolhe-se devagar, a luz da lua cobre-o, e desenrola-se já maior: primeiro a anca, depois o peito, por fim a cabeça, que uiva à lua. T4 = quanto manda esta pose
    let T4 = 0; if (q.sup > 0) {
      const u = q.sup, enc = S(u / .4) * (1 - S((u - .44) / .3)), abre = d => S((u - .46 - d) / .3), fim = S((u - .82) / .18), uiva = S((u - .56) / .2) * (1 - S((u - .8) / .18)), a = T4 = S(u / .14) * (1 - fim), m = (x, y) => x + (y - x) * a, ar1 = S((u - .5) / .26) * (1 - S((u - .78) / .2));
      pula = FE ? .8 + .2 * S((u - .42) / .42) : 1 + .2 * S(u / .46);
      hy = m(hy, -2 - 13 * S(u / .4) * (1 - abre(0))); hx = m(hx, 0); hz = m(hz, -3 * enc); ry = m(ry, 0); rz = m(rz, 0); py = m(py, 0); inc = m(inc, .1 + .62 * S(u / .4) * (1 - abre(0)) - .16 * uiva); px = m(px, .06 + .5 * S((u - .04) / .38) * (1 - abre(.06)) - .24 * uiva); cabX = m(cabX, .5 * S((u - .06) / .36) * (1 - abre(.1)) - .62 * uiva); cabY = m(cabY, 0); cabZ = m(cabZ, 0); raiva = Math.max(raiva, a); boca = m(boca, .1 + .6 * uiva);
      for (const L of [-1, 1]) { const n = M[L]; n[0] = mis(n[0], mis(mis([L * 26, -4, 9], [L * 13, 0, 17], enc), [L * 38, -8, 10], ar1), a); n[1] = mis(n[1], mis([L * .1, -1, .4], [L * .45, -.75, .55], ar1), a); n[2] = mis(n[2], mis([L, .3, 0], [L * .7, .6, -.2], ar1), a); pes[L] = mis(pes[L], [L * 15, FE ? 17 : 9, -2 + L * 3, 0, L * .2], a); dobraD[L > 0 ? 1 : 0] = m(dobraD[L > 0 ? 1 : 0], .55 - .4 * ar1); }
      b.mat.sup = .92 * Math.exp(-(((u - .45) / .085) ** 2));
    }
    // ATAQUE do lobisomem: salta meio em pé, com uma garra mais alta do que a outra e o tronco torcido, cai inclinado para a frente, desenrola o tronco e arranha de cima para baixo; as pernas amortecem a queda. g4 = quanto manda esta pose
    // m4.p(L) devolve [altura, avanço, inclinação] de cada pé; m4.g(L) quanto está erguida cada garra
    let g4 = 0, nuca4 = 0; const garra4 = (a, m4, seg) => { g4 = a; const m = (x, y) => x + (y - x) * a; ar = m4.ar; hx = m(hx, m4.hx || 0); hy = m(hy, m4.hy); hz = m(hz, m4.hz); inc = m(inc, m4.inc); px = m(px, m4.px); ry = m(ry, m4.tw * .35); rz = m(rz, m4.rz || 0); py = m(py, m4.tw * .65); cabY = m(cabY, -m4.tw * .15); cabZ = m(cabZ, 0); nuca4 = m4.nuca; const W = a + (1 - a) * Lw, oy = 46 + m4.hy + ar + 11 * Math.cos(m4.inc) + 16 * Math.cos(m4.inc + m4.px), oz = m4.hz + 11 * Math.sin(m4.inc) + 16 * Math.sin(m4.inc + m4.px);
      for (const L of [-1, 1]) { const i = L > 0 ? 1 : 0, c = S((seg - (L === L0 ? 0 : .09)) / .34), eg = m4.g(L), f = -.75 + 2.05 * eg - (1.5 + eg * .75) * c, R4 = 27 + 5 * eg + 7 * Math.sin(Math.PI * c), sf = Math.sin(f), cf = Math.cos(f), sd = L * Math.sin(m4.tw) * 13, n = [[L * (25 - 13 * c + 7 * Math.sin(Math.PI * c)), Math.max(12, oy + sf * R4), oz + cf * R4 - sd], [-L * .3 * c, sf + .15, cf], [0, cf, -sf], [L, .1, -.6]], P = m4.p(L); mq[L] = mq[L] && W > 0 ? mq[L].map((v, k) => mis(v, n[k], a / W)) : n; pes[L] = mis(pes[L], [L * 12, P[0], P[1], P[2], L * .12], a); dobraD[i] = m(dobraD[i], .3 - .22 * eg + .35 * Math.sin(Math.PI * c)); } };
    if (q.pulinho > 0) { // saltinho para dentro ou para fora de um esconderijo: encolhe as patas e estica-se para pousar (a altura vem da cena)
      const u = q.pulinho, v = Math.sin(Math.PI * lim(u)), c = S((u - .5) / .5); garra4(S(u / .25) * (1 - S((u - .8) / .2)), { ar: 0, hy: -9 + 4 * v, hz: -8, inc: .75 - .2 * v + .3 * c, px: .1, tw: 0, nuca: .05 + .1 * c, g: () => .3 + .25 * v, p: L => [W4.y + 11 * v, -10 - 8 * v + 9 * c + L * 4, .7 * v] }, -1);
    }
    if (q.pulo > 0) {
      const u = q.pulo, sobe = S(u / .5), cai = S((u - .46) / .6), v = Math.sin(Math.PI * lim(u)), A = alto(u) * 62; b.desl = 0; raiva = Math.max(raiva, S(u / .3)); boca = .15 + .35 * S((u - .25) / .5);
      garra4(S(u / .32), { ar: A, hy: -9 + 7 * sobe - 7 * cai, hz: -5 - 3 * cai, inc: .56 - .22 * sobe + .5 * cai, px: .12 - .24 * sobe + .34 * cai, tw: L0 * -(.5 * S(u / .6) - .28 * S((u - .7) / .3)), rz: L0 * .07 * v, nuca: .02 - .06 * v + .2 * cai, g: L => S((u - (L === L0 ? 0 : .1)) / .5) * (L === L0 ? 1 : .74), p: L => L === L0 ? [A + 17 + 6 * v, -14 - 16 * v - 2 * cai, .95 * v] : [A * (1 - .1 * v) + 17 + 12 * v, -2 + 5 * v + 6 * cai, .4 * v] }, (u - .66) * CFG.fera.voa);
    }
    if (q.morde > 0) {
      const v = 1 - q.morde, imp = S(v / .26), volta = S((v - .3) / .6), P = imp * (1 - volta), d0 = b.xm === undefined ? 0 : (Math.sin(b.ry) * (b.position.x - b.xm) + Math.cos(b.ry) * (b.position.z - b.zm)) / esc; if (Math.abs(d0) < 20) b.desl = Math.min(22, Math.max(-22, (b.desl || 0) + d0)); // os pés ficam onde pousaram
      raiva = 1 - .7 * volta; boca = .5 * (1 - S(v / .4)) + .1; garra4(1 - S((v - .36) / .6), { ar: 0, hy: -9 - 12 * P, hz: -8 + 6 * P, inc: .84 + .2 * P, px: .22 + .2 * P, tw: L0 * (-.22 + .62 * S(v / .3) - .4 * volta), nuca: .16 + .14 * P, g: L => L === L0 ? 1 : .74, p: L => L === L0 ? [17, -16 - (b.desl || 0), .12 * P] : [17, 4 - (b.desl || 0), 0] }, .34 * CFG.fera.voa + v * MORDE);
    }
    b.xm = b.position.x; b.zm = b.position.z;
    // o peso do corpo: nestas poses o tronco, a cabeça e as mãos chegam sempre um pouco depois da anca, com uma mola sem ressalto, e é isso que tira o ar de boneco articulado
    { const ativo = Math.max(g4, T4) > 0 ? 1 : 0; b.mole = (b.mole ?? 0) + (ativo - (b.mole ?? 0)) * (1 - Math.exp(-(ativo ? 30 : 7) * dm)); const mo = b.mo ||= {}, h = Math.min(dt, .05), k = b.mole, amacia = (n, x, w) => { const o = mo[n]; if (!o || dt > .2 || !(k > .01)) { mo[n] = [x, 0]; return x; } const f = w * h, ex = 1 / (1 + f + .48 * f * f + .235 * f * f * f), d = o[0] - x, tm = (o[1] + w * d) * h; o[1] = (o[1] - w * tm) * ex; o[0] = x + (d + tm) * ex; return x + (o[0] - x) * k; };
      inc = amacia('inc', inc, 30); hy = amacia('hy', hy, 42); hz = amacia('hz', hz, 34); ry = amacia('ry', ry, 30); rz = amacia('rz', rz, 26); px = amacia('px', px, 24); py = amacia('py', py, 24); cabX = amacia('cx', cabX, 22); cabY = amacia('cy', cabY, 20); nuca4 = amacia('nu', nuca4, 20); boca = amacia('bo', boca, 30);
      for (const L of [-1, 1]) { if (mq[L] && g4 > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const y = i === 0 && j === 1 ? ar : 0; mq[L][i] = [...mq[L][i]]; mq[L][i][j] = y + amacia('m' + L + i + j, mq[L][i][j] - y, L === L0 ? 44 : 36); } else for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) mo['m' + L + i + j] = null; if (T4 > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { M[L][i] = [...M[L][i]]; M[L][i][j] = amacia('t' + L + i + j, M[L][i][j], 26); } } }
    if (q.sup > 0 || pula !== 1 || b.pula) { b.tr.scale.setScalar(pula); b.pula = pula !== 1; }
    const A = O.anca, P = O.peito, C = O.cabeca; A.position.set(hx, 46 + hy + ar, hz); A.rotation.set(inc, ry + rumo * -.3 * R * Math.cos(rumo) - (b.torce || 0) * .35, rz); P.rotation.set(px, py + rumo * .3 * R * Math.cos(rumo) - (b.torce || 0) * .65, -rz * 1.6 + on(.7) * .13); const sq = 1 + P0 * resp * .012; P.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); rel(A); rel(P, A);
    for (const L of [-1, 1]) { const W = (g4 + (1 - g4) * Lw) * (1 - T4); { const B = O['braco' + (L < 0 ? 'D' : 'E')]; B.position.copy(B.p0); if (W > .001) B.position.y += B.glide || 0; } if (W > .001 && mq[L] && !q.festa) { const m = M[L], n = mq[L], e = P.rel, p3 = a => new V3(...a).applyMatrix4(e).toArray(), d3 = a => new V3(...a).normalize().transformDirection(e).toArray(); mao(O, L, mis(p3(m[0]), n[0], W), mis(d3(m[1]), n[1], W), mis(d3(m[2]), n[2], W), mis(d3(m[3]), n[3], W), true); } else mao(O, L, ...M[L], false); O['mao' + (L < 0 ? 'D' : 'E')].scale.setScalar(.84 + (k > 0 && L === L0 ? .22 * Math.sin(k * Math.PI) : 0)); O['dedos' + (L < 0 ? 'D' : 'E')].rotation.z = -L * dobraD[L > 0 ? 1 : 0]; pe(O, L, ...pes[L], q.festa ? 0 : Math.max(Q, g4 * .5) * (1 - T4)); }
    const olhaF = q.festa ? 0 : (g4 + (1 - g4) * Lw) * (1 - T4), nuca = W4.nuca + .07 * ci(1, .3) * vivo; C.rotation.set((cabX - inc * .75 - px * .8 - (q.cima ? .4 : 0)) * (1 - olhaF) + olhaF * (nuca + (nuca4 - nuca) * (olhaF ? Math.min(1, g4 * (1 - T4) / olhaF) : 0) - inc - px), cabY - py * .85 - (b.olha || 0), cabZ - rz * .5, 'YXZ');
    // orelhas e rabo: atrasam-se e abanam
    const m = b.mola, y = A.position.y, d = Math.min(dt, .05); if (m.ant === null || dt > .2) m.y = m.v = 0; else { m.v += (m.ant - y) * 9 - m.y * 380 * d - m.v * 11 * d; m.y += m.v * d; } m.ant = y; const o = Math.max(-3, Math.min(4, m.y)), tique = (t % 4.3) < .22 ? Math.sin((t % 4.3) / .22 * 6.283) * .25 : 0;
    O.orelhaD.rotation.set(-R * .42 - o * .05 - raiva * .28, 0, .04 + tique + (q.triste ? .5 : 0)); O.orelhaE.rotation.set(-R * .34 - o * .09 - raiva * .2, 0, -.04 - o * .05 - (q.triste ? .5 : 0));
    const onda = (f, k) => Q > .5 && !q.festa ? on(f) * k * .5 - b.vira * .5 : q.festa ? Math.sin(t * 17 - f) * .4 : on(f) * k + P0 * Math.sin(t * 2.1 - f) * .2; O.rabo1.rotation.set((.1 + R * .25) * (1 - Math.max(Q, g4) * (1 - T4)) - Math.max(Q, g4) * (1 - T4) * (inc + .12 - .22 * ci(1, .62) * (1 - g4)) + o * .06 - (q.triste ? .7 : 0), onda(.4, .3), 0); O.rabo2.rotation.set(-Q * (.1 - .26 * ci(1, .76)) + o * .08, onda(1.2, .38), 0); O.rabo3.rotation.set(Q * (.16 + .3 * ci(1, .9)) + o * .1, onda(2, .45), 0);
    const pisca = q.triste ? .7 : (t % 3.7) < .12 ? 1 : 0; for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1; O['palp' + l].scale.setScalar(Math.max(.01, pisca)); O['sob' + l].position.y = O['sob' + l].p0.y - raiva * 1.8 + (q.festa ? 3.2 : 0); O['sob' + l].rotation.z = L * ((q.festa ? -.4 : 0) + (q.triste ? -.75 : 0) + raiva * .14); } if (FE) O.cabeca.scale.setScalar(1.16), O.boca.rotation.x = boca - ESC_LOBIS.aberta; else O.boca.scale.set(1 + raiva * .25, 1 + raiva * .7 + (q.festa ? .5 : 0), 1);
    levou(b, q); if (q.sup > 0 && b.mat.sup > b.mat.clarao.value) { b.mat.corClarao.setRGB(1, .97, .84); b.mat.clarao.value = b.mat.sup; }
  }
  // braços elásticos: corpo mole e esguio. Parado respira e ondula; corre inclinado, a passo largo, com as mãos enormes atrasadas em relação ao corpo
  // q.braco = { a, d, fase, L, t } enquanto o braço estica; q.escudo e q.chega vão de 0 a 1
  function direito(O) { for (const l of ['D', 'E']) for (const n of ['braco', 'bm', 'ante', 'am', 'mao']) { const o = O[n + l]; o.position.copy(o.p0); o.scale.setScalar(n === 'mao' ? MAO : 1); if (n[1] === 'm') o.quaternion.identity(); } }
  const MAO = .74, LARGA = 3, CRUZA = 25, ABRE = 1.3;
  function animaSombra(b, q, dt) {
    const O = b.O, t = q.t, dm = Math.min(dt, 1), ST = .37, chega0 = q.mv && q.dir !== undefined ? Math.abs(Math.sin(q.a - q.dir)) : 0, LD = b.deLado = (b.deLado ?? 0) + (chega0 - (b.deLado ?? 0)) * (1 - Math.exp(-10 * dm)), TR = b.paraTras = (b.paraTras ?? 0) + ((q.mv && q.dir !== undefined ? Math.max(0, -Math.cos(q.a - q.dir)) : 0) - (b.paraTras ?? 0)) * (1 - Math.exp(-10 * dm)), K = 1.42 * (1 + .3 * LD + .22 * TR), fa = b.fa = (b.fa ?? q.walk * K) + Math.max(0, Math.min(1, q.walk - (b.wa ?? q.walk))) * K, // a andar de lado os passos são mais curtos, para as pernas não se cruzarem
      s = Math.sin(fa), chega = (v, x, r) => v + (x - v) * (1 - Math.exp(-r * dm)), rumo = q.mv && q.dir !== undefined ? Math.atan2(Math.sin(q.a - q.dir), Math.cos(q.a - q.dir)) : 0, cr = Math.cos(rumo), sr = Math.sin(rumo); direito(O);
    const br = q.braco, puxa = br && br.fase === 'puxa', R = b.corre = chega(b.corre ?? 0, q.mv && !br ? 1 : 0, 12), G = b.mira = chega(b.mira ?? 0, q.segura > 0 ? 1 : 0, 13), P0 = 1 - R, resp = Math.sin(t * 2), on = f => Math.sin(fa - f) * R, La = 1, Lc = -1, // La: o braço que estica; Lc: a mão que apoia no chão
      Q = b.agacha = q.lobby ? q.lobby.q : chega(b.agacha ?? 0, !puxa && !q.festa && !q.triste && !q.retrato ? q.escudo > 0 ? .25 : 1 : 0, q.mv || q.segura > 0 ? 11 : 7), cic = fa / 6.2832, ond = f => Math.cos((cic - f) * 6.2832) * R;
    b.wa = q.walk; b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1); b.mat.uW.value.set(0, 0, 0, 0); b.mat.derrete.set(0, 30, 0, 0);
    const curva1 = Math.max(-1, Math.min(1, Math.atan2(Math.sin(b.ry - (b.ry0 ?? b.ry)), Math.cos(b.ry - (b.ry0 ?? b.ry))) / Math.max(dt, .008) / 9)); b.ry0 = b.ry; b.vira = chega(b.vira ?? 0, curva1, 9);
    // predador: anca baixa, peito quase deitado. O corpo cai para a mão que pousa (ponto .5 do ciclo) e as pernas empurram-no a seguir
    const N = 1 - Q; let hx = N * Math.sin(t * .95) * 1.6 + ond(.55) * -3, hy = N * (-7 + resp * .4) + Q * (-34 + 7 * R + 6 * TR + resp * .5 * P0) + ond(.04) * 2.4 + R * Math.cos(fa * 2 + .5) * 1.8, hz = N * -3 + Q * -15 + 12 * TR * Q - ond(.32) * 2.5, inc = N * .1 + Q * (.92 - .1 * R - .3 * TR) + ond(.52) * .06, ry = on(0) * .12, rz = N * Math.sin(t * .95) * -.02 + ond(.55) * .07 - b.vira * .2 * R, px = N * (.17 + resp * .018) + Q * (.36 + resp * .012 * P0) + ond(.6) * .06, py = ond(.47) * .3, pz = N * Math.sin(t * .95 + .7) * .03 + ond(.57) * .15,
      cx = -.02 - Q * .06 + ond(.62) * .05, cy = P0 * N * Math.sin(t * .6) * .16, cz = N * Math.sin(t * .95 + 1.3) * .045 + ond(.65) * -.05, ar = 0, brilho = 1 + .12 * Math.sin(t * 2.4) + G * .5, mole = [0, 0];
    // mãos no espaço do peito: [pulso, dedos, costas da mão, cotovelo]
    const M = {}; for (const L of [-1, 1]) {
      const a = Math.sin(t * .95 + (L < 0 ? .9 : 2)), w = ond(.12) * 12;
      // de pé: braços caídos. Agachado: o braço livre vai para trás e para fora, com as garras abertas
      M[L] = [mis([L * (37 + a * .8), -19 + a * .9, 9], [L * (39 + w * .3), -13 + w * .5, -7 - w * .8], Q), mis([L * .1, -1, .1 + a * .05], [L * .5, -.55, -.65 - w * .02], Q), mis([L * .5, .1, .85], [L * .6, .8, -.1], Q), mis([L, .05, -.35], [L, .35, -.5], Q)];
    }
    // mão de apoio, em coordenadas do chão: pousa à frente aberta, fica parada enquanto o corpo passa por cima, e volta por um arco baixo
    let apoio = Q, chaoM; {
      const STm = .22, c = ((cic - .45) % 1 + 1) % 1, Zm = STm * Math.PI * 32.9 / K, v = -2 * Zm * (1 - STm) / STm; let z, y = 0, sol = 0; if (c < STm) { const m = c / STm; z = Zm - 2 * Zm * m; sol = m; } else { const m = (c - STm) / (1 - STm), m2 = m * m, m3 = m2 * m; z = -Zm * (2 * m3 - 3 * m2 + 1) + v * .45 * (m3 - 2 * m2 + m) + Zm * (3 * m2 - 2 * m3) + v * .45 * (m3 - m2); y = Math.sin(Math.PI * m) ** 1.1 * 24; sol = m < .5 ? 1 : 1 - S((m - .5) / .45); }
      const e = S(sol) * R; const as = c < STm ? Math.sin(Math.PI * c / STm) : 0; // punho fechado: bate com os nós dos dedos, o pulso cede um pouco com o peso, e ao levantar recolhe junto ao corpo antes de se atirar outra vez para a frente
      chaoM = [[Lc * (25 - y * .16 * R) + sr * z * R, 24 * MAO + (y + e * 3 - as * 1.6) * R, 27 + cr * z * R], [Lc * -.06, -1, (.1 - e * .75 + y * .016 * (1 - sol)) * R + .08], [Lc * .18, .1, 1], [Lc, .15, -.6]];
    }
    const dobraM = { '-1': .16 + .07 * Math.sin(t * 1.3) + Q * -.06, 1: .2 + .07 * Math.sin(t * 1.3 + 1.4) + Q * .16 };
    // passada larga: o pé assente recua à velocidade do corpo; no ar o joelho sobe e o pé pesado passa para a frente
    b.cruza = chega(b.cruza ?? 1, sr * cr < -.1 ? 1 : sr * cr > .1 ? -1 : (b.cruza ?? 1) < 0 ? -1 : 1, 11); // qual dos pés passa à frente do outro
    const pes = {}, Z = ST * Math.PI * 32.9 / K; for (const L of [-1, 1]) {
      const a = (((fa / 6.2832 + (L < 0 ? 0 : .5)) % 1) + 1) % 1; let z, y, i; if (a < ST) { const m = a / ST; z = Z - 2 * Z * m; i = m < .25 ? -.2 * (1 - m * 4) : m > .45 ? S((m - .45) / .55) * .5 : 0; y = i > 0 ? i * 10 : 0; } else { const m = (a - ST) / (1 - ST); z = -Z + 2 * Z * S(m) - Math.sin(m * 6.2832) * 6; y = Math.sin(m * Math.PI) ** .9 * 14 + 5 * (1 - m) ** 2; i = .5 * (1 - S(m)) + .3 * Math.sin(m * Math.PI) - .2 * S(m); }
      y *= 1 - .45 * TR; i *= 1 - .7 * TR; pes[L] = [L * (19.5 + Q * 3 + R * LARGA) + sr * z * R, 12 + y * R, -2 + R * cr * z + R * LD * (L === Lc ? -1 : 1) * CRUZA * b.cruza + P0 * (L === Lc ? -5 - Q * 12 : 4 + Q * 5), i * R * cr, L * (.12 - .08 * R)];
    }
    const leva = (o, i, v, k) => { o[i] = Array.isArray(o[i]) ? mis(o[i], v, k) : o[i] + (v - o[i]) * k; }, mete = (L, m, k) => { for (let i = 0; i < 4; i++) leva(M[L], i, m[i], k); };
    if (G > .001) { // aponta: a mão de apoio fica no chão e o braço que vai sair abre-se todo para o lado, a recuar como uma fisga enquanto o traço cresce
      const T = lim(q.forca || 0), tr = Math.sin(t * 9) * .5 * T; py += (.12 + .2 * T) * G; mete(La, [[La * (57 + tr), 12 + 5 * T, 6 - 20 * T], [La * .95, .22, .25 - .3 * T], [La * -.2, .95, -.15], [La * .2, .5, -.9]], G); dobraM[La] = dobraM[La] * (1 - G) + (.08 - .22 * T) * G;
    }
    const th = br ? Math.atan2(Math.sin(1.5708 - br.a - b.ry), Math.cos(1.5708 - br.a - b.ry)) : 0;
    if (br) {
      if (!puxa) { // lança: o corpo todo atira o ombro para a frente e aguenta o peso do braço
        const v = br.fase === 'volta' ? 1 - S(br.t / .22) * .75 : S(br.t / .07); py = py * (1 - v) + -La * .62 * v; ry = ry * (1 - v) - La * .2 * v; hz += 6 * v; inc -= .16 * Q * v; cy *= 1 - v; cz *= 1 - v;
        mete(La, [[La * 19, 17, 41], [0, .05, 1], [La * .15, 1, 0], [La, -.6, 0]], v); dobraM[La] = br.fase === 'vai' ? -.12 : .5;
        pes[-La] = mis(pes[-La], [-La * 21, 12, 8, 0, -La * -.1], v); pes[La] = mis(pes[La], [La * 20, 16, -28, .4, La * .3], v);
      } else { // puxado: o corpo estica-se atrás do braço, quase deitado, com as pernas a reboque
        const v = S(br.t / .09); apoio *= 1 - v; const o = Math.sin(br.t * 26) * .12; ar = 13 * v; py = py * (1 - v) - La * .45 * v; ry *= 1 - v; inc = inc * (1 - v) + .92 * v; px = px * (1 - v) + .16 * v; hy = hy * (1 - v) - 13 * v; hz = hz * (1 - v) - 16 * v; cx -= .1 * v; cy *= 1 - v; rz *= 1 - v;
        mete(La, [[La * 19, 24, 38], [0, .3, 1], [La * .15, 1, -.3], [La, -.6, 0]], v); mete(-La, [[-La * 37, 6, -23], [-La * .5, .1, -.9], [-La * .7, .8, .1], [-La, 0, -1]], v); dobraM[La] = .8; dobraM[-La] = .7;
        for (const L of [-1, 1]) pes[L] = mis(pes[L], [L * 9, 32 + L * La * 4, -68 + L * La * 7, 1.15 + o * L, 0], v); b.tr.scale.z = 1 + .1 * v;
      }
    }
    if (q.chega > 0) { // chega: aterra com os pés à frente e a outra mão entra em arco, com o peso todo
      apoio *= S((q.chega - .5) / .5); const u = q.chega, c = S(u / .3), B = 1 - S((u - .5) / .5), L = -La; ar = 8 * (1 - S(u / .28)); inc = inc * (1 - B) + (.92 - .5 * S(u / .5)) * B; px = px * (1 - B) + (.16 + .3 * c) * B; hy = hy * (1 - B) + (-13 - 7 * Math.sin(Math.PI * lim(u / .8))) * B; hz = hz * (1 - B) + (-16 + 12 * c) * B; py = py * (1 - B) + (-La * .45 + La * 1.05 * c) * B; cy *= 1 - B; ry *= 1 - B;
      const w = -1.9 + 2.9 * c; mete(L, [[L * (22 - 20 * c + 14 * Math.sin(Math.PI * c)), 20 + 8 * Math.sin(Math.PI * c) - 14 * c, -20 + 58 * c], [L * (.3 - .9 * c), .2 - .5 * c, -.6 + 1.6 * c], [L * .8, .6, .2], [L, .3, -.4]], B); mete(La, [[La * 30, 4, 22 - 30 * c], [La * .2, -.2, .9], [La * .5, .8, 0], [La, -.2, -.6]], B); dobraM[L] = .7 - .3 * c;
      for (const l of [-1, 1]) pes[l] = mis(pes[l], [l * 16, 12 + 13 * (1 - S(u / .22)), l === La ? -16 : 15 - 40 * (1 - S(u / .22)), .3 * (1 - c), l * .15], B);
    }
    // escudo: os braços abrem, varrem para a frente e juntam-se; a massa das mãos abre-se numa cúpula, empurra e volta a derreter para dentro delas
    { const u = q.escudo || 0, e = O.escudo; if (u > 0) {
      const V = S(u / .1) * (1 - S((u - .72) / .28)); apoio *= 1 - V; const jn = S((u - .06) / .2), emp = S((u - .16) / .16) - .35 * S((u - .45) / .3), B = 1 - V; inc = inc * B + (-.06 + .42 * emp) * V; px = px * B + (-.14 + .3 * emp) * V; hy = hy * B + (-5 - 7 * emp) * V; hz = hz * B + (-7 + 17 * emp) * V; py *= B; ry *= B; cx = cx * B - .08 * V; cy *= B;
      for (const L of [-1, 1]) { mete(L, [mis([L * 44, 12, -4], [L * 11, 0, 27], jn), mis([L, .2, .2], [L * -.12, 1, -.35], jn), mis([0, 1, -.3], [L * .25, .1, -1], jn), [L, -.1, -.5]], V); dobraM[L] = .1 + .4 * jn; pes[L] = mis(pes[L], L > 0 ? [17, 12, 14, 0, .1] : [-17, 14, -20, .2, -.25], V); }
      const n = S((u - .14) / .17), m = S((u - .58) / .3), k = 1.12 * n * (1 + .13 * Math.sin(lim((u - .24) / .3) * Math.PI * 2) * (1 - lim((u - .24) / .3))) * (1 - m); e.scale.set(Math.max(.001, k * (1 - .25 * m)), Math.max(.001, k * (1 + .1 * Math.sin(m * Math.PI))), Math.max(.001, k)); e.position.set(0, 78 + 4 * n + 4 * m, 36 + 24 * S((u - .16) / .16) - 24 * m + hz * .5); e.rotation.set(.12 - .16 * emp, 0, 0); brilho += 1.1 * n * (1 - m);
    } else e.scale.set(.001, .001, .001); }
    if (q.pulinho > 0) { const v = Math.sin(Math.PI * lim(q.pulinho)); inc += .2 * v; hy -= 4 * v; for (const L of [-1, 1]) { M[L][0][1] += 12 * v; M[L][0][0] += L * 5 * v; pes[L][1] += (L < 0 ? 20 : 12) * v; pes[L][2] += (L < 0 ? 8 : -12) * v; pes[L][3] += (L < 0 ? .1 : .7) * v; } }
    if (q.pulinho > 0 || q.voo > 0 || q.festa || q.triste) apoio = 0;
    if (q.festa) { const h = Math.abs(Math.sin(t * 4.6)), g = Math.sin(t * 9.2); ar = h * 16; hy = -7 + h * 5; inc = -.06; px = -.12; cx = -.14; cz = Math.sin(t * 4.6) * .16; rz = Math.sin(t * 4.6) * .08; for (const L of [-1, 1]) { M[L] = [[L * (36 + g), 40 + g * L * 3, 6], [L * .25, 1, .1], [L * .5, .2, -1], [L, -.6, -.2]]; dobraM[L] = .1 + .5 * h; pes[L][1] = 12 + ar + h * 3; pes[L][2] = -2 - h * 7 * L; pes[L][3] = h * .6; } brilho = 1.6; }
    if (q.triste) { inc = .2; px = .34; cx = .36; cy = Math.sin(t * 1.3) * .16; hy = -6; brilho = .35; for (const L of [-1, 1]) M[L] = [[L * 27, -22, 12], [0, -1, .1], [L * .7, .1, .7], [L, 0, -.4]]; }
    if (q.funde > 0) { // super, a derreter: ergue-se um nada, as forças falham-lhe, os braços caem e a cabeça é a última a ir ao fundo
      const u = q.funde, c = S((u - .1) / .4), a = Math.sin(Math.PI * lim(u / .26)), o = Math.sin(u * 13) * c * (1 - u); hy += 9 * a - 16 * c; inc = inc * (1 - .55 * c) + .06 * o; px += -.22 * a + .3 * c; cx += -.3 * a + .5 * S((u - .25) / .4); cz += o * .22; rz += o * .1; hx += o * 5; brilho += 1.3 * a + .5 * c; apoio *= 1 - S(u / .3);
      for (const L of [-1, 1]) { mete(L, [[L * (30 + 9 * a), -22 + 10 * a - 14 * c, 12 - 6 * c], [L * .12, -1, .15], [L * .7, .1, .6], [L, 0, -.4]], S(u / .3)); dobraM[L] = .5 * c; } }
    if (q.sai > 0) { // super, a voltar: está de braços abertos debaixo da meia bola, recebe-a no peito e volta a agachar-se
      const u = q.sai, V = 1 - S((u - .66) / .3), g = S((u - .4) / .34), rec = Math.sin(Math.PI * lim((u - .7) / .3)); apoio *= 1 - V; hy = hy * (1 - V) + (-20 + 6 * g) * V - 7 * rec; inc = inc * (1 - V) + (.34 - .3 * g) * V; px = px * (1 - V) + (.1 - .34 * g) * V; cx -= .22 * V * g; cy *= 1 - V; ry *= 1 - V; py *= 1 - V; brilho += 1.8 * Math.sin(Math.PI * lim((u - .42) / .55));
      for (const L of [-1, 1]) { mete(L, [mis([L * 47, 6, 6], [L * 25, -6, 26], S((u - .5) / .26)), [L * .5, -.2, .6], [L * .1, 1, -.2], [L, .1, -.6]], V); dobraM[L] = dobraM[L] * (1 - V) + (-.1 + .8 * S((u - .5) / .2)) * V; } }
    if (q.hurt > 0 && !br && !(q.escudo > 0) && !(q.chega > 0)) { const h = Math.min(1, q.hurt / .15); inc -= h * .22; px -= h * .12; hy -= h * 4; cx -= h * .22; hz -= h * 5; for (const L of [-1, 1]) { M[L][0][2] += h * 11; M[L][0][0] += L * h * 4; } }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .35; for (const L of [-1, 1]) { pes[L][1] += v * 50; pes[L][3] += v * .5; M[L][0][1] += v * 16; } }
    if (q.lobby) { const l = q.lobby, k = l.k; cx += l.cx; cy = cy * (1 - k) + l.cy; cz = cz * (1 - k) + l.cz; hx = hx * (1 - k) + l.hx; hy += l.hy; px += l.px; py += l.py; brilho *= l.luz; apoio *= 1 - k;
      for (const L of [-1, 1]) { pes[L] = mis(pes[L], l.pes[L], k); const { c, o } = l.maos[L]; mete(L, [[L * 25, -25, 15], [L * -.12, -1, .12], [L * .75, .1, .65], [L, -.1, -.45]], c * k); mete(L, [[L * 45, -8, 13], [L * .45, -.75, .45], [L * .3, .5, .8], [L * .8, .2, -.6]], o * k); dobraM[L] = dobraM[L] * (1 - k) + (.25 + l.dobra) * k; } } b.mat.brilho.value = Math.max(0, brilho);
    b.punho = chega(b.punho ?? 0, apoio > .3 ? 1 : 0, 16);
    const A = O.anca, P = O.peito, C = O.cabeca; A.position.set(hx, A.p0.y + hy + ar, hz); A.rotation.set(inc, ry - (b.torce || 0) * .35, rz); P.rotation.set(px, py - (b.torce || 0) * .65, pz - rz * 1.4); const sq = 1 + P0 * resp * .012; P.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); rel(A); rel(P, A);
    for (const L of [-1, 1]) { const l = L < 0 ? 'D' : 'E'; if (L === Lc && apoio > .001) { const m = M[L], e = P.rel, d3 = a => new V3(...a).normalize().transformDirection(e).toArray(); mao(O, L, mis(new V3(...m[0]).applyMatrix4(e).toArray(), chaoM[0], apoio), mis(d3(m[1]), chaoM[1], apoio), mis(d3(m[2]), chaoM[2], apoio), mis(d3(m[3]), chaoM[3], apoio), true); } else mao(O, L, ...M[L], false); const f = L === Lc ? b.punho : 0; O['dedos' + l].rotation.z = -L * (dobraM[L] * (1 - f) + 1.5 * f); O['ponta' + l].rotation.z = -L * (.22 * (1 - f) + 1.75 * f); O['pol' + l].rotation.set(0, L * 1.15 * f, -L * .75 * f, 'YZX'); O['dedos' + l].scale.set(1, 1, 1 - .2 * f); O['ponta' + l].scale.setScalar(1 - .38 * f); O['pol' + l].scale.setScalar(1 - .22 * f); pe(O, L, ...pes[L].slice(0, 5), 0, .35 + ((ABRE - .35) * (1 - .55 * R * (1 - LD))) * Q); }
    { // a cabeça orienta-se pelo chão e não pelo tronco: assim, por mais que ele se incline ou torça, olha sempre a direito para onde deve
      q3.setFromEuler(eq.set(cx + (inc + px) * .12 - (q.cima ? .3 : 0), cy - (b.olha || 0) - (b.torce || 0) + ry * .3 + py * .15, cz, 'YXZ')); q1.setFromRotationMatrix(mm.extractRotation(P.rel)).invert(); C.quaternion.copy(q1.multiply(q3)); }
    // lenço: ondula sozinho e vai para trás com a velocidade; mola nas subidas e descidas
    const m = b.mola, y = A.position.y, d = Math.min(dt, .05); if (m.ant === null || dt > .2) m.y = m.v = 0; else { m.v += (m.ant - y) * 8 - m.y * 170 * d - m.v * 10 * d; m.y += m.v * d; } m.ant = y; const o = Math.max(-4, Math.min(5, m.y)), vt = b.vento = chega(b.vento ?? 0, puxa ? 1.3 : q.mv ? 1 : 0, 6), on2 = f => Math.sin(t * (3 + vt * 6) - f) * (.09 + vt * .1);
    O.fita1.rotation.set(0, .1 + vt * .55 + on2(0) * .6, o * .05 + .05 + on2(.5) * .5, 'YXZ'); O.fita2.rotation.set(on2(1) * .5, vt * .4 + on2(1.1), o * .07 - .06 + on2(1.6)); O.fita3.rotation.set(on2(2) * .6, vt * .25 + on2(2.2) * 1.5, o * .09 - .1 + on2(2.7) * 1.4);
    O.gema.scale.setScalar(1 + .05 * Math.sin(t * 2.4) + .12 * G); const pis = q.triste ? .5 : (t % 4.4) < .14 ? Math.abs((t % 4.4) / .07 - 1) : 1; O.olhoD.scale.set(1, Math.max(.05, pis), 1); O.olhoE.scale.set(1, Math.max(.05, pis), 1); if (q.lobby) O.olhoD.scale.y = O.olhoE.scale.y = q.lobby.palpebra;
    levou(b, q);
  }
  // super: o corpo afunda-se na poça como cera a derreter (a pose está em animaSombra, a forma no sombreador)
  function funde(b, q) { const u = q.funde || 0, v = q.sai > 0 ? 1 - S((q.sai - .4) / .3) : 0; b.mat.derrete.set(Math.max(150 * lim((u - .12) / .84) ** 1.35, 165 * v), 30 + 6 * u, q.t * 3, .55 * Math.sin(Math.PI * lim(u * .9 + .08))); }
  // depois de ligar os movimentos: o braço que está a esticar vai mesmo até onde as regras dizem que está a mão. A massa é a mesma, por isso afina com a distância, e ondula como borracha
  const w1 = new V3(), w2 = new V3(), bX = new V3(), bY = new V3(), bZ = new V3();
  function estica(b, q) {
    const O = b.O, br = q.braco; b.mat.fio.uSp.value.y = 0; if (!br) return; const L = br.L, l = L < 0 ? 'D' : 'E', B = O['braco' + l], A = O['ante' + l], bm = O['bm' + l], am = O['am' + l], H = O['mao' + l], e = b.scale.x || 1, th = Math.atan2(Math.sin(1.5708 - br.a - b.ry), Math.cos(1.5708 - br.a - b.ry)), D = br.d / e - 15;
    O.anca.updateMatrix(); O.peito.updateMatrix(); mP2.multiplyMatrices(O.anca.matrix, O.peito.matrix); mi.copy(mP2).invert(); B.updateMatrix(); A.updateMatrix(); H.updateMatrix(); w1.setFromMatrixPosition(mm.multiplyMatrices(B.matrix, A.matrix).multiply(H.matrix)); // onde está o pulso agora
    const alt = br.fase === 'puxa' ? 66 : 62, k = S((D - 24) / 46), cm = Math.cos(th), sm = Math.sin(th); w2.set(sm * D, alt, cm * D).applyMatrix4(mi); w2.lerpVectors(w1, w2, k).sub(B.position); const T = w2.length(); if (T < 43) return;
    q2.setFromRotationMatrix(mm); const w0 = S((T - 42) / 12); bX.copy(w2).normalize().multiplyScalar(L); bY.set(0, 1, 0).transformDirection(mi); bY.addScaledVector(bX, -bY.dot(bX)).normalize(); bZ.crossVectors(bX, bY); mm.makeBasis(bX, bY, bZ); q1.setFromRotationMatrix(mm); B.quaternion.slerp(q1, w0); A.quaternion.slerp(qI.identity(), w0);
    const f = Math.max(.56, 1 / Math.sqrt(T / 42)), onda = br.fase === 'vai' ? Math.min(15, T * .05) : br.fase === 'puxa' ? 12 * Math.exp(-br.t * 16) : Math.min(26, T * .08), fs = br.t * (br.fase === 'volta' ? 27 : 34), g = 1 + .12 * w0;
    bm.position.x = am.position.x = L * T * .25; A.position.set(L * T * .5, 0, 0); H.position.set(L * T * .5, 0, 0); bm.scale.set(1, f, f); am.scale.set(1, f, f); H.scale.setScalar(g * MAO * 1.1); H.quaternion.slerp(qI.identity(), w0);
    const U = b.mat.fio, V = U.uSp.value; V.set(L, w0, onda, fs); U.uSf.value = f; B.updateMatrix(); mm.multiplyMatrices(mP2, B.matrix); U.uS0.value.setFromMatrixPosition(mm); U.uS1.value.set(L * T, 0, 0).applyMatrix4(mm); U.uSY.value.setFromMatrixColumn(mm, 1).normalize(); U.uSZ.value.setFromMatrixColumn(mm, 2).normalize();
  }
  const mP2 = new THREE.Matrix4();
  /* ---------- ligar os movimentos ---------- */
  // Inércia: cada pose é calculada como se fosse nova, e aqui nunca se salta para ela. Quando o alvo de um osso dá um salto (mudou o golpe, parou, levou uma pancada), guarda-se a diferença entre onde o osso
  // estava e onde devia estar, com a velocidade que levava, e essa diferença morre numa mola sem ressalto. Sem saltos, a pose passa intacta: a pata que está no chão continua parada.
  // As pernas ligam-se pela posição do pé e voltam a dobrar-se depois do corpo, para o pé não escorregar.
  // ritmo da mola de cada osso: o corpo reage primeiro, os braços depois, o rabo no fim
  const INERCIA = { anca: 24, peito: 21, cabeca: 19, copa: 15, bracoD: 21, bracoE: 21, anteD: 19, anteE: 19, maoD: 18, maoE: 18, dedosD: 20, dedosE: 20, rabo1: 15, rabo2: 13, rabo3: 12, martelo: 26 }, eq = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new V3(), vb = new V3(), vc = new V3(), vd = new V3(), U1 = new V3(1, 1, 1), mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), mC = new THREE.Matrix4(), qI = new THREE.Quaternion();
  const logq = (q, o) => { const s = q.w < 0 ? -1 : 1, n = Math.hypot(q.x, q.y, q.z); if (n < 1e-7) return o.set(0, 0, 0); return o.set(q.x, q.y, q.z).multiplyScalar(s * 2 * Math.atan2(n, q.w * s) / n); }, expq = (v, o) => { const a = v.length(); if (a < 1e-7) return o.identity(); const k = Math.sin(a / 2) / a; return o.set(v.x * k, v.y * k, v.z * k, Math.cos(a / 2)); };
  const morre = (o, v, w, h) => { const e = Math.exp(-w * h); for (const k of ['x', 'y', 'z']) { const j = v[k] + o[k] * w, x = o[k]; o[k] = e * (x + j * h); v[k] = e * (v[k] - j * w * h); } }, trava = (v, m) => { const l = v.length(); if (l > m) v.multiplyScalar(m / l); return v; };
  // canal de posição: x é o alvo e sai já ligado. lim = quanto pode mudar de rumo num quadro antes de contar como salto
  function ligaP(c, x, w, lim, h, corta) {
    if (corta || !c.t) { Object.assign(c, { t: x.clone(), v: new V3(), s: x.clone(), sv: new V3(), o: new V3(), ov: new V3(), n: 0 }); return x; }
    vc.copy(x).sub(c.t).divideScalar(h); vd.copy(vc).sub(c.v); if (c.n < 1 ? vd.length() * h > lim : c.n < 4 && (vc.length() - c.v.length()) * h > lim * 1.6) { trava(c.sv, 300); c.o.copy(c.s).addScaledVector(c.sv, h * .6).sub(x); c.ov.set(0, 0, 0); c.n++; }
    else { if (c.n) { c.o.copy(c.s).addScaledVector(c.sv, h).sub(x); trava(c.ov.copy(c.sv).sub(vc), 260); c.n = 0; } else morre(c.o, c.ov, w, h); c.v.copy(vc); }
    c.t.copy(x); x.add(c.o); c.sv.copy(x).sub(c.s).divideScalar(h); c.s.copy(x); return x;
  }
  // canal de rotação: o mesmo, com quaterniões
  function ligaR(c, r, w, lim, h, corta) {
    if (corta || !c.t) { Object.assign(c, { t: r.clone(), v: new V3(), s: r.clone(), sv: new V3(), o: new V3(), ov: new V3(), n: 0 }); return r; }
    logq(qa.copy(r).multiply(qb.copy(c.t).invert()), vc).divideScalar(h); vd.copy(vc).sub(c.v); if (c.n < 1 ? vd.length() * h > lim : c.n < 4 && (vc.length() - c.v.length()) * h > lim * 1.6) { trava(c.sv, 16); expq(va.copy(c.sv).multiplyScalar(h * .6), qa); logq(qa.multiply(c.s).multiply(qb.copy(r).invert()), c.o); c.ov.set(0, 0, 0); c.n++; }
    else { if (c.n) { expq(va.copy(c.sv).multiplyScalar(h), qa); logq(qa.multiply(c.s).multiply(qb.copy(r).invert()), c.o); trava(c.ov.copy(c.sv).sub(vc), 13); c.n = 0; } else morre(c.o, c.ov, w, h); c.v.copy(vc); }
    c.t.copy(r); if (c.o.lengthSq() > 1e-10) r.premultiply(expq(c.o, qa)).normalize(); logq(qa.copy(r).multiply(qb.copy(c.s).invert()), c.sv).divideScalar(h); c.s.copy(r); return r;
  }
  // para onde aponta o joelho ou o cotovelo; com o membro quase esticado não se sabe, e fica o último
  const polo = (c, J, corta, x, y, z) => { const n = J.length(); if (n < 1.5 && c.j && !corta) return J.copy(c.j); if (n < .3) J.set(x, y, z); J.normalize(); (c.j ||= new V3()).copy(J); return J; };
  // o cotovelo (ou joelho) roda à volta do braço sempre a partir de onde estava, com uma velocidade máxima: assim nunca salta para o outro lado
  function roda(c, d, J, max, corta) {
    d.normalize(); J.addScaledVector(d, -J.dot(d)); if (J.lengthSq() < 1e-4) { if (!c.e) return J.set(0, .2, 1); J.copy(c.e).addScaledVector(d, -c.e.dot(d)); } J.normalize(); if (corta || !c.e) { (c.e ||= new V3()).copy(J); c.d = (c.d || new V3()).copy(d); return J; }
    vc.copy(c.e).applyQuaternion(qa.setFromUnitVectors(c.d, d)); vc.addScaledVector(d, -vc.dot(d)).normalize(); const a = Math.atan2(vd.crossVectors(vc, J).dot(d), vc.dot(J)); if (Math.abs(a) > max) J.copy(vc).applyQuaternion(qa.setFromAxisAngle(d, Math.sign(a) * max)); c.e.copy(J); c.d.copy(d); return J;
  }
  function liga(b, q, dt) {
    const O = b.O, gente = O.coxaD && O.peD.parent === O.canelaD, A = O.anca, T = b.liga ||= { c: {}, vx: 0, vz: 0, ix: 0, iz: 0, jx: 0, jz: 0, roda: 0 }, corta = !(dt > 0) || dt > .2 || T.q === undefined || q.t - T.q > .3 || q.t < T.q, h = Math.max(.004, dt), f = (h * 60) ** 1.4, C = n => T.c[n] ||= {}; T.q = q.t;
    // os cortes só acontecem quando o estado muda (arranca, para, ataca, leva, salta): aí liga-se apertado. No resto do tempo o passo e o golpe passam tal e qual foram desenhados
    const x01 = v => v > 0 ? 1 : 0, corteG = b.kind === 'obras' && T.atk > 0 && T.atk < .93 && !(q.atk > 0), sinal = '' + x01(q.mv && !(b.kind === 'obras' && q.atk > 0)) + (b.kind === 'obras' ? 0 : x01(q.atk)) + x01(q.hurt) + (b.kind === 'obras' ? 0 : x01(q.sup)) + x01(q.pulo) + x01(q.morde) + x01(q.voo) + x01(q.pulinho) + x01(q.segura) + !!q.festa + !!q.triste + x01(q.dash) + x01(q.escudo) + x01(q.chega) + (q.braco ? q.braco.fase : '') + q.lado; if (sinal !== T.sinal || corteG || (q.atk > 0 && Math.abs(q.atk - T.atk) > .5)) T.ev = q.pulo > 0 || q.sup > 0 ? .2 : .07; else T.ev = Math.max(0, (T.ev || 0) - dt); T.sinal = sinal; T.atk = q.atk;
    const gw = q.atk > 0 ? b.kind === 'obras' ? 2 : 1.6 : 1, gl = T.ev > 0 ? 1 : 5, gb = T.ev > 0 ? 1 : 15;
    // peso: ao arrancar inclina-se para a frente, ao travar para trás, e deita-se para dentro nas viragens
    { const e = b.scale.x || 1, X = b.position.x, Z = b.position.z; if (corta || Math.hypot(X - T.x, Z - T.z) > 60) { T.vx = T.vz = T.ix = T.iz = T.jx = T.jz = 0; } else { const vx = (X - T.x) / h, vz = (Z - T.z) / h, k = 1 - Math.exp(-14 * h), ax = (vx - T.vx) * 14, az = (vz - T.vz) * 14; T.vx += (vx - T.vx) * k; T.vz += (vz - T.vz) * k; const c = Math.cos(b.ry), s = Math.sin(b.ry), livre = q.pulo > 0 || q.morde > 0 || q.sup > 0 || q.voo > 0 || b.kind === 'obras' && q.atk > 0 ? 0 : 1, m = .17, g = 1 / 13000, ix = Math.max(-m, Math.min(m, (s * ax + c * az) * g)) * livre, iz = Math.max(-m, Math.min(m, -(c * ax - s * az) * g)) * livre; for (const [n, d, x] of [['ix', 'jx', ix], ['iz', 'jz', iz]]) { T[d] += ((x - T[n]) * 170 - T[d] * 24) * Math.min(h, .04); T[n] += T[d] * Math.min(h, .04); } } T.x = X; T.z = Z; }
    // pés, joelhos e raízes: onde a pose os quer, no espaço do corpo
    A.updateMatrix(); mA.copy(A.matrix); const pes = []; if (gente) for (const l of ['D', 'E']) { const c = O['coxa' + l], j = O['canela' + l], p = O['pe' + l]; c.updateMatrix(); j.updateMatrix(); p.updateMatrix(); const o = new V3().setFromMatrixPosition(mB.multiplyMatrices(mA, c.matrix)), J = new V3().setFromMatrixPosition(mB.multiply(j.matrix)), P = new V3().setFromMatrixPosition(mB.multiply(p.matrix)), r = new THREE.Quaternion().setFromRotationMatrix(mC.extractRotation(mB)), e = P.clone().sub(o).normalize(); J.sub(o); J.addScaledVector(e, -J.dot(e)); pes.push({ l, P, r, J: polo(C('jo' + l), J, corta, 0, .2, 1) }); }
    else for (const l of ['D', 'E', 'T']) { const p = O['pe' + l]; if (!p) continue; pes.push({ l, raiz: 1, P: p.position.clone().applyMatrix4(mA), r: A.quaternion.clone().multiply(p.quaternion) }); }
    // mãos e cotovelos, da mesma maneira: a mão faz o caminho dela no espaço do corpo, e o braço dobra-se para lá chegar
    const maos = []; O.peito.updateMatrix(); const mP = new THREE.Matrix4().multiplyMatrices(mA, O.peito.matrix); if (gente && O.maoD) for (const l of ['D', 'E']) { const c = O['braco' + l], j = O['ante' + l], p = O['mao' + l]; c.updateMatrix(); j.updateMatrix(); const pm = p.matrix.compose(p.position, p.quaternion, U1), o = new V3().setFromMatrixPosition(mB.multiplyMatrices(mP, c.matrix)), J = new V3().setFromMatrixPosition(mB.multiply(j.matrix)), P = new V3().setFromMatrixPosition(mB.multiply(pm)), r = new THREE.Quaternion().setFromRotationMatrix(mC.extractRotation(mB)), e = P.clone().sub(o).normalize(); J.sub(o); J.addScaledVector(e, -J.dot(e)); maos.push({ l, P, r, J: polo(C('co' + l), J, corta, l === 'D' ? -1 : 1, -.4, -.6) }); }
    ligaP(C('ancaP'), A.position, 24 * gw, gl * 2.6 * f, h, corta); for (const n in INERCIA) if (O[n] && !(maos.length && /^(braco|ante|mao)/.test(n))) ligaR(C(n), O[n].quaternion, INERCIA[n] * gw, gl * (n[0] === 'r' ? .2 : n[0] === 'b' || n[2] === 't' ? .085 : n[0] === 'm' ? .12 : .1) * f, h, corta);
    for (const n of ['bracoD', 'bracoE']) if (O[n] && gente && O.maoD) ligaP(C(n + 'P'), O[n].position, 24 * gw, gl * 2 * f, h, corta);
    if (T.ix || T.iz) { A.quaternion.premultiply(qa.setFromEuler(eq.set(T.ix * .65, 0, T.iz * .65))); O.peito.quaternion.premultiply(qa.setFromEuler(eq.set(T.ix * .35, 0, T.iz * .35))); O.cabeca.quaternion.premultiply(qa.setFromEuler(eq.set(-T.ix * .7, 0, -T.iz * .7))); }
    if (maos.length) { A.updateMatrix(); O.peito.updateMatrix(); mP.multiplyMatrices(A.matrix, O.peito.matrix); mi.copy(mP).invert(); qI.copy(A.quaternion).multiply(O.peito.quaternion).invert(); for (const F of maos) { const n = 'mao' + F.l; ligaP(C(n), F.P, 22 * gw, gb * 4 * f, h, corta); ligaR(C(n + 'R'), F.r, 20 * gw, gb * .2 * f, h, corta); roda(C('co' + F.l), vd.copy(F.P).sub(vb.copy(O['braco' + F.l].position).applyMatrix4(mP)).clone(), F.J, 10 * h, corta); const o = O[n], w = dobra(O['braco' + F.l], O['ante' + F.l], o, vb.copy(F.P).applyMatrix4(mi), va.copy(F.J).applyQuaternion(qI)); o.quaternion.copy(w).invert().multiply(qI).multiply(F.r); } }
    // parado a rodar: dá passinhos em vez de escorregar com os dois pés
    const gira = Math.abs(b.vry || 0); T.roda += gira * h; T.passo = (T.passo || 0) + ((!q.mv && !(q.pulo > 0) && !(q.sup > 0) ? lim((gira - .8) / 3) : 0) - (T.passo || 0)) * (1 - Math.exp(-16 * h));
    A.updateMatrix(); mi.copy(A.matrix).invert(); for (const [i, F] of pes.entries()) {
      const c = C('pe' + F.l), y0 = F.P.y; ligaP(c, F.P, (F.raiz ? 26 : 23) * gw, (F.raiz && !q.mv ? Math.min(gl, 2) : gl) * 3.6 * f, h, corta); ligaR(C('peR' + F.l), F.r, 22, gl * .3 * f, h, corta);
      c.piso = Math.min(c.piso ?? y0, y0); F.P.y = Math.max(F.P.y, c.piso); if (!F.raiz) { const anda = Math.hypot(c.o.x, c.o.z); F.P.y += Math.min(6, anda * .28) + 5 * T.passo * Math.max(0, Math.sin(T.roda * 3.6 + i * Math.PI)); } // a mudar de sítio, o pé levanta-se
      const o = O['pe' + F.l]; if (F.raiz) { o.position.copy(F.P).applyMatrix4(mi); o.quaternion.copy(A.quaternion).invert().multiply(F.r); continue; }
      roda(C('jo' + F.l), F.P.clone().sub(vb.copy(O['coxa' + F.l].position).applyMatrix4(A.matrix)), F.J, 10 * h, corta); qI.copy(A.quaternion).invert(); const w = dobra(O['coxa' + F.l], O['canela' + F.l], o, vb.copy(F.P).applyMatrix4(mi), va.copy(F.J).applyQuaternion(qI)); o.quaternion.copy(w).invert().multiply(qI).multiply(F.r);
    }
    if (O.coxaD && !gente) raizes(O, q.t); articula(O, q.t);
  }
  // quando o lobo troca de corpo (evolução), o corpo novo começa na pose do antigo e vai do tamanho antigo para o seu
  function herda(n, b) { const T = b.liga; if (!T) return; const d = n.liga = { ...T, c: {}, sinal: '' }; for (const k in T.c) { const c = T.c[k], o = d.c[k] = {}; for (const i in c) o[i] = c[i]?.clone ? c[i].clone() : c[i]; } n.vry = b.vry; n.torce = b.torce; n.olha = b.olha; n.base = b.base; n.ergue = 0; n.x0 = undefined; n.encolhe = 1; b.updateWorldMatrix(true, true); n.altoDe = va.setFromMatrixPosition(b.O.cabeca.matrixWorld).y; }
  // curva suave que passa por pontos [tempo, valor] sem passar dos extremos (para gestos feitos de várias partes)
  function curva(t, K) {
    const n = K.length - 1; if (t <= K[0][0]) return K[0][1]; if (t >= K[n][0]) return K[n][1]; let i = 0; while (t > K[i + 1][0]) i++; const m = j => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), g = j => { if (j < 1 || j >= n) return 0; const a = m(j - 1), b = m(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = K[i + 1][0] - K[i][0], x = (t - K[i][0]) / h, y = 1 - x; return K[i][1] * y * y * (1 + 2 * x) + K[i + 1][1] * x * x * (3 - 2 * x) + h * (g(i) * x * y * y - g(i + 1) * x * x * y);
  }
  function anima(b, q, dt) {
    pose(b, q, dt); liga(b, q, dt); if (b.kind === 'sombra') { estica(b, q); if (q.funde > 0 || q.sai > 0) funde(b, q); }
    if (b.encolhe > 0) { // a cabeça do corpo novo começa à altura da do antigo, e só depois vai para o seu tamanho
      const alt = () => { b.updateWorldMatrix(true, true); return va.setFromMatrixPosition(b.O.cabeca.matrixWorld).y; }; if (b.altoDe) { b.enc = Math.max(-.45, Math.min(.9, b.altoDe / Math.max(1, alt()) - 1)); b.altoDe = 0; } else b.encolhe = Math.max(0, b.encolhe - dt / .38);
      const k = S(b.encolhe); b.tr.scale.multiplyScalar(1 + b.enc * k); if (!(q.sup > 0)) { b.mat.corClarao.setRGB(1, .97, .84); b.mat.clarao.value = Math.max(b.mat.clarao.value, .85 * k); }
    }
  }
  function pose(b, q, dt) {
    if (b.kind === 'lobo' || b.kind === 'lobis') return animaLobo(b, q, dt);
    if (b.kind === 'arvore') return animaArvore(b, q, dt); if (b.kind === 'sombra') return animaSombra(b, q, dt);
    const O = b.O, t = q.t, mv = q.mv, k = q.atk > 0 ? q.atk : 0, seg = q.segura || 0, fa = q.walk * 1.2, s = Math.sin(fa), resp = Math.sin(t * 2.6), rumo = mv && q.dir !== undefined ? Math.atan2(Math.sin(q.a - q.dir), Math.cos(q.a - q.dir)) : 0;
    b.corre = (b.corre ?? 0) + ((mv ? 1 : 0) - (b.corre ?? 0)) * (1 - Math.exp(-14 * Math.min(dt, 1))); b.mira = (b.mira ?? 0) + (Math.min(1, seg) - (b.mira ?? 0)) * (1 - Math.exp(-12 * Math.min(dt, 1))); const R = b.corre, G = q.segura > 0 || b.mira > .03 ? .35 + .65 * b.mira : 0;
    b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1);
    // corpo: [altura da anca, avanço], inclinações
    let hy = -1.6 + resp * .35 * (1 - R) + R * (Math.cos(fa * 2 + .4) * 4.6 + .6) - G * 2, hz = 0, hx = (1 - R) * Math.sin(t * 1.3) * .8, inc = R * (.19 + Math.sin(fa * 2 + .4) * .05) + G * -.1, ry = R * s * .26, rz = R * Math.cos(fa) * -.085, py = R * -Math.sin(fa - .4) * .5 + G * -.2, px = R * (.09 - Math.cos(fa * 2 - .2) * .045) + resp * .015, cabX = -.05 - R * .2 + G * .06, cabY = (1 - R) * Math.sin(t * .8) * .16 + R * Math.sin(fa - .8) * .1 + G * .2, cabZ = (1 - R) * Math.sin(t * 1.3 + .6) * .04 + .05 + R * Math.cos(fa - .7) * .05;
    // mãos no espaço do peito, com o peito em (0,40,0)
    const bal = Math.sin(fa - .75) * R; let mD = mis(mis([-37, 8 + resp * .6, 12], [-34 - bal * 1.5, 9 + bal * 4, 10 + bal * 12], R), [-37, 30, -8], G), fD = mis(mis([-.75, -.15, .7], [-.55, .3, .85], R), [-.5, .75, .1], G), uD = mis(mis([-.42, 1, .12], [-.28, .8, -.62 + bal * .16], R), [-.15, .75, -.75], G), pD = [-.7, -.6, -.6], livre = false, dupla = null;
    let mE = mis(mis([37, 7 - resp * .6, 13], [33, 6 - bal * 5, 8 - bal * 16], R), [33, 12, 17], G), fE = mis([.7, -.1, .75], [.35, -.3, .95], R), uE = mis([.22, 1, .25], [.3, .9, .4 - bal * .3], R), pE = [.7, -.6, -.6];
    // pés
    const pes = {}; for (const L of [-1, 1]) {
      // passada larga aos saltinhos: cada pé só está um quarto do ciclo no chão; entre um e outro vai o corpo todo no ar
      const a = (((fa / 6.2832 - .08 + (L < 0 ? 0 : .5)) % 1) + 1) % 1, st = .27; let z, y, i; if (a < st) { const m = a / st; z = 23 - 46 * m; i = m < .25 ? -.28 * (1 - m * 4) : m > .5 ? S((m - .5) / .5) * .85 : 0; y = i > 0 ? i * 8 : 0; } else { const m = (a - st) / (1 - st); z = -23 + 46 * S(m) - Math.sin(m * 6.2832) * 5; y = Math.sin(m * Math.PI) ** .85 * 16 + 6.8 * (1 - m) ** 2; i = .85 * (1 - S(m)) + .5 * Math.sin(m * Math.PI) - .28 * S(m); }
      const e = 19 + G * 1.5, X = L * (e - R * 4) + Math.sin(rumo) * z * R; pes[L] = [X, 9 + y * R, -2 + R * (Math.cos(rumo) * z) + G * -L * 5, i * R * Math.cos(rumo), L * -.05 * R];
    }
    { const e = 1 - R * Math.cos(fa * 2 + .1) * -.028; b.tr.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e)); } // cede ao pousar e estica no ar
    let ar = 0, raiva = G * .7;
    if (q.pulinho > 0) { const v = Math.sin(Math.PI * lim(q.pulinho)); inc += .22 * v; hy -= 3 * v; mD[1] += 9 * v; mE[1] += 12 * v; for (const L of [-1, 1]) { pes[L][1] += (L < 0 ? 15 : 9) * v; pes[L][2] += (L < 0 ? 6 : -9) * v; pes[L][3] += (L < 0 ? .1 : .7) * v; } } // saltinho: encolhe as pernas
    if (k > 0) { // martelada: agacha-se, estica-se todo no impulso com o martelo atrás, e fecha-se sobre si no ar até bater no chão. T em segundos; bate aos .40 (BATE em sim.js)
      // a coluna curva-se sempre toda para o mesmo lado (anca e peito juntos), as ancas começam, o peito segue e os braços chegam no fim: é isso que faz um corpo só
      const T = k * .8, V = S(T / .1) * (1 - S((T - .56 + .03 * R) / (.24 - .06 * R))), B = 1 - V, cv = (...K) => curva(T, K), u = lim((T - .13) / .26), tau = T - .4, salta = tau > 0 ? Math.exp(-13 * tau) * Math.sin(Math.min(Math.PI, tau * 26)) : 0;
      ar = 138 * u * (1 - u);
      hy = hy * B + cv([0, 0], [.1, -9.5], [.17, 3], [.27, 5], [.37, 2], [.45, -9.5], [.54, -7.5], [.8, 0]); hz = hz * B + cv([0, 0], [.1, -5], [.18, 3], [.28, -2], [.4, -7], [.55, -6.5], [.8, 0]); hx = hx * B + cv([0, 0], [.12, -2], [.4, 1.5], [.8, 0]);
      inc = inc * B + cv([0, 0], [.1, .42], [.18, -.02], [.27, .36], [.4, .95], [.46, 1], [.56, .85], [.8, 0]); px = px * B + cv([0, 0], [.115, .34], [.205, -.26], [.29, .02], [.41, .52], [.47, .56], [.57, .44], [.8, 0]);
      py = py * B + cv([0, 0], [.2, -.3], [.27, -.28], [.42, .2], [.57, .14], [.8, 0]); ry = ry * B + cv([0, 0], [.18, -.16], [.4, .1], [.8, 0]); rz = rz * B + cv([0, 0], [.2, .06], [.42, -.04], [.8, 0]);
      cabX = cabX * B + cv([0, 0], [.13, -.1], [.24, .04], [.42, -.3], [.57, -.26], [.8, 0]); cabY = cabY * B; cabZ = cabZ * B + cv([0, 0], [.22, -.08], [.42, .05], [.8, 0]); raiva = Math.max(raiva, V);
      const cv3 = (...K) => [1, 2, 3].map(j => curva(T, K.map(q => [q[0], q[j]]))), n3 = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
      // braço do martelo: um arco largo, por fora do capacete. No peito enquanto está no ar (vai com o corpo), no chão quando bate
      const m = S(T / .12) * (1 - S((T - .6) / .2)), g = cv3([0, -37, 8, 12], [.09, -38, 1, 2], [.17, -42, 18, -10], [.25, -41, 34, -9], [.32, -35, 40, 6], [.385, -26, 30, 24], [.43, -20, 12, 28], [.61, -31, 15, 19], [.8, -37, 8, 12]), c = n3(cv3([0, -.38, .9, .1], [.09, -.5, .85, .1], [.17, -.62, .62, -.45], [.25, -.6, .5, -.65], [.32, -.42, .85, .1], [.38, -.2, .5, .85], [.43, 0, 0, 1], [.61, -.3, .9, .3], [.8, -.38, .9, .1]));
      let f = cv3([0, -.7, -.1, .7], [.09, -.6, -.1, .8], [.17, -.35, .45, .85], [.25, -.25, .75, .6], [.32, -.15, .1, 1], [.38, -.1, -.75, .6], [.43, -.05, -1, .1], [.61, -.55, -.25, .75], [.8, -.7, -.1, .7]); { const d = f[0] * c[0] + f[1] * c[1] + f[2] * c[2]; f = n3(f.map((x, i) => x - c[i] * d)); }
      mD = mis(mD, g, m); fD = mis(fD, f, m); uD = mis(uD, c, m); const chao = S((T - .325) / .095) * (1 - S((T - .53) / .15)); if (chao > 0) { livre = true; dupla = [mD, fD, uD, pD, chao]; mD = [-15, 31 + salta * 7, 38]; fD = [0, -1, -.12]; uD = [0, -.12 + salta * .3, 1]; pD = [-1, .3, -.3]; }
      // o outro braço faz o contrário: vai atrás, sobe para dar balanço e abre para trás quando ele bate
      const e = S(T / .1) * (1 - S((T - .56) / .24)); mE = mis(mE, cv3([0, 37, 7, 13], [.1, 34, -1, -3], [.2, 35, 19, 17], [.29, 38, 22, 8], [.42, 38, 12, -12], [.56, 38, 6, -6], [.8, 37, 7, 13]), e); fE = mis(fE, [.85, -.1, .5], e); uE = mis(uE, cv3([0, .22, 1, .25], [.1, .3, .9, .5], [.22, .3, .95, -.1], [.42, .5, .8, .5], [.8, .22, 1, .25]), e);
      for (const L of [-1, 1]) { // os pés empurram até ao fim, encolhem-se debaixo do corpo e caem um à frente do outro; depois voltam ao sítio, um de cada vez
        const Q = T - (L < 0 ? 0 : .012), r = S((T - (L < 0 ? .65 : .57)) / .13), w = 1 - r, c2 = (...K) => curva(Q, K); pes[L] = mis(pes[L], [L * 20, 9, -2, 0, L * -.05], V); const p = pes[L];
        p[1] += ar + c2([0, 0], [.1, 0], [.16, 4], [.27, L < 0 ? 9 : 17], [.345, L < 0 ? 6 : 8], [.392, 0]) + Math.sin(r * Math.PI) * 3; p[2] += (L < 0 ? c2([0, 0], [.12, -1], [.2, -15], [.28, -21], [.35, -15], [.4, -10]) : c2([0, 0], [.12, 0], [.18, -7], [.26, 9], [.33, 17], [.4, 13])) * w; p[0] += L * c2([0, 0], [.13, 0], [.39, 4]) * w; p[3] += (L < 0 ? c2([0, 0], [.09, 0], [.165, .85], [.27, 1.15], [.35, .6], [.41, .34], [.5, .3], [.64, 0]) : c2([0, 0], [.09, 0], [.165, .75], [.25, .3], [.33, -.32], [.395, 0]));
      }
      b.tr.scale.y = 1 + (b.tr.scale.y - 1) * B + cv([0, 0], [.1, -.05], [.18, .07], [.28, .03], [.37, .05], [.44, -.075], [.52, .012], [.6, 0]); b.tr.scale.x = b.tr.scale.z = 1 / Math.sqrt(b.tr.scale.y); // o corpo todo estica no impulso e amassa ao cair
    }
    { const f = q.forca || 0; b.forca = (b.forca ?? 0) + (f - (b.forca ?? 0)) * (1 - Math.exp(-16 * Math.min(dt, 1))); const e = b.forca; O.martelo.scale.setScalar(1 + e * .45 + (e > .97 && q.segura > 0 ? Math.sin(t * 26) * .035 : 0)); } // o martelo incha enquanto se carrega
    let pl = 1, gira = 0;
    if (q.sup > 0 && !k) { // super: atira o mapa num gesto largo, ergue o muro com a mão, e tira outro mapa do bolso com uma volta nos dedos. T em segundos; o mapa sai da mão aos .16 (LARGA em sim.js)
      const T = q.sup * 1.35, V = S(T / .08) * (1 - S((T - 1.1) / .25)), B = 1 - V, cv = (...K) => curva(T, K), cv3 = (...K) => [1, 2, 3].map(j => curva(T, K.map(q => [q[0], q[j]]))), P0 = 1 - R;
      hy = hy * (1 - V * P0) + P0 * cv([0, 0], [.09, -5], [.17, -2], [.3, -6.5], [.62, 1], [.72, 1], [.92, -4], [1.1, 1], [1.35, 0]); hz = hz * B + cv([0, 0], [.09, -5], [.18, 5], [.3, 6], [.62, -2], [.92, 0], [1.35, 0]); hx = hx * B + cv([0, 0], [.09, 2.5], [.2, -2], [.6, 0], [.92, -3.5], [1.12, 0], [1.35, 0]);
      inc = inc * B + cv([0, 0], [.09, -.08], [.18, .22], [.3, .32], [.6, -.06], [.72, -.08], [.92, .14], [1.12, -.03], [1.35, 0]); px = px * B + cv([0, 0], [.1, -.12], [.19, .14], [.31, .3], [.62, -.18], [.73, -.2], [.93, .18], [1.13, -.08], [1.35, 0]);
      py = py * B + cv([0, 0], [.1, .55], [.19, -.3], [.27, -.45], [.62, .02], [.74, .04], [.92, .3], [1.1, .04], [1.35, 0]); ry = ry * B + cv([0, 0], [.08, .3], [.17, -.18], [.27, -.24], [.62, 0], [.92, .12], [1.35, 0]); rz = rz * B + cv([0, 0], [.09, .06], [.2, -.05], [.62, 0], [.92, -.13], [1.12, .02], [1.35, 0]);
      cabX = cabX * B + cv([0, 0], [.3, -.12], [.62, -.12], [.76, -.1], [.92, .24], [1.0, .2], [1.13, -.1], [1.35, 0]); cabY = cabY * B + cv([0, 0], [.76, 0], [.92, .42], [1.0, .4], [1.15, .1], [1.35, 0]); cabZ = cabZ * B + cv([0, 0], [.76, 0], [.94, -.08], [1.14, .07], [1.35, 0]); raiva = Math.max(raiva, S(T / .1) * (1 - S((T - .75) / .2)));
      mE = mis(mE, cv3([0, 37, 7, 13], [.1, 40, 20, -11], [.16, 36, 21, 14], [.22, 22, 17, 25], [.33, 24, 3, 24], [.5, 32, 20, 22], [.64, 32, 36, 11], [.74, 33, 36, 9], [.92, 33, -8, 7], [.98, 33, -8, 7], [1.1, 39, 13, 13], [1.2, 38, 14, 15], [1.35, 37, 7, 13]), V);
      const n3 = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, c = n3(cv3([0, .22, 1, .25], [.1, .1, .95, .3], [.18, .5, .85, 0], [.33, .8, .5, .3], [.64, .85, .2, -.5], [.74, .85, .2, -.5], [.92, .45, .2, .9], [1.1, .25, 1, .2], [1.35, .22, 1, .25])); let f = cv3([0, .7, -.1, .75], [.1, .7, .3, -.65], [.17, .4, .1, 1], [.24, -.25, 0, 1], [.33, 0, -.35, 1], [.5, .1, .4, .9], [.64, .25, 1, .2], [.74, .25, 1, .15], [.92, -.15, -1, .15], [.98, -.15, -1, .15], [1.1, .6, .1, .8], [1.35, .7, -.1, .75]); { const d = f[0] * c[0] + f[1] * c[1] + f[2] * c[2]; f = n3(f.map((x, i) => x - c[i] * d)); }
      fE = mis(fE, f, V); uE = mis(uE, c, V); mD = mis(mD, cv3([0, -37, 8, 12], [.1, -35, 6, 17], [.22, -38, 5, 0], [.33, -38, 4, 0], [.62, -38, 6, 7], [.92, -37, 9, 12], [1.35, -37, 8, 12]), V);
      { const p = pes[-1], v = S((T - .1) / .1) * (1 - S((T - .74) / .16)) * P0; p[2] += 12 * v; p[1] += (Math.sin(lim((T - .08) / .13) * Math.PI) * 5 + Math.sin(lim((T - .74) / .16) * Math.PI) * 4) * P0; const e = pes[1]; e[3] += .35 * S((T - .14) / .08) * (1 - S((T - .5) / .15)) * P0; e[1] += 2.5 * S((T - .14) / .08) * (1 - S((T - .5) / .15)) * P0; } // passo em frente a atirar; o calcanhar de trás levanta-se
      pl = T < .16 ? 1 : T < .95 ? .01 : .3 + .7 * S((T - .95) / .11) + Math.sin(lim((T - .95) / .3) * Math.PI) * .12; gira = 6.2832 * S((T - 1.0) / .27);
    }
    O.planta.scale.setScalar(pl);
    if (q.festa) { const h = Math.abs(Math.sin(t * 5.2)), g = Math.sin(t * 10.4); ar = h * 17; hy = -4 + h * 4; inc = -.08; px = -.1; cabX = -.2; cabZ = Math.sin(t * 5.2) * .14; rz = Math.sin(t * 5.2) * .08; mD = [-31, 41 + g * 2, 4]; fD = [-.35, 1, .2]; uD = [-.75, .75, .1 + g * .2]; mE = [31, 41 - g * 2, 4]; fE = [.35, 1, .2]; uE = [.75, .75, .1]; for (const L of [-1, 1]) { const p = pes[L]; p[1] = 9 + ar + h * 3; p[2] = -2 - h * 6 * L; p[3] = h * .6; } }
    if (q.triste) { inc = .16; px = .22; cabX = .34; cabY = Math.sin(t * 1.4) * .22; mD = [-28, -5, 10]; fD = [-.2, -1, .25]; uD = [-.1, -.35, 1]; mE = [28, -5, 10]; fE = [.2, -1, .25]; uE = [.1, -.2, 1]; hy = -3; }
    if (q.hurt > 0 && !k) { const h = Math.min(1, q.hurt / .15); inc -= h * .22; hy -= h * 3; cabX -= h * .2; hz -= h * 4; }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .35; for (const L of [-1, 1]) { pes[L][1] += v * 46 + v * 5; pes[L][3] += v * .5; } }
    // aplica
    const A = O.anca, P = O.peito, C = O.cabeca; A.position.set(hx, 28 + hy + ar, hz); A.rotation.set(inc, ry - (b.torce || 0) * .35, rz); P.rotation.set(px, py - (b.torce || 0) * .65, -rz * 1.5); const sq = 1 + (1 - R) * resp * .012; P.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); rel(A); rel(P, A);
    if (dupla) { // o martelo passa do peito para o chão (e volta) sem corte: mistura as duas posições no espaço do corpo
      const e = P.rel, w = dupla[4], d3 = a => new V3(...a).normalize().transformDirection(e).toArray(); mD = mis(new V3(...dupla[0]).applyMatrix4(e).toArray(), mD, w); fD = mis(d3(dupla[1]), fD, w); uD = mis(d3(dupla[2]), uD, w); pD = mis(d3(dupla[3]), pD, w); }
    mao(O, -1, mD, fD, uD, pD, livre); mao(O, 1, mE, fE, uE, pE, false); for (const L of [-1, 1]) pe(O, L, ...pes[L]);
    C.rotation.set(cabX - inc * .75 - px * .8 - (q.cima ? .46 : 0), cabY - py * .85 - (b.olha || 0), cabZ - rz * .5, 'YXZ'); C.position.y = C.p0.y + 1.5;
    // capacete, bolsas e orelhas ficam para trás e balançam
    const m = b.mola, y = A.position.y, d = Math.min(dt, .05); if (m.ant === null || dt > .2) { m.y = m.v = 0; } else { m.v += ((m.ant - y) * 9 - m.y * 420 * d - m.v * 13 * d); m.y += m.v * d; } m.ant = y; const o = Math.max(-1.2, Math.min(4.5, m.y * 1.4)); O.capacete.position.y = O.capacete.p0.y + 1 + Math.max(0, o); O.capacete.rotation.set(-.1 - o * .018, 0, 0); O.bolsaD.rotation.set(-o * .09 - R * bal * .16, 0, o * -.05); O.bolsaE.rotation.set(-o * .09 + R * bal * .16, 0, o * .05); O.planta.rotation.set(0, 0, -o * .02 - gira);
    if (q.toing > 0) { const v = 1 - q.toing / .6; O.capacete.position.y += Math.sin(Math.min(1, v * 1.25) * Math.PI) * 34; O.capacete.rotation.y = S(v * 1.25) * 6.2832; O.capacete.rotation.z = Math.sin(v * 9) * .25 * (1 - v); O.cabeca.scale.set(1 + Math.sin(v * 22) * .1 * (1 - v), 1 - Math.sin(v * 22) * .12 * (1 - v), 1); } else O.cabeca.scale.set(1, 1, 1);
    // cara: pisca, franze, mostra os dentes
    const pisca = q.triste ? .7 : (t % 3.4) < .12 ? 1 : 0; for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1, e = O['palp' + l]; e.scale.setScalar(Math.max(.01, pisca)); O['sob' + l].position.y = O['sob' + l].p0.y - raiva * 1.6 + (q.festa ? 3.4 : 0); O['sob' + l].rotation.z = L * ((q.festa ? -.42 : 0) + (q.triste ? -.75 : 0) + raiva * .1); } O.boca.scale.set(1 + raiva * .2, 1 + raiva * .35 + (q.festa ? .3 : 0), 1);
    levou(b, q);
  }
  // luz de um sítio: multiplica a parte clara e a sombra, e muda de onde vem a luz. Sem nada, volta à luz normal
  const luz = (clara, escura, dir) => { clara ? uAc.value.set(...clara) : uAc.value.set(1, 1, 1); escura ? uAe.value.set(...escura) : uAe.value.set(1, 1, 1); dir ? LUZ.set(...dir).normalize() : LUZ.copy(LUZ0); };
  return { kit: { mao, pe, rel, raizes, articula }, luz, cria, anima, EMERGE, herda, carrega: Promise.resolve(), tem: k => !!ESC[k] };
})();
