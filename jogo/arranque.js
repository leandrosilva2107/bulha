// Tela de arranque: os banners de cada jogador aparecem de costas e viram um a um antes de começar a ação.
// O cartão do próprio jogador fica no fim, em destaque a vermelho.
const Arranque = (() => {
  const COR = {
    obras: ['#ffad2b', '#d66f10'],
    lobo: ['#46a0f5', '#1d5eb5'],
    arvore: ['#6bc74f', '#2d8232'],
    sombra: ['#9a6af5', '#4c269e'],
  };
  let el = null, timers = [], fimCb = null, acabou = false, tecla = null;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const limpaTimers = () => { for (const t of timers) clearTimeout(t); timers = []; };

  function termina() {
    if (acabou) return;
    acabou = true;
    limpaTimers();
    if (tecla) { removeEventListener('keydown', tecla, true); tecla = null; }
    const q = el, cb = fimCb;
    fimCb = null;
    if (q) {
      q.classList.add('sai');
      setTimeout(() => { if (q.isConnected) q.remove(); if (el === q) el = null; }, 320);
    }
    cb?.();
  }

  function esconde() {
    acabou = true;
    limpaTimers();
    if (tecla) { removeEventListener('keydown', tecla, true); tecla = null; }
    fimCb = null;
    if (el) { el.remove(); el = null; }
  }

  function mostra(onde, g, opt = {}) {
    esconde();
    acabou = false;
    fimCb = opt.onFim || null;
    const calmo = !!opt.calmo, bots = g.ps.filter(p => !p.me), eu = g.ps.find(p => p.me);
    const ordem = eu ? [...bots, eu] : bots;
    const total = ordem.length, cols = total > 12 ? 5 : 4;
    const resto = total % cols, spanEu = eu && resto ? cols - resto + 1 : 1;

    const r = document.createElement('section');
    r.id = 'arranque';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Jogadores da partida');
    r.innerHTML = `<div class="arr-fundo" aria-hidden="true"></div>
      <header class="arr-topo"><b>${esc(opt.titulo || g.m.nome || 'Bulha!')}</b><span>${total} jogadores${opt.sub ? ' · ' + esc(opt.sub) : ''}</span></header>
      <div class="arr-grelha" style="--cols:${cols}${total > 12 ? ';--rows:' + Math.ceil(total / cols) : ''}">
        ${ordem.map((p, i) => {
          const [c1, c2] = COR[p.kind] || ['#8b6bd6', '#4a2a80'];
          const med = p.med || 0, pers = CFG.personagens[p.kind]?.nome || '';
          const cls = 'arr-carta' + (p.me ? ' eu' : '') + (p.me && spanEu > 1 ? ' larga' : '');
          const sty = `--c1:${c1};--c2:${c2}${p.me && spanEu > 1 ? `;grid-column:span ${spanEu}` : ''}`;
          return `<div class="${cls}" style="${sty}" data-i="${i}">
            <div class="arr-eixo">
              <div class="arr-face arr-tras" aria-hidden="true"><span>${p.me ? '★' : 'BULHA!'}</span></div>
              <div class="arr-face arr-frente">
                ${p.me ? '<em class="arr-tu">TU</em>' : ''}
                <div class="arr-retrato">${opt.face(p)}</div>
                <div class="arr-info">
                  <small class="arr-pers">${esc(pers)}</small>
                  <b class="arr-nome">${esc(p.name)}</b>
                  <span class="arr-med">${opt.ic('medalha')}<b>${med}</b>${opt.fita(med)}</span>
                </div>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <footer class="arr-pe">Toca para saltar</footer>`;

    onde.append(r);
    el = r;
    if (calmo) r.classList.add('calmo');

    const cartas = [...r.querySelectorAll('.arr-carta')];
    const som = opt.som || (() => {}), ruido = opt.ruido || (() => {});
    const vira = (card, i) => {
      if (acabou) return;
      card.classList.add('virada');
      const ehEu = card.classList.contains('eu');
      if (ehEu) {
        ruido(.11, 1200, .14);
        som(392, 587, .14, 'triangle', .12);
        som(587, 880, .24, 'triangle', .12, .06);
      } else {
        const f = 320 + i * 28;
        ruido(.05, 1600, .06);
        som(f, f * 1.32, .09, 'triangle', .07);
      }
    };

    if (calmo) {
      cartas.forEach(c => c.classList.add('virada'));
      timers.push(setTimeout(termina, 1400));
    } else {
      let t = 420;
      const passo = total > 12 ? 120 : 175;
      cartas.forEach((c, i) => {
        if (i > 0 && c.classList.contains('eu')) t += 240;
        timers.push(setTimeout(() => vira(c, i), t));
        t += passo;
      });
      timers.push(setTimeout(termina, t + 1150));
    }

    r.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); termina(); });
    tecla = e => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        termina();
      }
    };
    addEventListener('keydown', tecla, true);
  }

  return { mostra, esconde, ativo: () => !acabou && !!el };
})();
