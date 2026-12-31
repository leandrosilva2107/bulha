// Escolha do local de entrada: depois dos cartões e antes da partida, cada jogador escolhe um ponto do mapa.
// Regras (Jorge, 29 e 30/12): escolhe primeiro quem tem menos medalhas, 6 segundos cada, passa logo ao escolher, os seguintes veem os pontos já ocupados e todos nascem ao mesmo tempo no fim.
// Os pontos são os sítios de nascer do mapa (g.m.spawns). Um ponto ocupado fica fechado. Quem deixa acabar o tempo fica no ponto livre mais longe dos outros.
const Entrada = (() => {
  const SEG = 6, BOT = [.7, 1.7], PAUSA = .35, PAUSA_MINHA = .95; // segundos: por jogador, quanto demora um bot, e o instante em que se vê a escolha antes de passar ao seguinte (a tua vê-se mais tempo)
  // H passa do chão do jogo para a imagem (0 a 1). Sai de mapas/mapa-entrada.js; se o mapa mudar, correr outra vez e colar aqui
  const LOCAIS = { mercado: { img: 'mapa-entrada.jpg', prop: 2000 / 1240, H: [.00009931563, -.00001418731, .1960942, 0, .0001186133, .02324576, 0, -.00002837462, 1],
    pontos: [[3084, 300, 'Camiões', 'Camiões'], [2100, 660, 'Armazém', 'Armazém'], [2340, 1620, 'Armazém', 'Armazém'], [3468, 1212, 'Armazém', 'Armazém'], [996, 2052, 'Peixaria', 'Peixe'], [444, 3132, 'Frangos', ''], [1476, 3636, 'Mercearia', ''], [492, 4332, 'Padaria', 'Padaria'], [444, 5340, 'Jardim', 'Jardim'], [1236, 5460, 'Jardim', 'Jardim'], [1980, 5292, 'Cestos', ''], [4908, 1980, 'Talho', 'Talho'], [5460, 2820, 'Vinhos', 'Vinhos'], [4860, 3564, 'Bebidas', ''], [5556, 4356, 'Roupa', 'Roupa'], [5340, 5436, 'Roupa', 'Roupa'], [4356, 5172, 'Brinquedos', ''], [1860, 6468, 'Rua', 'Rua'], [3060, 6468, 'Rua', 'Rua'], [4164, 6372, 'Rua', 'Rua']],
    // o contorno de cada zona na imagem (2000 por 1240), para a acender quando a escolhes
    lado: [2000, 1240], zonas: { Camiões: '885,60 915,42 1180,42 1203,68 1203,135 1165,165 1140,165 1085,140 1040,160 1005,132 960,132 925,165 885,135', Armazém: '778,98 880,98 885,140 925,165 960,132 1005,132 1040,160 1085,140 1140,165 1198,140 1198,268 1044,272 1044,296 775,296', Peixaria: '535,330 690,330 660,370 652,505 620,517 440,515 415,490 420,400 460,365 530,365', Frangos: '400,520 620,520 620,548 520,556 440,590 398,610 392,560', Mercearia: '640,590 665,524 770,522 782,540 770,650 782,775 765,790 660,790 648,770 640,680', Padaria: '400,640 440,590 530,560 600,575 640,640 600,640 540,620 500,680 510,740 560,775 500,782 385,790 378,745 408,712', Jardim: '372,803 650,803 692,848 702,870 660,960 655,993 352,993', Cestos: '700,835 720,823 745,823 762,880 762,990 657,990 657,960 690,890', Talho: '1010,345 1235,318 1440,318 1450,352 1300,352 1288,490 1270,505 1010,505', Vinhos: '1310,350 1480,352 1572,438 1520,612 1322,580', Bebidas: '1165,522 1290,522 1292,590 1420,590 1530,625 1560,648 1310,648 1298,795 1180,798 1163,770 1175,660 1160,560', Roupa: '1325,655 1560,650 1605,740 1610,818 1636,995 1335,995 1335,860 1318,780', Brinquedos: '1200,823 1290,823 1318,840 1318,992 1200,992 1186,970 1186,840', Rua: '672,1010 1292,1010 1302,1195 1280,1220 690,1222 662,1195' } } };
  for (const k in LOCAIS) new Image().src = LOCAIS[k].img; // fica pronta antes de ser precisa
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const VISTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  let el = null, vez = 0, raf = 0, olho = null;

  // do chão do jogo para a imagem, em percentagem
  const naImagem = (H, x, y) => { const w = H[6] * x + H[7] * y + H[8]; return { px: (H[0] * x + H[1] * y + H[2]) / w * 100, py: (H[3] * x + H[4] * y + H[5]) / w * 100 }; };
  const pontos = g => { const L = LOCAIS[g.m.id]; return g.m.spawns.map(([x, y], i) => { const n = L.pontos.reduce((a, b) => Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a); return { i, x, y, zona: n[2], nome: n[3], ...naImagem(L.H, x, y), de: null }; }); };
  const titulos = g => SALAS[g.m.id].l.map(q => ({ nome: q[3], ...naImagem(LOCAIS[g.m.id].H, q[1], q[2]) })); // só as regiões principais (safe.js) têm título
  const sitio = q => q.nome || 'Local ' + (q.i + 1); // para quem usa leitor de ecrã: os pontos fora das regiões não têm título
  const ordem = ps => ps.map(p => [p, Math.random()]).sort((a, b) => (a[0].med || 0) - (b[0].med || 0) || a[1] - b[1]).map(q => q[0]); // empate: à sorte
  const folga = (P, q) => { const o = P.filter(k => k.de); return o.length ? Math.min(...o.map(k => dist(k, q))) : 0; };
  const longe = P => { const L = P.filter(q => !q.de); return L.some(q => folga(P, q)) ? L.reduce((a, b) => folga(P, b) > folga(P, a) ? b : a) : L[Math.random() * L.length | 0]; };
  // os bots gostam de espaço, mas não vão todos para o ponto mais vazio
  const doBot = P => { const L = P.filter(q => !q.de).sort((a, b) => folga(P, b) - folga(P, a)); return L[Math.random() * Math.max(1, L.length * .6) | 0]; };

  function esconde() { vez++; cancelAnimationFrame(raf); olho?.disconnect(); olho = null; el?.remove(); el = null; }

  // põe o título de cada região o mais perto possível do centro dela, sem tapar pontos, outros títulos nem as margens. Conta já com os alfinetes que podem aparecer, para os títulos não mudarem de sítio a meio
  function arruma(r) {
    const mapa = r.querySelector('.en-mapa'), chao = r.querySelector('.en-chao'), W = mapa.clientWidth, H = mapa.clientHeight; if (!W || !H) return; const ox = chao.offsetLeft - chao.offsetWidth / 2, oy = chao.offsetTop, alt = Math.max(31, H * .082), d = Math.max(11, H * .028);
    const T = [...r.querySelectorAll('.en-t')].map(s => ({ s, x: ox + s.offsetLeft, y: oy + s.offsetTop, w: s.offsetWidth + 4, h: s.offsetHeight + 2, c: null })), Q = [...r.querySelectorAll('.en-p')].map(b => ({ x: ox + b.offsetLeft, y: oy + b.offsetTop })), fixos = ['.en-tit', '.en-rel'].map(q => { const e = r.querySelector(q); return [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]; });
    const tapa = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])), caixa = (q, [dx, dy]) => [q.x + dx - q.w / 2, q.y + dy - q.h / 2, q.w, q.h];
    const passo = H * .02, O = []; for (let a = -6; a < 7; a++) for (let b = -6; b < 7; b++) O.push([a * passo * 1.3, b * passo]);
    for (let volta = 0; volta < 4; volta++) for (const q of T) {
      let bom = 1e9, melhor = null; for (const o of O) {
        const c = caixa(q, o); let n = Math.hypot(...o) / passo * 6 + (c[2] * c[3] - tapa(c, [3, 3, W - 6, H - 6])) * 10; for (const f of fixos) n += tapa(c, f) * 4;
        for (const k of Q) n += tapa(c, [k.x - alt / 2 - 1, k.y - alt * 1.2, alt + 2, alt * 1.2]) * 3 + tapa(c, [k.x - d - 1, k.y - d - 1, d * 2 + 2, d * 2 + 2]) * 4; for (const k of T) if (k !== q && k.c) n += tapa(c, caixa(k, k.c)) * 5;
        if (n < bom) { bom = n; melhor = o; } } q.c = melhor;
    }
    for (const q of T) q.s.style.translate = `calc(-50% + ${q.c[0].toFixed(1)}px) calc(-50% + ${q.c[1].toFixed(1)}px)`;
  }

  // opt: retrato(kind, tint), cara(kind, tint), som, ruido, calmo, pronto (as posições já estão postas, o ecrã ainda tapa), onFim
  function mostra(onde, g, opt) {
    esconde(); const eu = vez, L = LOCAIS[g.m.id], P = pontos(g), O = ordem(g.ps), N = O.length, som = opt.som || (() => {}), ruido = opt.ruido || (() => {}), r = document.createElement('section');
    r.id = 'entrada'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Escolhe o teu local de entrada'); if (opt.calmo) r.classList.add('calmo');
    r.innerHTML = `<div class="en-mapa"><div class="en-chao" style="aspect-ratio:${L.prop};background-image:url(${L.img})"><svg class="en-zona" viewBox="0 0 ${L.lado.join(' ')}" aria-hidden="true"><path class="som" fill-rule="evenodd"/><path class="cor"/></svg>${P.map(q => `<button class="en-p" data-p="${q.i}" style="left:${q.px.toFixed(2)}%;top:${q.py.toFixed(2)}%" aria-label="${esc(sitio(q))}" aria-disabled="true"><i></i></button>`).join('')}${titulos(g).map(q => `<span class="en-t" data-t="${esc(q.nome)}" style="left:${q.px.toFixed(2)}%;top:${q.py.toFixed(2)}%">${esc(q.nome)}</span>`).join('')}</div>
        <header class="en-tit"><b>Escolhe o teu local de entrada</b><span></span></header>
        <div class="en-rel"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="d" cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="24"/><circle class="v" cx="32" cy="32" r="24" pathLength="1"/></svg><b></b><em>Toca num ponto</em></div></div>
      <aside class="en-lado"><p class="en-agora" aria-live="polite"></p><div class="en-atual"></div><ol class="en-lista"></ol></aside>`;
    onde.append(r); el = r; arruma(r); olho = new ResizeObserver(() => arruma(r)); olho.observe(r.querySelector('.en-mapa')); document.fonts?.ready.then(() => { if (eu === vez) arruma(r); });
    const $ = s => r.querySelector(s), bt = [...r.querySelectorAll('.en-p')], atual = $('.en-atual'), lista = $('.en-lista'), arco = $('.en-rel .v'), num = $('.en-rel b');
    let c = -1, t = -.45, fase = 'espera', bot = 0, seg = 0, acabou = false; // fase: espera, escolhe, mostra, fim

    // a lista fica sempre pela ordem de escolha (menos medalhas primeiro). A linha de quem está a escolher encolhe para um risco amarelo: o cartão grande é ela
    const visual = p => { const q = Cartoes.certo(p.cartao); return { mol: `m-${q.moldura}`, cara: `<img src="${opt.cara(p.kind, p.tint || 0)}" alt="" style="background-image:url(${Cartoes.fundo(q.fundo)})">` }; };
    lista.innerHTML = O.map(p => `<li class="falta${p.me ? ' eu' : ''}">${visual(p).cara}<b>${esc(p.name)}</b>${p.me ? '<em>TU</em>' : ''}<small>${Cartoes.medalha}${p.med || 0}</small><i>${VISTO}</i></li>`).join('');
    const estado = (k, e) => { const li = lista.children[k], p = O[k]; li.classList.remove('falta', 'vez', 'ok'); li.classList.add(e); li.setAttribute('aria-label', `${p.me ? 'Tu' : p.name}, ${p.med || 0} medalhas, ${e === 'ok' ? 'já escolheu: ' + sitio(p.onde) : e === 'vez' ? 'a escolher' : 'ainda não escolheu'}`); };
    const ate = k => { const li = lista.children[k]; return li.offsetTop + li.offsetHeight / 2 - atual.offsetTop - atual.offsetHeight / 2; };
    function relogio(f) { f = Math.max(0, Math.min(1, f)); arco.style.strokeDashoffset = 1 - f; }

    function proximo() {
      r.classList.remove('foco'); const velho = atual.firstElementChild, k = c; c++; const p = O[c];
      if (k >= 0) estado(k, 'ok'); estado(c, 'vez');
      if (velho && !opt.calmo) { velho.remove(); velho.classList.add('vai'); atual.after(velho); velho.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${ate(k)}px) scale(.5, .3)`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.4,0,.7,1)' }).onfinish = () => velho.remove(); } else velho?.remove();
      const d = document.createElement('div'); d.className = 'en-cartao'; d.innerHTML = Cartoes.html(p, opt.retrato, c) + `<span class="en-selo">${VISTO}</span>`; atual.append(d);
      if (!opt.calmo) d.animate([{ transform: `translateY(${ate(c)}px) scale(.5, .3)`, opacity: .2 }, { transform: 'scale(1.05)', opacity: 1, offset: .72 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
      r.classList.toggle('minha', !!p.me); $('.en-agora').textContent = p.me ? 'É a tua vez!' : 'A escolher'; $('.en-tit span').textContent = `Escolha ${c + 1}/${N}`;
      for (const q of P) bt[q.i].setAttribute('aria-disabled', !p.me || !!q.de);
      fase = 'escolhe'; t = 0; seg = SEG; bot = BOT[0] + Math.random() * (BOT[1] - BOT[0]); num.textContent = SEG; r.classList.remove('pressa'); relogio(1);
      if (p.me) { som(523, 784, .16, 'triangle', .13); som(784, 1046, .22, 'triangle', .12, .1); }
    }
    function fica(p, q) {
      if (fase !== 'escolhe' || q.de) return; q.de = p; p.onde = q; fase = 'mostra'; t = 0; const b = bt[q.i];
      b.classList.add('cheio'); if (p.me) b.classList.add('eu'); const v = visual(p); b.querySelector('i').className = v.mol; b.querySelector('i').innerHTML = v.cara; if (p.me) { acende(q); if (q.nome) r.querySelector(`.en-t[data-t="${q.nome}"]`)?.classList.add('meu'); } b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-label', `${sitio(q)}, ocupado por ${p.me ? 'ti' : p.name}`);
      r.classList.remove('minha', 'pressa'); atual.firstElementChild.classList.add('feito'); $('.en-agora').innerHTML = `${VISTO}${esc(q.nome || 'Escolhido')}`;
      if (p.me) { ruido(.08, 900, .12); som(440, 880, .2, 'triangle', .14); } else som(360, 480, .08, 'triangle', .06);
    }
    function acende(q) { const z = L.zonas[q.zona]; if (!z) return; const d = 'M' + z.replaceAll(' ', 'L') + 'Z'; $('.en-zona .cor').setAttribute('d', d); $('.en-zona .som').setAttribute('d', `M-900 -200H${L.lado[0] + 900}V${L.lado[1] + 200}H-900Z` + d); $('.en-zona').classList.add('on'); r.classList.add('foco'); }
    function fim() {
      fase = 'fim'; t = 0; estado(c, 'ok'); r.classList.remove('foco'); r.classList.add('todos'); $('.en-tit b').textContent = 'Todos a entrar!'; $('.en-tit span').textContent = ''; som(392, 784, .3, 'triangle', .13); som(587, 1174, .34, 'triangle', .11, .12);
    }
    function sai() {
      acabou = true; for (const p of g.ps) { const q = p.onde; p.x = p.xa = q.x; p.y = p.ya = q.y; p.casa = [q.x, q.y]; if (!p.me) p.aim = Math.atan2(g.m.h / 2 - q.y, g.m.w / 2 - q.x); delete p.onde; }
      opt.pronto?.(); const m = P.find(q => q.de?.me), ch = $('.en-chao'); ch.style.transformOrigin = `${m.px}% ${m.py}%`; r.classList.add('sai'); setTimeout(() => { if (eu === vez) { el?.remove(); el = null; } }, 520); opt.onFim?.();
    }
    r.addEventListener('pointerdown', e => { e.stopPropagation(); const b = e.target.closest('.en-p'); if (b) toca(b); }); r.addEventListener('click', e => { const b = e.target.closest('.en-p'); if (b && !e.detail) toca(b); }); // click sem dedo: teclado
    function toca(b) { const q = P[b.dataset.p]; if (fase !== 'escolhe' || !O[c].me) return; if (q.de) { b.classList.remove('nao'); void b.offsetWidth; b.classList.add('nao'); som(200, 150, .1, 'triangle', .1); return; } fica(O[c], q); }

    for (const p of O) p.onde = null; $('.en-tit span').textContent = `${N} jogadores`;
    let antes = performance.now();
    const passo = agora => { // com o ecrã desligado o tempo não corre
      if (eu !== vez || acabou) return; raf = requestAnimationFrame(passo); t += Math.max(0, Math.min(.25, (agora - antes) / 1000)); antes = agora;
      if (fase === 'espera') { if (t >= 0) proximo(); }
      else if (fase === 'escolhe') {
        const p = O[c], falta = SEG - t, s = Math.max(1, Math.ceil(falta)); relogio(falta / SEG);
        if (s !== seg) { seg = s; num.textContent = s; if (!opt.calmo) num.animate([{ transform: 'scale(1.4)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); if (p.me) som(s < 3 ? 740 : 620, s < 3 ? 740 : 620, .07, 'triangle', .12); r.classList.toggle('pressa', s < 3); }
        if (falta <= 0) fica(p, longe(P)); else if (!p.me && t >= bot) fica(p, doBot(P));
      } else if (fase === 'mostra') { if (t >= (O[c].me ? PAUSA_MINHA : PAUSA)) c + 1 < N ? proximo() : fim(); }
      else if (t >= .9) sai();
    };
    raf = requestAnimationFrame(passo);
  }
  return { mostra, esconde, tem: g => !!LOCAIS[g?.m.id] };
})();
