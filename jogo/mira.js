// Miras: todas saem daqui, para terem o mesmo aspeto: branco meio transparente, contorno branco e uma sombra suave à volta, para se verem também no chão branco.
// O super é igual, mas dourado por dentro. A parte crítica do lobo continua amarela. As que não atravessam paredes acabam onde a parede começa.
const Mira = (() => {
  const N = 49, ABRE = 1.5, SOMBRA = 15, LADO = 256; let duas = [], sdf;
  const COR = { ataque: '#ffffff', super: '#ffd84a' };
  const frag = `varying vec2 p; uniform int tipo; uniform int corta; uniform vec3 faixa; uniform vec2 circ; uniform vec2 leque; uniform vec3 cor; uniform vec3 borda; uniform float op; uniform float alc[${N}]; uniform sampler2D tex; uniform vec4 cx; uniform float lado;
    float ate(float u) { u = clamp(u, 0., 1.) * ${N - 1}.; int i = int(min(floor(u), ${N - 2}.)); return mix(alc[i], alc[i + 1], u - float(i)); }
    void main() {
      float d = 1e4, c = 1e4;
      if (tipo == 0) {
        if (faixa.y > faixa.x) { vec2 q = abs(p - vec2((faixa.x + faixa.y) * .5, 0.)) - vec2((faixa.y - faixa.x) * .5, faixa.z) + 4.; d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 4.; if (corta == 1) d = max(d, p.x - ate(p.y / faixa.z * .5 + .5)); }
        if (circ.y > 0.) d = min(d, length(p - vec2(circ.x, 0.)) - circ.y);
      } else {
        float r = length(p);
        if (tipo == 1) d = max(max(r - leque.y, 30. - r), abs(p.y) * cos(leque.x) - p.x * sin(leque.x));
        else { vec2 t = texture2D(tex, (vec2(p.x, p.y * lado) - cx.xy) / cx.zw).rg; d = (t.r - .5) * 64.; c = (t.g - .5) * 64.; }
        if (corta == 1) d = max(d, r - ate(atan(p.y, p.x) / ${(ABRE * 2).toFixed(1)} + .5));
      }
      float dentro = 1. - smoothstep(-.7, .7, d), fio = dentro * smoothstep(-3.6, -2.4, d), k = max(0., 1. - max(d, 0.) / ${SOMBRA}.);
      if (d > ${SOMBRA}.) discard;
      vec3 f = c < 0. ? vec3(1., .77, 0.) : cor; float cheio = c < 0. ? .9 : .58;
      vec4 fora = vec4(.17, .11, .32, max(k * k * .62, .72 * (1. - smoothstep(1., 2.4, d)))), dn = vec4(mix(f, borda, fio), mix(cheio, 1., fio));
      vec4 q = mix(fora, dn, dentro); gl_FragColor = vec4(q.rgb, q.a * op);
      #include <colorspace_fragment>
    }`;
  // a garra não é uma figura simples: guarda-se numa textura a distância a que cada ponto está do contorno (e do contorno da parte crítica)
  function textura() {
    const P = GARRA.corpo, xs = P.map(q => q[0]), ys = P.map(q => q[1]), m = 18, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, w = Math.max(...xs) + m - x0, h = Math.max(...ys) + m - y0, D = new Uint8Array(LADO * LADO * 4);
    const b = v => Math.max(0, Math.min(255, Math.round((v / 64 + .5) * 255)));
    for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) { const x = x0 + (i + .5) / LADO * w, y = y0 + (j + .5) / LADO * h, k = (j * LADO + i) * 4; D[k] = b(noPoli(GARRA.corpo, x, y)); D[k + 1] = b(noPoli(GARRA.critico, x, y)); D[k + 3] = 255; }
    const t = new THREE.DataTexture(D, LADO, LADO); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { t, cx: [x0, y0, w, h], fim: x0 + w };
  }
  function cria(sc) {
    sdf ??= textura(); duas = [0, 1].map(i => {
      const u = { tipo: { value: 0 }, corta: { value: 0 }, faixa: { value: new THREE.Vector3() }, circ: { value: new THREE.Vector2() }, leque: { value: new THREE.Vector2() }, cor: { value: new THREE.Color() }, borda: { value: new THREE.Color() }, op: { value: 1 }, alc: { value: new Float32Array(N) }, tex: { value: sdf.t }, cx: { value: new THREE.Vector4(...sdf.cx) }, lado: { value: 1 }, meio: { value: new THREE.Vector2() }, tam: { value: new THREE.Vector2() } };
      const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, fragmentShader: frag, vertexShader: 'varying vec2 p; uniform vec2 meio; uniform vec2 tam; void main() { vec2 q = position.xy * tam + meio; p = vec2(q.x, -q.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 0., 1.); }' }));
      q.rotation.x = -Math.PI / 2; q.frustumCulled = false; q.visible = false; q.renderOrder = 3 + i; sc.add(q); return q;
    });
  }
  const limpa = () => { for (const q of duas) q.visible = false; };
  // o = { faixa: [de, até, meia largura], circ: [distância, raio], leque: [meio ângulo, alcance], garra: lado, corta, super, borda, op, cima }
  function mostra(g, me, a, o) {
    const q = duas[o.super ? 1 : 0], u = q.material.uniforms, A = u.alc.value, C = Math.cos(a), S = Math.sin(a), max = 900; let f = o.faixa || [0, 0, 1], x0 = -20, x1, y;
    q.visible = true; q.position.set(me.x, 3 + (o.super ? .3 : 0), me.y); q.rotation.z = -a; q.material.depthTest = !o.cima; q.renderOrder = o.cima ? 5 : 3;
    u.tipo.value = o.garra ? 2 : o.leque ? 1 : 0; u.corta.value = o.corta ? 1 : 0; u.op.value = o.op ?? 1; u.cor.value.set(o.super ? COR.super : COR.ataque); u.borda.value.set(o.borda || '#ffffff');
    if (o.garra || o.leque) {
      if (o.corta) for (let i = 0; i < N; i++) { const b = a + (i / (N - 1) - .5) * ABRE * 2; A[i] = raio(g, me.x, me.y, Math.cos(b), Math.sin(b), 320); }
      if (o.leque) { u.leque.value.set(...o.leque); x1 = o.leque[1] + 20; y = Math.min(1, Math.sin(o.leque[0]) + .15) * o.leque[1] + 20; } else { u.lado.value = o.garra; x1 = sdf.fim; y = Math.max(Math.abs(sdf.cx[1]), sdf.cx[1] + sdf.cx[3]); }
    } else {
      if (o.corta) { const meio = raio(g, me.x, me.y, C, S, max); for (let i = 0; i < N; i++) { const l = (i / (N - 1) - .5) * 2 * f[2]; A[i] = Math.min(meio + f[2], raio(g, me.x - S * l, me.y + C * l, C, S, max)); } } // cada tira da faixa acaba na parede, mesmo que ela esteja de lado
      const c = o.circ || [0, 0]; u.faixa.value.set(...f); u.circ.value.set(...c); x0 = Math.min(f[1] > f[0] ? f[0] : 1e4, c[1] ? c[0] - c[1] : 1e4) - 20; x1 = Math.max(f[1], c[0] + c[1]) + 20; y = Math.max(f[1] > f[0] ? f[2] : 0, c[1]) + 20;
    }
    u.meio.value.set((x0 + x1) / 2, 0); u.tam.value.set(x1 - x0, y * 2);
  }
  return { cria, limpa, mostra };
})();
