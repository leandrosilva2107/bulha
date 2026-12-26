// Personagens esculpidas em 3D: uma malha com pele, esqueleto e movimento por cinemática inversa (dados em obras.js e lobo.js)
const Figura = (() => {
  const b64 = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
  const LIN = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color(`rgb(${i},${i},${i})`).r), geos = {}, bases = {}, ESC = { obras: ESC_OBRAS, lobo: ESC_LOBO, lobis: ESC_LOBIS, arvore: ESC_ARVORE };
  function geometria(kind, tint) {
    const key = kind + tint; if (geos[key]) return geos[key]; const E = ESC[kind]; let base = bases[kind];
    if (!base) {
      base = bases[kind] = new THREE.BufferGeometry(); const N = b64(E.n, Int8Array), n = N.length / 4, no = new Float32Array(n * 3), sn = new Float32Array(n * 3), A = (k, a, d, z) => base.setAttribute(k, new THREE.BufferAttribute(a, d, z));
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { no[i * 3 + k] = N[i * 4 + k] / 127; sn[i * 3 + k] = no[i * 3 + k] * N[i * 4 + 3] / 100; }
      A('position', Float32Array.from(b64(E.p, Int16Array), k => k / 200), 3); A('normal', no, 3); A('sn', sn, 3); A('skinIndex', b64(E.j, Uint8Array), 4); A('skinWeight', b64(E.w, Uint8Array), 4, true); base.setIndex(new THREE.BufferAttribute(b64(E.i, Uint16Array), 1));
    }
    const g = geos[key] = new THREE.BufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index);
    const C = b64(E.c, Uint8Array), O = b64(E.o, Uint8Array), n = O.length, cor = new Float32Array(n * 3), mt = new Float32Array(n * 2), T = tint ? new THREE.Color(PAL[kind === 'lobis' ? 'lobo' : kind][tint][2]) : null;
    for (let i = 0; i < n; i++) { let r = LIN[C[i * 4]], v = LIN[C[i * 4 + 1]], a = LIN[C[i * 4 + 2]]; if (T && i >= E.cap[0] && i < E.cap[1]) { const l = .55 + .45 * Math.min(1, (v - .3) / .28); r = T.r * l; v = T.g * l; a = T.b * l; } cor.set([r, v, a], i * 3); mt[i * 2] = C[i * 4 + 3] / 255; mt[i * 2 + 1] = O[i] / 255; }
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.setAttribute('mt', new THREE.BufferAttribute(mt, 2)); return g;
  }
  // clarão de quem leva: coral na personagem de quem joga, branco leve nas outras; apaga-se depressa
  const levou = (b, q) => { b.mat.clarao.value = q.hurt > 0 ? Math.min(1, q.hurt / .15) * (q.eu ? .62 : .42) : 0; if (q.eu) b.mat.corClarao.setRGB(1, .36, .27); else b.mat.corClarao.setRGB(1, 1, 1); };
  // luz calculada ponto a ponto: luz quente, sombra fria, brilho e recorte. Muda quando o boneco se vira
  const LUZ = new V3(-.42, .72, .55).normalize();
  function material() {
    const m = zonar(new THREE.MeshBasicMaterial({ vertexColors: true })), z = m.onBeforeCompile, f = { value: 0 }, fc = { value: new THREE.Color(1, 1, 1) };
    m.onBeforeCompile = s => { z(s); s.uniforms.uF = f; s.uniforms.uC = fc; s.uniforms.uL = { value: LUZ };
      s.vertexShader = 'attribute vec2 mt; varying vec2 vMt; varying vec3 vN, vP;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvMt = mt; vN = transformedNormal; vP = mvPosition.xyz;');
      s.fragmentShader = 'uniform float uF; uniform vec3 uL, uC; varying vec2 vMt; varying vec3 vN, vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 n = normalize(vN), l = normalize((viewMatrix * vec4(uL, 0.)).xyz), e = normalize(-vP), cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); vec3 c = diffuseColor.rgb;
          float d = dot(n, l), ao = smoothstep(.02, .7, vMt.y), t = smoothstep(-.12, .3, d - (1. - ao) * .55), a = smoothstep(.5, .95, d) * ao;
          vec3 sombra = c * mix(vec3(.36, .27, .46), vec3(.52, .44, .64), .5 + .5 * dot(n, cima));
          vec3 r = mix(sombra, c, t) * mix(vec3(.62, .52, .68), vec3(1.), ao); r += c * a * .2;
          float b = max(0., dot(n, normalize(l + e))); r += mix(c, vec3(1.), .55) * vMt.x * (smoothstep(.93, .97, b) * .32 + pow(b, 14.) * .1) * ao;
          float k = pow(1. - max(0., dot(n, e)), 2.6) * smoothstep(-.1, .8, dot(n, cima)); r += (c * .7 + vec3(.05, .07, .13)) * k * .75 * ao; diffuseColor.rgb = r; }`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uC, uF);'); };
    m.customProgramCacheKey = () => 'esc'; m.clarao = f; m.corClarao = fc.value; return m;
  }
  // contorno um pouco recuado, para não furar a peça do lado
  const TRACO = zonar(new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }), 1.5), zt = TRACO.onBeforeCompile; TRACO.onBeforeCompile = s => { zt(s); s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 rc = projectionMatrix * vec4(mvPosition.xyz - vec3(0., 0., 2.4), 1.); gl_Position.z = rc.z / rc.w * gl_Position.w;'); }; TRACO.customProgramCacheKey = () => 'traco';
  function cria(kind, tint, cinto) {
    const E = ESC[kind], b = new THREE.Group(), giro = new THREE.Group(), tr = new THREE.Group(), O = {}, L = []; b.add(giro); giro.add(tr); const mat = material();
    for (const [n, pai, x, y, z] of E.ossos) { const o = O[n] = new THREE.Bone(); o.at = new V3(x, y, z); if (pai >= 0) { o.position.copy(o.at).sub(L[pai].at); L[pai].add(o); } else { o.position.copy(o.at); tr.add(o); } o.p0 = o.position.clone(); L.push(o); }
    tr.updateMatrixWorld(true); const esq = new THREE.Skeleton(L), g = geometria(kind, tint); // o esqueleto nasce na origem
    for (const m of [mat, TRACO]) { const s = new THREE.SkinnedMesh(g, m); s.frustumCulled = false; s.castShadow = m === mat; tr.add(s); s.bind(esq, new THREE.Matrix4()); }
    if (cinto) { const c = malha(fitaCinto(cinto)); c.position.y = 11; if (kind !== 'obras') { c.scale.setScalar(kind === 'lobis' ? .66 : kind === 'arvore' ? .7 : .58); c.position.y = kind === 'arvore' ? 9 : 5; } O.anca.add(c); }
    return Object.assign(b, { giro, tr, O, mat, kind, M: kind === 'lobis' ? { cab: 86, esc: 1.3 } : kind === 'lobo' ? { cab: 86, esc: .98 } : kind === 'arvore' ? { cab: 62, esc: 1, mag: .85 } : { cab: 74, esc: .9, mag: .86 }, fig: true, ry: 0, mola: { y: 0, v: 0, ant: null }, br: [] });
  }
  const fitas = {}, fitaCinto = cor => fitas[cor] ||= new Obra().add(new THREE.TorusGeometry(27.6, 2, 8, 36), cor, 0, 0, 0, { r: [1.5708, 0, 0], s: [1, .82, 1.7], ao: 0 }).add(ovo(8, 7.5, 5), cor, 12, 0, 22, { ao: 0 }).add(ovo(5, 14, 3), cor, 9, -7, 23, { r: [0, 0, -.35], ao: 0 }).add(ovo(5, 14, 3), cor, 15, -7, 22.5, { r: [0, 0, .35], ao: 0 }).geo();

  /* ---------- movimento ---------- */
  const lim = k => Math.max(0, Math.min(1, k)), S = k => { k = lim(k); return k * k * (3 - 2 * k); }, sai = k => 1 - (1 - lim(k)) ** 3, mis = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const v1 = new V3(), v2 = new V3(), v3 = new V3(), dir = new V3(), per = new V3(), cot = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), mm = new THREE.Matrix4(), mi = new THREE.Matrix4(), I = new V3();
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
  function pe(O, L, x, y, z, inc, vira) { // x,y,z do tornozelo no espaço do corpo
    const l = L < 0 ? 'D' : 'E', A = O.anca; mi.copy(A.rel).invert(); v3.set(x, y, z).applyMatrix4(mi); const w = dobra(O['coxa' + l], O['canela' + l], O['pe' + l], v3, I.set(L * .35, 0, 1)); q3.setFromEuler(new THREE.Euler(inc, vira, 0, 'YXZ')); O['pe' + l].quaternion.copy(w).invert().multiply(q1.setFromRotationMatrix(mi)).multiply(q3);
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
      const u = q.sup, er = S(u / .16) * (1 - S((u - .18) / .1)), cr = S((u - .18) / .1), fim = S((u - .8) / .2), V = 1 - fim, tr = cr * V * Math.sin(u * 70) * .035;
      hy += (er * 3 - cr * 11) * V; inc += (-er * .22 + cr * .4) * V; hz += cr * 5 * V; rD = rD * fim + (-er * .95 + cr * .75) * V + tr; rE = rE * fim + (er * .95 - cr * .75) * V - tr; fD = fD * fim + cr * .7 * V; fE = fE * fim - cr * .7 * V; cima -= cr * .3 * V; tor *= fim; rz = rz * fim + tr;
    }
    if (q.festa) { const h = Math.abs(Math.sin(t * 5)); ar = h * 15; rz = Math.sin(t * 5) * .16; hy = -2 + h * 3; rD = -.75 + Math.sin(t * 10) * .18; rE = .75 - Math.sin(t * 10) * .18; }
    if (q.triste) { inc = .2; rD = .5; rE = -.5; hy = -2; cima = .25; }
    if (q.hurt > 0) { const h = Math.min(1, q.hurt / .15); inc -= h * .22; hz -= h * 4; tor += h * .12 * Math.sin(t * 60); }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .3; }
    const A = O.anca; A.position.set(ladoX, A0.y + hy + ar, hz); A.rotation.set(inc * .5, tor * .3 + quad - (b.torce || 0) * .35, rz * .6); O.peito.rotation.set(inc * .4, tor * .4 - quad * .85 - (b.torce || 0) * .65, rz * .3);
    // mola: a copa e a cabeça atrasam-se em relação ao corpo
    const m = b.mola, d = Math.min(dt, .05), al = rz * 60 + tor * 30, ax = inc * 60 + hz; if (m.ant === null || dt > .2) { m.y = m.v = m.x = m.w = 0; } else { m.v += (m.ant - al) * 7 - m.y * 150 * d - m.v * 9 * d; m.y += m.v * d; m.w += (m.antx - ax) * 7 - m.x * 150 * d - m.w * 9 * d; m.x += m.w * d; } m.ant = al; m.antx = ax; const oz = Math.max(-9, Math.min(9, m.y)) * .022, ox = Math.max(-9, Math.min(9, m.x)) * .022;
    O.cabeca.rotation.set(-inc * .55 - (q.cima ? .5 : 0) + cima + ox * .6, tor * .2 + P0 * Math.sin(t * .7) * .07 - (b.olha || 0), -rz * .55 + oz * .7); O.copa.rotation.set(ox, 0, oz + Math.sin(t * 1.5) * .025); O.folhaT.rotation.set(ox * 2 + Math.sin(t * 2.3) * .06, 0, oz * 3 + Math.sin(t * 1.7) * .09);
    O.bracoD.rotation.set(0, fD * .7, rD + oz * .8); O.anteD.rotation.set(0, fD * .5 + dD, rD * .8 + oz); O.bracoE.rotation.set(0, fE * .7, rE + oz * .8); O.anteE.rotation.set(0, fE * .5 + dE, rE * .8 + oz);
    // cada raiz fica no sítio do chão onde pousou, faça o corpo o que fizer
    A.updateMatrix(); mi.copy(A.matrix).invert(); for (const F of W.pes) { const o = F.o; o.position.set(F.lx, A0.y + o.p0.y + F.y + ar, F.lz).applyMatrix4(mi); q3.setFromEuler(new THREE.Euler(F.inc * F.dz, F.ly, -F.inc * F.dx, 'YXZ')); o.quaternion.copy(A.quaternion).invert().multiply(q3); }
    // casca grossa: as placas saem de dentro do tronco, uma a seguir à outra
    ['cascaA', 'cascaB', 'cascaC'].forEach((n, i) => { const o = O[n], k = lim(((q.casca || 0) - i * .28) / .4), p = b['k' + i] = chega(b['k' + i] ?? 0, k, k ? 9 : 40), e = p < .03 ? .001 : .72 + .28 * S(p) + Math.sin(S(p) * 3.14) * .05; o.scale.set(e, p < .03 ? .001 : .8 + .2 * S(p), e); });
    // fruta: nasce pequena, cresce e dá um saltinho quando fica madura
    const fr = q.fruta || [1, 1, 1], an = b.fr ||= fr.slice(), pu = b.pu ||= [0, 0, 0]; ['maca', 'laranja', 'pera'].forEach((n, i) => { const f = fr[i], o = O[n]; if (f >= 1 && an[i] < 1) pu[i] = 1; an[i] = f; pu[i] = Math.max(0, pu[i] - dm * 2.6); o.scale.setScalar(f <= .02 ? .001 : f >= 1 ? 1 + Math.sin(pu[i] * 9.4) * .28 * pu[i] : .12 + .62 * S(f)); o.rotation.set(-inc + ox * 2, 0, Math.sin(t * 2 + i * 2) * .07 + oz * 3 - rz); });
    // olhos sonolentos: pisca devagar, abre-os um pouco quando aponta
    const c = t % 4.1, pis = q.triste ? .45 : c < .22 ? Math.abs(c - .11) / .11 : 1, ab = Math.max(.06, pis) * (1 + .22 * Math.max(G, k > 0 ? 1 : 0)); O.olhoD.scale.set(1, ab, 1); O.olhoE.scale.set(1, ab, 1);
    levou(b, q);
  }
  // lobo: parado de braços caídos e mal-disposto; corre inclinado, com as garras para trás; arranha com uma mão de cada vez
  function animaLobo(b, q, dt) {
    const O = b.O, t = q.t, k = q.atk > 0 ? q.atk : 0, fa = q.walk * 1.3, s = Math.sin(fa), resp = Math.sin(t * 2.4), dm = Math.min(dt, 1), rumo = q.mv && q.dir !== undefined ? Math.atan2(Math.sin(q.a - q.dir), Math.cos(q.a - q.dir)) : 0, L0 = q.lado || -1;
    b.corre = (b.corre ?? 0) + ((q.mv ? 1 : 0) - (b.corre ?? 0)) * (1 - Math.exp(-14 * dm)); b.mira = (b.mira ?? 0) + ((q.segura > 0 ? 1 : 0) - (b.mira ?? 0)) * (1 - Math.exp(-14 * dm)); const R = b.corre, P0 = 1 - R, G = b.mira;
    b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1);
    const curva = Math.max(-1, Math.min(1, Math.atan2(Math.sin(b.ry - (b.ry0 ?? b.ry)), Math.cos(b.ry - (b.ry0 ?? b.ry))) / Math.max(dt, .008) / 9)); b.ry0 = b.ry; b.vira = (b.vira ?? 0) + (curva - (b.vira ?? 0)) * (1 - Math.exp(-10 * dm)); const on = f => Math.sin(fa - f) * R; // on(f): a mesma passada, com atraso, para o corpo ondular da anca até às garras
    let hy = P0 * (-3.4 + resp * .5) + R * (Math.cos(fa * 2 + .9) * 2.4 - 9.5) - G * 3, hz = 0, hx = P0 * Math.sin(t * 1.1) * 1.4 + on(0) * -2.2, inc = P0 * .12 + R * .56 + G * .1, ry = on(0) * .24, rz = P0 * (.03 + Math.sin(t * 1.1) * .025) + Math.cos(fa) * R * -.08 - b.vira * .3 * R, px = P0 * .06 + R * (.2 + Math.sin(fa * 2 + .4) * .05) + G * .1 + resp * .02, py = on(.55) * -.5, cabX = -.06 * P0 - R * .04, cabY = P0 * Math.sin(t * .7) * .24 + R * (Math.sin(t * 1.9) * .14 + b.vira * .25), cabZ = P0 * (.07 + Math.sin(t * 1.1 + .6) * .05) + on(.9) * .07, ar = 0, raiva = Math.max(G * .8, 0), dobraD = [-1, 1].map(L => .45 + P0 * Math.sin(t * 2.3 + L) * .16 + on(1.5) * L * .28);
    const mao0 = L => { const w = L * Math.sin(fa - .7), w2 = L * Math.sin(fa - 1.25); let m = mis([L * 24.5, -1 + resp * .7, 9], [L * 22.5, 0 - w * 9 + Math.abs(w) * 2, 13 - w * 11], R), f = mis([L * .3, -1, .45], [L * .12, -.75 - w2 * .4, .66 - w2 * .55], R), u = mis([L, .3, -.1], [L * .85, .35, .45], R); m = mis(m, [L * 25, 6, 13], G); f = mis(f, [L * .15, .1, 1], G); u = mis(u, [L * .5, 1, -.1], G); return [m, f, u, [L * .7, -.2, -1]]; }, M = { '-1': mao0(-1), 1: mao0(1) };
    const pes = {}; for (const L of [-1, 1]) {
      const a = (((fa / 6.2832 + (L < 0 ? 0 : .5)) % 1) + 1) % 1, st = .37; let z, y, i; if (a < st) { const m = a / st; z = 24 - 46 * m; i = m < .3 ? -.22 * (1 - m / .3) : S((m - .4) / .6) * .85; y = i > 0 ? i * 9 : 0; } else { const m = (a - st) / (1 - st); z = -22 + 46 * S(m) + Math.sin(m * 6.283) * -3; y = Math.sin(m * Math.PI) * 13 + 7.6 * (1 - S(m * 1.6)); i = .85 * (1 - S(m * 1.25)) + .45 * Math.sin(m * Math.PI) - .22 * S(m); }
      pes[L] = [L * (14.5 - R * 6 + G * 2 + (k ? 2 : 0)) + Math.sin(rumo) * z * R, 9 + y * R, -2 + R * Math.cos(rumo) * z - G * L * 5, i * R * Math.cos(rumo), L * .12 * (1 - R)];
    }
    // GALOPE: a direito corre a quatro patas, como um lobo. Ordem das patas: trás, trás, voo esticado, frente, frente, voo encolhido. A espinha dobra e estica
    b.gal = (b.gal ?? 0) + ((q.mv ? S((Math.cos(rumo) - .35) / .4) : 0) * (1 - G * .85) * (1 - S(Math.abs(b.torce || 0) / .7)) - (b.gal ?? 0)) * (1 - Math.exp(-11 * dm)); const Q = b.gal, u = fa / 6.2832, ci = (f, p) => Math.cos((u * f - p) * 6.2832), vai = .86 + .1 * Math.sin(u * 2.31) + .04 * Math.sin(u * 5.17), est = ci(1, .38), patas = {}, mq = {};
    if (Q > .001) {
      const pata = (a, st, za, zb, alt) => { a = ((a % 1) + 1) % 1; if (a < st) return [za + (zb - za) * a / st, 0, a / st, 0]; const m = (a - st) / (1 - st); return [zb + (za - zb) * S(m * 1.06) - Math.sin(m * 6.283) * 7, Math.sin(Math.PI * m ** .8) * alt, 1, m]; };
      hy = hy * (1 - Q) + Q * (-13 + 4.6 * vai * ci(2, .4) - 1.5); hz += Q * (-19 + 3.5 * ci(1, .3)); hx = hx * (1 - Q) + Q * ci(1, .1) * 1.6;
      inc = inc * (1 - Q) + Q * (1.02 + .15 * est * vai + .13 * ci(1, .64)); px = px * (1 - Q) + Q * (.12 - .38 * est * vai); ry = ry * (1 - Q) + Q * .1 * ci(1, .15); py = py * (1 - Q) - Q * .16 * ci(1, .5); rz = rz * (1 - Q) + Q * (.07 * ci(1, .05) - b.vira * .42);
      cabX = cabX * (1 - Q) + Q * (-.1 + .07 * ci(1, .72)); cabZ = cabZ * (1 - Q) - Q * b.vira * .2;
      for (const L of [-1, 1]) {
        const t0 = L < 0 ? 0 : .11, [z, y, s0, m] = pata(u - t0, .27, 16 + L * 3, -30, 16 * vai), i = L > 0 ? 1 : 0;
        patas[L] = [L * (13 + (m ? Math.sin(m * Math.PI) * 4 : 0)), 9 + y, z - 6, m ? 1.15 * (1 - S(m * 1.5)) - .3 * Math.sin(m * 3.1416) * S(m * 2 - .6) : S((s0 - .45) / .55) * 1.15, L * .1];
        if (!m) patas[L][1] += S((s0 - .45) / .55) * 9;
        const [fz, fy, f0, n] = pata(u - (L < 0 ? .47 : .59), .27, 62 + L * 4, 20, 20 * vai), dob = n ? Math.sin(Math.PI * n ** .7) : S((f0 - .7) / .3) * .4;
        mq[L] = [[L * (15 + dob * 5), 9.5 + fy + dob * 2, fz], [L * .1, -.25 - dob * 1.5, 1 - dob * 1.2], [L, .15, 0], [L * .8, .5, -1]]; dobraD[i] = mis([dobraD[i]], [.2 + dob * .7], Q)[0];
      }
      for (const L of [-1, 1]) pes[L] = mis(pes[L], patas[L], Q);
    }
    if (k > 0) { // puxa a mão atrás, rasga em meia-lua à frente e recolhe
      const L = L0, i = L > 0 ? 1 : 0; const puxa = S(k / .2), v = lim((k - .2) / .32), corte = 1 - (1 - v) ** 2.4, fim = S((k - .66) / .34), V = puxa * (1 - fim), ergue = Q * V, th = 1.75 - 2.75 * corte;
      inc -= ergue * .5; hy += ergue * 7; hz += ergue * 9; b.solta = V;
      hz += (-4 * (1 - corte) + 10 * corte) * V; hy -= (2 + 3 * corte) * V; inc += (.02 + .2 * corte) * V; py = py * (1 - V) + L * (.75 - 1.5 * corte) * V; cabY = cabY * (1 - V) - L * (.35 - .6 * corte) * V; cabX -= .1 * V; raiva = Math.max(raiva, V); hx += -L * 3 * corte * V;
      const m = [L * (6 + Math.sin(th) * 24), 14 + Math.sin(v * Math.PI) * 3 + (1 - corte) * 7, 3 + Math.cos(th) * 23], A = M[L]; A[0] = mis(A[0], m, V); A[1] = mis(A[1], [L * Math.sin(th), -.12, Math.cos(th)], V); A[2] = mis(A[2], [L * Math.cos(th), .3, -Math.sin(th)], V); A[3] = [L, .35, -.5]; dobraD[i] = .45 - .35 * V * (1 - corte) + .25 * V * corte;
      const o = M[-L]; o[0] = mis(o[0], [-L * 26, 2, -9], V * .8); o[1] = mis(o[1], [-L * .6, -.8, -.3], V * .8); pes[L][2] += 9 * corte * V; pes[-L][2] -= 6 * V;
    }
    if (q.festa) { const h = Math.abs(Math.sin(t * 5)); ar = h * 20; hy = -3 + h * 4; inc = -.1; px = -.22; cabX = -.42; cabY = Math.sin(t * 2.5) * .2; cabZ = 0; rz = Math.sin(t * 5) * .07; raiva = 0; for (const L of [-1, 1]) { M[L] = [[L * 27, 32 + Math.sin(t * 10) * 2, 5], [L * .35, 1, .25], [L * .3, .2, -1], [L, 0, -.3]]; pes[L][1] = 9 + ar + h * 2; pes[L][2] = -2 - h * 6 * L; pes[L][3] = h * .5; } dobraD = [.15 + .5 * h, .15 + .5 * h]; }
    if (q.triste) { inc = .14; px = .3; cabX = .4; cabY = Math.sin(t * 1.4) * .2; cabZ = 0; hy = -3; for (const L of [-1, 1]) M[L] = [[L * 19, -9, 9], [L * .05, -1, .2], [L, 0, 0], [L * .5, -.2, -1]]; }
    if (q.hurt > 0 && !k) { const h = Math.min(1, q.hurt / .15); inc -= h * .25; hy -= h * 3; cabX -= h * .25; hz -= h * 4; }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .35; for (const L of [-1, 1]) { pes[L][1] += v * 51; pes[L][3] += v * .5; } }
    // LOBISOMEM: postura curvada, braços abertos, respira fundo; queixo que abre
    const FE = b.kind === 'lobis', solto = q.pulo > 0 || q.morde > 0 || q.sup > 0; let boca = .1 + (FE ? resp * .05 + Q * .12 * (1 + est) : 0) + raiva * .15, pula = 1, dente = 0;
    if (FE && !solto && !k) { const V = 1 - Q; inc += V * .2; hy -= V * 3; cabX -= V * .08; for (const L of [-1, 1]) { const m = M[L]; m[0] = mis(m[0], [L * (33 + resp), -4 + resp * 1.4, 15], V); m[1] = mis(m[1], [L * .1, -1, .5], V); pes[L][0] += L * 4 * V; } }
    if (q.sup > 0) { // transformação: encolhe-se a tremer, rebenta maior e uiva à lua
      const u = q.sup, enc = S(u / .3) * (1 - S((u - .42) / .12)), uiva = S((u - .46) / .16) * (1 - S((u - .88) / .12)), tr = Math.sin(t * 95) * enc * 1.8, inch = FE ? .72 + .28 * S((u - .45) / .1) + .14 * Math.sin(lim((u - .45) / .25) * Math.PI) : 1 + enc * .1; pula = inch;
      hy = -11 * enc - 3; hx = tr; hz = 0; ry = 0; rz = tr * .02; py = 0; inc = .75 * enc - .3 * uiva; px = .35 * enc - .3 * uiva; cabX = .35 * enc - .75 * uiva; cabY = 0; cabZ = tr * .03; raiva = 1; boca = .1 + .75 * uiva;
      for (const L of [-1, 1]) { M[L] = [mis(mis([L * 24, -2, 8], [L * 9, 2, 15], enc), [L * 40, 12 + tr, 4], uiva), mis([L * .1, -1, .4], [L * .8, .1, .5], uiva), mis([L, .3, 0], [0, 1, -.2], uiva), [L * .8, -.2, -1]]; pes[L] = [L * 18, 9, -2 + L * 2, 0, L * .2]; dobraD[L > 0 ? 1 : 0] = .7 - .6 * uiva; }
      b.mat.sup = Math.max(0, 1 - Math.abs(u - .46) / .09);
    }
    if (q.pulo > 0) { // salto: arma os braços atrás da cabeça lá em cima, suspenso, e cai a pique com as mãos e a boca à frente
      const u = q.pulo, H = alto(u), sobe = S(u / .3), cai = S((u - .55) / .4), arma = sobe * (1 - cai); ar = H * 64; hy = -7 * (1 - sobe) - 4 * cai; hx = 0; hz = -6 * (1 - cai); ry = rz = py = 0; inc = .55 + .3 * sobe + .35 * cai; px = -.5 * arma + .2 * cai; cabX = -.2 - .35 * arma + .05 * cai; cabY = cabZ = 0; raiva = 1; boca = .2 + .85 * S((u - .2) / .4); dente = .5 * S((u - .3) / .4);
      for (const L of [-1, 1]) { M[L] = [mis(mis([L * 26, 2, 2], [L * 27, 34, 12], sobe), [L * 21, 7, 33], cai), mis([L * .2, .5, .7], [L * .1, -.9, .5], cai), [L, .4, 0], [L * .8, -.2, -1]]; pes[L] = [L * (13 + 3 * cai), 9 + ar * (.9 + .1 * cai) + 8 * arma, (-22 + L * 5) * sobe * (1 - cai) + 10 * cai, 1.1 * arma, 0]; dobraD[L > 0 ? 1 : 0] = .05 + .2 * arma; }
    }
    if (q.morde > 0) { // queda e dentada num só gesto: o corpo afunda com o peso, a boca fecha e fica, e a cabeça arranca num arco para o lado enquanto se levanta
      const v = 1 - q.morde, crava = 1 - (1 - lim(v / .2)) ** 3, funda = crava * (1 - S((v - .34) / .4)), arr = S((v - .4) / .24) * (1 - S((v - .7) / .3)), B = 1 - S((v - .6) / .4), L1 = L0;
      ar = 0; hy = -19 * funda - 6 * B * (1 - funda); hz = (8 + 7 * crava) * B - 8 * arr; hx = -L1 * 3 * arr; ry = -L1 * .1 * arr; rz = L1 * .07 * arr; inc = .2 * (1 - B) + (.95 + .2 * funda - .35 * arr) * B; px = (.05 + .3 * funda - .3 * arr) * B; py = -L1 * .3 * arr;
      cabX = (-.45 * (1 - crava) + .3 * funda - .5 * arr) * B; cabY = -L1 * .42 * arr; cabZ = L1 * .2 * arr; raiva = 1; boca = 1.05 * (1 - S(v / .16)) + .05 + .35 * S((v - .62) / .12) * B; dente = .5 + .3 * funda - .8 * S((v - .5) / .4);
      for (const L of [-1, 1]) { const pu = L === L1 ? arr : 0; M[L] = [mis(mis([L * 32, -4, 15], [L * 22, 3, 32], B), [L * 34, 10, 14], pu), mis([L * .15, -.95, .5], [L * .7, -.1, .7], pu), [L, .4, 0], [L * .8, -.2, -1]]; pes[L] = [L * (18 + 5 * funda), 9, 10 * (1 - crava) + (-12 + L * 5) * B * crava, .2 * funda, L * .22]; dobraD[L > 0 ? 1 : 0] = .25 + .45 * funda; }
    }
    if (q.sup > 0 || pula !== 1 || b.pula) { b.tr.scale.setScalar(pula); b.pula = pula !== 1; }
    const A = O.anca, P = O.peito, C = O.cabeca; A.position.set(hx, 46 + hy + ar, hz); A.rotation.set(inc, ry + rumo * -.3 * R * Math.cos(rumo) - (b.torce || 0) * .35, rz); P.rotation.set(px, py + rumo * .3 * R * Math.cos(rumo) - (b.torce || 0) * .65, -rz * 1.6 + on(.7) * .13); const sq = 1 + P0 * resp * .012; P.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); rel(A); rel(P, A);
    for (const L of [-1, 1]) { const W = mq[L] && !solto ? Q * (k > 0 ? 1 - lim(b.solta) : 1) : 0; if (W > .001 && !q.festa) { const m = M[L], n = mq[L], e = P.rel, p3 = a => new V3(...a).applyMatrix4(e).toArray(), d3 = a => new V3(...a).normalize().transformDirection(e).toArray(); mao(O, L, mis(p3(m[0]), n[0], W), mis(d3(m[1]), n[1], W), mis(d3(m[2]), n[2], W), mis(d3(m[3]), n[3], W), true); } else mao(O, L, ...M[L], false); O['mao' + (L < 0 ? 'D' : 'E')].scale.setScalar(.84 + (k > 0 && L === L0 ? .22 * Math.sin(k * Math.PI) : 0)); O['dedos' + (L < 0 ? 'D' : 'E')].rotation.z = -L * dobraD[L > 0 ? 1 : 0]; pe(O, L, ...pes[L]); }
    C.rotation.set(cabX - inc * .75 - px * .8 - (q.cima ? .4 : 0), cabY - py * .85 - (b.olha || 0), cabZ - rz * .5, 'YXZ');
    // orelhas e rabo: atrasam-se e abanam
    const m = b.mola, y = A.position.y, d = Math.min(dt, .05); if (m.ant === null || dt > .2) m.y = m.v = 0; else { m.v += (m.ant - y) * 9 - m.y * 380 * d - m.v * 11 * d; m.y += m.v * d; } m.ant = y; const o = Math.max(-3, Math.min(4, m.y)), tique = (t % 4.3) < .22 ? Math.sin((t % 4.3) / .22 * 6.283) * .25 : 0;
    O.orelhaD.rotation.set(-R * .42 - o * .05 - raiva * .28, 0, .04 + tique + (q.triste ? .5 : 0)); O.orelhaE.rotation.set(-R * .34 - o * .09 - raiva * .2, 0, -.04 - o * .05 - (q.triste ? .5 : 0));
    const onda = (f, k) => Q > .5 && !q.festa ? on(f) * k * .5 - b.vira * .5 : q.festa ? Math.sin(t * 17 - f) * .4 : on(f) * k + P0 * Math.sin(t * 2.1 - f) * .2; O.rabo1.rotation.set(.1 + R * .25 - Q * (.75 + .3 * ci(1, .62)) + o * .06 - (q.triste ? .7 : 0), onda(.4, .3), 0); O.rabo2.rotation.set(R * .1 - Q * .3 * ci(1, .74) + o * .08, onda(1.2, .38), 0); O.rabo3.rotation.set(-R * .3 + Q * (.3 - .35 * ci(1, .86)) + o * .1, onda(2, .45), 0);
    const pisca = q.triste ? .7 : (t % 3.7) < .12 ? 1 : 0; for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1; O['palp' + l].scale.setScalar(Math.max(.01, pisca)); O['sob' + l].position.y = O['sob' + l].p0.y - raiva * 1.8 + (q.festa ? 3.2 : 0); O['sob' + l].rotation.z = L * ((q.festa ? -.4 : 0) + (q.triste ? -.75 : 0) + raiva * .14); } if (FE) O.cabeca.scale.setScalar(1.16 + dente * .2), O.boca.rotation.x = boca - .28; else O.boca.scale.set(1 + raiva * .25, 1 + raiva * .7 + (q.festa ? .5 : 0), 1);
    levou(b, q); if (q.sup > 0 && b.mat.sup > b.mat.clarao.value) { b.mat.corClarao.setRGB(1, 1, 1); b.mat.clarao.value = b.mat.sup; }
  }
  function anima(b, q, dt) {
    if (b.kind === 'lobo' || b.kind === 'lobis') return animaLobo(b, q, dt);
    if (b.kind === 'arvore') return animaArvore(b, q, dt);
    const O = b.O, t = q.t, mv = q.mv, k = q.atk > 0 ? q.atk : 0, seg = q.segura || 0, fa = q.walk * 2, s = Math.sin(fa), resp = Math.sin(t * 2.6), rumo = mv && q.dir !== undefined ? Math.atan2(Math.sin(q.a - q.dir), Math.cos(q.a - q.dir)) : 0;
    b.corre = (b.corre ?? 0) + ((mv ? 1 : 0) - (b.corre ?? 0)) * (1 - Math.exp(-14 * Math.min(dt, 1))); b.mira = (b.mira ?? 0) + (Math.min(1, seg) - (b.mira ?? 0)) * (1 - Math.exp(-12 * Math.min(dt, 1))); const R = b.corre, G = q.segura > 0 || b.mira > .03 ? .35 + .65 * b.mira : 0;
    b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1);
    // corpo: [altura da anca, avanço], inclinações
    let hy = -1.6 + resp * .35 * (1 - R) + R * (Math.cos(fa * 2 + .5) * -2.6 - .4) - G * 2, hz = 0, hx = (1 - R) * Math.sin(t * 1.3) * .8, inc = R * .16 + G * -.1, ry = R * s * .16, rz = R * Math.cos(fa) * -.05, py = R * -s * .4 + G * -.42, px = R * .1 + resp * .015, cabX = -.05 - R * .2 + G * .06, cabY = (1 - R) * Math.sin(t * .8) * .16 + R * s * .12 + G * .4, cabZ = (1 - R) * Math.sin(t * 1.3 + .6) * .04 + .05;
    // mãos no espaço do peito, com o peito em (0,40,0)
    const bal = s * R; let mD = mis(mis([-37, 8 + resp * .6, 12], [-33 - bal * 1.5, 11 + Math.abs(bal) * 3, 12 + bal * 6], R), [-37, 30, -8], G), fD = mis(mis([-.75, -.15, .7], [-.55, .3, .85], R), [-.5, .75, .1], G), uD = mis(mis([-.42, 1, .12], [-.28, .8, -.62 + bal * .16], R), [-.15, .75, -.75], G), pD = [-.7, -.6, -.6], livre = false;
    let mE = mis(mis([37, 7 - resp * .6, 13], [32, 5 + Math.abs(bal) * 3, 9 - bal * 14], R), [33, 12, 17], G), fE = mis([.7, -.1, .75], [.35, -.3, .95], R), uE = mis([.22, 1, .25], [.3, .9, .4 - bal * .3], R), pE = [.7, -.6, -.6];
    // pés
    const pes = {}; for (const L of [-1, 1]) {
      const a = (((fa / 6.2832 + (L < 0 ? 0 : .5)) % 1) + 1) % 1, st = .42; let z, y, i; if (a < st) { const m = a / st; z = 18 - 36 * m; i = m < .25 ? -.35 * (1 - m * 4) : m > .55 ? (m - .55) / .45 * .75 : 0; y = i > 0 ? i * 8 : 0; } else { const m = (a - st) / (1 - st); z = -18 + 36 * S(m); y = Math.sin(m * Math.PI) ** .8 * 15 + 6 * (1 - m) ** 2; i = .75 * (1 - m) + .55 * Math.sin(m * Math.PI) - .35 * m; }
      const e = 19 + (G + (k ? 1 : 0)) * 1.5, X = L * (e - R * 4) + Math.sin(rumo) * z * R; pes[L] = [X, 9 + y * R, -2 + R * (Math.cos(rumo) * z) + G * -L * 5, i * R * Math.cos(rumo), L * -.05 * R];
    }
    let ar = 0, incP = 0, raiva = G * .7;
    if (k > 0) { // encolhe-se, dá o saltinho de rabo no ar, assenta os pés e martela
      const enc = S(k / .16) * (1 - S((k - .16) / .1)), voo = Math.sin(lim((k - .16) / .34) * Math.PI), sobe = S(k / .3), cai = lim((k - .46) / .13) ** 1.7, fim = S((k - .8) / .2), imp = cai * (1 - fim), treme = cai >= 1 ? Math.exp(-(k - .59) * 16) * Math.sin((k - .59) * 90) : 0, V = 1 - fim;
      ar = voo * 19; hy = hy * fim - enc * 6 + voo * 5 - imp * 6.5 + treme * 1.2 + -1.6 * V * .5; hz = -enc * 5 - voo * 9 + imp * 7; hx *= fim; inc = inc * fim + enc * .45 + voo * .62 + imp * .5; px = px * fim - voo * .75 * (1 - cai) + imp * .42 + enc * .1; py = py * fim - sobe * (1 - cai) * .5 + imp * .38; ry *= fim; rz *= fim; cabX = cabX * fim - enc * .25 - voo * .1 - imp * .62; cabY = cabY * fim + sobe * (1 - cai) * .35 - imp * .3; raiva = Math.max(raiva, V);
      const alto = [-36, 41, -10], fa1 = [-.25, .85, -.1], ua = [-.1, .25, -1], pi = lim((k - .46) / .13);
      if (pi <= 0) { const m = S(k / .28); mD = mis(mD, alto, m); fD = mis(fD, fa1, m); uD = mis(uD, ua, m); } else { // arco por cima da cabeça até ao chão
        const a = 2.9 - 3.05 * cai, m = S(pi * 1.4); livre = true; const g = mis([-35, 82 + ar, 0], [-13, 32 + treme * 2, 37], cai); g[1] += Math.sin(cai * Math.PI) * 9; mD = g; uD = [0, Math.sin(a), Math.cos(a)]; fD = [-.25 * (1 - m), -Math.cos(a), Math.sin(a) + .02]; pD = [-1, .1, -.2];
        if (fim > 0) { livre = false; const l = mis([-22, 0, 31], [-37, 8, 12], fim); l[1] += Math.sin(fim * 3.14) * 6; mD = l; fD = mis([-.1, -.75, .5], [-.75, -.15, .7], fim); uD = mis([0, .3, 1], [-.28, 1, .12], fim); } }
      mE = mis(mis(mE, [36, 20, -8], Math.max(voo, imp * .9)), mE, fim); uE = mis(uE, [.8, .8, -.2], V * Math.max(voo, imp)); fE = mis(fE, [1, 0, .1], V * Math.max(voo, imp));
      for (const L of [-1, 1]) { const p = pes[L]; p[1] += ar + voo * 7; p[2] += -voo * 13 + imp * (L < 0 ? -7 : 5); p[0] += L * imp * 4; p[3] += voo * .9; }
    }
    O.planta.scale.setScalar(1); { const f = q.forca || 0; b.forca = (b.forca ?? 0) + (f - (b.forca ?? 0)) * (1 - Math.exp(-16 * Math.min(dt, 1))); const e = b.forca; O.martelo.scale.setScalar(1 + e * .45 + (e > .97 && q.segura > 0 ? Math.sin(t * 26) * .035 : 0)); } // o martelo incha enquanto se carrega
    if (q.sup > 0 && !k) { // super: levanta a planta, atira-a ao chão e puxa a parede para cima com os braços
      const u = q.sup, cima = S(u / .12), at = S((u - .1) / .1), puxa = S((u - .32) / .4), fim = S((u - .85) / .15), V = 1 - fim, baixo = at * (1 - puxa); O.planta.scale.setScalar(u > .13 && u < .9 ? .01 : 1);
      hy -= baixo * 7 * V; ar = Math.sin(lim((u - .62) / .2) * Math.PI) * 12; px += (baixo * .62 - puxa * .28) * V; cabX += (-baixo * .4 - puxa * .12) * V; raiva = Math.max(raiva, V);
      const a = mis(mis([36, 7, 13], [24, 46, 4], cima), [16, -2, 32], at), b1 = mis([36, 8, 12], [16, -2, 32], at), v = Math.sin(u * 40) * 1.6 * puxa * (1 - puxa) * 4, e = mis(a, [27, 42 + v, 8], puxa), d = mis(b1, [27, 42 - v, 8], puxa); mE = mis(mE, e, V); mD = mis(mD, [-d[0], d[1], d[2]], V * cima);
      fE = mis(fE, mis([.1, -.5, .9], [.3, 1, .15], puxa), V); uE = mis(uE, [.7, .6, -.2], V); fD = mis(fD, mis([-.1, -.5, .9], [-.3, 1, .15], puxa), V * at); uD = mis(uD, mis([-.7, .3, .5], [-.75, .7, .1], puxa), V * at); for (const L of [-1, 1]) { pes[L][1] += ar; pes[L][0] += L * at * V * 3; }
    }
    if (q.festa) { const h = Math.abs(Math.sin(t * 5.2)), g = Math.sin(t * 10.4); ar = h * 17; hy = -4 + h * 4; inc = -.08; px = -.1; cabX = -.2; cabZ = Math.sin(t * 5.2) * .14; rz = Math.sin(t * 5.2) * .08; mD = [-31, 41 + g * 2, 4]; fD = [-.35, 1, .2]; uD = [-.75, .75, .1 + g * .2]; mE = [31, 41 - g * 2, 4]; fE = [.35, 1, .2]; uE = [.75, .75, .1]; for (const L of [-1, 1]) { const p = pes[L]; p[1] = 9 + ar + h * 3; p[2] = -2 - h * 6 * L; p[3] = h * .6; } }
    if (q.triste) { inc = .16; px = .22; cabX = .34; cabY = Math.sin(t * 1.4) * .22; mD = [-28, -5, 10]; fD = [-.2, -1, .25]; uD = [-.1, -.35, 1]; mE = [28, -5, 10]; fE = [.2, -1, .25]; uE = [.1, -.2, 1]; hy = -3; }
    if (q.hurt > 0 && !k) { const h = Math.min(1, q.hurt / .15); inc -= h * .22; hy -= h * 3; cabX -= h * .2; hz -= h * 4; }
    if (q.voo > 0) { const v = Math.sin(q.voo / .4 * Math.PI); ar += v * 46; b.tr.rotation.z = v * .35; for (const L of [-1, 1]) { pes[L][1] += v * 46 + v * 5; pes[L][3] += v * .5; } }
    // aplica
    const A = O.anca, P = O.peito, C = O.cabeca; A.position.set(hx, 28 + hy + ar, hz); A.rotation.set(inc, ry + rumo * -.3 * R * Math.cos(rumo) - (b.torce || 0) * .35, rz); P.rotation.set(px, py + rumo * .3 * R * Math.cos(rumo) - (b.torce || 0) * .65, -rz * 1.5); const sq = 1 + (1 - R) * resp * .012; P.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); rel(A); rel(P, A);
    mao(O, -1, mD, fD, uD, pD, livre); mao(O, 1, mE, fE, uE, pE, false); for (const L of [-1, 1]) pe(O, L, ...pes[L]);
    C.rotation.set(cabX - inc * .75 - px * .8 - (q.cima ? .46 : 0), cabY - py * .85 - (b.olha || 0), cabZ - rz * .5, 'YXZ'); C.position.y = C.p0.y + 1.5;
    // capacete, bolsas e orelhas ficam para trás e balançam
    const m = b.mola, y = A.position.y, d = Math.min(dt, .05); if (m.ant === null || dt > .2) { m.y = m.v = 0; } else { m.v += ((m.ant - y) * 9 - m.y * 420 * d - m.v * 13 * d); m.y += m.v * d; } m.ant = y; const o = Math.max(-1.2, Math.min(4.5, m.y * 1.4)); O.capacete.position.y = O.capacete.p0.y + 1 + Math.max(0, o); O.capacete.rotation.set(-.1 - o * .018, 0, 0); O.bolsaD.rotation.set(-o * .09 - R * bal * .16, 0, o * -.05); O.bolsaE.rotation.set(-o * .09 + R * bal * .16, 0, o * .05); O.planta.rotation.z = -o * .02;
    if (q.toing > 0) { const v = 1 - q.toing / .6; O.capacete.position.y += Math.sin(Math.min(1, v * 1.25) * Math.PI) * 34; O.capacete.rotation.y = S(v * 1.25) * 6.2832; O.capacete.rotation.z = Math.sin(v * 9) * .25 * (1 - v); O.cabeca.scale.set(1 + Math.sin(v * 22) * .1 * (1 - v), 1 - Math.sin(v * 22) * .12 * (1 - v), 1); } else O.cabeca.scale.set(1, 1, 1);
    // cara: pisca, franze, mostra os dentes
    const pisca = q.triste ? .7 : (t % 3.4) < .12 ? 1 : 0; for (const l of ['D', 'E']) { const L = l === 'D' ? -1 : 1, e = O['palp' + l]; e.scale.setScalar(Math.max(.01, pisca)); O['sob' + l].position.y = O['sob' + l].p0.y - raiva * 1.6 + (q.festa ? 3.4 : 0); O['sob' + l].rotation.z = L * ((q.festa ? -.42 : 0) + (q.triste ? -.75 : 0) + raiva * .1); } O.boca.scale.set(1 + raiva * .2, 1 + raiva * .35 + (q.festa ? .3 : 0), 1);
    levou(b, q);
  }
  return { cria, anima, carrega: Promise.resolve(), tem: k => !!ESC[k] };
})();
