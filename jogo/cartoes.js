// Cartões dos jogadores: o catálogo de fundos, emblemas e molduras, o que se desbloqueia e o desenho de um cartão.
// Tudo isto é só do cartão: não mexe na personagem, na skin nem nas regras da partida.
// Para juntar uma peça: uma linha em CAT e, conforme o tipo, uma pintura em PINTA, um desenho em EMB ou um estilo .m-<id> em cartoes.css
const Cartoes = (() => {
  const RAR = { comum: ['Comum', '#8d86a3'], raro: ['Raro', '#2f8fe8'], epico: ['Épico', '#a14df0'], lendario: ['Lendário', '#f09a12'] };
  // como se ganha: preco [quanto, 'caricas' ou 'berlindes'] ou meta [número do perfil, quanto, texto]. Sem nenhum, é de todos desde o início. Valores de teste
  const CAT = {
    fundo: {
      raios: { nome: 'Raios', rar: 'comum' },
      galaxia: { nome: 'Galáxia', rar: 'raro', preco: [40, 'caricas'] },
      gelo: { nome: 'Gelo', rar: 'epico', meta: ['j', 5, 'Joga 5 partidas'] },
      chamas: { nome: 'Chamas', rar: 'lendario', preco: [5, 'berlindes'] },
    },
    emblema: {
      carica: { nome: 'Carica', rar: 'comum' },
      caveira: { nome: 'Caveira', rar: 'raro', meta: ['kills', 10, 'Faz 10 kills'] },
      diamante: { nome: 'Diamante', rar: 'epico', preco: [5, 'berlindes'] },
      coroa: { nome: 'Coroa', rar: 'lendario', meta: ['vit', 1, 'Ganha uma partida'] },
    },
    moldura: {
      normal: { nome: 'Normal', rar: 'comum' },
      metal: { nome: 'Metálica', rar: 'raro', preco: [40, 'caricas'] },
      ouro: { nome: 'Dourada', rar: 'epico', meta: ['med', 300, 'Junta 300 medalhas'] },
      energia: { nome: 'Energia', rar: 'lendario', meta: ['top6', 5, 'Fica 5 vezes no top 6'] },
    },
  };
  const TIPOS = Object.keys(CAT), NOMES_TIPO = { fundo: 'Fundos', emblema: 'Emblemas', moldura: 'Molduras' }, BASE = { fundo: 'raios', emblema: 'carica', moldura: 'normal' };
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  /* ---------- fundos: pintados uma vez e guardados como imagem ---------- */
  const LW = 512, LH = 288, TAU = Math.PI * 2;
  const sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const luz = (c, x, y, r, a, b = 'rgba(255,255,255,0)') => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, LW, LH); };
  const liso = (c, ...cs) => { const q = c.createLinearGradient(0, 0, LW * .35, LH); cs.forEach((k, i) => q.addColorStop(i / (cs.length - 1), k)); c.fillStyle = q; c.fillRect(0, 0, LW, LH); };
  const forma = (c, cor, p) => { c.fillStyle = cor; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  const PINTA = {
    raios(c) {
      liso(c, '#3fd3bf', '#1b9c8f', '#0f6f69'); const X = 170, Y = 150;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .1; forma(c, 'rgba(255,255,255,.13)', [[X, Y], [X + Math.cos(a) * 700, Y + Math.sin(a) * 700], [X + Math.cos(a + .26) * 700, Y + Math.sin(a + .26) * 700]]); }
      luz(c, X, Y, 190, 'rgba(235,255,250,.6)');
    },
    galaxia(c) {
      const r = sorte(77); liso(c, '#2a1a7a', '#4b2aa8', '#1b1257'); luz(c, 400, 40, 230, 'rgba(255,92,190,.75)', 'rgba(255,92,190,0)'); luz(c, 90, 270, 260, 'rgba(48,190,255,.6)', 'rgba(48,190,255,0)'); luz(c, 165, 130, 180, 'rgba(214,190,255,.72)', 'rgba(150,110,255,0)');
      for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.35 + r() * .6})`; c.beginPath(); c.arc(r() * LW, r() * LH, .8 + r() * r() * 2.6, 0, TAU); c.fill(); }
      const X = 418, Y = 178, R = 40; c.save(); c.translate(X, Y); c.rotate(-.35); // planeta com anel: metade do anel passa por trás
      const anel = (a, b) => { c.strokeStyle = '#ffd98a'; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 70, 19, 0, a, b); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; c.stroke(); };
      anel(Math.PI, TAU); const q = c.createRadialGradient(-14, -16, 4, 0, 0, R * 1.1); q.addColorStop(0, '#ffc1e6'); q.addColorStop(.55, '#f063b6'); q.addColorStop(1, '#8a2a9c'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); anel(0, Math.PI); c.restore();
    },
    gelo(c) {
      const r = sorte(31); liso(c, '#dff7ff', '#8fd6fb', '#3f93e0'); luz(c, 165, 120, 200, 'rgba(255,255,255,.85)');
      const cristal = (x, y, l, h, a) => { c.save(); c.translate(x, y); c.rotate(a); forma(c, '#5fb4f0', [[-l, 0], [-l, -h * .72], [0, -h], [0, 0]]); forma(c, '#a9e2ff', [[0, 0], [0, -h], [l * .45, -h * .8], [l * .3, 0]]); forma(c, '#3b86d6', [[l * .3, 0], [l * .45, -h * .8], [l, -h * .66], [l, 0]]); forma(c, 'rgba(255,255,255,.75)', [[-l * .78, -h * .2], [-l * .78, -h * .66], [-l * .55, -h * .73], [-l * .55, -h * .2]]); c.restore(); };
      for (const q of [[300, 300, 22, 120, -.18], [470, 310, 34, 215, .16], [405, 310, 30, 165, -.06], [350, 312, 24, 92, .2], [508, 312, 26, 128, .32], [18, 310, 26, 130, -.22], [64, 316, 22, 84, .12]]) cristal(...q);
      for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.5 + r() * .5})`; c.beginPath(); c.arc(r() * LW, r() * LH * .8, 1 + r() * 2.8, 0, TAU); c.fill(); }
    },
    chamas(c) {
      const r = sorte(12); liso(c, '#7d1230', '#d4311f', '#ff8a1f'); luz(c, 165, 160, 210, 'rgba(255,226,130,.8)', 'rgba(255,150,40,0)');
      const linguas = (cor, base, alt, n, f) => { c.fillStyle = cor; c.beginPath(); c.moveTo(-20, LH + 5); const l = (LW + 40) / n; for (let i = 0; i < n; i++) { const x = -20 + i * l, h = alt * (.6 + .4 * Math.abs(Math.sin(i * 2.1 + f))), k = l * .18; c.quadraticCurveTo(x + l * .06, LH - base, x + l * .55 + k, LH - base - h); c.quadraticCurveTo(x + l * .72, LH - base - h * .3, x + l, LH - base * .8); } c.lineTo(LW + 20, LH + 5); c.fill(); };
      linguas('#f0501c', 95, 170, 6, .4); linguas('#ff8d1e', 66, 125, 7, 1.7); linguas('#ffc93a', 34, 84, 8, 2.9);
      for (let i = 0; i < 22; i++) { c.fillStyle = r() < .5 ? '#ffe28a' : '#ffb03a'; c.beginPath(); c.arc(r() * LW, r() * LH * .75, 1 + r() * 2.6, 0, TAU); c.fill(); }
    },
  };
  const feitos = {};
  function fundo(id) { if (!PINTA[id]) id = BASE.fundo; if (!feitos[id]) { const t = document.createElement('canvas'); t.width = LW; t.height = LH; PINTA[id](t.getContext('2d')); feitos[id] = t.toDataURL('image/jpeg', .9); } return feitos[id]; }

  /* ---------- emblemas: 64 por 64, com volume e contorno da mesma cor ---------- */
  const dentes = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, r = i % 2 ? 25 : 29.5; return `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`; }).join('L');
  const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const EMB = {
    carica: `${grad('a', '#ff7a63', '#c81f1a')}${grad('b', '#ff5a46', '#e02a22')}<path d="M${dentes}Z" fill="url(#a)" stroke="#6d0f1e" stroke-width="3.500"/><circle cx="32" cy="32" r="18.500" fill="url(#b)" stroke="#ffb3a2" stroke-width="2"/><path d="M26 20h8.500c6 0 8.500 6.500 4.500 10.200 6 2.800 4.500 13.800-4.500 13.800H26zM31 25v4.500h3c3 0 3-4.500 0-4.500zm0 9v5h3.500c3.500 0 3.500-5 0-5z" fill="#fff" fill-rule="evenodd"/><path d="M15 26c2-6 6-10 12-12" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.500" stroke-linecap="round"/>`,
    caveira: `${grad('a', '#ffffff', '#b9c6e6')}<path d="M32 5C16 5 7 16 7 29c0 8 3 13 9 16v8c0 3 2 5 5 5h22c3 0 5-2 5-5v-8c6-3 9-8 9-16C57 16 48 5 32 5z" fill="url(#a)" stroke="#39406e" stroke-width="3.500" stroke-linejoin="round"/><path d="M13 27l14 5c2 6-1 11-6 11s-9-6-8-16zM51 27l-14 5c-2 6 1 11 6 11s9-6 8-16z" fill="#39406e"/><circle cx="21" cy="36" r="3" fill="#ff5a5a"/><circle cx="43" cy="36" r="3" fill="#ff5a5a"/><path d="M32 40l3.500 6h-7zM26 51v6M32 51v6M38 51v6" fill="#39406e" stroke="#39406e" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`,
    diamante: `<path d="M17 9h30l12 16-27 32L5 25z" fill="#3fc4f5" stroke="#124a8c" stroke-width="3.500" stroke-linejoin="round"/><path d="M17 11l-10 14h14z" fill="#8be6ff"/><path d="M18 11h13L22 25z" fill="#c9f6ff"/><path d="M33 11h13l-4 14z" fill="#8be6ff"/><path d="M32 11l10 14H22z" fill="#eefcff"/><path d="M47 11l10 14H43z" fill="#2ea4e6"/><path d="M7 26h14l10 27z" fill="#55cdf8"/><path d="M22 26h20L32 54z" fill="#9deaff"/><path d="M43 26h14L33 53z" fill="#1f86d2"/><path d="M14 20l5-7" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`,
    coroa: `${grad('a', '#ffec7a', '#f29a12')}${grad('b', '#ff7d8c', '#c4173f')}<path d="M8 48L4 20l15 11L32 8l13 23 15-11-4 28z" fill="url(#a)" stroke="#7d3d08" stroke-width="3.500" stroke-linejoin="round"/><path d="M8 46h48v10H8z" fill="#ffc52e" stroke="#7d3d08" stroke-width="3.500" stroke-linejoin="round"/><circle cx="32" cy="38" r="6" fill="url(#b)" stroke="#7d3d08" stroke-width="2.500"/><circle cx="5.500" cy="18" r="4" fill="#fff3b0" stroke="#7d3d08" stroke-width="2.500"/><circle cx="32" cy="7" r="4.500" fill="#fff3b0" stroke="#7d3d08" stroke-width="2.500"/><circle cx="58.500" cy="18" r="4" fill="#fff3b0" stroke="#7d3d08" stroke-width="2.500"/><path d="M12 28l6 5" stroke="#fff" stroke-opacity=".9" stroke-width="3" stroke-linecap="round"/>`,
  };
  const img = s => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${s}</svg>`);
  const emblema = id => feitos['e' + id] ||= img(EMB[id] || EMB[BASE.emblema]);
  const MED = img(`${grad('a', '#fff08a', '#f5a315')}<path d="M12 3h15l9 22-14 6zM52 3H37l-9 22 14 6z" fill="#e8392c" stroke="#5a1030" stroke-width="3.500" stroke-linejoin="round"/><circle cx="32" cy="42" r="18.500" fill="url(#a)" stroke="#7d3d08" stroke-width="3.500"/><path d="M27 37l6-5v20" fill="none" stroke="#a75a08" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
  const EST = img(`${grad('a', '#d9f6ff', '#38a9f2')}<path d="M32 4l8.500 18 19.500 2.500-14.300 13.700L49.300 58 32 48.500 14.700 58l3.600-19.800L4 24.500 23.500 22z" fill="url(#a)" stroke="#123f86" stroke-width="4" stroke-linejoin="round"/><path d="M29 14l-4 9" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`);

  /* ---------- um cartão ---------- */
  const PART = { galaxia: 4, gelo: 5, chamas: 5 }; // quantas partículas têm os fundos especiais
  const certo = q => { const r = {}; for (const t of TIPOS) r[t] = CAT[t][q?.[t]] ? q[t] : BASE[t]; return r; };
  // p: { name, kind, tint, med, nivel, cartao, me }; retrato: função que dá a imagem da personagem
  function html(p, retrato, i = 0) {
    const q = certo(p.cartao), n = PART[q.fundo] || 0, nome = String(p.name);
    return `<div class="ct m-${q.moldura} f-${q.fundo}${p.me ? ' eu' : ''}" data-i="${i}" role="img" aria-label="${esc(nome)}${p.me ? ', tu' : ''}, ${CFG.personagens[p.kind]?.nome || ''}, ${p.med || 0} medalhas, nível ${p.nivel || 1}">
      <div class="ct-mol"><i></i></div>
      <div class="ct-fundo" style="background-image:url(${fundo(q.fundo)})">${n ? `<div class="ct-part">${Array.from({ length: n }, (_, k) => `<i style="left:${8 + (k * 37 + i * 23) % 86}%;top:${12 + (k * 29 + i * 17) % 66}%;animation-delay:-${(k * .77 + i * .31).toFixed(2)}s"></i>`).join('')}</div>` : ''}</div>
      <div class="ct-canto"></div>
      <div class="ct-fig"><img src="${retrato(p.kind, p.tint || 0)}" alt=""></div>
      <div class="ct-num"><span><img src="${MED}" alt=""><b>${p.med || 0}</b></span><span><img src="${EST}" alt=""><b>${p.nivel || 1}</b></span></div>
      <div class="ct-nome"><b style="--n:${Math.max(7, [...nome].length)}">${esc(nome)}</b></div>
      <img class="ct-emb" src="${emblema(q.emblema)}" alt="">${p.me ? '<em class="ct-tu">TU</em>' : ''}
      <div class="ct-brilho"><i></i></div></div>`;
  }

  /* ---------- o que é teu ---------- */
  const meu = save => { const c = save.cartao ||= { ...BASE, tem: {} }; c.tem ||= {}; for (const t of TIPOS) { c.tem[t] ||= []; if (!tem(save, t, c[t])) c[t] = BASE[t]; } return c; };
  const tem = (save, t, id) => { const q = CAT[t][id]; return !!q && (!q.preco && !q.meta || (save.cartao?.tem?.[t] || []).includes(id)); };
  // guarda o que já foi merecido, para não se perder se as medalhas descerem. n: números somados do perfil
  function merece(save, n) { const c = meu(save), novos = []; for (const t of TIPOS) for (const id in CAT[t]) { const m = CAT[t][id].meta; if (m && !tem(save, t, id) && (n[m[0]] || 0) >= m[1]) { c.tem[t].push(id); novos.push([t, id]); } } return novos; }
  function compra(save, t, id) { const q = CAT[t]?.[id]; if (!q?.preco || tem(save, t, id) || save[q.preco[1]] < q.preco[0]) return false; save[q.preco[1]] -= q.preco[0]; meu(save).tem[t].push(id); return true; }

  /* ---------- dados de demonstração dos adversários (são bots): medalhas, nível e cartão à sorte ---------- */
  // Corre depois de a partida estar criada, por isso não muda a força dos bots. O cartão nunca depende da personagem e não há dois iguais
  function demo(ps, save, nivel) {
    const usados = new Set(), chave = q => TIPOS.map(t => q[t]).join(), um = t => { const l = Object.keys(CAT[t]), r = Math.random(); return l[r < .28 ? 0 : r < .55 ? 1 : r < .8 ? 2 : 3]; };
    for (const p of ps) if (p.me) { const c = meu(save); p.cartao = certo(c); p.nivel = nivel; usados.add(chave(p.cartao)); }
    for (const p of ps) if (!p.me) { let q, i = 0; do q = { fundo: um('fundo'), emblema: um('emblema'), moldura: um('moldura') }; while (usados.has(chave(q)) && ++i < 60); usados.add(chave(q)); p.cartao = q; p.med = Math.floor(Math.random() ** 1.5 * 2400); p.nivel = 1 + Math.floor(Math.random() ** 1.4 * 60); }
  }
  // ordem à sorte: de várias baralhadas fica a que tem menos personagens iguais encostadas
  function ordem(ps, cols = 4) {
    let melhor = null, menos = 1e9;
    for (let k = 0; k < 600 && menos; k++) { const a = [...ps]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } let n = 0; a.forEach((p, i) => { if ((i + 1) % cols && a[i + 1]?.kind === p.kind) n++; if (a[i + cols]?.kind === p.kind) n++; }); if (n < menos) { menos = n; melhor = a; } }
    return melhor;
  }
  return { medalha: `<img src="${MED}" alt="medalhas">`, CAT, TIPOS, NOMES_TIPO, RAR, BASE, html, fundo, emblema, meu, tem, merece, compra, demo, ordem, certo };
})();
