const cv = document.getElementById('c'), REN = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 10, 4000);
REN.shadowMap.enabled = true; sc.background = new THREE.Color('#1c8377');
{ const s = luzes(sc, true); s.position.set(-150, 330, 250); Object.assign(s.shadow.camera, { left: -420, right: 420, top: 420, bottom: -300, near: 20, far: 1400 }); s.shadow.mapSize.set(2048, 2048); sc.add(lojaInicial()); }
const donny = criaBoneco('arvore', 0, null, true); sc.add(donny);
let entrou = 0, toque = 9, vez = 1, rumo = 0, larga = true, px = 0, andou = 0, ritmo = 1;
cv.addEventListener('pointerdown', e => { larga = false; px = e.clientX; andou = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (larga) return; const d = e.clientX - px; px = e.clientX; andou += Math.abs(d); rumo -= d * .012; });
cv.addEventListener('pointerup', () => { if (!larga && andou < 8 && entrou > Donny.FIM) { toque = 0; vez = -vez; } larga = true; }); cv.addEventListener('pointercancel', () => larga = true);
document.getElementById('outra').addEventListener('click', () => { entrou = 0; toque = 9; });
document.getElementById('lenta').addEventListener('click', e => { ritmo = ritmo === 1 ? .35 : 1; e.currentTarget.setAttribute('aria-pressed', ritmo !== 1); entrou = 0; });
// t = relógio, dt = segundos desde a imagem anterior
function quadro(t, dt) {
  toque += dt; entrou += dt; if (larga) rumo *= Math.exp(-dt * 1.2); const E = entrou < Donny.FIM, T = E ? 0 : toque < .45 ? toque / .45 : 0, solta = Math.min(1, Math.max(0, (entrou - Donny.FIM) / 1.5));
  donny.position.set(0, 27, 0); tamanhoDe(donny, 1.02); animaBoneco(donny, { a: Math.PI / 2 + (larga ? Math.sin(t * .7) * .22 * solta : 0) + rumo, walk: 0, mv: false, dash: 0, t, atk: T ? 1 - T : 0, lado: toque < .45 ? vez : Math.floor(t / 6) % 2 ? 1 : -1, hurt: 0 }, dt); donny.mat.clarao.value = 0; Donny.entra(donny, entrou, dt, 0, T > 0);
}
function desenha() {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { REN.setPixelRatio(d); REN.setSize(w, h, false); }
  const c = Donny.camara(entrou); cam.aspect = w / h; cam.updateProjectionMatrix(); const D = Math.max(250, 215 / cam.aspect) / (2 * Math.tan(.2094)) * c.perto; cam.position.set(c.x, 92 + D * .19 + c.y, D * .98); cam.lookAt(c.x, 80 + c.y, 0); REN.render(sc, cam);
}
let antes = performance.now(); if (!location.hash) requestAnimationFrame(function f(n) { const dt = Math.min(.12, (n - antes) / 1000); antes = n; quadro(n / 1000, dt * ritmo); desenha(); requestAnimationFrame(f); });
