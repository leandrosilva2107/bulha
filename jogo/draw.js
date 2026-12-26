// Ajudas de desenho 2D (chão, botões e nomes). Os modelos 3D estão em modelos.js.
const INK = '#2b1233';
const PAL = {
  obras: [['#f0d9b5', '#2f3d86', '#ffc41f'], ['#f0d9b5', '#7a4a2a', '#3fbf5a'], ['#ffb36b', '#3a3f5c', '#ffffff']], // camisa, calções, capacete
  lobo: [['#35607c', '#ffc531', '#ffc531'], ['#35607c', '#ff5f7e', '#ff5f7e'], ['#35607c', '#5fd08a', '#5fd08a']], // pelo, calções, calções
  arvore: [['#b0623f', '#8fc233', '#8fc233'], ['#b0623f', '#ff8a2b', '#ff8a2b'], ['#b0623f', '#ff8fc0', '#ff8fc0']], // casca, folhas, folhas
  sombra: [['#33284a', '#ff1f3a', '#ff1f3a'], ['#33284a', '#19c3ff', '#19c3ff'], ['#33284a', '#8dff3a', '#8dff3a']], // corpo, luz, luz
  alvo: [['#ff4b3e', '#c92a24', '#fff'], ['#8f5cf0', '#6432c4', '#fff'], ['#23b8d9', '#1587a8', '#fff'], ['#ff8a1f', '#cf5f08', '#fff'], ['#ffd21f', '#e09a00', '#fff']], // parado, grande, a andar, atirador, pequeno
};
const SKIN = { obras: '#e9a67c', lobo: '#c9815a', arvore: '#cf7b46', sombra: '#33284a' };
let C; // contexto atual
const O = (w = 4) => { C.lineWidth = w; C.strokeStyle = INK; C.stroke(); };
const E = (x, y, a, b, f, w = 4, r = 0) => { C.beginPath(); C.ellipse(x, y, a, b, r, 0, 7); if (f) { C.fillStyle = f; C.fill(); } if (w) O(w); };
const R = (x, y, w, h, r, f, o = 4) => { C.beginPath(); C.roundRect(x, y, w, h, r); if (f) { C.fillStyle = f; C.fill(); } if (o) O(o); };
const P = (d, f, w = 4) => { const p = new Path2D(d); if (f) { C.fillStyle = f; C.fill(p); } if (w) { C.lineWidth = w; C.strokeStyle = INK; C.stroke(p); } };

const PROD = ['#ff4b3e', '#ffd21f', '#27b8d9', '#ff7fb3', '#58c84d', '#ff8a1f', '#8f5cf0', '#fff'];
function drawFloor(ctx, m) {
  C = ctx; C.lineJoin = 'round'; 
  { // soalho de ginásio com as linhas do campo
    for (let x = 0, i = 0; x < m.w; x += 50, i++) { C.fillStyle = ['#e9b56f', '#e3ab63', '#edbd7b', '#dfa65e'][i * 7 % 4]; C.fillRect(x, 0, 50, m.h); C.fillStyle = 'rgba(140,80,30,.28)'; C.fillRect(x, 0, 2, m.h); for (let y = (i * 137) % 300; y < m.h; y += 300) C.fillRect(x, y, 50, 2); }
    const L = (f, c = '#fff', w = 9) => { C.beginPath(); f(); C.lineWidth = w; C.strokeStyle = c; C.stroke(); }; C.fillStyle = 'rgba(40,150,140,.5)'; C.fillRect(620, 95, 460, 185); C.fillStyle = 'rgba(232,57,44,.32)'; C.beginPath(); C.arc(1420, 700, 150, 0, 7); C.fill(); C.fillStyle = 'rgba(36,86,214,.26)'; C.fillRect(100, 570, 400, 340);
    L(() => C.rect(50, 50, m.w - 100, m.h - 100)); L(() => C.arc(850, 1180, 120, 0, 7)); L(() => C.arc(850, 520, 135, 0, 7), '#7a3fd0'); L(() => { C.moveTo(50, 1180); C.lineTo(730, 1180); C.moveTo(970, 1180); C.lineTo(m.w - 50, 1180); }); L(() => C.rect(620, 95, 460, 185)); L(() => C.rect(100, 570, 400, 340)); L(() => C.arc(1420, 700, 150, 0, 7), '#e8392c');
    C.textAlign = 'center'; C.fillStyle = '#fff'; C.font = '900 40px Barlow, sans-serif'; for (const [t, x, y] of [['EM GRUPO', 850, 330], ['A ANDAR', 300, 755], ['ATIRA BOLAS', 1420, 905], ['MUITA VIDA', 850, 700]]) C.fillText(t, x, y);
  }
  for (const [x, y, a, b] of m.wet) {
    E(x, y, a, b, '#6a7fd0', 0); E(x - a * .1, y - b * .1, a * .82, b * .8, '#7f95e0', 0); C.lineCap = 'round'; C.beginPath(); C.ellipse(x, y, a * .62, b * .6, 0, 3.5, 4.6); C.lineWidth = 6; C.strokeStyle = '#eafcff'; C.stroke();
  }
}
