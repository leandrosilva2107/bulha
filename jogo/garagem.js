// GARAGEM do ecrã inicial. A luz e os materiais foram calculados antes, vistos da câmara do lobby (jogo/fontes/garagem), e aqui só se projetam essas imagens nas formas:
// é por isso que parece iluminada por muitas luzes e pesa pouco. Ao vivo há só uma sombra (a das personagens), o baloiço da lâmpada, a ventoinha, o pó e uma lâmpada do letreiro que falha.
// Uso: Garagem.cria(cena) uma vez; Garagem.mostra(sim) ao entrar e sair do lobby; Garagem.anima(t, dt, treme) antes de desenhar e Garagem.larga() depois.
const Garagem = (() => {
  // valores de teste, escolhidos por nós
  const AR = { baloico: .011, ventoinha: 1.5, po: 46, feixe: .085, brilho: .5 };
  const LUZ = { sol: ['#ffd9a2', 2.3], ceu: ['#d3d7ff', '#75688c', 1.35], sitio: [-75, 400, -45], fundo: '#26212f' };
  // luz das personagens: a parte clara puxa para o amarelo da lâmpada e a sombra para o azul do armazém; à noite fica tudo ao luar
  const PELE = { clara: [1.13, 1.02, .86], escura: [.88, .90, 1.06], claraN: [.72, .82, 1.12], escuraN: [.62, .72, 1.08], dir: [-.42, .84, .36] };
  let gr, sc, G, luzes, antes, uN = { value: 0 }, uT = { value: 0 }, uP = { value: new THREE.Matrix4() }, solAntes, dirAntes, baloico = { a: 0, v: 0 }, visivel = false, pronta = 0, feito;
  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), S = x => { x = lim(x); return x * x * (3 - 2 * x); };
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  function imagem(n) { const t = new THREE.Texture(), i = new Image(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; i.onload = () => { t.image = i; t.needsUpdate = true; if (++pronta === 4) { gr.visible = visivel; feito?.(); } }; i.src = 'data:image/jpeg;base64,' + G.img[n]; return t; }
  // material: a cor vem da imagem do dia; com a lâmpada apagada (uN) passa para a da noite. Recebe a sombra das personagens, mais forte onde a lâmpada bate. tipo: 0 normal, 1 portão, 2 rua
  function material(dia, noite, tipo) {
    const m = new THREE.ShadowMaterial({ transparent: false }); m.side = tipo ? THREE.FrontSide : THREE.DoubleSide;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uD: { value: dia }, uE: { value: noite }, uN, uProj: uP });
      s.vertexShader = 'uniform mat4 uProj; varying vec4 vPr; varying vec3 vMd;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);').replace('#include <fog_vertex>', '#include <fog_vertex>\nvPr = uProj * vec4(transformed, 1.); vMd = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = 'uniform sampler2D uD, uE; uniform float uN; varying vec4 vPr; varying vec3 vMd;\n' + s.fragmentShader.replace(/gl_FragColor = vec4\(.*?;/, `vec2 uv = vPr.xy / vPr.w * .5 + .5; ${tipo === 1 ? `if (vMd.y > ${(G.portao + 1).toFixed(1)}) discard; vec3 c = texture2D(uD, uv).rgb; c = mix(c, c * vec3(.10, .15, .42), uN);` : tipo === 2 ? 'vec3 c = texture2D(uE, uv).rgb;' : 'vec3 c = mix(texture2D(uD, uv).rgb, texture2D(uE, uv).rgb, uN);'}
        float so = (1. - getShadowMask()) * (1. - smoothstep(95., 330., length(vMd.xz))); c *= mix(vec3(1.), mix(vec3(.24, .22, .36), vec3(.55, .55, .68), uN), so); gl_FragColor = vec4(c, 1.);`); };
    m.customProgramCacheKey = () => 'garagem' + tipo; return m;
  }
  function forma(n, mat, pai) { const [v, i] = G.formas[n], p = new Int16Array(bytes(v)), f = new Float32Array(p.length), g = new THREE.BufferGeometry(); for (let k = 0; k < p.length; k++) f[k] = p[k] / G.esc; g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(i)), 1)); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; pai.add(m); return m; }
  const luzinha = (cor, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(cor) }, o: { value: 1 } }, vertexShader: 'varying vec2 p; void main() { p = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 p; uniform vec3 c; uniform float o; void main() { float r = max(0., 1. - length(p)); gl_FragColor = vec4(c * (r * r * .55 + pow(r, 6.) * .6) * o, 1.); }' })); m.renderOrder = 3; return m; };
  // o feixe: só se desenha a metade de trás, para nunca passar por cima da personagem
  function feixe() {
    const N = 48, [lx, ly, lz] = G.luz, p = [], u = [], I = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); p.push(lx + c * 39, ly, lz + s * 39, c * 150, 1, 6 + s * 128); u.push(i / N, 1, i / N, 0); if (i < N) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { uN, f: { value: AR.feixe } }, vertexShader: 'varying vec2 vU; varying vec3 n, e; void main() { vU = uv; n = normalMatrix * normal; vec4 q = modelViewMatrix * vec4(position, 1.); e = -q.xyz; gl_Position = projectionMatrix * q; }', fragmentShader: 'varying vec2 vU; varying vec3 n, e; uniform float uN, f; void main() { float k = abs(dot(normalize(n), normalize(e))); gl_FragColor = vec4(vec3(1., .80, .50) * pow(k, 1.6) * pow(vU.y, 1.4) * f * (1. - uN), 1.); }' })); m.renderOrder = 2; m.frustumCulled = false; return m;
  }
  function poeira() {
    const n = AR.po, a = new Float32Array(n * 3), b = new Float32Array(n * 2), g = new THREE.BufferGeometry(), r = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }; for (let i = 0; i < n; i++) { const an = r(i) * 6.283, d = Math.sqrt(r(i + 90)) * 118; a.set([Math.cos(an) * d, r(i + 200) * 165, Math.sin(an) * d - 20], i * 3); b.set([r(i + 300), r(i + 400)], i * 2); }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('q', new THREE.BufferAttribute(b, 2)); const tv = new THREE.Vector2(), m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, uN, h: { value: 1 } }, vertexShader: `attribute vec2 q; uniform float uT, h; varying float o; void main() { vec3 p = position; p.y = 8. + mod(p.y - uT * (1.6 + 2.4 * q.x), 160.); p.x += sin(uT * (.11 + .1 * q.y) + q.x * 40.) * 15.; p.z += cos(uT * (.09 + .1 * q.x) + q.y * 40.) * 12.; float R = mix(118., 44., p.y / 170.); o = (1. - smoothstep(R * .55, R, length(p.xz - vec2(0., mix(0., -90., p.y / 170.))))) * smoothstep(8., 30., p.y) * (1. - smoothstep(135., 166., p.y)) * (.45 + .55 * sin(uT * (.3 + q.y * .5) + q.x * 30.)); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = (1.5 + 1.6 * q.y) * h / -v.z; }`,
      fragmentShader: 'varying float o; uniform float uN; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .86, .62) * max(0., o) * (1. - smoothstep(.2, 1., r)) * .55 * (1. - uN * .7), 1.); }' })); m.onBeforeRender = (R, c, cam) => { m.material.uniforms.h.value = R.getDrawingBufferSize(tv).y * cam.projectionMatrix.elements[5] * .5; }; m.frustumCulled = false; m.renderOrder = 4; return m;
  }
  let pas, lampada, portao, fora, halo, falha, base; const gira = new THREE.Matrix4(), t1 = new THREE.Matrix4(), t2 = new THREE.Matrix4();
  // aoCarregar: chamada quando as quatro imagens estão prontas; até lá só se vê a personagem sobre o fundo escuro
  function cria(cena, aoCarregar) {
    if (gr) return; feito = aoCarregar; sc = cena; G = GARAGEM; gr = new THREE.Group(); const c = new THREE.PerspectiveCamera(2 * Math.atan(G.ty) * 180 / Math.PI, G.tx / G.ty, 10, 5000); c.position.set(...G.cam); c.lookAt(...G.alvo); c.updateMatrixWorld(); uP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const I = Object.fromEntries(Object.keys(G.img).map(n => [n, imagem(n)])), F = material(I.fundo, I.fundoN, 0), O = material(I.coisas, I.coisasN, 0);
    forma('fundo', F, gr); pas = forma('pas', F, gr); portao = forma('portao', material(I.fundo, I.fundoN, 1), gr); fora = forma('fora', material(I.fundo, I.fundoN, 2), gr); base = forma('base', O, gr); forma('esq', O, gr); forma('dir', O, gr); lampada = forma('lampada', O, gr);
    halo = luzinha('#ffc877', 62); falha = luzinha('#ffc46a', 15); falha.position.set(...G.bolbo); falha.position.z += 4; gr.add(feixe(), poeira(), halo, falha); luzes = sc.children.filter(l => l.isLight); sc.add(gr);
  }
  function mostra(on) {
    if (on === visivel) return; visivel = on; if (!gr) return; gr.visible = on && pronta === 4; const [h, s] = [luzes.find(l => l.isHemisphereLight), luzes.find(l => l.isDirectionalLight)], c = s.shadow.camera;
    if (on) { antes = { h: [h.color.clone(), h.groundColor.clone(), h.intensity], s: [s.color.clone(), s.intensity, s.position.clone(), s.shadow.radius], c: [c.left, c.right, c.top, c.bottom] }; h.color.set(LUZ.ceu[0]); h.groundColor.set(LUZ.ceu[1]); h.intensity = LUZ.ceu[2]; s.color.set(LUZ.sol[0]); s.intensity = LUZ.sol[1]; s.position.set(...LUZ.sitio); s.shadow.radius = 5; Object.assign(c, { left: -270, right: 270, top: 250, bottom: -250 }); }
    else { h.color.copy(antes.h[0]); h.groundColor.copy(antes.h[1]); h.intensity = antes.h[2]; s.color.copy(antes.s[0]); s.intensity = antes.s[1]; s.position.copy(antes.s[2]); s.shadow.radius = antes.s[3]; [c.left, c.right, c.top, c.bottom] = antes.c; } c.updateProjectionMatrix();
  }
  // quanto é de noite: a entrada do Pseudo baixa as luzes da cena, e a garagem segue-as (apaga a lâmpada e sobe o portão)
  const noite = () => lim((1 - luzes.find(l => l.isHemisphereLight).intensity / LUZ.ceu[2]) / .74);
  function anima(t, dt, treme = 0) {
    if (!visivel) return; const n = noite(), k = Math.min(.05, dt); uN.value = n; uT.value = t % 10000;
    baloico.v += (-baloico.a * 5.2 - baloico.v * .55 + Math.min(4, Math.abs(treme)) * .16) * k; baloico.a = lim(baloico.a + baloico.v * k, -.09, .09); const a = Math.sin(t * .9) * AR.baloico + baloico.a, [lx, ly, lz] = G.lampada; lampada.matrix.makeTranslation(lx, ly, lz).multiply(gira.makeRotationZ(a)).multiply(t2.makeTranslation(-lx, -ly, -lz)); halo.position.set(...G.luz).applyMatrix4(lampada.matrix); halo.position.z += 6; halo.material.uniforms.o.value = AR.brilho * (1 - n);
    const [px, py, pz] = G.pas; pas.matrix.makeTranslation(px, py, pz).multiply(gira.makeRotationZ(-t * AR.ventoinha)).multiply(t2.makeTranslation(-px, -py, -pz));
    portao.matrix.makeTranslation(0, (G.portao + 4) * S(n * 1.05), 0); portao.visible = n < .97; fora.visible = n > .01;
    { const c = t % 11, f = c > 7.2 && c < 7.28 || c > 7.4 && c < 7.62 || c > 7.7 && c < 7.74; falha.material.uniforms.o.value = f ? 0 : 1.1 - n * .3; }
    const m = (x, y) => x.map((v, i) => v + (y[i] - v) * n); Figura.luz(m(PELE.clara, PELE.claraN), m(PELE.escura, PELE.escuraN), PELE.dir);
  }
  const larga = () => Figura.luz();
  // quem passa lá atrás vai na penumbra
  const penumbra = b => { b.mat.corClarao.set('#2a2f4d'); b.mat.clarao.value = .6; };
  return { cria, mostra, anima, larga, penumbra, FUNDO: LUZ.fundo, pronta: () => pronta === 4 };
})();
