// O jogo joga-se sempre deitado: se o ecrã estiver em pé, roda-se tudo 90 graus
const Deitado = { on: false, w: 0, h: 0 };
function deitar() { const d = document.documentElement, a = document.getElementById('app'), w = d.clientWidth, h = d.clientHeight; if (document.activeElement?.tagName === 'INPUT' && Deitado.w) return false; const on = h > w; Object.assign(Deitado, { on, vw: w, w: on ? h : w, h: on ? w : h }); Object.assign(a.style, { width: Deitado.w + 'px', height: Deitado.h + 'px', transformOrigin: '0 0', transform: on ? `translateX(${w}px) rotate(90deg)` : 'none' }); return true; }
const ponto = e => Deitado.on ? { x: e.clientY, y: Deitado.vw - e.clientX } : { x: e.clientX, y: e.clientY };
// Palco: um só canvas 3D que serve o ecrã inicial, as personagens, os resultados e as caras das listas
const Palco = (() => {
  let R, sc, cam, cv, bs = [], modo = null, loja, chao, gente = [], rumo = 0, larga = true, vez = 1, toque = 9, entrou = 9; const caras = {}, FV = Math.tan(.2094);
  function init() {
    cv = document.createElement('canvas'); cv.className = 'cena'; cv.setAttribute('aria-hidden', 'true'); R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; sc = new THREE.Scene();
    const s = luzes(sc, true); s.position.set(-150, 330, 250); Object.assign(s.shadow.camera, { left: -420, right: 420, top: 420, bottom: -300, near: 20, far: 1400 }); s.shadow.mapSize.set(2048, 2048); cam = new THREE.PerspectiveCamera(24, 1, 10, 4000);
    chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.ShadowMaterial({ opacity: .3 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; sc.add(chao);
    // roda-se a personagem com o dedo; um toque fá-la atacar
    let px = 0, an = 0; cv.addEventListener('pointerdown', e => { larga = false; px = ponto(e).x; an = 0; try { cv.setPointerCapture(e.pointerId); } catch { } }); cv.addEventListener('pointermove', e => { if (larga) return; const X = ponto(e).x, d = X - px; px = X; an += Math.abs(d); rumo -= d * .012; });
    const fim = () => { if (!larga && an < 8) { toque = 0; vez = -vez; } larga = true; }; cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', () => larga = true);
  }
  const limpa = () => { for (const b of [...bs, ...gente]) sc.remove(b); bs = []; gente = []; }, limites = () => ZU.zona.value.set(-1e5, -1e5, 1e5, 1e5), cenarioOn = on => { if (on && !loja) sc.add(loja = lojaInicial()); if (loja) loja.visible = on; chao.visible = !on; sc.background = on ? new THREE.Color('#1c8377') : null; };
  function cara(kind, tint = 0) { const k = kind + tint; if (caras[k]) return caras[k]; limpa(); cenarioOn(false); const b = criaBoneco(kind, tint, 0, true); sc.add(b); bs = [b]; animaBoneco(b, { a: 1.25, walk: 0, mv: false, atk: 0, hurt: 0, dash: 0, t: 0 }, 9); R.setPixelRatio(1); R.setSize(144, 144, false); cam.clearViewOffset(); cam.aspect = 1; cam.updateProjectionMatrix(); const y = b.M.cab * b.M.esc + 16; cam.position.set(0, y + 26, 165); cam.lookAt(0, y + 2, 0); limites(); R.render(sc, cam); caras[k] = cv.toDataURL('image/png'); limpa(); modo = null; return caras[k]; }
  // m: {quem:[tipo,cor], casa, pose:'festa'|'triste'|''}
  function monta(el, m) {
    el.append(cv); const id = JSON.stringify([m.quem, !!m.casa]); if (modo?.id !== id) {
      limpa(); const b = criaBoneco(m.quem[0], m.quem[1], m.quem[2], true); sc.add(b); bs = [b]; entrou = 0; toque = 9; rumo = 0;
      if (m.casa) Object.keys(CFG.personagens).filter(k => k !== m.quem[0]).slice(0, 2).forEach((k, i) => { const p = criaBoneco(k, i + 1); sc.add(p); gente.push(p); });
    } cenarioOn(!!m.casa); modo = { ...m, id };
  }
  function desenha(t, dt) {
    if (!modo || !cv.isConnected) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { R.setPixelRatio(d); R.setSize(w, h, false); }
    limites(); toque += dt; entrou += dt; if (larga) rumo *= Math.exp(-dt * 1.2); cam.aspect = w / h; cam.updateProjectionMatrix(); const b = bs[0], casa = modo.casa, livre = casa ? Math.max(90, casa.fundo - casa.topo) : 0, alt = casa ? Math.max(h * 178 / livre, 150 / cam.aspect) : 165, D = alt / (2 * FV);
    if (casa) { const s = Math.sin(t * .35) * .05; cam.position.set(Math.sin(s) * D, 92 + D * .19, Math.cos(s) * D * .98); cam.lookAt(0, 80, 0); cam.clearViewOffset(); cam.updateMatrixWorld(); /* a base da lata assenta logo acima da placa do nome */ const y = (1 - new V3(0, 0, 60).project(cam).y) * h / 2; cam.setViewOffset(w, h, 0, y - casa.fundo - 6, w, h); } else { cam.clearViewOffset(); cam.position.set(0, 62 + D * .3, D * .955); cam.lookAt(0, 58, 0); }
    const k = t % 6, q = Math.min(1, entrou / .42), cai = casa ? 190 * (1 - q * q) : 0, aterra = casa && entrou > .42 && entrou < .62, festa = modo.pose === 'festa' || (casa && entrou > .62 && entrou < 1.75), T = toque < .45 ? toque / .45 : casa !== undefined && !festa && k > 4.4 && k < 4.85 ? (k - 4.4) / .45 : 0;
    b.position.set(0, (casa ? 27 : 0) + cai, 0); tamanhoDe(b, casa ? 1.02 : 1); animaBoneco(b, { a: Math.PI / 2 + (modo.pose === 'festa' || !larga ? 0 : Math.sin(t * .7) * .22) + rumo, walk: 0, mv: false, lado: toque < .45 ? vez : Math.floor(t / 6) % 2 ? 1 : -1, atk: T, hurt: aterra ? 1 : 0, dash: 0, t, festa, triste: modo.pose === 'triste' }, dt); if (b.fig) b.mat.clarao.value = 0; else b.mat.emissive.setRGB(0, 0, 0);
    gente.forEach((p, i) => { const L = 620, v = i ? 62 : 48, x = ((t * v + i * 330) % (L * 2)) - L, s = i ? -1 : 1; p.position.set(x * s, 0, i ? -150 : -262); animaBoneco(p, { a: i ? Math.PI : 0, walk: t * (i ? 9 : 7), mv: true, atk: 0, hurt: 0, dash: 0, t: t + i }, dt); }); R.render(sc, cam);
  }
  return { init, cara, monta, desenha };
})();
