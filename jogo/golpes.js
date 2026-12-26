// Golpes: o que se vê e ouve quando alguém leva dano. Só lê os acontecimentos do jogo; não mexe em regras nem em valores.
// Linguagem: de quem leva saltam lascas do que essa personagem é feita (capacete e porcas, tufos de pelo, folhas e casca). Personagem nova: juntar as suas em LASCAS.
// Acertar = número laranja; levar = número branco e a personagem encolhe-se em coral; especial (crítico ou super) = o mesmo, maior e com mais lascas.
const Golpes = (() => {
  const TINTA = '43,18,51', COR = {
    acerta: '#ffb02e', leva: '#ffffff', especial: '#ff8f2e',
  }, MAX = 48, DE_SUPER = { emerge: e => e.p, dentada: e => e.p, brota: e => e.by, ergue: e => e.by, cai: e => e.w.explode && e.w.by };
  let nums = [], est = [], lado = 1, socos = new WeakMap(), quieto = false;
  /* cada lasca: [desenho, cores, tamanho, quanto pesa (1 = cai logo, 0 = plana)]. O desenho pinta num quadrado de -1 a 1. Sem contornos: o volume vem da luz (claro em cima, escuro em baixo) */
  const tom = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const luz = (X, c, a = .28, b = -.38) => { const g = X.createLinearGradient(-.4, -.8, .4, .8); g.addColorStop(0, tom(c, a)); g.addColorStop(.5, c); g.addColorStop(1, tom(c, b)); return g; };
  const poli = (X, P, f) => { X.beginPath(); for (const [x, y] of P) X.lineTo(x, y); X.closePath(); X.fillStyle = f; X.fill(); };
  const DES = {
    capacete(X, c) { X.beginPath(); X.moveTo(-1, .3); X.quadraticCurveTo(-.6, -.6, .3, -.62); X.lineTo(.92, -.2); X.lineTo(.5, .02); X.lineTo(.55, .34); X.quadraticCurveTo(-.2, 0, -1, .3); X.closePath(); X.fillStyle = luz(X, c); X.fill(); poli(X, [[.92, -.2], [.5, .02], [.55, .34], [.66, .3], [.62, .06], [.98, -.13]], tom(c, -.5)); },
    porca(X, c) { const H = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * r, Math.sin(i * 1.047) * r * .8]); X.save(); X.translate(0, .22); poli(X, H(.8), tom(c, -.55)); X.restore(); poli(X, H(.8), luz(X, c, .45, -.25)); X.beginPath(); X.ellipse(0, 0, .36, .29, 0, 0, 7); X.fillStyle = '#3a3644'; X.fill(); },
    farpa(X, c) { poli(X, [[-1.1, -.04], [-.2, -.17], [1.15, -.02], [.3, .06]], tom(c, .25)); poli(X, [[-1.1, -.04], [.3, .06], [1.15, -.02], [.45, .17], [-.5, .14]], tom(c, -.32)); },
    pelo(X, c) { X.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = (i - 3) * .13; X.beginPath(); X.moveTo(-.85 + Math.abs(i - 3) * .05, .3 + a * .35); X.quadraticCurveTo(-.1, -.25 + a, .75 + .25 * Math.sin(i * 2.1), -.32 + a * 2.1); X.lineWidth = .13 - .012 * Math.abs(i - 3); X.strokeStyle = tom(c, [-.3, .1, -.12, .3, 0, .18, -.25][i]); X.stroke(); } },
    folha(X, c) { X.beginPath(); X.moveTo(-.95, .08); X.quadraticCurveTo(-.25, -.62, 1, -.05); X.quadraticCurveTo(.1, .02, -.95, .08); X.fillStyle = tom(c, .2); X.fill(); X.beginPath(); X.moveTo(-.95, .08); X.quadraticCurveTo(.1, .02, 1, -.05); X.quadraticCurveTo(-.1, .6, -.95, .08); X.fillStyle = tom(c, -.22); X.fill(); },
    casca(X, c) { poli(X, [[-.95, -.12], [-.25, -.42], [.85, -.28], [.62, .02], [.9, .24], [-.1, .36], [-.8, .2]], luz(X, c, .2, -.45)); poli(X, [[-.6, -.06], [.5, -.16], [.45, -.1], [-.55, .01]], tom(c, -.5)); poli(X, [[-.3, .17], [.5, .08], [.45, .14], [-.25, .22]], tom(c, -.45)); },
    papel(X, c) { poli(X, [[-.7, -.8], [.7, -.65], [.55, .8], [-.75, .6]], luz(X, c, .1, -.2)); },
  };
  const LASCAS = {
    obras: v => [['capacete', [PAL.obras[v.tint]?.[2] || '#e8b024'], 4.3, .9], ['farpa', ['#a9713f'], 5, .8], ['porca', ['#a9aebb'], 2.7, 1.2]],
    lobo: () => [['pelo', ['#4a7690'], 6, .2], ['pelo', ['#d9cfbd'], 5.4, .15], ['pelo', ['#345669'], 5.6, .25]],
    arvore: () => [['folha', ['#6f9a34', '#86ab42'], 4.6, .22], ['casca', ['#80533c', '#694231'], 4, 1], ['farpa', ['#9c7350'], 4.6, .9]],
    sombra: v => [['farpa', ['#33284a', '#1c1430'], 5, .7], ['casca', ['#2a2040', '#40335c'], 3.6, .8], ['farpa', [PAL.sombra[v.tint]?.[1] || '#ff1f3a'], 3.4, .5]],
    outra: v => [['papel', ['#f2efe6'], 3.4, .4], ['farpa', [PAL[v.kind]?.[v.tint]?.[0] || '#cccccc'], 4.4, .8]],
  };
  const lascas = (v, x, y, a, n, k, abre) => { const L = (LASCAS[v.kind] || LASCAS.outra)(v), R = Math.random, s0 = R() * 3 | 0; for (let i = 0; i < n && est.length < MAX; i++) { const [f, c, r, peso] = L[(i + s0) % L.length]; est.push({ x, y, f, c: c[R() * c.length | 0], r: r * k * (.65 + R() * .55), peso, q: a + (R() - .5) * abre, v: (85 + R() * 105) * k, up: (45 + R() * 60) * k, g: R() * 6.28, gv: (R() - .5) * (peso < .5 ? 6 : 15), t: 0, d: .38 + (1 - Math.min(1, peso)) * .26 + R() * .14 }); } };
  // o golpe é de super se, no mesmo instante, quem bateu fez cair um super
  const deSuper = (ev, by) => !!by && ev.some(o => DE_SUPER[o.k]?.(o) === by);
  function golpe(e, eu, ev, { som, ruido }) {
    const meu = e.by === eu && e.v !== eu, levo = e.v === eu;
    const a = e.by ? Math.atan2(e.y - e.by.y, e.x - e.by.x) : -Math.PI / 2;
    if (!meu && !levo) { lascas(e.v, e.x, e.y, a, 1, .85, .8); return 0; } // lutas dos outros: quase nada
    const esp = e.crit || deSuper(ev, e.by), cor = levo ? COR.leva : esp ? COR.especial : COR.acerta;
    socos.set(e.v, { t: 0, f: esp ? 1.5 : 1 });
lascas(e.v, e.x, e.y, a, esp ? 7 : 4, esp ? 1.15 : 1, esp ? 2.8 : 1.7);
    if (e.n) { const o = nums.find(n => n.v === e.v && n.levo === levo && n.t < .22); if (o && !e.crit) { o.n += e.n; o.t = Math.min(o.t, .05); if (esp) Object.assign(o, { esp, cor }); } else { lado = -lado; nums.push({ x: e.x, y: e.y, n: e.n, v: e.v, levo, esp, cor, s: levo ? -1 : 1, i: lado, t: 0, d: esp ? 1.05 : .85 }); } }
    if (levo) { som(190, 85, .1, 'triangle', .13); ruido(.06, 500, .1); } else { som(300, 520, .05, 'triangle', .1); som(520, 240, .08, 'triangle', .08, .045); }
    if (esp) { som(660, 1320, .16, 'triangle', .09, .03); som(990, 1980, .2, 'sine', .05, .09); ruido(.12, 1500, .1); }
    return levo ? .15 : esp ? .1 : 0; // quanto abana o ecrã
  }
  const texto = (x, y, h, n, cor, v) => nums.push(('' + n)[0] === '+' ? { x, y, n, cor, v: null, s: 1, i: 0, t: 0, d: .8 } : { x, y, h, n, cor, v: null, s: 0, i: 0, t: 0, d: .9 });
  // quanto a personagem está encolhida (para a cena 3D): 0 = nada
  function soco(p, dt) { const s = socos.get(p); if (!s) return 0; s.t += dt; if (s.t > .34) { socos.delete(p); return 0; } return quieto ? 0 : s.f * Math.exp(-s.t * 9) * Math.cos(s.t * 24); }
  const elastico = t => 1 - Math.exp(-t * 14) * Math.cos(t * 24);
  function desenha(X, dt, ecra) {
    X.save(); X.lineJoin = 'round'; X.textAlign = 'center';
    for (const s of est) { // sai depressa e abranda; o que é leve plana e baloiça, o que é pesado cai e pousa
      s.t += dt; const k = s.t / s.d; if (k >= 1) continue; const leve = 1 - Math.min(1, s.peso), l = 24 + s.v * (1 - Math.exp(-s.t * 5)) / 5 * 1.9, h = Math.max(3, 46 + s.up * s.t * 1.6 - (150 + 420 * s.peso) * s.t * s.t), [x, y] = ecra(s.x + Math.cos(s.q) * l + leve * Math.sin(s.t * 11 + s.g) * 5, s.y + Math.sin(s.q) * l, h), r = s.r * Math.min(1, s.t * 22);
      X.save(); X.globalAlpha = Math.min(.95, (1 - k) * 2.4); X.translate(x, y); X.rotate(s.g + s.gv * (1 - Math.exp(-s.t * 3)) / 3 * 1.4); X.scale(r, r); DES[s.f](X, s.c); X.restore();
    }
    for (const n of nums) {
      n.t += dt; const k = n.t / n.d; if (k >= 1) continue; const [x0, y0] = ecra(n.x, n.y, n.h || 84), sobe = 20 * (1 - (1 - k) ** 2), x = x0 + n.s * (n.esp ? 36 : 33) + n.s * 5 * k, y = y0 - sobe, e = quieto ? 1 : elastico(n.t), px = n.s ? (n.esp ? 20 : 15.5) : 14;
      X.save(); X.globalAlpha = Math.min(1, n.t / .05, (1 - k) * 2.6); X.translate(x, y); X.rotate(quieto || !n.s ? 0 : n.s * .14 + n.i * .05 * (1 - k)); X.scale(e, e); X.font = `900 ${px}px Barlow, sans-serif`; X.lineWidth = n.esp ? 3.2 : 2.6; X.strokeStyle = `rgba(${TINTA},.8)`; X.strokeText(n.n, 0, 0); X.fillStyle = n.cor; X.fillText(n.n, 0, 0); X.restore();
    }
    X.restore(); est = est.filter(s => s.t < s.d); nums = nums.filter(n => n.t < n.d);
  }
  return { golpe, texto, soco, desenha, limpa: () => { nums = []; est = []; socos = new WeakMap(); }, calmo: v => { quieto = v; }, conta: () => [nums.length, est.length] };
})();
