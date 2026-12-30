// Avisos da partida, estilo "Corte" (escolha do Jorge): a metade de cima e a de baixo chegam de lados opostos e encaixam com um risco de luz.
// Aviso.mostra(onde, { g: palavra grande, p: linha pequena, cor, dura: segundos, caras: [img, img] }) apaga-se sozinho; um aviso novo tira o anterior
const Aviso = (() => {
  const CHEGA = 'cubic-bezier(.12,.8,.2,1)', GRANDE = 23, LARGO = 190; let atual = null;
  const el = (c, t, pai) => { const e = document.createElement('div'); e.className = c; if (t != null) e.textContent = t; pai.append(e); return e; };
  const anima = (e, q, ms, o = {}) => e.animate(q, { duration: ms, fill: 'both', easing: 'linear', ...o });
  function tira() { if (atual) { clearTimeout(atual.t); atual.R.remove(); atual = null; } }
  function mostra(onde, { g, p, cor = '#ffab1a', dura = 2.4, caras, calmo }) {
    tira(); const D = dura * 1000, R = el('corte', null, onde), w = el('gr', null, R), A = el('m1', g, w), B = el('m2', g, w), q = el('pq', p, R); R.ariaHidden = 'true'; R.style.setProperty('--cor', cor); w.style.fontSize = GRANDE + 'px';
    const max = caras ? 110 : LARGO, l = w.offsetWidth; if (l > max) w.style.fontSize = GRANDE * max / l + 'px'; const meio = w.offsetWidth / 2;
    atual = { R, t: setTimeout(tira, D) }; if (calmo) return;
    for (const [m, s] of [[A, -1], [B, 1]]) { anima(m, [{ transform: `translateX(${s * 300}px)`, opacity: 0 }, { transform: `translateX(${s * 18}px)`, opacity: 1, offset: .5, easing: 'ease-in' }, { transform: `translateX(${-s * 3}px)`, offset: .85 }, { transform: 'none', opacity: 1 }], 420, { easing: CHEGA }); anima(m, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${s * 7}px)`, opacity: 1, offset: .3 }, { transform: `translateX(${-s * 240}px)`, opacity: 0 }], 300, { delay: D - 300, fill: 'forwards', easing: 'ease-in' }); }
    const r = el('risco', null, w); anima(r, [{ transform: 'rotate(-4deg) scaleX(0)', opacity: 1 }, { transform: 'rotate(-4deg) scaleX(1)', opacity: 1, offset: .45 }, { transform: 'rotate(-4deg) scaleX(1.25) scaleY(.1)', opacity: 0 }], 400, { delay: 340, easing: 'ease-out' });
    anima(w, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: .3 }, { transform: 'scale(1)' }], 280, { delay: 360 });
    anima(q, [{ letterSpacing: '6px', opacity: 0 }, { letterSpacing: '0px', opacity: 1 }], 300, { delay: 430, easing: CHEGA }); anima(q, [{ opacity: 1 }, { opacity: 0 }], 150, { delay: D - 300, fill: 'forwards' });
    caras?.forEach((src, i) => { const s = i ? 1 : -1, c = el('cara c' + i, null, R), im = new Image(), x = meio + 20; im.src = src; im.alt = ''; c.append(im); anima(c, [{ transform: `translateX(${s * 260}px) rotate(${s * 40}deg)`, opacity: 0 }, { transform: `translateX(${s * (x - 12)}px) rotate(${-s * 10}deg)`, opacity: 1, offset: .55 }, { transform: `translateX(${s * (x + 5)}px) rotate(${s * 5}deg)`, offset: .78 }, { transform: `translateX(${s * x}px)`, opacity: 1 }], 560, { delay: 200, easing: 'ease-out' }); anima(c, [{ opacity: 1 }, { opacity: 0 }], 180, { delay: D - 260, fill: 'forwards' }); });
  }
  return { mostra, tira };
})();
