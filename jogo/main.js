{
const $ = s => document.querySelector(s), cv = $('#tela'), X = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; Golpes.calmo(calm);
const KEY = 'bulha.v1', save = Object.assign({ med: {}, melhor: {}, xp: 0, berlindes: CFG.caricas.berlindes, torneios: 0, finais: 0, vitorias: 0, kind: 'obras', mudo: false, nome: '', kos: 0, visual: {}, tem: {}, cintos: {}, manhas: {}, mis: null }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
// quem já jogou a versão com troféus e moedas não perde nada
if (save.caricas == null) { save.caricas = save.moedas ?? CFG.caricas.inicio; if (save.trofeus) save.med[save.kind] = save.trofeus; if (typeof save.melhor !== 'object') save.melhor = {}; }
if (!CFG.personagens[save.kind]) save.kind = 'obras';
if (save.manhas.obras === 1) { save.manhas.obras = { capacete: 1 }; } save.usa = save.usa || {}; save.jogos = save.jogos || {}; const manhaDe = k => { const t = save.manhas[k] || {}, u = save.usa[k]; return t[u] ? u : Object.keys(t)[0] || ''; }; // manhas compradas e a que se leva para a partida
if (save.viu2 && !save.viu3) save.kind = 'arvore'; save.viu3 = 1; if (save.viu2 && !save.viu4) save.kind = 'sombra'; save.viu4 = 1; if (save.viu1 && !save.viu2) save.kind = 'lobo'; save.viu2 = 1; // mostra logo a personagem nova
if (!save.viu1) { save.viu1 = 1; save.kind = 'sombra'; }
if (save.modo !== 'treino') save.modo = 'mercado'; // só há o supermercado e o treino
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
let W, Hh, dpr, Z = 1, g = null, T = null, paused = false, aArrancar = false, endT = 0, cam = { x: 0, y: 0 }, parts = [], shake = 0, count = 0, now = 0, watching = null, perk = null, phase = 1, pts = 0;
function size() { W = Deitado.w; Hh = Deitado.h; const pr = devicePixelRatio || 1; dpr = Math.min(pr, 3); /* nomes e barras usam toda a nitidez do ecrã; o 3D fica no máximo a 2 */ cv.width = W * dpr; cv.height = Hh * dpr; Z = Math.max(.42, Math.min(1.25, Math.sqrt(W * Hh) / 880)) / (g?.m.zona ? CFG.camara.longeZona : CFG.camara.longe); Cena.size(W, Hh, Math.min(pr, 2), Z); }
try { Cena.init($('#tela3d')); Palco.init(); } catch (e) { $('#ui').innerHTML = '<h1>Bulha!<small>Este browser não consegue mostrar 3D. Experimenta abrir o link no Chrome atualizado.</small></h1>'; throw e; }
const ajusta = () => { if (deitar()) { size(); if (ui.classList.contains('casa') && !ui.hidden) menu(); } };
deitar(); size(); new ResizeObserver(ajusta).observe(document.documentElement);
const sig = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';

/* ---------- som, feito na hora ---------- */
let ac, noise; const wake = () => { try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => { }); } catch { } };
function tone(f0, f1, d, type = 'square', v = .08, w = 0) { if (!ac || save.mudo || ac.state !== 'running') return; const t = ac.currentTime + w, o = ac.createOscillator(), G = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); G.gain.setValueAtTime(v, t); G.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(G).connect(ac.destination); o.start(t); o.stop(t + d); }
function hiss(d, f, v = .15) { if (!ac || save.mudo || ac.state !== 'running') return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const t = ac.currentTime, s = ac.createBufferSource(), q = ac.createBiquadFilter(), G = ac.createGain(); s.buffer = noise; q.type = 'bandpass'; q.frequency.value = f; G.gain.setValueAtTime(v, t); G.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(G).connect(ac.destination); s.start(t); s.stop(t + d); }

/* ---------- ecrãs ---------- */
const ui = $('#ui'), hud = $('#hud');
function show(html, cls) { ui.className = cls; ui.innerHTML = html; ui.hidden = false; ui.scrollTop = 0; hud.hidden = true; }
const face = p => `<img class="cara" src="${Palco.cara(p.kind, p.tint || 0)}" alt="">`;
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), K = Object.keys(CFG.personagens), cor = k => save.visual[k] || 0, temVisual = (k, i) => !i || (save.tem[k] || []).includes(i), nome = () => save.nome || 'Tu';
const ICO = {
  medalha: '<path d="M6 1h5l3 8h-5zM18 1h-5l-3 8h5z" fill="#e8392c"/><circle cx="12" cy="15.500" r="7" fill="#ffd21f"/>',
  loja: '<path d="M4 10h16v11H4z" fill="#fff"/><path d="M3 3h18l1.500 6.500a3 3 0 0 1-5.300 1 3 3 0 0 1-5.200 0 3 3 0 0 1-5.200 0 3 3 0 0 1-5.300-1z" fill="#e8392c"/><path d="M9 21v-6h6v6" fill="#ffd21f"/>',
  cla: '<path d="M12 2l9 3v6.500c0 5.500-4 9-9 10.500-5-1.500-9-5-9-10.500V5z" fill="#8f5cf0"/><path d="M12 7l1.500 3 3.300.4-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.4z" fill="#fff" stroke-width="1.200"/>',
  novas: '<path d="M3 9.500v5h4l9 5v-15l-9 5z" fill="#ffd21f" stroke="#fff"/><path d="M19.500 9a4 4 0 0 1 0 6" fill="none" stroke="#fff"/>',
  amigos: '<circle cx="9" cy="8" r="4" fill="#fff" stroke="none"/><path d="M2 21c0-5 3-7.500 7-7.500s7 2.500 7 7.500z" fill="#fff" stroke="none"/><path d="M19 7v6M16 10h6" stroke="#ffd21f" stroke-width="2.600"/>',
  roda: '<path d="M10 2h4l.6 3 2.4 1.3 2.8-1 2 3.4-2.2 2v2.6l2.2 2-2 3.4-2.8-1L14.600 19 14 22h-4l-.6-3L7 17.700l-2.800 1-2-3.400 2.200-2v-2.600l-2.200-2 2-3.400 2.800 1L9.400 5z" fill="#fff"/><circle cx="12" cy="12" r="3.300" fill="#2b1233"/>',
  lista: '<rect x="4" y="4" width="16" height="18" rx="2.500" fill="#fff"/><rect x="8" y="2" width="8" height="5" rx="1.500" fill="#e8392c"/><path d="M7.500 12l1.700 1.700 3-3.200M7.500 17.500h8.500M14.500 12.500H16.500" fill="none"/>',
  gente: '<circle cx="16.500" cy="8" r="3.600" fill="#23b8d9"/><path d="M11 20c0-4 2-6.500 5.500-6.500S22 16 22 20z" fill="#23b8d9"/><circle cx="8.500" cy="7.500" r="4.200" fill="#ffd21f"/><path d="M2 21c0-5 2.500-7.500 6.500-7.500S15 16 15 21z" fill="#ff7fb3"/>',
  esq: '<path d="M15 4l-8 8 8 8" fill="none" stroke="#fff" stroke-width="4"/>', dir: '<path d="M9 4l8 8-8 8" fill="none" stroke="#fff" stroke-width="4"/>',
}, ic = n => n === 'carica' || n === 'berlinde' ? `<img class="ic" src="${n}.png" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
const bolsa = () => `<div class="bolsa" id="bolsa" aria-label="${save.caricas} caricas">${ic('carica')}<b>${save.caricas}</b></div><div class="bolsa" aria-label="${save.berlindes} berlindes">${ic('berlinde')}<b>${save.berlindes}</b></div>`, volta = t => `<header class="volta"><button data-ir="casa" class="redondo" aria-label="Voltar ao início">${ic('esq')}</button><h1>${t}</h1>${bolsa()}</header>`;
const medalhas = k => save.med[k] || 0, cinto = k => corCinto(medalhas(k)), fita = m => { const c = CFG.cinturoes[cinturao(m)]; return c ? `<u class="fita" style="background:${c[2]}" title="Cinturão ${c[1]}"></u>` : ''; };
function nivel(xp = save.xp) { let n = 1, p = 100; while (xp >= p) { xp -= p; n++; p += 50; } return { n, pc: Math.round(xp / p * 100) }; }
const tempo = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), h = m / 60 | 0; return h ? `${h} h ${m % 60} min` : `${m} min`; };
// missões: três por dia, as mesmas até à meia-noite
function missoes() { const d = new Date(), dia = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (save.mis?.dia !== dia) { const n = Math.floor((+d - d.getTimezoneOffset() * 6e4) / 864e5), ids = Object.keys(CFG.missoes); save.mis = { dia, l: [0, 2, 3].map(i => ({ id: ids[(n + i) % ids.length], n: 0 })) }; keep(); } return save.mis.l; }
function avanca(id) { const m = missoes().find(m => m.id === id); if (m && m.n < CFG.missoes[id][1]) { m.n++; keep(); } }
const pronta = m => !m.ok && m.n >= CFG.missoes[m.id][1];
let ver = null; // personagem aberta no ecrã de personagens
const medida = () => { const y = q => { let e = ui.querySelector(q), t = 0; const h = e.offsetHeight; for (; e && e !== ui; e = e.offsetParent) t += e.offsetTop; return [t, t + h]; }; return { topo: y('.topo')[1] + 2, fundo: y('.placa')[0] }; };
// zonas do supermercado: o modo guardado, o ficheiro (zona-<id>.json, mapa-<id>.jpg) e o que se diz ao entrar
const MAPAS = { mercado: { id: 'mercado', nome: 'Supermercado', dica: 'O supermercado inteiro: caixas em baixo, armazém em cima e o carro ao centro' } };
const cartaZona = q => () => `<img src="mapa-${MAPAS[q].id}.jpg" alt=""><span><b>${MAPAS[q].nome}</b><small>Com bots</small></span>`, cartas = { mercado: cartaZona('mercado'), treino: () => cartaTreino() }, modo = () => cartas[save.modo] ? save.modo : 'treino';
const cartaTreino = () => '<img src="mapa-treino.jpg" alt=""><span><b>Treino</b><small>Para testar</small></span>';
function menu() {
  g = null; T = null; watching = null; const k = save.kind, c = CFG.personagens[k], n = nivel(), m = medalhas(k), np = missoes().filter(pronta).length;
  show(`<div class="palco"></div>
  <header class="topo"><button data-ir="perfil" class="perfil">${face({ kind: k, tint: cor(k) })}<span><b>${esc(nome())}</b><small>Nível ${n.n}</small><i><u style="width:${n.pc}%"></u></i></span></button><div class="resto"></div>${bolsa()}<button data-ir="novidades" class="redondo" aria-label="Novidades">${ic('novas')}${np ? `<em aria-label="${np} prémios por receber">${np}</em>` : ''}</button><button data-ir="amigos" class="redondo" aria-label="Amigos">${ic('amigos')}</button><button data-ir="opcoes" class="redondo" aria-label="Opções">${ic('roda')}</button></header>
  <nav class="lado"><button data-ir="gente" class="quadro">${ic('gente')}<span>Personagens</span></button><button data-ir="loja" class="quadro">${ic('loja')}<span>Loja</span></button><button data-ir="cla" class="quadro">${ic('cla')}<span>Clã</span></button></nav>
  <div class="placa"><b>${c.nome}</b><span>${ic('medalha')}${m} medalhas${fita(m)}</span></div>
  <div class="jogo"><div class="depois" id="depois" hidden><b>Escolhe o que jogar</b>${Object.keys(cartas).filter(q => q !== modo()).map(q => `<button class="carta" data-modo="${q}">${cartas[q]()}</button>`).join('')}</div><button id="mapas" class="carta" aria-expanded="false" aria-label="Escolher o que jogar">${cartas[modo()]()}</button><button id="jogar" class="grande">Jogar</button></div>`, 'casa');
  Palco.monta(ui.querySelector('.palco'), { quem: [k, cor(k), cinto(k)], casa: medida() }); if (calm) Palco.desenha(1, 9);
}
const preco = v => `${ic(v[2] ? 'berlinde' : 'carica')}${v[1]}`, bolso = v => v[2] ? 'berlindes' : 'caricas';
function gente(k = ver?.k || save.kind, t = cor(k)) {
  ver = { k, t }; const c = CFG.personagens[k], st = [['Vida', c.vida / 300], ['Dano', (c.elastico ? (c.longe[0] + c.longe[1]) / 2 / c.gasta / c.recarga : c.gasta ? c.dano / c.gasta / c.recarga : c.dano / c.cad) / 50], ['Alcance', c.alcance / 500], ['Velocidade', (c.vel - 120) / 128]], vs = CFG.visuais[k], v = vs[t], tem = temVisual(k, t), usa = save.kind === k && cor(k) === t, falta = v[1] - save[bolso(v)], m = medalhas(k), px = CFG.cinturoes[cinturao(m) + 1];
  const fotos = K.map(q => `<button data-p="${q}" aria-pressed="${q === k}">${face({ kind: q, tint: cor(q) })}<span>${CFG.personagens[q].nome}</span></button>`).join(''), caras = vs.map((w, i) => `<button data-t="${i}" aria-pressed="${i === t}">${face({ kind: k, tint: i })}<span>${w[0]}</span><small>${temVisual(k, i) ? 'É teu' : preco(w)}</small></button>`).join('');
  show(`${volta('Personagens')}<div class="duas"><div class="esq"><div class="palco"></div><button id="usar" class="grande" ${!tem && falta > 0 || usa ? 'disabled' : ''}>${usa ? 'Já escolhido' : tem ? 'Escolher' : falta > 0 ? `Faltam ${falta} ${bolso(v)}` : `Comprar por ${v[1]} ${bolso(v)}`}</button></div>
  <div class="dta"><div class="trio quatro">${fotos}</div><section class="ficha"><h2>${c.nome}<em>${c.papel}</em></h2><p class="meds">${ic('medalha')}<b>${m}</b> medalhas${fita(m)}<small>${px ? `Cinturão ${px[1]} às ${px[0]}` : 'Cinturão preto, o máximo'}</small></p><div class="barras">${st.map(([n, v]) => `<div><span>${n}</span><i><u style="width:${Math.round(Math.max(.12, Math.min(1, v)) * 100)}%"></u></i></div>`).join('')}</div>
  <dl><dt>Ataque</dt><dd>${c.ataque}</dd><dt>Super</dt><dd>${c.super}</dd>${c.manhas ? `<dt>${Object.keys(c.manhas).length > 1 ? 'Manhas' : 'Manha'}</dt><dd>${Object.entries(c.manhas).map(([i, q]) => `<div class="manha"><b>${q.nome}.</b> ${q.txt}.<br>${!save.manhas[k]?.[i] ? `<button data-manha="${i}" class="compra" ${save.caricas < q.preco ? 'disabled' : ''}>${ic('carica')}${q.preco}</button>` : manhaDe(k) === i ? '<em class="tua">Em uso</em>' : `<button data-manha="${i}" class="compra">Usar esta</button>`}</div>`).join('')}${Object.keys(c.manhas).length > 1 ? '<small>Podes ter todas, mas só levas uma para cada partida.</small>' : ''}</dd>` : ''}<dt>Ponto fraco</dt><dd>${c.fraco}</dd></dl></section><section class="ficha"><h2>Visuais</h2><div class="trio claro">${caras}</div></section></div></div>`, 'folha');
  Palco.monta(ui.querySelector('.palco'), { quem: [k, t, cinto(k)], pose: '' }); if (calm) Palco.desenha(1, 9);
}
function loja() {
  show(`${volta('Loja')}<section class="ficha"><h2>Visuais</h2><div class="trio claro seis">${K.flatMap(k => CFG.visuais[k].map((v, i) => i ? `<button data-loja="${k},${i}">${face({ kind: k, tint: i })}<span>${v[0]}</span><small>${temVisual(k, i) ? 'É teu' : preco(v)}</small></button>` : '')).join('')}</div></section><section class="ficha"><h2>Para o teu cartão</h2><div class="trio quatro pecas">${Cartoes.TIPOS.flatMap(t => Object.keys(Cartoes.CAT[t]).filter(id => Cartoes.CAT[t][id].preco).map(id => peca(t, id, true))).join('')}</div></section>`, 'folha');
}
function novidades() {
  show(`${volta('Novidades')}<div class="duas"><section class="ficha"><h2>Missões de hoje</h2>${missoes().map((m, i) => { const [t, n, p] = CFG.missoes[m.id]; return `<div class="missao"><div><b>${t}</b><i><u style="width:${m.n / n * 100}%"></u></i><small>${Math.min(m.n, n)} de ${n}</small></div>${m.ok ? '<span>Recebida</span>' : `<button data-m="${i}" ${pronta(m) ? '' : 'disabled'}>${ic('carica')}${p}</button>`}</div>`; }).join('')}</section>
  <section class="ficha"><h2>O que há de novo</h2><p><b>Agora joga-se deitado.</b> Os menus e as partidas estão sempre na horizontal.</p><p><b>Medalhas e cinturões.</b> Cada personagem junta as suas medalhas. Às 500 ganha o primeiro cinturão, e toda a gente o vê durante a partida.</p><p><b>Medalhas no supermercado.</b> São 12 jogadores. Cada kill dá 1 medalha, os 6 primeiros ganham mais e os 5 últimos perdem. O torneio e as missões voltam mais tarde.</p></section></div>`, 'folha');
}
const porLigar = (t, p) => show(`${volta(t)}<section class="ficha"><h2>Ainda não está ligado</h2><p>${p}</p></section>`, 'folha');
function perfil() {
  const s = K.map(numeros).reduce((a, n) => { for (const q in n) a[q] = q === 'maxK' ? Math.max(a[q] || 0, n[q]) : (a[q] || 0) + n[q]; return a; }, {}), v1 = x => x.toFixed(1).replace('.', ','), pc = x => s.j ? `${x} (${Math.round(x / s.j * 100)}%)` : x;
  const topo = [['Jogos', s.j], ['Colocação média', s.j ? v1(s.soma / s.j) : '–'], ['K/D', s.j ? v1(s.kills / Math.max(1, s.mortes)) : '–']], n = [['Vitórias', pc(s.vit)], ['Top 6', pc(s.top6)], ['Kills', s.kills], ['Kills por jogo', s.j ? v1(s.kills / s.j) : '–'], ['Recorde de kills', s.maxK]], tot = K.reduce((a, k) => a + medalhas(k), 0), nv = nivel();
  merecidos(); show(`${volta('Perfil')}<section class="ficha pcartao"><div class="amostra">${oMeu()}</div><button data-ir="cartao" class="grande">Mudar cartão</button></section><div class="duas"><div class="pilha"><section class="ficha"><label for="nome">O teu nome no jogo</label><input id="nome" maxlength="12" autocomplete="off" placeholder="Tu" value="${esc(save.nome)}"><p class="nv">Nível ${nv.n}</p><i class="barra"><u style="width:${nv.pc}%"></u></i></section>
  <section class="ficha"><h2>Medalhas totais<em>${tot}</em></h2><ol class="lista">${K.map(k => `<li>${face({ kind: k, tint: cor(k) })}<span>${CFG.personagens[k].nome}</span>${fita(medalhas(k))}<b>${medalhas(k)}</b></li>`).join('')}</ol></section></div>
  <div class="pilha"><section class="ficha"><h2>Números</h2><div class="tres">${topo.map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('')}</div><dl class="numeros">${n.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section><section class="ficha"><h2>Cinturões</h2><ol class="lista">${CFG.cinturoes.map(([q, a, c]) => `<li><u class="fita" style="background:${c}"></u><span>${a[0].toUpperCase() + a.slice(1)}</span><b>${q}</b></li>`).join('')}</ol></section></div></div>`, 'folha');
}
// o teu cartão: fundo, emblema e moldura. Tocar numa peça tua usa-a logo; numa fechada mostra como fica e como se ganha
let prova = null; const somas = () => K.map(numeros).reduce((a, n) => { for (const q of ['j', 'kills', 'vit', 'top6']) a[q] += n[q]; return a; }, { j: 0, kills: 0, vit: 0, top6: 0, med: K.reduce((a, k) => a + medalhas(k), 0) });
const merecidos = () => { const n = Cartoes.merece(save, somas()); if (n.length) keep(); return n; };
const oMeu = (c = Cartoes.meu(save)) => Cartoes.html({ name: nome(), kind: save.kind, tint: cor(save.kind), med: medalhas(save.kind), nivel: nivel().n, cartao: c, me: false }, Palco.retrato);
const CADEADO = '<span class="cad"><svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" style="stroke:#fff;stroke-width:3"/><rect x="4" y="10.500" width="16" height="11" rx="3" fill="#ffd21f"/></svg></span>';
function peca(t, id, naLoja) {
  const q = Cartoes.CAT[t][id], r = Cartoes.RAR[q.rar], meu = Cartoes.tem(save, t, id), usa = Cartoes.meu(save)[t] === id, ver = prova ? prova[0] === t && prova[1] === id : usa;
  const vista = t === 'fundo' ? `<span class="ver" style="background-image:url(${Cartoes.fundo(id)})"></span>` : t === 'emblema' ? `<span class="ver"><img src="${Cartoes.emblema(id)}" alt=""></span>` : `<span class="ver"><span class="mol m-${id}"><span class="ct-mol"><i></i></span><span class="ct-fundo" style="background:#1b9c8f"></span><span class="ct-canto"></span></span></span>`;
  return `<button data-peca="${t},${id}" aria-pressed="${ver}" class="${meu || naLoja ? '' : 'fechado'}${usa ? ' usa' : ''}" aria-label="${q.nome}, ${r[0]}${usa ? ', em uso' : meu ? '' : ', por desbloquear'}">${vista}<span>${q.nome}</span><span class="rar" style="--r:${r[1]}">${r[0]}</span>${naLoja ? `<small>${meu ? 'É teu' : ic(q.preco[1].slice(0, -1)) + q.preco[0]}</small>` : meu ? '' : CADEADO}</button>`;
}
function cartao() {
  merecidos(); const c = Cartoes.meu(save); if (prova && Cartoes.tem(save, ...prova)) prova = null; const q = prova && Cartoes.CAT[prova[0]][prova[1]], n = somas(), v = q?.preco, falta = v ? v[0] - save[v[1]] : 0;
  const diz = !q ? '<p class="nota diz">Toca numa peça para a usar</p>' : v ? `<button id="cpeca" class="grande" ${falta > 0 ? 'disabled' : ''}>${falta > 0 ? `Faltam ${falta} ${v[1]}` : `Comprar por ${v[0]} ${v[1]}`}</button>` : `<p class="nota diz">Para desbloquear: ${q.meta[2][0].toLowerCase() + q.meta[2].slice(1)} (${Math.min(n[q.meta[0]], q.meta[1])} de ${q.meta[1]})</p>`;
  show(`${volta('O teu cartão')}<div class="duas"><div class="esq"><div class="amostra">${oMeu(prova ? { ...c, [prova[0]]: prova[1] } : c)}</div>${diz}</div><div class="dta">${Cartoes.TIPOS.map(t => `<section class="ficha"><h2>${Cartoes.NOMES_TIPO[t]}</h2><div class="trio quatro pecas">${Object.keys(Cartoes.CAT[t]).map(id => peca(t, id)).join('')}</div></section>`).join('')}</div></div>`, 'folha');
}
function opcoes() {
  show(`${volta('Opções')}<div class="duas"><section class="ficha linha"><b>Som</b><button id="som" class="leve" aria-pressed="${!save.mudo}">${save.mudo ? 'Desligado' : 'Ligado'}</button></section>
  <section class="ficha"><h2>Como se joga</h2><p>Arrasta o polegar esquerdo para andar. O botão grande ataca o mais próximo, ou arrasta-o para apontar. O botão do super acende quando dás dano suficiente.</p><p>Bate nos carrinhos para os atirar aos outros. Parte os caixotes com uma estrela: a sandes cura, a bebida acelera e a caixa de cartão esconde-te. Cuidado com o chão molhado.</p><p>No computador: WASD para andar, rato para apontar e atacar, espaço para o super.</p></section></div>`, 'folha');
}
const IR = { casa: menu, gente: () => { ver = null; gente(); }, loja, novidades, perfil, opcoes, cartao: () => { prova = null; cartao(); }, amigos: () => porLigar('Amigos', 'Os amigos precisam do jogo online, com contas de jogador. O lugar deles já fica guardado aqui.'), cla: () => porLigar('Clã', 'Os clãs precisam do jogo online, com contas de jogador. O lugar deles já fica guardado aqui.') }, ganha = n => { save.caricas += n; keep(); };
const caixaReg = () => { tone(990, 990, .07, 'square', .07); tone(1320, 1320, .22, 'square', .07, .08); }, salta = () => { const b = $('#bolsa'); if (b && !calm) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 320); };
ui.addEventListener('input', e => { if (e.target.id === 'nome') { save.nome = e.target.value.trim(); keep(); } });
ui.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); tone(520, 780, .08, 'triangle'); const d = b.dataset, foco = q => ui.querySelector(q)?.focus({ preventScroll: true });
  if (d.ir) IR[d.ir]();
  else if (b.id === 'mapas') { const p = $('#depois'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); }
  else if (d.loja) { const [k, t] = d.loja.split(','); gente(k, +t); }
  else if (d.peca) { const s = ui.scrollTop, [t, id] = d.peca.split(','); if (Cartoes.tem(save, t, id)) { Cartoes.meu(save)[t] = id; prova = null; keep(); } else prova = [t, id]; cartao(); ui.scrollTop = s; foco(`[data-peca="${d.peca}"]`); }
  else if (b.id === 'cpeca') { const s = ui.scrollTop, [t, id] = prova; if (Cartoes.compra(save, t, id)) { Cartoes.meu(save)[t] = id; prova = null; keep(); caixaReg(); } cartao(); ui.scrollTop = s; salta(); }
  else if (d.p) { const s = ui.scrollTop; gente(d.p); ui.scrollTop = s; foco(`[data-p=${d.p}]`); }
  else if (d.t) { const s = ui.scrollTop; gente(ver.k, +d.t); ui.scrollTop = s; foco(`[data-t="${d.t}"]`); }
  else if (b.id === 'usar') { const { k, t } = ver, s = ui.scrollTop; if (!temVisual(k, t)) { const v = CFG.visuais[k][t], q = bolso(v); if (save[q] < v[1]) return; save[q] -= v[1]; (save.tem[k] ||= []).push(t); caixaReg(); } save.visual[k] = t; save.kind = k; keep(); gente(k, t); ui.scrollTop = s; salta(); }
  else if (d.m) { const m = missoes()[d.m]; if (m && pronta(m)) { m.ok = true; ganha(CFG.missoes[m.id][2]); caixaReg(); novidades(); salta(); } }
  else if (b.id === 'som') { save.mudo = !save.mudo; keep(); opcoes(); foco('#som'); }
  else if (d.modo) { save.modo = d.modo; keep(); menu(); }
  else if (d.troca) { save.kind = d.troca; keep(); treino(g?.me); }
  else if (b.id === 'jogar' && save.modo !== 'torneio') treino();
  else if (b.id === 'jogar') { T = newTournament(save.kind, cor(save.kind), nome(), medalhas(save.kind)); T.arenas[T.mine][0].manha = manhaDe(save.kind); save.torneios++; avanca('torneio'); keep(); start(1); }
  else if (d.v) { perk = d.v; start(2); }
  else if (d.mt) { manhaT[save.kind] = d.mt; treino(g?.me); }
  else if (d.melh != null) { melhor = d.melh; treino(g?.me); }
  else if (d.manha) { const s = ui.scrollTop, k = ver.k, i = d.manha, q = CFG.personagens[k].manhas?.[i]; if (!q) return; if (!save.manhas[k]?.[i]) { if (save.caricas < q.preco) return; save.caricas -= q.preco; save.manhas[k] = { ...save.manhas[k], [i]: 1 }; } save.usa[k] = i; keep(); caixaReg(); gente(k, ver.t); ui.scrollTop = s; salta(); }
  else if (b.id === 'menu') menu();
  else if (b.id === 'seguir') resume(); else if (b.id === 'sair') { paused = false; if (g?.safe && !g.me.place) { g.me.place = g.ps.reduce((n, p) => n + !!p.alive, 0); fecha(); } if (g?.treino) return menu(); if (g && !g.over) { if (!g.me.place) { g.me.by = null; kill(g, g.me, 'sair'); } results(true); } }
});
let mapa1 = 'mercado', melhor = ''; const manhaT = {}; // no treino experimenta-se qualquer manha de graça
let aCarregar = false;
function treino(ant) { // sem zona, sem medalhas e sem fim
  if (g ? g.m.zona : MAPAS[modo()]) return zona(ant);
  phase = 0; const k = save.kind; g = createGame('treino', newTreino(k, cor(k), nome(), medalhas(k), melhor, manhaT[k] || manhaDe(k) || true), { treino: true }); for (const p of g.ps) p.aim = p.me ? -Math.PI / 2 : Math.PI / 2; if (ant) { g.me.x = ant.x; g.me.y = ant.y; } comeca(.01); if (!ant) say('Treino', 'Aqui não perdes medalhas', 2.4);
}
// uma zona do supermercado (feita no editor de mapas), com bots que voltam sempre
function zona(ant) {
  const z = Object.values(MAPAS).find(q => q.id === g?.m.id) || MAPAS[modo()], id = z.id;
  if (!ZONAS[id]) { if (aCarregar) return; aCarregar = true; const b = $('#jogar'); if (b) { b.textContent = 'A abrir…'; b.disabled = true; } Zona.carrega(id).then(() => { aCarregar = false; if (!g) zona(ant); }).catch(() => { aCarregar = false; if ($('#jogar')) { menu(); $('#jogar').textContent = 'Tenta outra vez'; } }); return; }
  phase = 0; const k = save.kind; g = createGame(id, newZona(id, k, cor(k), nome(), medalhas(k), melhor, manhaT[k] || manhaDe(k) || true), { treino: true, skill: .3 }); g.me.aim = -Math.PI / 2; if (ant) { g.me.x = ant.x; g.me.y = ant.y; } comeca(ant ? .01 : 1.0, !ant && { titulo: z.nome, depois: () => say(z.nome, z.dica, 3.4) });
}
function trocar() { if (!g || paused || acabou()) return; paused = true; show(`<h1>Trocar de personagem</h1><div class="trio quatro">${K.map(q => `<button data-troca="${q}" aria-pressed="${q === g.me.kind}">${face({ kind: q, tint: cor(q) })}<span>${CFG.personagens[q].nome}</span></button>`).join('')}</div>${g.me.c.melhorias ? `<div class="melh">${[['', 'Parede normal'], ...Object.entries(g.me.c.melhorias).map(([i, q]) => [i, q.nome])].map(([i, n]) => `<button data-melh="${i}" aria-pressed="${i === (g.me.melhoria || '')}">${n}</button>`).join('')}</div>` : ''}${Object.keys(g.me.c.manhas || {}).length > 1 ? `<div class="melh">${Object.entries(g.me.c.manhas).map(([i, q]) => `<button data-mt="${i}" aria-pressed="${i === g.me.manha}">${q.nome}</button>`).join('')}</div>` : ''}<button id="seguir" class="leve">Continuar</button>`, 'mau curto largo'); }
function start(ph) {
  phase = ph; const skill = .3 + (ph === 2 ? .08 : 0);
  g = createGame(mapa1, ph === 1 ? T.arenas[T.mine] : finalists(T, perk), { skill, fase: ph === 1 ? 'fase1' : 'final' });
  if (ph === 2) { save.finais++; avanca('final'); } keep();
  const tit = ph === 1 ? `Fase 1 · Arena ${T.mine + 1}` : 'Final', dica = ph === 1 ? 'Os 4 últimos de pé passam à final' : 'Restam os 20 melhores. O top 10 ganha extra';
  comeca(2.2, { titulo: tit, depois: () => say(tit, dica, 3.2) });
}
function comeca(espera, arranque) {
  Arranque.esconde(); Entrada.esconde(); aArrancar = false; if (arranque) Cartoes.demo(g.ps, save, nivel().n); // antes da cena, para o cinturão bater certo com as medalhas do cartão
  Cena.abre(g); hud.classList.toggle('treino', !!g.treino); hud.classList.remove('commapa');
  size(); parts = []; Golpes.limpa(); endT = outra = 0; count = espera; pts = 0; cam.x = g.me.x; cam.y = g.me.y; paused = false; watching = null; joy = atkP = supP = null; keys.clear(); mouse.down = false; inp.super = false; inp.bate = null; ui.hidden = true; hud.hidden = !!arranque; last.v = '';
  $('#feed').textContent = ''; $('#aviso').classList.remove('on'); Aviso.tira(); frase = null; if (g.m.zona) for (const p of g.ps) Palco.cara(p.kind, p.tint || 0); // as caras ficam prontas antes de começar, para não prender o jogo a meio
  if (arranque) {
    aArrancar = true; render(0);
    Arranque.mostra($('#app'), g, { titulo: arranque.titulo, retrato: Palco.retrato, som: tone, ruido: hiss, calmo: calm, onFim: () => {
      const vai = () => { aArrancar = false; prev = performance.now(); if (!g) return; hud.hidden = false; arranque.depois?.(); }; if (!Entrada.tem(g)) return vai();
      Entrada.mostra($('#app'), g, { retrato: Palco.retrato, cara: Palco.cara, som: tone, ruido: hiss, calmo: calm, pronto: () => { cam.x = g.me.x; cam.y = g.me.y; render(0); }, onFim: vai }); // cada um escolhe onde entra; só depois é que a partida começa
    } });
  }
}
let outra = 0; // segundos até voltar ao lobby, depois de cair ou de alguém ganhar
const acabou = () => !!(g?.safe && (g.me.place || g.ganhou)); // já não se troca de personagem nem se recomeça
let sayT = 0; function say(a, b = '', t = 2.4, o = {}) { const novo = !!g?.safe && b.length < 50; if (novo) Aviso.mostra(hud, { g: a.toLocaleUpperCase('pt'), p: b, dura: t, calmo: calm, ...o }); else Aviso.tira(); $('#aviso').classList.toggle('so', novo); /* o texto antigo fica escondido, só para leitores de ecrã */ $('#aviso').innerHTML = `<b></b><span></span>`; $('#aviso b').textContent = a; $('#aviso span').textContent = b; $('#aviso').classList.add('on'); sayT = t; }
function feed(t, me) { const d = document.createElement('div'); d.textContent = t; if (me) d.className = 'eu'; const f = $('#feed'); f.append(d); while (f.children.length > 3) f.firstChild.remove(); setTimeout(() => d.remove(), 4200); }
// quem matou quem: cara e nome, caveira, cara e nome. O rasto tem a cor de quem mata e o teu nome fica dourado
const COR_KILL = { lobo: '#3d97ea', obras: '#ffae2b', arvore: '#5cbb4a', sombra: '#8a5cf0' };
function abate(a, b) {
  const f = $('#feed'), d = document.createElement('div'), nome = p => { const q = document.createElement('small'); q.textContent = p.name; return q; }; d.className = 'abate' + (a === g.me ? ' eu' : b === g.me ? ' eu cai' : '');
  d.style.setProperty('--k', COR_KILL[a.kind] || '#8b6bd6'); d.setAttribute('aria-label', `${a.name} matou ${b.name}`);
  d.innerHTML = face(a) + CAVEIRA + face(b); d.children[0].after(nome(a)); d.append(nome(b)); for (const [p, i] of [[a, 1], [b, 4]]) if (p === g.me) d.children[i].className = 'meu';
  const tira = q => { if (q.classList.contains('sai')) return; q.classList.add('sai'); setTimeout(() => q.remove(), 340); }; f.append(d); // sai a desvanecer-se e as outras sobem devagar
  const ha = [...f.querySelectorAll('.abate:not(.sai)')]; if (ha.length > 3) tira(ha.find(q => !q.classList.contains('eu')) || ha[0]); setTimeout(tira, d.classList.contains('eu') ? 5200 : 4200, d); if (a === g.me) frase = { t: now, s: `Mataste ${b.name}` };
}
let frase = null; // por cima de ti, durante um instante
function fraseMinha() {
  if (!frase) return; const t = now - frase.t; if (t > 1.7 || t < 0) { frase = null; return; } const me = g.me; if (!me.alive) return;
  const [x, y] = Cena.ecra(me.x, me.y, me.c.alt || (me.c.recarga ? 138 : 120)), k = calm ? 1 : Math.min(1, t / .16), e = .8 + .2 * k + (k < 1 ? .08 * Math.sin(k * Math.PI) : 0);
  X.save(); X.globalAlpha = Math.min(k, (1.7 - t) / .35); X.translate(x, y - 38); X.scale(e, e); X.font = '900 16px Barlow, sans-serif'; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = 2.2; X.strokeStyle = 'rgba(74,42,102,.7)'; X.strokeText(frase.s, 0, 0); X.fillStyle = '#ffd84a'; X.fillText(frase.s, 0, 0); X.restore();
}
// Medalhas e números de uma partida do supermercado. Só conta quando ficas com um lugar (cais, ganhas ou sais do mapa); trocar de personagem ou recomeçar a meio não conta.
// Pode ser chamada as vezes que for preciso: só soma o que ainda não contou, porque um golpe teu ainda pode matar depois de caíres. Quem se levanta com o Revive não chegou a morrer, e por isso não é kill.
// Devolve quantas medalhas esta partida já deu ou tirou. As medalhas de uma personagem nunca descem de 0.
const pontosLugar = lugar => CFG.mercado.lugar[lugar - 1] || 0;
const numeros = k => ({ j: 0, soma: 0, kills: 0, mortes: 0, vit: 0, top6: 0, maxK: 0, ...save.jogos[k] });
function fecha() {
  const me = g.me, k = me.kind; if (!g.safe || !me.place) return 0; const c = g.conta ||= { d: 0, k: 0, feita: false }, novas = me.kills - c.k; if (c.feita && !novas) return c.d;
  const n = numeros(k), was = medalhas(k); save.med[k] = Math.max(0, was + novas * CFG.mercado.kill + (c.feita ? 0 : pontosLugar(me.place))); save.melhor[k] = Math.max(save.melhor[k] || 0, save.med[k]);
  if (!c.feita) { n.j++; n.soma += me.place; if (me.place === 1) n.vit++; else n.mortes++; if (me.place <= 6) n.top6++; }
  n.kills += novas; n.maxK = Math.max(n.maxK, me.kills); save.jogos[k] = n; c.k = me.kills; c.feita = true; c.d += save.med[k] - was; merecidos(); keep(); return c.d;
}
const ditas = d => `${sig(d)} ${Math.abs(d) === 1 ? 'medalha' : 'medalhas'}`;
function results(desistiu) {
  const order = finalOrder(g), me = g.me, k = me.kind, base = g.cfg.medalhas[me.place - 1] || 0, was = medalhas(k), nb = nivel().n, C1 = cinturao(was), tm = CFG.caricas, P = CFG.premios;
  save.med[k] = Math.max(0, was + base + g.bounty); save.melhor[k] = Math.max(save.melhor[k] || 0, save.med[k]); const tot = save.med[k] - was, C2 = cinturao(save.med[k]);
  let din = desistiu ? 0 : ((phase === 1 ? tm.fase1 : tm.final)[me.place - 1] ?? tm.final[10]) + me.kills * tm.ko, ber = phase === 2 && me.place === 1 ? P.campeao : 0; if (!desistiu) save.xp += phase === 1 ? 15 + (10 - me.place) * 5 : 20 + (20 - me.place) * 5;
  const extra = []; if (C2 > C1) { extra.push(`Cinturão ${CFG.cinturoes[C2][1]}!`); if (C2 > (save.cintos[k] ?? -1)) { ber += P.cinturao; save.cintos[k] = C2; } } else if (C2 < C1) extra.push(C2 < 0 ? 'Perdeste o cinturão.' : `Voltaste ao cinturão ${CFG.cinturoes[C2][1]}.`);
  const nd = nivel().n; if (nd > nb) { din += (nd - nb) * P.nivel; extra.push(`Subiste ao nível ${nd}.`); } save.caricas += din; save.berlindes += ber; save.kos += me.kills; if (phase === 1 && me.place === 1) avanca('arena');
  const conta = `<p class="conta">${ic('medalha')}<b>${sig(tot)}</b>${ic('carica')}<b>${sig(din)}</b>${ber ? `${ic('berlinde')}<b>${sig(ber)}</b>` : ''}</p><p class="nota">${g.bounty ? `Derrubaste o líder: ${sig(g.bounty)} medalhas. ` : ''}${extra.join(' ')} ${CFG.personagens[k].nome} tem ${save.med[k]} medalhas.</p>`;
  if (phase === 1) {
    T.ranks[T.mine] = order; const ok = me.place <= CFG.fase1.passam; keep(); g = null;
    const ME = me.c.melhorias, VT = ME || CFG.vantagens, opts = ME ? Object.keys(ME) : shuffle(Object.keys(CFG.vantagens).filter(q => q !== 'super' || me.c.nec < Infinity)).slice(0, me.place === 1 ? 3 : 2);
    show(`<div class="duas"><div class="esq"><div class="palco"></div><h1>${me.place}.º lugar<small>${ok ? 'Estás na final.' : `Ficaste pela fase 1. Passavam os ${CFG.fase1.passam} primeiros.`}</small></h1>${conta}${ok ? '' : '<button id="jogar" class="grande">Novo torneio</button><button id="menu" class="leve">Voltar ao início</button>'}</div><div class="dta">
    ${ok ? `<section class="ficha"><h2>${ME ? 'Melhora o teu super para a final' : 'Leva uma vantagem para a final'}</h2><div class="vant">${opts.map(o => `<button data-v="${o}"><b>${VT[o].nome}</b><span>${VT[o].txt}</span></button>`).join('')}</div>${ME ? '' : me.place === 1 ? '<p>Por teres ganho a arena, tens três por onde escolher.</p>' : '<p>Quem ganha a arena escolhe entre três.</p>'}</section>` : ''}
    <section class="arenas"><h2>Os 20 finalistas</h2>${T.ranks.map((r, i) => `<div><h3>Arena ${i + 1}</h3>${r.slice(0, 4).map(p => `<p class="${p.me ? 'eu' : ''}">${face(p)}<span>${esc(p.name)}</span></p>`).join('')}</div>`).join('')}</section></div></div>`, ok ? 'bom' : 'mau');
  } else {
    if (me.place === 1) save.vitorias++; keep(); g = null;
    show(`<div class="duas"><div class="esq"><div class="palco"></div><h1>${me.place === 1 ? 'Campeão da loja' : me.place + '.º lugar'}<small>${me.place === 1 ? 'Começaram 50 e ficaste tu.' : me.place <= 10 ? 'Top 10 da final.' : 'O top 10 ganhava medalhas extra.'}</small></h1>${conta}
    <button id="jogar" class="grande">Novo torneio</button><button id="menu" class="leve">Voltar ao início</button></div><div class="dta">
    <section class="tabela"><h2>Classificação da final</h2><ol>${order.map((p, i) => `<li class="${p.me ? 'eu' : ''}">${face(p)}<span>${esc(p.name)}</span><small>${p.kills} KO</small><b>${i < 10 ? sig(CFG.final.medalhas[i]) : ''}</b></li>`).join('')}</ol></section></div></div>`, me.place <= 10 ? 'bom' : 'mau');
  }
  Palco.monta(ui.querySelector('.palco'), { quem: [me.kind, me.tint, cinto(k)], pose: tot > 0 ? 'festa' : 'triste' }); if (calm) Palco.desenha(.2, 1);
  tone(tot > 0 ? 440 : 300, tot > 0 ? 880 : 140, .4, 'triangle', .12); if (tot > 0) tone(660, 1320, .5, 'triangle', .1, .15);
}
function pause() { if (!g || paused || aArrancar || !ui.hidden) return; paused = true; show(`<h1>Pausa</h1><button id="seguir" class="grande">Continuar</button><button id="sair" class="leve">${g.m.zona ? 'Sair do mapa' : g.treino ? 'Sair do treino' : 'Desistir da partida'}</button>${g.safe && !g.me.place ? `<p class="nota">Se saíres agora, ficas em ${g.ps.reduce((n, p) => n + !!p.alive, 0)}.º lugar</p>` : ''}`, 'mau curto'); }
function resume() { paused = false; ui.hidden = true; hud.hidden = false; }
document.addEventListener('visibilitychange', () => document.hidden && pause()); $('#pausa').onclick = $('#pausa').onpointerdown = pause; $('#trocar').onclick = trocar; $('#repor').onclick = () => { if (g?.treino && !acabou()) treino(); }; $('#trocar').onpointerdown = trocar; // com um dedo a andar, o outro não gera click

/* ---------- controlos ---------- */
const inp = { mx: 0, my: 0, fire: false, aim: null, super: false }, keys = new Set(), mouse = { x: 0, y: 0, down: false, on: false }; let joy = null, atkP = null, supP = null;
const PUXA = 88, bola = { x: 0, y: 0, t: 0 }; // joystick: a bola anda até PUXA do centro (o círculo tem 54), sai dele e só depois o arrasta; ao largar volta depressa ao meio
const PARADO = () => ({ x: Math.max(78, W * .14), y: Hh - 82 }); // onde descansa o botão de andar: no canto, ao alcance do polegar
const btn = () => { const r = Math.min(54, Math.max(44, W * .125)), b = Math.max(18, Hh * .035); return { a: { x: W - r - 26, y: Hh - r - b - 6, r }, s: { x: W - r * 2 - 62, y: Hh - r * 2 - b - 26, r: r * .72 } }; };
// Quem carrega o ataque dispara ao largar. Arrastar aponta e escolhe a distância; sem arrastar, aponta sozinho
// Quem já apontou e volta com o dedo ao centro desiste: ao largar não sai nada. Pode voltar a apontar sem levantar o dedo. Vale para o ataque e para o super
const desiste = p => !!p?.foi && Math.hypot(p.dx, p.dy) <= 16;
let segura0 = 0; const aSegurar = () => !!atkP && !desiste(atkP) || mouse.down || keys.has('KeyJ') || keys.has('KeyF');
function pontaria() {
  const me = g.me, k = Math.min(1, Math.max(0, now - segura0 - .1) / (me.c.carga || 1)); if (mouse.down) { const [x, y] = Cena.solo(mouse.x, mouse.y); return { a: Math.atan2(y - me.y, x - me.x), d: Math.min(me.c.alcance, Math.max(80, Math.hypot(x - me.x, y - me.y))), k }; }
  const l = atkP ? Math.hypot(atkP.dx, atkP.dy) : 0; return l > 16 ? { a: Math.atan2(atkP.dy, atkP.dx), d: 80 + (me.c.alcance - 80) * Math.min(1, (l - 16) / 50), k } : { a: null, k };
}
function larga() { if (g && g.me.alive && g.me.c.recarga && count <= 0 && ui.hidden) { const b = pontaria(); if (g.me.c.elastico && mouse.down && b.k === 0) b.a = null; inp.bate = b; } }
const at = e => { return ponto(e); };
cv.addEventListener('pointerdown', e => {
  wake(); const p = at(e), b = btn(); try { cv.setPointerCapture(e.pointerId); } catch { }
  if (e.pointerType === 'mouse') { mouse.on = true; Object.assign(mouse, p); if (e.button === 2) inp.super = true; else { mouse.down = true; segura0 = now; } return; }
  mouse.on = false; p.id = e.pointerId; p.dx = p.dy = 0;
  if (Math.hypot(p.x - b.s.x, p.y - b.s.y) < b.s.r + 12) { if (g?.me.kind === 'lobo' || g?.me.kind === 'sombra') { if (count <= 0) { inp.super = true; inp.superAim = null; } } else supP = p; } else if (Math.hypot(p.x - b.a.x, p.y - b.a.y) < b.a.r + 26 || (p.x > W * .55 && !atkP)) { atkP = p; segura0 = now; } else joy = p;
});
addEventListener('pointermove', e => { const p = at(e); if (e.pointerType === 'mouse') { Object.assign(mouse, p); return; } for (const q of [joy, atkP, supP]) if (q && q.id === e.pointerId) { q.dx = p.x - q.x; q.dy = p.y - q.y; if (q !== joy) { if (q.foi && !desiste(q) && q.parou) { q.parou = false; if (q === atkP) segura0 = now; } if (Math.hypot(q.dx, q.dy) > 24) q.foi = true; q.parou = desiste(q); } if (q === joy) { const d = Math.hypot(q.dx, q.dy); if (d > PUXA) { const k = PUXA / d; q.x += q.dx * (1 - k); q.y += q.dy * (1 - k); q.dx *= k; q.dy *= k; } } } });
const up = (e, cancel) => {
  if (e.pointerType === 'mouse') { if (mouse.down && !cancel) larga(); mouse.down = false; return; }
  if (joy?.id === e.pointerId) joy = null; if (atkP?.id === e.pointerId && !cancel && !desiste(atkP)) larga(); if (atkP?.id === e.pointerId) atkP = null;
  if (supP?.id === e.pointerId) { if (!cancel && !desiste(supP) && g && count <= 0) { const d = Math.hypot(supP.dx, supP.dy); inp.super = true; inp.superAim = d > 16 ? Math.atan2(supP.dy, supP.dx) : null; inp.superDist = Math.min(1, d / 85) * 500; } supP = null; }
};
addEventListener('pointerup', e => up(e)); addEventListener('pointercancel', e => up(e, true)); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!g || !ui.hidden || aArrancar) return; if (/Key[JF]/.test(e.code) && !e.repeat) segura0 = now; keys.add(e.code); if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Escape') pause(); if (e.code === 'Space' && !e.repeat) inp.super = true; });
addEventListener('keyup', e => { if (/Key[JF]/.test(e.code) && keys.has(e.code)) larga(); keys.delete(e.code); }); addEventListener('blur', () => { keys.clear(); mouse.down = false; });
function readInput() {
  const k = (...c) => c.some(q => keys.has(q)) ? 1 : 0; inp.mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); inp.my = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp');
  if (joy) { const d = Math.hypot(joy.dx, joy.dy); if (d > 8) { const m = Math.min(1, d / 42) / d; inp.mx = joy.dx * m; inp.my = joy.dy * m; } }
  const rato = () => { const [x, y] = Cena.solo(mouse.x, mouse.y); return [x - g.me.x, y - g.me.y]; }, wa = () => { const [x, y] = rato(); return Math.atan2(y, x); };
  inp.fire = !!atkP && !desiste(atkP) || mouse.down || !!k('KeyJ', 'KeyF'); inp.aim = atkP ? (Math.hypot(atkP.dx, atkP.dy) > 16 ? Math.atan2(atkP.dy, atkP.dx) : null) : mouse.down ? wa() : null;
  const me = g.me; me.carrega = !!me.c.carga && aSegurar(); if (me.c.recarga) { inp.fire = false; me.segura = !aSegurar() ? 0 : me.c.carga ? Math.max(.001, pontaria().k) : .001; }
  me.mira = supP && me.charge >= 1 && Math.hypot(supP.dx, supP.dy) > 16 ? Math.atan2(supP.dy, supP.dx) : !aSegurar() ? null : !me.c.recarga ? inp.aim : pontaria().a ?? (now - segura0 > .18 ? miraAuto(g, me)[0] : null);
  if (inp.super && mouse.on) { inp.superAim = wa(); inp.superDist = Math.hypot(...rato()); } else if (inp.super && keys.has('Space')) inp.superAim = null;
}

/* ---------- acontecimentos ---------- */
const onScr = o => Math.abs(o.x - cam.x) < W / Z / 2 + 80 && Math.abs(o.y - cam.y) < Hh / Z / 2 + 260;
function poeira(x, y, a, n, sp, cor = ['#fff', '#eadfd2']) { if (parts.length > 260) return; for (let i = 0; i < n; i++) { const q = a + (Math.random() - .5) * .5, v = sp * (.7 + Math.random() * .5); parts.push({ x, y, h: 7, vx: Math.cos(q) * v, vy: Math.sin(q) * v, vh: 70 + Math.random() * 30, t: .3 + Math.random() * .16, r: 5 + Math.random() * 4, c: cor[Math.random() * 2 | 0] }); } } // pó baixo que se abre pelo chão
function burst(x, y, n, cols, sp = 240, up = 0) { if (parts.length > 260) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = sp * (.3 + Math.random() * .7); parts.push({ x, y, h: 38, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: 90 + up + Math.random() * sp * .8, t: .4 + Math.random() * .4, r: 4 + Math.random() * 6, c: cols[i % cols.length] }); } }
function events() {
  for (const e of g.ev) {
    const mine = e.v === g.me || e.by === g.me, s = onScr(e.p || e);
    if (e.k === 'hit' && s) shake = Math.max(shake, Golpes.golpe(e, g.me, g.ev, { som: tone, ruido: hiss }));
    else if (e.k === 'atk' && s) { const v = e.p === g.me ? 1 : .35; if (e.p.kind === 'lobo') tone(e.p.lado < 0 ? 260 : 310, 150, .08, 'sawtooth', .04 * v); else if (e.p.kind === 'obras') hiss(.16, 1500, .1 * v); else if (e.p.kind === 'arvore') { hiss(.1, 900, .12 * v); tone(420, 190, .09, 'triangle', .09 * v); } else hiss(.09, 3200, .16 * v); }
    else if (e.k === 'estica' && s) { const v = e.p === g.me ? 1 : .35; tone(150, 520, .2, 'triangle', .13 * v); hiss(.16, 1200, .09 * v); }
    else if (e.k === 'agarra' && s) { const v = e.p === g.me ? 1 : .35; tone(240, 90, .09, 'triangle', .2 * v); hiss(.06, 900, .16 * v); tone(420, 130, .24, 'triangle', .08 * v, .05); burst(e.x, e.y, 5, ['#33284a', '#1c1430'], 170); }
    else if (e.k === 'chega' && s) { const v = e.p === g.me ? 1 : .35; if (e.vivo) tone(130, 48, .16, 'triangle', .26 * v); hiss(.09, 620, .16 * v); for (const l of [-1, 1]) poeira(e.p.x, e.p.y, e.p.aim + Math.PI + l * .7, 2, 80); if (v === 1 && e.vivo) shake = Math.max(shake, .06 + .08 * e.forte); }
    else if (e.k === 'escudo' && s) { const v = e.p === g.me ? 1 : .35; tone(110, 230, .14, 'triangle', .12 * v); hiss(.12, 700, .08 * v); }
    else if (e.k === 'escudada' && s) { const v = e.p === g.me ? 1 : .35; tone(150, 60, .15, 'triangle', .2 * v); hiss(.1, 520, .16 * v); for (const l of [-.9, -.45, 0, .45, .9]) poeira(e.p.x + Math.cos(e.p.aim + l) * 74, e.p.y + Math.sin(e.p.aim + l) * 74, e.p.aim + l, 1, 110); }
    else if (e.k === 'rasga' && s) { const v = e.p === g.me ? 1 : .35, f = e.p.lado < 0 ? 3400 : 4200; for (let i = 0; i < 3; i++) hiss(.09 + i * .03, f - i * 700, .11 * v); }
    else if (e.k === 'uivo' && s) { const v = e.p === g.me ? 1 : .45; tone(90, 60, .4, 'sawtooth', .12 * v); hiss(.3, 500, .16 * v, .1); tone(330, 640, .3, 'triangle', .16 * v, .42); tone(640, 470, .75, 'triangle', .15 * v, .7); tone(655, 480, .7, 'sine', .08 * v, .74);  }
    else if (e.k === 'desfaz' && s) { hiss(.25, 900, .2); tone(420, 180, .25, 'triangle', .1); burst(e.p.x, e.p.y, 16, ['#fff', '#f1e6d2', '#4f86a6'], 260, 60); }
    else if (e.k === 'pulo' && s) { const v = e.p === g.me ? 1 : .35; hiss(.22, 1300, .16 * v); tone(140, 260, .2, 'sawtooth', .07 * v); }
    else if (e.k === 'dentada' && s) { const v = e.p === g.me ? 1 : .35; for (let i = 0; i < 3; i++) hiss(.1 + i * .03, 3300 - i * 700, .12 * v); tone(120, 50, .16, 'triangle', .26 * v); hiss(.1, 900, .2 * v); tone(70, 32, .3, 'sine', .3 * v); if (v === 1) shake = Math.max(shake, .1); }
    else if (e.k === 'vazio') { semT = now + .3; tone(180, 120, .1, 'square', .05); }
    else if (e.k === 'impulso' && s) { for (const l of [-1, 1]) poeira(e.x, e.y, e.p.aim + Math.PI + l * .5, 2, 60); }
    else if (e.k === 'bate' && s) { const v = e.p === g.me ? 1 : .35; tone(120, 45, .16, 'triangle', .28 * v); hiss(.1, 700, .2 * v); for (let i = 0; i < 8; i++) poeira(e.x, e.y, i * .785 + .3, 1, 125); if (v === 1) shake = Math.max(shake, .1); }
    else if (e.k === 'levanta' && s) { const v = e.by === g.me ? 1 : .35; tone(85, 38, .3, 'sawtooth', .13 * v); hiss(.28, 380, .3 * v); burst(e.x, e.y, 14, g.treino ? ['#e9b56f', '#8d5426', '#fff'] : ['#a59dc8', '#7d749e', '#fff'], 300, 120); if (v === 1) shake = Math.max(shake, .2); }
    else if (e.k === 'cura' && s) { if (e.v === g.me) { Golpes.texto(e.x, e.y, 178, '+' + e.n, '#7be35a'); tone(620, 880, .12, 'sine', .06); } burst(e.x, e.y, e.v === g.me ? 7 : 3, ['#6ed04f', '#dcffd2'], 110, 70); }
    else if (e.k === 'toing' && s) { Golpes.texto(e.x, e.y, 178, 'TOING!', '#fff'); tone(1500, 900, .35, 'sine', .16); tone(2250, 1400, .3, 'triangle', .07); burst(e.x, e.y, 6, ['#ffd21f', '#fff'], 200, 90); }
    else if (e.k === 'parede' && s) { const v = e.p === g.me ? 1 : .4; hiss(.18, 2600, .12 * v); for (let i = 0; i < 6; i++) { tone(230 + i * 60, 150 + i * 50, .07, 'square', .07 * v, .5 + i * .085); } tone(620, 930, .16, 'triangle', .14 * v, .98); }
    else if (e.k === 'ergue' && s) { burst(e.x, e.y, 14, ['#e8d9c5', '#fff', '#d9533c'], 260, 40); if (e.by === g.me) shake = Math.max(shake, .14); }
    else if (e.k === 'tijolo' && s) { hiss(.07, 800, .16); burst(e.x, e.y, 4, ['#d9533c', '#e8d9c5'], 180); }
    else if (e.k === 'cai' && s) { hiss(.35, 420, .3); burst(e.x, e.y, 16, ['#d9533c', '#e8d9c5', '#fff'], e.w.explode ? 420 : 240, 60); if (e.w.explode) { tone(110, 35, .4, 'sawtooth', .2); shake = Math.max(shake, .3); } }
    else if (e.k === 'casca' && s) { burst(e.x, e.y, 16, ['#e0a86c', '#a4683f', '#8fae3a'], 300, 110); hiss(.16, 900, .22); tone(210, 90, .16, 'square', .09); Golpes.texto(e.x, e.y, 178, 'CRAC!', '#ffe0a8'); }
    else if (e.k === 'pronta' && s) { if (e.v === g.me) tone(320, 520, .16, 'triangle', .1); burst(e.x, e.y, 5, ['#e0a86c', '#8fae3a'], 120, 40); }
    else if (e.k === 'passo' && s) { const v = e.p === g.me ? 1 : .3; burst(e.x, e.y, 2, ['#efe0c4', '#d8c3a0'], 45, -80); tone(72, 40, .1, 'sine', .13 * v); hiss(.05, 260, .07 * v); } // cada raiz que assenta pesa
    else if (e.k === 'brota' && s) { const v = e.by === g.me ? 1 : .5; for (let i = 0; i < 9; i++) { const a = i * .698 + Math.random() * .5, d = 25 + Math.random() * 45; poeira(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, a, 1, 80, ['#a9764f', '#c39a72']); } tone(95, 42, .3, 'triangle', .26 * v); hiss(.24, 520, .24 * v); for (let i = 0; i < 4; i++) tone(180 + i * 45, 120 + i * 30, .06, 'square', .04 * v, i * .035); shake = Math.max(shake, .14); }
    else if (e.k === 'super' && e.p.kind === 'sombra') { }
    else if (e.k === 'derrete' && s) { const v = e.p === g.me ? 1 : .4; tone(320, 70, .36, 'triangle', .17 * v); hiss(.32, 420, .12 * v); }
    else if (e.k === 'monta' && s) { const v = e.p === g.me ? 1 : .6; tone(70, 210, .28, 'triangle', .16 * v); }
    else if (e.k === 'emerge' && s) { const v = e.p === g.me ? 1 : .5; tone(180, 48, .24, 'triangle', .26 * v); hiss(.18, 700, .2 * v); for (let i = 0; i < 10; i++) { const a = i * .628; poeira(e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70, a, 1, 120); } if (e.p === g.me) shake = Math.max(shake, .1); }
    else if (e.k === 'super' && e.p.kind === 'arvore') { if (s) { tone(60, 130, .5, 'triangle', .16); hiss(.45, 340, .13); } }
    else if (e.k === 'super' && e.p.kind === 'lobo') { } // o uivo trata disto
    else if (e.k === 'super' && e.p.kind === 'obras') { if (s) hiss(.2, 1900, e.p === g.me ? .12 : .05); }
    else if (e.k === 'super' && s) { tone(260, 1100, .28, 'sawtooth', e.p === g.me ? .09 : .04); burst(e.p.x, e.p.y, 14, ['#ffd21f', '#ff3d7f', '#fff'], 340); }
    else if (e.k === 'crate' && s) hiss(.07, 900, .12); else if (e.k === 'break' && s) { burst(e.x, e.y, 12, ['#ffc25e', '#c97722', '#f0a03c'], 280); hiss(.18, 600, .25); }
    else if (e.k === 'sumo' && s) { burst(e.x, e.y, e.forte ? 8 : 5, SUMO[e.n], e.forte ? 210 : 140); hiss(.07, 1300, e.forte ? .14 : .06); } else if (e.k === 'rasgou' && s) { burst(e.x, e.y, e.forte ? 20 : 9, e.cor, e.forte ? 300 : 230); hiss(.16, 900, .2); tone(170, 90, .12, 'triangle', .12); } else if (e.k === 'abana' && e.metal && s) { burst(e.x, e.y, 6, e.cor, 190); tone(520, 300, .2, 'square', .045); tone(190, 120, .16, 'triangle', .14); } else if (e.k === 'abana' && s) { burst(e.x, e.y, 7, e.cor, 190); hiss(.1, 1100, .14); tone(210, 130, .08, 'triangle', .1); } else if (e.k === 'entra' && s) { if (e.metal) tone(300, 170, .18, 'square', .035); hiss(.12, 1500, .1); tone(260, 420, .12, 'sine', .07); } else if (e.k === 'sai' && s) { burst(e.x, e.y, 6, e.cor, 200); hiss(.12, 1700, .12); tone(420, 280, .1, 'sine', .07); } else if (e.k === 'puff' && s) burst(e.x, e.y, 4, ['#fff', '#ddd'], 130); else if (e.k === 'boom' && s) { burst(e.x, e.y, 7, ['#ff4b3e', '#fff', '#c9c6d6'], 260); hiss(.12, 420, .2); shake = Math.max(shake, .08); }
    else if (e.k === 'clang' && s) { tone(900, 420, .16, 'square', .06); hiss(.1, 2400, .12); burst(e.x, e.y, 8, ['#fff', '#c9c6d6', '#ffd21f']); }
    else if (e.k === 'unbox' && s) burst(e.x, e.y, 10, ['#d99a57', '#efb878'], 260); else if (e.k === 'heal' && s) burst(e.x, e.y, 14, ['#6ed04f', '#dcffd2'], 200, 90);
    else if (e.k === 'doce') { if (e.p === g.me) { Golpes.texto(e.x, e.y, 150, '+' + e.n, '#ff7d9c'); tone(660, 990, .1, 'triangle', .1); tone(990, 1320, .1, 'sine', .07, .07); } if (s) burst(e.x, e.y, e.p === g.me ? 8 : 4, ['#ff4f78', '#fff4e6', '#ffb3c6'], 130, 80); }
    else if (e.k === 'maquina' && s) { const n = e.n, sai = n === DOCES.golpes; if (n) { tone(300 + n * 130, 380 + n * 190, .09, 'triangle', .09); burst(e.x, e.y + 34, sai ? 12 : 3 + n * 2, ['#ff4f78', '#fff4e6'], sai ? 200 : 110, 60); if (sai) tone(880, 1320, .12, 'sine', .08, .07); } else tone(190, 130, .08, 'triangle', .06); }
    else if (e.k === 'item') { if (e.p === g.me) { if (!g.treino) avanca('item'); tone(520, 1040, .14, 'triangle', .12); say({ sandes: 'Sandes', bebida: 'Bebida energética', cartao: 'Caixa de cartão' }[e.it], { sandes: 'Recuperaste vida', bebida: 'Mais rápido a andar e a atacar', cartao: 'Ninguém te vê ao longe até atacares' }[e.it], 1.8); } if (s) burst(e.x, e.y, 8, ['#fff', '#6ed04f', '#23d3ee'], 180, 60); }
    else if (e.k === 'bounty') { say('Derrubaste o líder', `+${CFG.bonusLider} medalhas`); tone(660, 1320, .3, 'triangle', .14); }
    else if (e.k === 'zona') { say('A loja está a fechar', 'Apagam-se as luzes: foge para a zona clara', 2.6); tone(880, 660, .25, 'sine', .12); tone(660, 520, .35, 'sine', .12, .28); }
    else if (e.k === 'lider' && e.v) feed(e.v === g.me ? 'És o líder: todos te veem no mapa' : `${e.v.name} é o líder`, e.v === g.me);
    else if (e.k === 'drop') { say('Drop', `${e.d.onde}, dentro de ${DROP.avisa} segundos`.replace(/^./, c => c.toUpperCase()), 3); tone(700, 1050, .12, 'triangle', .1); tone(1050, 1400, .14, 'sine', .08, .11); }
    else if (e.k === 'dropSai') { say('Item especial', `Já está ${e.d.onde}`, 2.6, { cor: Itens.COR[e.d.k] }); tone(1200, 420, .6, 'sine', .05); tone(300, 210, .12, 'triangle', .12, .74); tone(880, 1180, .16, 'sine', .06, .8); }
    else if (e.k === 'especial') { if (e.p === g.me) { say(...ESPECIAIS[e.it], 2.2, { cor: Itens.COR[e.it] }); tone(520, 1040, .14, 'triangle', .12); tone(1040, 1560, .16, 'sine', .09, .12); } if (s) burst(e.x, e.y, 14, ['#ffc21f', '#fff', '#ff8a1f'], 240, 90); }
    else if (e.k === 'queima') { if (e.p === g.me) { Golpes.texto(e.x, e.y, 150, '-' + e.n, '#c9a2ff'); tone(210, 120, .14, 'sawtooth', .07); shake = Math.max(shake, .1); } }
    else if (e.k === 'levanta1') { if (e.p === g.me) say('Revive', 'Estás de volta', 1.8); if (s) { burst(e.x, e.y, 22, ['#ffd34d', '#fff', '#7fdcc0'], 320, 140); tone(330, 990, .35, 'triangle', .13); } }
    else if (e.k === 'ganhou') { outra = 4.6; if (e.v === g.me) { say('Ganhaste', `Foste o último de pé, ${ditas(fecha())}`, 4.4); tone(523, 1046, .4, 'triangle', .14); burst(g.me.x, g.me.y, 50, ['#ffd21f', '#ff3d7f', '#23d3ee', '#fff'], 520); } else say(`${e.v.name} ganhou`, g.me.place ? `Ficaste em ${g.me.place}.º lugar` : '', 4.4); }
    else if (e.k === 'volta') { if (s) burst(e.x, e.y, 8, ['#fff', '#ffd21f'], 160, 40); }
    else if (e.k === 'ko' && g.treino) { Cena.ko(e.v); if (s) { burst(e.x, e.y, 18, [PAL[e.v.kind][e.v.tint][0], '#fff', '#ffd21f'], 360); hiss(.25, 500, .25); } if (e.v === g.me) { shake = .3; if (g.safe) { watching = e.by; if (!g.ganhou) outra = 3.4; say(`${e.v.place}.º lugar`, `${e.by ? `${e.by.name} apanhou-te` : 'Ficaste fora da safe'}, ${ditas(fecha())}`, 3.4, { cor: '#ff4f78' }); } else say('KO', 'Já voltas', 1.4); tone(400, 70, .6, 'sawtooth', .1); } else if (!g.m.zona || e.by === g.me) tone(500, 1000, .18, 'square', .07); if (g.m.zona && e.by && e.by !== e.v) abate(e.by, e.v); }
    else if (e.k === 'ko') { Cena.ko(e.v); if (e.by === g.me) avanca('ko');
      if (s) { burst(e.x, e.y, 22, [PAL[e.v.kind][e.v.tint][0], '#fff', '#ffd21f'], 380); hiss(.25, 500, .25); } feed(e.by ? (e.by === g.me ? `Puseste ${e.v.name} KO` : e.v === g.me ? `${e.by.name} pôs-te KO` : `${e.by.name} pôs ${e.v.name} KO`) : e.v === g.me ? (e.src === 'empilhador' ? 'Foste contra o empilhador' : 'Ficaste fora da zona') : e.src === 'empilhador' ? `${e.v.name} foi contra o empilhador` : `${e.v.name} ficou fora da zona`, mine);
      if (e.v === g.me) { endT = 1.7; watching = e.by; shake = .4; say(`${e.v.place}.º lugar`, e.by ? `${e.by.name} apanhou-te` : ''); tone(400, 70, .6, 'sawtooth', .1); }
      else { if (e.by === g.me) tone(500, 1000, .18, 'square', .07); if (phase === 1 && g.alive === 4 && g.me.alive) { say('Apurado para a final', 'Mais medalhas se ficares até ao fim'); tone(523, 1046, .4, 'triangle', .14); } if (phase === 2 && g.alive === 10 && g.me.alive) say('Estás no top 10', 'A partir daqui há medalhas extra'); }
    } else if (e.k === 'fim' && e.v === g.me) { endT = 2.2; say('Último de pé', phase === 1 ? 'A arena é tua' : 'Ganhaste o torneio'); burst(g.me.x, g.me.y, 50, ['#ffd21f', '#ff3d7f', '#23d3ee', '#fff'], 520); }
  } g.ev.length = 0; fecha();
}

/* ---------- desenhar ---------- */
const txt = (s, x, y, f, px, w = 4) => { X.font = `900 ${px}px Barlow, sans-serif`; X.textAlign = 'center'; X.lineJoin = 'round'; if (w) { X.lineWidth = w; X.strokeStyle = INK; X.strokeText(s, x, y); } X.fillStyle = f; X.fillText(s, x, y); };
// a câmara vai atrás do alvo sempre com o mesmo atraso, demore a imagem o que demorar; assim quem joga não treme no ecrã
const segue = (e, alvo, dt) => { const q = 13 * dt, r = Math.exp(-q), a = cam['a' + e] ?? alvo, v = q > 0 && Math.abs(alvo - a) < 150 ? (alvo - a) / q : 0; cam[e] = alvo - v + (cam[e] - (v ? a : alvo) + v) * r; cam['a' + e] = alvo; };
function render(dt) {
  const m = g.m, me = g.me, f = me.alive ? me : (watching?.alive ? watching : me), k = 1 - Math.exp(-13 * dt), hw = W / Z / 2, hh = Hh / Z / 2;
  // Quem joga fica sempre ao centro. Só junto às bordas do mapa a câmara se atrasa um pouco (a mostrar menos do que está lá fora), e nunca tanto que o boneco vá parar debaixo dos botões
  const C = CFG.camara, B = btn(), folga = Math.max(0, Math.min(C.desvio, (B.s.x - B.s.r - 50) / (W / 2) - 1, 1 - (PARADO().x + 106) / (W / 2))) / C.desvio; // em ecrãs pequenos desvia-se menos, para sobrar espaço até aos botões
  const meio = (v, h, L) => { const e = Math.min(C.borda, L / 2), s = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }; return v + h * C.desvio * (s((e - v) / e) - s((v - L + e) / e)); };
  const alvoX = meio(f.x, hw * folga, m.w), alvoY = meio(f.y, hh, m.h) - 22; /* 22: o meio do corpo, e não os pés, é que fica ao centro */ segue('x', alvoX, dt); segue('y', alvoY, dt); if (shake > 0) shake -= dt;
  for (const p of parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; p.vx *= .94; p.vy *= .94; p.vh -= 900 * dt; if (p.h < 4) { p.h = 4; p.vh *= -.4; } } parts = parts.filter(p => p.t > 0);
  const sp = supP && me.charge >= 1 && Math.hypot(supP.dx, supP.dy) > 16 ? [Math.atan2(supP.dy, supP.dx), Math.min(1, Math.hypot(supP.dx, supP.dy) / 85) * 500] : null;
  let bola = null, salto = null; if (me.c.bola && me.alive && aSegurar()) { const { a, d, k } = pontaria(); if (a != null) { bola = { a, d: chega(m, me.x, me.y, a, d), r: raioBola(me.c, k), k, espera: me.stam < 1 }; } }
  if (me.c.fera && me.alive && aSegurar() && !me.pulo && !(me.sup > 0)) { const { a, d } = pontaria(); if (a != null) salto = { a, d: pousa(g, me, a, d), r: CFG.fera.boca, espera: me.stam < 1 }; }
  const pg = me.c.garras && me.alive && aSegurar() ? pontaria().a : null;
  let braco = null; if (me.c.elastico && me.alive && aSegurar() && !me.braco) { const { a, k } = pontaria(); if (a != null) braco = { a, l: comprido(me.c, k), espera: me.stam < me.c.gasta - .001 }; }
  Cena.desenha(dt, cam.x, cam.y, { parts, now, bola, braco, salto, garra: pg == null ? null : { a: pg, espera: me.stam < me.c.gasta }, aim: me.c.fruta ? (me.alive && aSegurar() ? pontaria().a : null) : atkP && !me.c.recarga ? inp.aim : null, sup: sp, shake: calm ? 0 : Math.max(0, shake) });
  X.setTransform(dpr, 0, 0, dpr, 0, 0); X.clearRect(0, 0, W, Hh);
  calor(dt);
  for (const p of g.ps) if (p.alive && onScr(p) && (p === me || visible(g, me, p))) { const some = p === me && p.c.garras && (p.atk > 0 || p.segura > 0) && Math.sin(p.aim) < -.5; if (some) X.globalAlpha = .4; bars(p); X.globalAlpha = 1; } fraseMinha();
  Golpes.desenha(X, dt, Cena.ecra);
  if (me.alive && me.out > 0 && !g.safe) { X.lineWidth = 16; X.strokeStyle = 'rgba(255,61,46,.75)'; X.strokeRect(0, 0, W, Hh); }
  if (count > 0) txt(Math.ceil(count - .2) || 'Bulha!', W / 2, Hh * .66, '#ffd21f', 84, 14); else if (me.alive) controls();
}
// Faro: o lado do ecrã onde está a presa fica quente, a pulsar como um coração, mais forte e mais depressa quanto mais perto. Quando ela aparece, passa a um sinal no chão (cena.js)
const calorS = { i: 0, x: 0, y: 0, f: 0, on: false };
function calor(dt) {
  const me = g.me, o = presa(g, me), S = calorS; let alvo = 0;
  if (o) {
    const dx = o.x - me.x, dy = o.y - me.y, d = Math.hypot(dx, dy) || 1, [x0, y0] = Cena.ecra(me.x, me.y, 40), k = Math.min(1, 160 / d), [x1, y1] = Cena.ecra(me.x + dx * k, me.y + dy * k, 40), [xo, yo] = d < 900 ? Cena.ecra(o.x, o.y, 40) : [-1e3, -1e3];
    if (xo < 24 || yo < 56 || xo > W - 24 || yo > Hh - 6) {
      const u = x1 - x0, v = y1 - y0, t = Math.min(u > 0 ? (W - x0) / u : u < 0 ? -x0 / u : 1e9, v > 0 ? (Hh - y0) / v : v < 0 ? -y0 / v : 1e9), X1 = x0 + u * t, Y1 = y0 + v * t, q = S.on ? 1 - Math.exp(-10 * dt) : 1, perto = Math.max(0, Math.min(1, 1 - (d - 350) / 1000));
      S.x += (X1 - S.x) * q; S.y += (Y1 - S.y) * q; S.on = true; S.f += dt * (5 + 6 * perto); alvo = .75 + .25 * perto;
    }
  }
  S.i += (alvo - S.i) * (1 - Math.exp(-7 * dt)); if (S.i < .02) { S.on = false; return; }
  const r = Hh * (.52 + .06 * Math.sin(S.f)), a = S.i * (calm ? .9 : .82 + .18 * Math.sin(S.f)), G = X.createRadialGradient(S.x, S.y, 0, S.x, S.y, r); G.addColorStop(0, `rgba(255,120,30,${a})`); G.addColorStop(.3, `rgba(255,50,20,${a * .78})`); G.addColorStop(.65, `rgba(240,30,20,${a * .36})`); G.addColorStop(1, 'rgba(240,30,20,0)'); X.fillStyle = G; X.fillRect(S.x - r, S.y - r, r * 2, r * 2);
}
const SUMO = { maca: ['#e8213f', '#fff3d6', '#ff6b7c'], laranja: ['#ff8420', '#ffc46b', '#fff3d6'], pera: ['#ffd034', '#fff3b0', '#d9e36a'] };
let semT = 0; // a barra pisca quando falta stamina
// Barras por cima das personagens. Finas e quase sem contorno: a vida, um rasto claro do que se acabou de perder e, só na tua, o número e a stamina colada por baixo (um traço por ataque)
const FUNDO = 'rgba(43,18,51,.78)', faixaR = (x, y, w, h, f) => { if (w <= 0) return; X.fillStyle = f; X.beginPath(); X.roundRect(x, y, w, h, Math.min(h, w) / 2); X.fill(); };
const nomeP = (s, x, y, f, lado = 'center', px = 10.5) => { X.font = `${px > 11 ? 900 : 700} ${px}px Barlow, sans-serif`; X.textAlign = lado; X.lineJoin = 'round'; X.lineWidth = 1.8; X.strokeStyle = 'rgba(43,18,51,.7)'; X.strokeText(s, x, y); X.fillStyle = f; X.fillText(s, x, y); };
const vidaN = (s, x, y) => { X.font = '900 10.5px Barlow, sans-serif'; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = 2; X.strokeStyle = 'rgba(43,18,51,.85)'; X.strokeText(s, x, y); X.fillStyle = '#fff'; X.fillText(s, x, y); };
// quantos rebuçados tem: por cima do nome, o rebuçado que cai no chão, mas liso, e o número na mesma cor
const ROSA = '#ff6f9c', rebucado2D = (x, y, k) => {
  X.save(); X.translate(x, y); X.rotate(-.42); X.scale(k, k); X.lineJoin = 'round'; const papel = () => { X.beginPath(); for (const s of [-1, 1]) { X.moveTo(s * 3.4, 0); X.lineTo(s * 8.6, -3.9); X.quadraticCurveTo(s * 7.5, 0, s * 8.6, 3.9); X.closePath(); } }, bola = () => { X.beginPath(); X.arc(0, 0, 4.7, 0, 7); };
  X.lineWidth = 2.2; X.strokeStyle = 'rgba(43,18,51,.6)'; papel(); X.stroke(); bola(); X.stroke(); papel(); X.fillStyle = '#ffa9c4'; X.fill(); bola(); X.fillStyle = ROSA; X.fill();
  X.save(); X.clip(); X.strokeStyle = '#fff'; X.lineWidth = 1.7; for (const d of [-3, 1.1]) { X.beginPath(); X.moveTo(d - .6, -5.5); X.quadraticCurveTo(d + 2.8, 0, d - .6, 5.5); X.stroke(); } X.restore(); X.restore();
};
const nomeDoces = (p, x, y, f) => {
  nomeP(p.name, x, y, f); const n = p.doces || 0; if (!n) return; X.font = '900 13px Barlow, sans-serif'; const a = X.measureText(n).width, x0 = x - (a + 17.5) / 2, h = y - 10.8; rebucado2D(x0 + 7.2, h - 4.5, .86); nomeP(n, x0 + 17.5, h, ROSA, 'left', 13);
};
function bars(p) {
  const [xe, ye] = Cena.ecra(p.x, p.y, (p.poca && p.poca.fase !== 'desce' ? 84 : p.box > 0 ? 78 : p.c.alt || (p.c.recarga ? 138 : 120)) + (p.pulo ? alto(p.pulo.t / CFG.fera.voa) * 98 : p.pulinho ? Math.sin(Math.min(1, p.pulinho.t / p.pulinho.dur) * Math.PI) * 66 : p.salto > 0 ? 40 * Math.sin(Math.PI * Math.max(0, Math.min(1, (SALTO - p.salto - .13) / .26))) : 0)), x = Math.round(xe * dpr) / dpr, y0 = Math.round(ye * dpr) / dpr, /* em pontos certos do ecrã, para as letras não ficarem esborratadas */ me = p === g.me, st = me && p.c.recarga, y = y0 - (st ? 8 : 4), w = me ? 46 : (p.base || p.max) > 1000 ? 110 : p.max < 100 ? 30 : 42, h = me ? 5.5 : 5, x1 = x - w / 2, f = Math.max(0, Math.min(1, p.hp / p.max)); C = X;
  if (p.rasto == null || p.rasto < p.hp) p.rasto = p.hp; if (p.hpAntes > p.hp) p.rastoT = now + .35; p.hpAntes = p.hp; if (p.rasto > p.hp && now > (p.rastoT || 0)) p.rasto = Math.max(p.hp, p.rasto - p.max * Math.min(.1, now - (p.barT ?? now)) * 1.1); p.barT = now;
  X.fillStyle = FUNDO; X.beginPath(); X.roundRect(x1 - .9, y - .9, w + 1.8, h + 1.8 + (st ? 4.4 : 0), 3.4); X.fill();
  X.save(); X.beginPath(); X.roundRect(x1, y, w, h, 2.6); X.clip(); X.fillStyle = me ? '#c9ffe8' : '#ffd9d2'; X.fillRect(x1, y, w * p.rasto / p.max, h); X.fillStyle = me ? '#1fc592' : '#f0463a'; X.fillRect(x1, y, w * f, h); X.fillStyle = 'rgba(255,255,255,.22)'; X.fillRect(x1, y, w * f, h * .42); X.restore();
  const sobe = p.extra > 0 ? h + 2.6 : 0; if (sobe) { const e = Math.min(1, p.extra / p.extraMax), Y = y - sobe; X.fillStyle = FUNDO; X.beginPath(); X.roundRect(x1 - .9, Y - .9, w + 1.8, h + 1.8, 3.4); X.fill(); X.save(); X.beginPath(); X.roundRect(x1, Y, w, h, 2.6); X.clip(); X.fillStyle = '#3f9bff'; X.fillRect(x1, Y, w * e, h); X.fillStyle = 'rgba(255,255,255,.28)'; X.fillRect(x1, Y, w * e, h * .42); X.restore(); } // escudo: a vida outra vez, por cima e a azul; gasta-se primeiro e não recupera
  if (st) { const n = Math.round(1 / (p.c.gasta || 1)), v = n > 1 ? 2 : 0, L = (w - v * (n - 1)) / n, falta = now < semT; for (let i = 0; i < n; i++) { const a = x1 + i * (L + v), k = Math.max(0, Math.min(1, p.stam * n - i + 1e-6)); faixaR(a, y + h + 1.4, L, 3, 'rgba(255,255,255,.2)'); faixaR(a, y + h + 1.4, L * (falta ? 1 : k > .04 ? k : 0), 3, falta ? '#ff4b3e' : k >= 1 ? '#ffa733' : '#c9803a'); } }
  if (p.manha === 'capacete' && p.cap <= 0) { X.save(); X.translate(x - w / 2 - 9, y + h / 2 + 1.5); X.scale(.7, .7); const X0 = 0, Y0 = 0; X.beginPath(); X.arc(X0, Y0, 6.5, Math.PI, 0); X.lineTo(X0 + 9, Y0 + 1.5); X.lineTo(X0 - 9, Y0 + 1.5); X.closePath(); X.fillStyle = '#ffd21f'; X.fill(); O(2.5); X.restore(); } // capacete pronto a aguentar um golpe
  if (p.manha === 'casca' && p.casca > .04) { X.save(); X.translate(x - w / 2 - 9, y + h / 2 + 1.5); X.scale(.7, .7); const X0 = 0, Y0 = 0, k = p.casca; P(`M${X0} ${Y0 - 9}L${X0 + 7.5} ${Y0 - 6}L${X0 + 6} ${Y0 + 4}L${X0} ${Y0 + 9}L${X0 - 6} ${Y0 + 4}L${X0 - 7.5} ${Y0 - 6}Z`, '#4a2b56', 2.5); X.save(); X.beginPath(); X.rect(X0 - 9, Y0 + 9 - 18 * k, 18, 18 * k); X.clip(); P(`M${X0} ${Y0 - 7}L${X0 + 5.5} ${Y0 - 5}L${X0 + 4.5} ${Y0 + 3}L${X0} ${Y0 + 7}L${X0 - 4.5} ${Y0 + 3}L${X0 - 5.5} ${Y0 - 5}Z`, k >= 1 ? '#e0a86c' : '#9a6a48', 0); X.restore(); X.restore(); } // casca a formar-se
  if (p.charge >= 1) E(x + w / 2 + 6.5, y + h / 2, 3.2, 3.2, '#ffd21f', 1.4);
  if (me) { nomeDoces(p, x, y - 7.8 - sobe, '#ffe36b'); vidaN(Math.ceil(p.hp + (p.extra || 0)), x, y + h * .5 - sobe); } /* o número assenta na barra, metade dentro e metade por cima */ else nomeDoces(p, x, y - 3.5 - sobe, '#fff');
}
function controls() { if (mouse.on) { C = X; return superBtn(btn(), g.me); } /* com rato só se vê o super, para se saber quando está pronto */ botoes(); const b = btn(); C = X;
  for (const [q, d] of [[b.a, atkP], [b.s, supP]]) if (desiste(d)) { const r = q.r * .2; X.beginPath(); X.arc(q.x, q.y, q.r * Botoes.BOLA * .94, 0, 7); X.fillStyle = 'rgba(58,34,70,.6)'; X.fill(); X.lineCap = 'round'; X.lineWidth = 4; X.strokeStyle = '#fff'; X.beginPath(); X.moveTo(q.x - r, q.y - r); X.lineTo(q.x + r, q.y + r); X.moveTo(q.x + r, q.y - r); X.lineTo(q.x - r, q.y + r); X.stroke(); } // a desistir: o botão mostra um X
}
// a bola sai do círculo, mas nunca foge toda para fora do ecrã
const puxao = p => !p || desiste(p) ? [0, 0] : [p.dx, p.dy];
function bolaTiro(id, q, dx, dy) { const s = Botoes.puxa(id, q.r, dx, dy, now); return { x: Math.min(s.x, W - q.x - q.r * .25), y: Math.min(s.y, Hh - q.y - q.r * .25) }; }
function botoes() {
  if (mouse.on) return; const b = btn(), me = g.me; C = X;
  const j = joy || { ...PARADO(), dx: 0, dy: 0 }, jk = joy ? 1 : 1 - Math.exp(-22 * Math.min(.1, Math.max(0, now - bola.t))); bola.t = now; bola.x += (j.dx - bola.x) * jk; bola.y += (j.dy - bola.y) * jk;
  Botoes.andar(X, j.x, j.y, bola.x, bola.y, !!joy);
  if (me.segura > 0 && me.c.carga) { X.beginPath(); X.arc(b.a.x, b.a.y, b.a.r + 7, -1.57, -1.57 + 6.283 * me.segura); X.lineCap = 'round'; X.lineWidth = 4; X.strokeStyle = me.segura >= 1 ? '#ffd45e' : '#fff'; X.stroke(); }
  superBtn(b, me); // antes da bola do ataque, que lhe pode passar por cima
  const prem = !!atkP, s = bolaTiro('a', b.a, ...puxao(atkP)), cheio = me.c.recarga ? me.stam : 1 - Math.max(0, me.cd) / me.c.cad;
  const bola1 = { x: b.a.x + s.x, y: b.a.y + s.y, r: b.a.r * Botoes.BOLA }, falta = cheio < .999; Botoes.vidro(X, b.a, 'prato'); // o círculo maior, de onde se puxa a bola
  Botoes.vidro(X, bola1, prem ? 'premido' : 'ataque', falta ? .35 : 1); if (falta) { X.beginPath(); X.arc(bola1.x, bola1.y, bola1.r * .925, -1.57, -1.57 + 6.283 * Math.max(.001, cheio)); X.lineCap = 'round'; X.lineWidth = Math.max(2, bola1.r * .08); X.strokeStyle = '#fff'; X.stroke(); }
  X.save(); if (falta) X.globalAlpha = .6; Botoes.icone(X, 'punho', bola1.x, bola1.y, bola1.r / 44); X.restore();
  if (me.preso > 0) { for (const q of [bola1, { ...b.s, r: b.s.r * Botoes.BOLA }]) { X.beginPath(); X.arc(q.x, q.y, q.r * .94, 0, 7); X.fillStyle = 'rgba(58,34,70,.5)'; X.fill(); } } // preso pelas raízes: não dispara
}
// O super é igual para todas as personagens: vidro que enche de amarelo até estar pronto. À volta, o tempo que falta enquanto dura
function superBtn(b, me) {
  if (me.c.nec === Infinity) return; // ainda sem super
  const dura = me.fera > 0 ? me.fera / CFG.fera.dura : me.poca ? (me.poca.fase === 'corre' ? 1 - me.poca.t / CFG.poca.dura : me.poca.fase === 'desce' ? 1 : 0) : -1, ok = me.charge >= 1 || dura >= 0, fora = { ...b.s, r: b.s.r + 7 }, resto = me.charge % 1;
  if (ok) Botoes.halo(X, b.s, 'rgba(255,214,110,.6)', calm ? .7 : .55 + .3 * Math.sin(now * 3.5));
  const s = bolaTiro('s', b.s, ...puxao(supP)), q = { x: b.s.x + s.x, y: b.s.y + s.y, r: b.s.r * Botoes.BOLA }; Botoes.vidro(X, b.s, 'prato'); Botoes.vidro(X, q, 'super'); if (ok || me.charge > .01) Botoes.enche(X, q, ok ? 1 : me.charge, calm ? 0 : now);
  X.save(); X.globalAlpha = ok ? 1 : .85; Botoes.icone(X, 'raio', q.x, q.y, q.r / 38); X.restore();
  if (dura >= 0) Botoes.anel(X, fora, dura, dura < .25 ? '#ff7a6b' : '#fff', 4); else if (ok && me.charge < CFG.supers && resto > 0) Botoes.anel(X, fora, resto, '#fff');
  if (me.charge >= (dura >= 0 ? 1 : 2)) { const x = q.x + q.r * .8, y = q.y - q.r * .8; E(x, y, 9, 9, '#fff', 0); txt(Math.floor(me.charge), x, y + 4.3, '#5a3f7d', 13, 0); }
}
const mc = $('#mapa'), M = mc.getContext('2d'), last = { v: '' }; let mt = 0;
// ícones users, crosshair e clock do Lucide (licença ISC, lucide.dev), escolhidos pelo Jorge
const SV = (d, c = 'traco') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${d}</svg>`, SIMB = { vivos: SV('<circle cx="9" cy="7.3" r="4.6"/><path d="M1.2 21.500V19.800A5.800 5.800 0 0 1 7 14H11A5.800 5.800 0 0 1 16.800 19.800V21.500Z"/><path d="M15.300 2.900A4.500 4.500 0 1 1 15.300 11.600A7 7 0 0 0 15.300 2.900ZM18.900 21.500H22.800V19.800A5.800 5.800 0 0 0 17.400 14A8 8 0 0 1 18.900 19.500Z"/>', 'cheio'), kill: SV('<circle cx="12" cy="12" r="8.6"/><path d="M22.5 12H17M7 12H1.5M12 7V1.500M12 22.500V17"/>'), tempo: SV('<circle cx="12" cy="12" r="9.7"/><path d="M12 6.500V12H16"/>') };
// caveira nossa, simples: quer dizer "morreu" na lista de kills
const CAVEIRA = SV('<path fill-rule="evenodd" d="M12 1.200C6 1.200 1.900 5.100 1.900 10.500C1.900 13.200 2.900 15.100 4.500 16.300C5.300 16.900 5.700 17.500 5.900 18.300C6.100 19.200 6.700 19.700 7.500 19.800V21.300A1.300 1.300 0 0 0 10.100 21.300V19.900H10.700V21.700A1.300 1.300 0 0 0 13.300 21.700V19.900H13.900V21.300A1.300 1.300 0 0 0 16.500 21.300V19.800C17.300 19.700 17.900 19.200 18.100 18.300C18.300 17.500 18.700 16.900 19.500 16.300C21.100 15.100 22.100 13.200 22.100 10.500C22.100 5.100 18 1.200 12 1.200ZM5 10.900A2.900 2.700 -18 0 1 10.500 10.300A2.900 2.900 -18 0 1 5 12.400ZM19 10.900A2.900 2.700 18 0 0 13.500 10.300A2.900 2.900 18 0 0 19 12.400ZM12 13.600C11.300 13.600 10.300 15.300 10.600 16C10.800 16.500 11.500 16.400 12 16C12.500 16.400 13.200 16.500 13.400 16C13.700 15.300 12.700 13.600 12 13.600Z"/>', 'cheio morte');
// minimapa das zonas: imagem feita por mapas/mini.py e, por cima, só a posição de quem joga. A caixa é a parte do mapa que a imagem mostra
const d2 = n => String(n).padStart(2, '0');
const MINI = { mercado: { cx: [-150, 50, 6225, 7100], i: Object.assign(new Image(), { src: 'mini-mercado.jpg' }) } }, PERTO = 2500, LADO = 396; // PERTO = quanto mapa se vê, em unidades do jogo
function minimapa() {
  const z = MINI[g.m.id]; hud.classList.toggle('commapa', !!z); if (!z || !z.i.naturalWidth) return; const { i, cx: [x0, y0, x1, y1] } = z, me = g.me, e = i.naturalWidth / (x1 - x0), v = PERTO, lim = (a, b, c) => Math.max(b, Math.min(c, a)); if (mc.width !== LADO || mc.height !== LADO) mc.width = mc.height = LADO;
  const X0 = lim(me.x - v / 2, x0, x1 - v), Y0 = lim(me.y - v / 2, y0, y1 - v), k = LADO / v; M.setTransform(1, 0, 0, 1, 0, 0); M.drawImage(i, (X0 - x0) * e, (Y0 - y0) * e, v * e, v * e, 0, 0, LADO, LADO); Safe.mapa(M, g, X0, Y0, k, LADO, now); if (!me.alive) return;
  M.translate((me.x - X0) * k, (me.y - Y0) * k); M.rotate(me.aim + Math.PI / 2); M.beginPath(); M.moveTo(0, -21); M.lineTo(16, 17); M.lineTo(0, 9); M.lineTo(-16, 17); M.closePath(); M.lineJoin = 'round'; M.lineWidth = 9; M.strokeStyle = 'rgba(52,30,78,.85)'; M.stroke(); M.lineWidth = 3; M.strokeStyle = M.fillStyle = '#fff'; M.fill(); M.stroke();
}
// metade dos jogadores e duelo. Nunca tapam outro aviso: esperam que ele acabe e, se um drop estiver mesmo a ser anunciado, vêm depois dele
let marco = null;
function marcos() {
  if (!g.safe) return; if (marco?.g !== g) marco = { g, n: g.ps.length, metade: false, duelo: false };
  const L = g.ps.filter(p => p.alive), n = L.length; if (n < 2 || !g.me.alive || g.ganhou) return;
  const qual = n === 2 && !marco.duelo ? 'duelo' : n > 2 && n <= marco.n / 2 && !marco.metade ? 'metade' : null; if (!qual || sayT > 0) return;
  if (g.drops.some(d => !d.foi && [d.t - DROP.avisa, d.t].some(q => q > g.t && q - g.t < 2.4))) return; // vem aí um aviso de drop: este fica para depois
  marco[qual] = true; if (qual === 'duelo') { marco.metade = true; const r = L.find(p => p !== g.me); say('Duelo', `Tu contra ${r.name}`, 2.6, { cor: '#a56bff', caras: [g.me, r].map(p => Palco.cara(p.kind, p.tint || 0)) }); tone(330, 330, .12, 'sawtooth', .07); tone(330, 330, .12, 'sawtooth', .07, .18); tone(660, 660, .3, 'sawtooth', .07, .36); }
  else { say('Só resta metade', `${n} ainda de pé`, 2.4, { cor: '#ff4f78' }); tone(520, 780, .16, 'triangle', .11); tone(780, 1040, .18, 'triangle', .1, .16); }
}
function hudUp(dt) {
  if (sayT > 0 && (sayT -= dt) <= 0) $('#aviso').classList.remove('on'); marcos(); if (g.m.zona) minimapa(); $('#fora').classList.toggle('on', !!(g.me.alive && foraDaSafe(g, g.me))); if ((mt -= dt) > 0) return; mt = .12; if (g.m.zona) { const vivos = g.ps.reduce((n, p) => n + !!p.alive, 0), sg = Math.floor(g.t), v = `<span aria-label="Jogadores vivos">${SIMB.vivos}<b>${vivos}</b></span><span aria-label="As tuas kills">${SIMB.kill}<b>${g.me.kills}</b></span><span aria-label="Tempo de jogo">${SIMB.tempo}<b>${d2(sg / 60 | 0)}<i>:</i>${d2(sg % 60)}</b></span>`; if (v !== last.v) { if (!last.v || !$('#estado .conta3')) $('#estado').innerHTML = `<div class="conta3">${v}</div>`; else { const a = $('#estado .conta3').children, t = document.createElement('div'); t.innerHTML = v; [...t.children].forEach((n, i) => { const x = a[i].querySelector('b'), y = n.querySelector('b'); if (x.innerHTML !== y.innerHTML) x.replaceWith(y); }); } last.v = v; } return; } if (g.treino) { const q = g.treino; q.l = q.l.filter(d => g.t - d[0] < 5); const v = `Golpe <b>${Math.round(q.ult)}</b><span>Por segundo ${Math.round(q.l.reduce((a, d) => a + d[1], 0) / 5)}</span><span>Total ${Math.round(q.tot)}</span>`; if (v !== last.v) $('#estado').innerHTML = last.v = v; return; } const s = g.stage >= 5 ? '' : (g.closing ? 'A fechar' : 'Fecha em ' + Math.max(0, Math.ceil(g.zt)) + ' s'), v = `Restam <b>${g.alive}</b><span>${s}</span><span>${g.me.kills} KO</span>`; if (v !== last.v) $('#estado').innerHTML = last.v = v;
  const m = g.m, k = 176 / m.w; if (mc.height !== Math.round(m.h * k)) { mc.width = 176; mc.height = Math.round(m.h * k); } M.setTransform(k, 0, 0, k, 0, 0); M.fillStyle = '#938bb5'; M.fillRect(0, 0, m.w, m.h); M.fillStyle = '#ff8a1f'; for (const o of m.solids) M.fillRect(o.x, o.y, o.w, o.h);
  const z = g.zone; M.fillStyle = 'rgba(24,10,54,.7)'; M.beginPath(); M.rect(0, 0, m.w, m.h); M.rect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); M.fill('evenodd'); if (g.stage < 5) { M.lineWidth = 18; M.strokeStyle = '#fff'; M.strokeRect(g.next.x0, g.next.y0, g.next.x1 - g.next.x0, g.next.y1 - g.next.y0); }
  const dot = (p, c, r) => { M.beginPath(); M.arc(p.x, p.y, r, 0, 7); M.fillStyle = c; M.fill(); M.lineWidth = 16; M.strokeStyle = INK; M.stroke(); }; if (g.leader && g.leader !== g.me) dot(g.leader, '#ff3d7f', 58); if (g.me.alive) dot(g.me, '#ffd21f', 58);
}
let prev = performance.now(), acc = 0;
function frame(t) {
  const dt = Math.min(.12, (t - prev) / 1000); prev = t; requestAnimationFrame(frame); if (!g && !calm && !ui.hidden) Palco.desenha(t / 1000, dt); if (!g || paused || aArrancar) return; tick(dt);
}
// As regras andam 60 vezes por segundo certas, mas o ecrã não. Sem isto, quem corre depressa avança aos solavancos e o nome e a barra parecem desfocados.
// Só para desenhar, cada coisa que anda fica entre a posição anterior e a atual; depois volta ao sítio certo, por isso as regras não mudam
const andam = f => { g.ps.forEach(f); g.shots.forEach(f); g.m.transito?.forEach(f); };
const guarda = () => andam(q => { q.xa = q.x; q.ya = q.y; });
const entre = k => andam(q => { q.xc = q.x; q.yc = q.y; if (q.xa == null || Math.hypot(q.x - q.xa, q.y - q.ya) > 60) return; /* mudou de sítio de repente */ q.x = q.xa + (q.x - q.xa) * k; q.y = q.ya + (q.y - q.ya) * k; });
const repoe = () => g && andam(q => { if (q.xc != null) { q.x = q.xc; q.y = q.yc; q.xc = null; } });
function tick(dt) {
  now += dt; if (count > 0) { const c = Math.ceil(count); count -= dt; if (Math.ceil(count) !== c) tone(count > 0 ? 440 : 880, count > 0 ? 440 : 880, .12, 'square', .06); }
  else { readInput(); acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; guarda(); if (!g.over) step(g, 1 / 60, inp); } }
  events(); entre(acc * 60); render(dt); hudUp(dt); repoe(); if (endT > 0 && (endT -= dt) <= 0) results(); if (outra > 0 && (outra -= dt) <= 0) menu(); // a partida acabou: volta-se ao lobby e é de lá que se começa outra (pedido do Jorge, 27/12)
}
Figura.carrega.then(() => { if (!g) menu(); }); Promise.all([Figura.carrega, document.fonts?.ready]).then(() => { if (!g) menu(); }); requestAnimationFrame(frame);
window.BULHA = { Palco, Cena, get g() { return g; }, set g(v) { g = v; }, get T() { return T; }, start, treino, zona, tick, results, save, inp, menu, set perk(v) { perk = v; } };
}
