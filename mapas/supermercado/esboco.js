// Esboço do mapa grande do supermercado. Usa as peças do jogo (modelos.js), sem as alterar.
(() => {
const W = 3400, H = 2100, gr = new THREE.Group(), solidos = [], PROC = [], ESC = [];
const S = (type, x, y, w, h, v = 0) => solidos.push({ type, x, y, w, h, v });
const put = (geo, x, z, r = 0, s = 1, y = 0) => { const a = malha(geo, MAT, LINHAF); a.position.set(x, y, z); a.rotation.y = r; a.scale.setScalar(s); gr.add(a); return a; };
const gira = (type, x, z, w, h, v, r) => { const c = cenario({ id: 'super', w: 1, h: 1, semMuros: 1, wet: [], solids: [{ type, x: -w / 2, y: -h / 2, w, h, v }] }); c.position.set(x, 0, z); c.rotation.y = r; gr.add(c); };
const proc = (x, z, r = 55) => PROC.push([x, z, r]), esc = (x, z, y = 90) => ESC.push([x, z, y]);
const novo = f => { const o = new Obra(); f(o); return o.geo(); };
const COR = ['#ff4b3e', '#ffd21f', '#27b8d9', '#8f5cf0', '#58c84d', '#ff8a1f', '#ff7fb3'];

/* ---- peças novas ---- */
const parede = (x0, z0, x1, z1) => { const w = Math.abs(x1 - x0) + 26, d = Math.abs(z1 - z0) + 26; put(novo(o => o.add(caixa(w, 74, d, 5), '#8f83c4', 0, 37, 0).add(caixa(w + 5, 10, d + 5, 4), '#ffd21f', 0, 77, 0)), (x0 + x1) / 2, (z0 + z1) / 2); };
const cortina = (x, z, L, vert) => put(novo(o => { o.add(caixa(L, 14, 16, 5), '#e4443a', 0, 112, 0); for (const e of [-1, 1]) o.add(caixa(14, 118, 18, 5), '#ffd21f', e * L / 2, 59, 0); const n = Math.round(L / 19); for (let i = 0; i < n; i++) o.add(caixa(16, 92 - (i * 37 % 14), 4, 2), i % 2 ? '#d4f4fb' : '#aee3f2', -L / 2 + 14 + i * (L - 28) / (n - 1), 62, (i % 2) * 4, { r: [((i * 7) % 5 - 2) * .05, 0, 0] }); }), x, z, vert ? Math.PI / 2 : 0);
const arca = (x, z, L, r, v, aberta) => put(novo(o => { o.add(caixa(L, 44, 96, 9), '#ffffff', 0, 24, 0).add(caixa(L + 3, 12, 99, 5), '#2c6fd1', 0, 14, 0).add(caixa(L - 18, 6, 78, 3), '#8fdcf2', 0, 46, 0, { ao: 0 }); const n = Math.floor((L - 30) / 27); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) o.add((i + j + v) % 3 ? caixa(22, 12, 19, 4) : bola(11, 9, 7), COR[(i * 2 + j + v) % 7], -L / 2 + 27 + i * 27, 52, -25 + j * 25); o.add(caixa(L / 2 - 6, 5, 84, 2), '#d6f7ff', aberta ? -L / 4 - 14 : -L / 4, aberta ? 82 : 64, aberta ? -30 : 0, { r: [aberta ? -1 : 0, 0, 0], ao: 0 }); for (const e of [-1, 0, 1]) o.add(caixa(7, 7, 96, 3), '#1b4da0', e * (L / 2 - 6), 62, 0); }), x, z, r);
const peixe = (o, c, x, y, z, r) => o.add(ovo(46, 13, 19), c, x, y, z, { r: [0, r, 0] }).add(cil(0, 11, 16, 3), c, x - 25 * Math.cos(r), y, z + 25 * Math.sin(r), { r: [0, r, -1.57], s: [1, 1, .6] }).add(bola(3, 7, 5), '#ffffff', x + 14 * Math.cos(r) , y + 6, z - 14 * Math.sin(r) + 3, { ao: 0 });
const peixaria = (x, z, L, r = 0) => put(novo(o => { o.add(caixa(L, 40, 100, 8), '#2c8fd1', 0, 20, 0).add(caixa(L + 6, 9, 106, 4), '#ffffff', 0, 42, 0); const n = Math.floor(L / 21); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) o.add(bola(14, 8, 6), (i + j) % 3 ? '#e9fbff' : '#c3edfa', -L / 2 + 18 + i * (L - 36) / (n - 1), 48 - j, -33 + j * 22, { linha: false }); for (let i = 0; i < L / 62 - 1; i++) peixe(o, ['#ff8a5c', '#6fb6e8', '#ff7fb3', '#8fd4c4', '#ffc93c'][i % 5], -L / 2 + 48 + i * 62, 64, (i % 2) * 34 - 16, .35 * (i % 3 - 1)); }), x, z, r);
const toldo = (x, z, L, c, r = 0) => put(novo(o => { const n = Math.round(L / 40); for (let i = 0; i < n; i++) o.add(caixa(L / n, 8, 74, 3), i % 2 ? '#ffffff' : c, -L / 2 + (i + .5) * L / n, 132, 0, { r: [.42, 0, 0], ao: 0 }).add(cil(L / n / 2, L / n / 2, 7, 12), i % 2 ? '#ffffff' : c, -L / 2 + (i + .5) * L / n, 115, 34, { r: [1.57, 0, 0], ao: 0 }); }), x, z, r);
const pao = (o, t, x, y, z, r = 0) => t === 0 ? o.add(ovo(44, 17, 18), '#e39a48', x, y, z, { r: [0, r, 0] }) : t === 1 ? o.add(bola(14, 12, 8), '#d98636', x, y - 3, z, { s: [1, .75, 1] }) : o.add(aro(10, 5.5), '#f0b45c', x, y, z, { r: [1.57, 0, 0] });
const balcaoPao = (x, z, L, r = 0, v = 0) => put(novo(o => { o.add(caixa(L, 42, 86, 8), '#b8672f', 0, 21, 0).add(caixa(L + 6, 9, 92, 4), '#ffe2ae', 0, 45, 0); for (let i = 0; i < L / 48 - 1; i++) for (const e of [-1, 1]) pao(o, (i + v + (e > 0 ? 1 : 0)) % 3, -L / 2 + 36 + i * 48, 60, e * 20, .4 * e); }), x, z, r);
const forno = (x, z, r = 0) => put(novo(o => { o.add(caixa(210, 58, 150, 12), '#c9573c', 0, 29, 0).add(ovo(196, 150, 140, 2.3), '#e0714f', 0, 70, 0).add(ovo(84, 62, 24), '#3a1a2e', 0, 74, 62, { ao: 0 }).add(ovo(56, 32, 22), '#ffb02e', 0, 64, 68, { ao: 0, linha: false }).add(cil(20, 24, 70), '#c9573c', 30, 165, -20).add(cil(27, 27, 12), '#ffe2ae', 30, 200, -20); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; o.add(caixa(20, 17, 14, 5), i % 2 ? '#ffe2ae' : '#f2b071', Math.cos(a) * 52, 62 + Math.sin(a) * 45, 60, { r: [0, 0, a] }); } }), x, z, r);
const mesa = (x, z, c) => put(novo(o => { o.add(cil(46, 46, 8, 26), '#fff4dc', 0, 44, 0).add(cil(6, 6, 42), '#8f4b20', 0, 21, 0).add(cil(9, 7, 14), c, 12, 55, 6); for (const a of [.6, 2.7, 4.6]) o.add(cil(19, 17, 28, 18), c, Math.cos(a) * 72, 15, Math.sin(a) * 72); }), x, z);
const charriot = (x, z, v) => put(novo(o => { o.add(cil(5, 5, 100), '#6a6488', 0, 50, 0).add(cil(40, 44, 9, 20), '#6a6488', 0, 6, 0).add(aro(50, 4), '#dfe6ee', 0, 98, 0, { r: [1.57, 0, 0] }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = COR[(i * 3 + v) % 7]; o.add(ovo(31, 62, 16, 3), c, Math.cos(a) * 52, 60, Math.sin(a) * 52, { r: [0, -a + 1.57, 0] }).add(bola(9, 8, 6), c, Math.cos(a) * 54, 86, Math.sin(a) * 54); } }), x, z);
const provador = (x, z, c, r) => put(novo(o => { o.add(caixa(112, 130, 12, 5), '#b8672f', 0, 65, -50); for (const e of [-1, 1]) o.add(caixa(12, 130, 104, 5), '#d98a4a', e * 52, 65, 0); o.add(caixa(118, 13, 14, 5), '#ffd21f', 0, 132, 48); for (let i = 0; i < 6; i++) o.add(cil(9.5, 11, 104, 10), c, -42 + i * 16.8, 72, 48 + (i % 2) * 4); }), x, z, r);
const frigo = (x, z, r, v, aberto) => put(novo(o => { o.add(caixa(104, 160, 82, 10), '#2c6fd1', 0, 80, 0).add(caixa(84, 128, 6, 3), aberto ? '#173a7a' : '#bdf1ff', 0, 82, 41, { ao: 0 }); if (aberto) o.add(caixa(84, 128, 7, 4), '#bdf1ff', 74, 82, 74, { r: [0, -1.2, 0], ao: 0 }); else for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o.add(cil(9, 9, 26, 10), COR[(i + j * 2 + v) % 7], -24 + i * 24, 40 + j * 38, 44); }), x, z, r);
const cacifos = (x, z, r) => put(novo(o => { for (let i = 0; i < 6; i++) { const c = COR[[2, 1, 0, 4, 5, 3][i]]; o.add(caixa(46, 118, 50, 5), c, -120 + i * 48, 59, 0); if (i === 3) o.add(caixa(36, 98, 4, 2), INK, -120 + i * 48, 60, 25).add(caixa(40, 104, 6, 3), c, -96 + i * 48, 60, 44, { r: [0, -1.25, 0] }); else o.add(caixa(37, 102, 5, 3), c, -120 + i * 48, 60, 26, { ao: 0 }).add(bola(4, 7, 5), '#ffffff', -106 + i * 48, 62, 31); } }), x, z, r);
const piscina = (x, z, R) => put(novo(o => { for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * 6.283; o.add(ovo(R * .68, 54, 40, 4), i % 2 ? '#ff7fb3' : '#ffd21f', Math.cos(a) * R, 27, Math.sin(a) * R, { r: [0, -a + 1.57, 0] }); } let s = 5; const n = () => (s = (s * 73 + 41) % 997) / 997; for (let i = 0; i < 230; i++) { const a = i * 2.4, r = Math.sqrt(i / 230) * (R - 26); o.add(bola(13, 8, 6), COR[i * 5 % 7], Math.cos(a) * r, 25 + n() * 13, Math.sin(a) * r); } }), x, z);
const monte = (x, z, r) => { for (const [a, b, q, s, y] of [[0, 0, .2, 1.25, 0], [72, 14, -.3, 1.05, 0], [-66, 22, .5, 1, 0], [16, 72, .9, .95, 0], [8, 4, -.5, 1, 74], [66, 24, .3, .8, 62]]) put(G3.cartao(), x + a, z + b, r + q, s, y); };
const bola3 = (x, z, r, c) => put(novo(o => o.add(bola(r, 18, 14), c, 0, r, 0).add(aro(r + .4, 4), '#ffffff', 0, r, 0, { r: [.6, .4, 0], linha: false })), x, z);
const urso = (x, z, r) => put(novo(o => { const c = '#c98146'; o.add(ovo(120, 116, 100, 2.2), c, 0, 56, 0).add(ovo(70, 66, 30), '#f3c68c', 0, 52, 42, { ao: 0 }).add(bola(46, 18, 14), c, 0, 138, 4).add(ovo(44, 32, 30), '#f3c68c', 0, 128, 42, { ao: 0 }).add(ovo(15, 11, 10), INK, 0, 136, 57, { ao: 0 }); for (const e of [-1, 1]) o.add(bola(18), c, e * 36, 176, 0).add(ovo(38, 72, 40), c, e * 66, 62, 14, { r: [0, 0, e * .5] }).add(ovo(48, 42, 66), c, e * 38, 22, 46).add(bola(5), INK, e * 16, 148, 45, { ao: 0 }); }), x, z, r);

/* ---- armazém das traseiras ---- */
parede(0, 620, 270, 620); cortina(375, 620, 184); parede(480, 620, 1040, 620); parede(1040, 0, 1040, 300); cortina(1040, 405, 184, 1); parede(1040, 510, 1040, 620);
S('cais', 60, 0, 200, 80); S('cais', 280, 0, 200, 80, 1); S('estante', 80, 230, 340, 80, 2); S('estante', 580, 110, 80, 320, 4); S('palete', 90, 440, 120, 110, 1); S('palete', 800, 60, 120, 110, 2); S('palete', 780, 440, 110, 100, 5);
put(G3.empilhador(), 400, 470, .5, 1.15); monte(900, 270, 0); esc(905, 290, 130); put(G3.caixote(), 510, 180, .3); proc(510, 180); put(G3.caixote(), 690, 545, -.2); proc(690, 545);
/* ---- frios e peixaria ---- */
S('frio', 1090, 0, 200, 80); S('frio', 1290, 0, 200, 80, 1); frigo(1545, 50, 0, 0, true); esc(1545, 60, 165);
peixaria(1900, 290, 460); peixaria(2085, 145, 200, Math.PI / 2); toldo(1850, 40, 440, '#2c8fd1'); put(G3.caixote(), 1950, 140, .4); proc(1950, 140); S('frio', 2240, 0, 200, 80, 4);
/* ---- padaria ---- */
parede(2520, 0, 2520, 210); forno(3230, 95); balcaoPao(2740, 45, 330, 0, 1); toldo(2740, 20, 340, '#ff8a1f'); balcaoPao(2830, 330, 400, .0); balcaoPao(3090, 420, 260, Math.PI / 2, 2); mesa(3275, 420, '#ff4b3e'); mesa(3245, 680, '#27b8d9'); mesa(2830, 560, '#ffd21f'); put(G3.caixote(), 3010, 150, .2); proc(3010, 150);
/* ---- frutas e legumes ---- */
for (const [x, z, v, r] of [[150, 800, 0, .15], [275, 830, 2, .15], [560, 790, 3, -.35], [840, 800, 1, .5], [410, 1030, 4, -.2], [690, 1050, 0, .1], [815, 1065, 5, .1], [140, 1130, 1, 1.2], [350, 1310, 2, .45], [640, 1330, 3, -.5]]) gira('fruta', x, z, 110, 130, v, r);
put(G3.caixote(), 555, 960, .5); proc(555, 960); put(G3.cartao(), 230, 1010, .1, .95); proc(230, 1010); 
/* ---- corredores: tamanhos e direções todos diferentes ---- */
S('prat', 1200, 480, 70, 320); S('prat', 1420, 420, 70, 180, 2); S('prat', 1580, 500, 330, 70, 3); S('prat', 1420, 720, 260, 70, 5); S('prat', 2030, 490, 70, 370, 1); S('prat', 1030, 930, 70, 270, 4); S('prat', 1030, 1360, 330, 70, 6); S('prat', 1450, 1230, 70, 250, 1); S('prat', 1960, 1310, 290, 70, 2);
gira('prat', 2330, 500, 70, 330, 3, .55); gira('prat', 2590, 800, 70, 260, 6, .75); gira('prat', 2300, 980, 300, 70, 0, .3);
put(G3.cartao(), 1330, 640, .2, .95); proc(1330, 640); put(G3.caixote(), 1860, 660, -.3); proc(1860, 660); put(G3.caixote(), 2190, 740, .5); proc(2190, 740); put(G3.caixote(), 1240, 1240, .1); proc(1240, 1240);
/* ---- praça, ao centro ---- */
S('pilha', 1690, 1000, 90, 80); gira('pilha', 1560, 1130, 90, 80, 0, .5); gira('pilha', 1890, 920, 90, 80, 0, -.3); 
/* ---- roupa ---- */
charriot(2830, 990, 0); charriot(3060, 1110, 2); charriot(2760, 1200, 4); esc(2830, 990, 120); esc(2760, 1200, 120); provador(3310, 930, '#ff4b3e', -Math.PI / 2); provador(3310, 1050, '#8f5cf0', -Math.PI / 2); provador(3310, 1170, '#23b88a', -Math.PI / 2); esc(3310, 1050, 150); put(G3.cartao(), 3140, 900, .3, .95); proc(3140, 900);
/* ---- brinquedos ---- */
piscina(2490, 1500, 150); esc(2490, 1500, 70); urso(2175, 1575, .5); bola3(2300, 1665, 34, '#ff4b3e'); bola3(2690, 1390, 28, '#27b8d9'); bola3(2700, 1640, 40, '#8f5cf0'); put(G3.cartao(), 2330, 1240, .4, .95); proc(2330, 1240);
/* ---- congelados ---- */
arca(2990, 1430, 250, .0, 0); arca(3110, 1700, 230, Math.PI / 2, 2, true); proc(3110, 1700, 125); arca(2880, 1700, 200, .35, 4); arca(3030, 1960, 260, 0, 1); frigo(3335, 1420, -Math.PI / 2, 1); frigo(3335, 1535, -Math.PI / 2, 3, true); esc(3335, 1535, 165); frigo(2700, 1950, 0, 5); arca(3310, 1880, 180, Math.PI / 2, 3); put(G3.caixote(), 2880, 1560, .2); proc(2880, 1560);
/* ---- caixas ---- */
[[1160, 1640], [1340, 1660], [1590, 1610], [1770, 1650], [2050, 1720]].forEach(([x, y], i) => { S('caixa', x, y, 80, 160, i); }); proc(1200, 1720, 105); proc(1810, 1730, 105);
S('prat', 2350, 1840, 210, 70, 3);
/* ---- entrada ---- */
put(novo(o => { for (const e of [-1, 1]) o.add(caixa(26, 128, 40, 6), '#ffd21f', e * 215, 64, 0).add(caixa(120, 104, 8, 3), '#bdf1ff', e * 142, 54, 0, { ao: 0 }).add(caixa(6, 40, 14, 2), '#ffffff', e * 92, 54, 0); o.add(caixa(456, 26, 44, 8), '#e4443a', 0, 138, 0); }), 645, 2100);
S('banco', 1290, 1990, 230, 60); S('fruta', 1660, 1950, 110, 130, 5); frigo(1850, 2030, Math.PI, 2); gira('pilha', 1190, 1930, 90, 80, 0, .3);
cacifos(50, 1610, Math.PI / 2); proc(75, 1610, 60); for (let i = 0; i < 6; i++) put(G3.carrinho(), 250 + i * 32, 1530, 0); for (let i = 0; i < 4; i++) put(G3.carrinho(), 270 + i * 32, 1640, 0); monte(960, 1900, .5); esc(965, 1920, 130); gira('fruta', 860, 1590, 110, 130, 5, -.3);
for (const [x, z, r] of [[980, 740, .6], [1330, 980, 2.4], [2160, 1130, -.5], [1480, 1900, .2], [2650, 1040, 1.2], [1720, 1480, -.9], [740, 1500, .4], [2150, 380, 1]]) put(G3.carrinho(), x, z, r);
const wet = [[1620, 420, 100, 42], [2720, 1800, 95, 60], [3230, 1800, 45, 60], [1290, 880, 60, 80], [2170, 1960, 90, 55], [960, 1270, 55, 45]];
gr.add(cenario({ id: 'super', w: W, h: H, solids: solidos, wet }));

/* ---- chão ---- */
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
const xadrez = (a, b, q) => { x.fillStyle = a; x.fillRect(0, 0, W, H); x.fillStyle = b; for (let i = 0; i * q < W; i++) for (let j = 0; j * q < H; j++) if ((i + j) % 2) x.fillRect(i * q, j * q, q, q); };
const zonaC = (pts, a, b, q, bd) => { x.save(); x.beginPath(); const n = pts.length, m = (p, r) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]; x.moveTo(...m(pts[n - 1], pts[0])); pts.forEach((p, i) => x.arcTo(...p, ...m(p, pts[(i + 1) % n]), 90)); x.closePath(); x.clip(); xadrez(a, b, q); x.lineWidth = 22; x.strokeStyle = bd; x.stroke(); x.restore(); };
xadrez('#c9f7e6', '#b7eeda', 80);
zonaC([[-200, -200], [1040, -200], [1040, 620], [-200, 620]], '#b9b3d6', '#b1aace', 160, '#ffd21f');
zonaC([[-200, 660], [1000, 660], [960, 1220], [760, 1450], [-200, 1450]], '#e6f3b4', '#daeba2', 80, '#8fcf4a');
zonaC([[1480, -200], [2180, -200], [2180, 390], [1660, 440], [1480, 200]], '#c5ecfb', '#aee0f6', 60, '#4aa8e0');
zonaC([[2535, -200], [3600, -200], [3600, 800], [2950, 800], [2650, 640], [2535, 300]], '#ffeac2', '#ffdca2', 80, '#ff9d3c');
zonaC([[2640, 830], [3600, 830], [3600, 1270], [2640, 1320]], '#f6d3f0', '#efc3e8', 80, '#d77fd0');
zonaC([[2120, 1370], [2740, 1300], [2760, 1720], [2130, 1770]], '#fff2a6', '#ffe67d', 60, '#ff7fb3');
zonaC([[2800, 1340], [3600, 1340], [3600, 2300], [2640, 2300], [2620, 1860], [2800, 1740]], '#d3eeff', '#bfe3fb', 80, '#5b9be8');
x.lineWidth = 16; x.strokeStyle = '#ffd21f'; x.beginPath(); x.arc(1700, 1060, 270, 0, 7); x.stroke(); x.fillStyle = '#fff7d2'; x.fill();
x.fillStyle = '#e4443a'; x.beginPath(); x.roundRect(480, 1860, 330, 180, 30); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 10; x.beginPath(); x.roundRect(500, 1880, 290, 140, 20); x.stroke();
for (const [a, b, c, d] of wet) { x.fillStyle = '#6fd0f3'; x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); x.fillStyle = '#a5e6fb'; x.beginPath(); x.ellipse(a, b - 4, c * .82, d * .74, 0, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.ellipse(a, b, c * .6, d * .5, 0, 3.4, 4.3); x.stroke(); }
for (const [a, b, r] of PROC) { x.fillStyle = 'rgba(255,214,31,.45)'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#ffc400'; x.stroke(); }
const T = new THREE.CanvasTexture(cv); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const ch = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: T })); ch.rotation.x = -Math.PI / 2; ch.position.set(W / 2, 0, H / 2); ch.receiveShadow = true;

/* ---- cena ---- */
const sc = new THREE.Scene(); sc.background = new THREE.Color('#3b1748'); sc.add(new THREE.HemisphereLight('#ffffff', '#b7a0e0', 1.75)); const sol = new THREE.DirectionalLight('#fff4dc', 2.3); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -.0006; sol.shadow.normalBias = 1.5; Object.assign(sol.shadow.camera, { left: -2100, right: 2100, top: 1700, bottom: -1700, near: 100, far: 5000 }); sol.target.position.set(W / 2, 0, H / 2); sol.position.set(W / 2 - 1000, 2400, H / 2 + 610); sc.add(sol, sol.target, gr, ch);
const gente = [['obras', 1720, 1190, 0], ['lobo', 1560, 1010, 1.2], ['arvore', 1950, 1080, -1.4], ['obras', 640, 700, 1, 1], ['lobo', 2960, 640, -.6, 1], ['arvore', 610, 1700, .4, 1], ['lobo', 2960, 1840, 2, 2], ['obras', 2620, 1180, -1, 2], ['arvore', 1310, 220, .3, 2], ['lobo', 2480, 1990, -.8]];
for (const [k, a, b, r, t] of gente) { const q = criaBoneco(k, t || 0); q.position.set(a, 0, b); q.ry = r; animaBoneco(q, { a: Math.PI / 2 - r, walk: 0, dir: 0, mv: false, lado: 1, preso: false, casca: 0, fruta: [1, 1, 1], atk: 0, segura: 0, forca: 0, sup: 0, pulo: 0, morde: 0, toing: 0, voo: 0, cima: true, hurt: 0, vem: 0, dash: 0, t: 1 }, .5); sc.add(q); }
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.body.append(R.domElement);
// vista(x, z, distância, campo, larg, alt): desenha e devolve onde ficam no ecrã os pontos pedidos
window.vista = (cx, cz, D, fov, w, h) => { const c = new THREE.PerspectiveCamera(fov, w / h, 50, 12000), P = .98; R.setSize(w, h); c.position.set(cx, Math.sin(P) * D, cz + Math.cos(P) * D); c.lookAt(cx, 0, cz); c.updateMatrixWorld(); R.render(sc, c); const p = (a, y, b) => { const v = new V3(a, y, b).project(c); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }; return { proc: PROC.map(q => p(q[0], 75, q[1])), esc: ESC.map(q => p(q[0], q[2] + 25, q[1])), nomes: NOMES.map(n => [n[0], ...p(n[1], n[3] || 0, n[2])]) }; };
const NOMES = [['Armazém', 250, 385], ['Peixaria', 1760, 170], ['Padaria', 2790, 190], ['Frutas e legumes', 520, 1190], ['Corredores', 1650, 850], ['Praça', 1700, 1290], ['Roupa', 3010, 1260], ['Brinquedos', 2490, 1730], ['Congelados', 3060, 2065], ['Caixas', 1560, 1840], ['Entrada', 645, 1990]];
window.pronto = true;
})();
