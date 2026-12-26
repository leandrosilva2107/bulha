// Os seis itens especiais: cada um com a sua forma e a sua cor, para se saber de longe o que caiu. Vistos de frente, em pé, com uns 40 de altura
const Itens = (() => {
  const T = THREE, COR = { escudo: '#3d7cc0', binoculos: '#4c9c84', abuso: '#e8642c', safe: '#7f62bd', salas: '#e3a52a', revive: '#d9475f' }, INCLINA = { escudo: -.7, binoculos: -.12, abuso: -.6, safe: -.85, salas: -.3, revive: -.7 }, feitos = {};
  const forma = f => { const s = new T.Shape(); f(s); return s; }, grosso = (s, d, b = 2.4) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, -d / 2); return g; };
  const S = k => forma(s => { s.moveTo(0, 21 * k); s.bezierCurveTo(6 * k, 17 * k, 12 * k, 15.5 * k, 18 * k, 15.5 * k); s.bezierCurveTo(19 * k, -2 * k, 13 * k, -15 * k, 0, -22 * k); s.bezierCurveTo(-13 * k, -15 * k, -19 * k, -2 * k, -18 * k, 15.5 * k); s.bezierCurveTo(-12 * k, 15.5 * k, -6 * k, 17 * k, 0, 21 * k); });
  const C = k => forma(s => { s.moveTo(0, -19 * k); s.bezierCurveTo(-13 * k, -8 * k, -21 * k, -1 * k, -20 * k, 8 * k); s.bezierCurveTo(-19 * k, 19 * k, -5 * k, 20 * k, 0, 10 * k); s.bezierCurveTo(5 * k, 20 * k, 19 * k, 19 * k, 20 * k, 8 * k); s.bezierCurveTo(21 * k, -1 * k, 13 * k, -8 * k, 0, -19 * k); });
  const caixa = (a, b, c, r = 1.6) => grosso(forma(s => { const x = a / 2 - r, y = b / 2 - r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); }), c - 2 * r, r);
  const l = { ao: .06 }, vidro = (r, c, x, y, z, rx = 0) => [new T.CircleGeometry(r, 32).rotateX(-1.5708), c, x, y, z, { ao: 0, r: [rx, 0, 0] }];
  // peças simples e lisas, com poucas cores e sem contorno: objetos normais, não bonecos
  const FAZ = {
    escudo: o => o.add(grosso(S(1), 3, 1.8), '#d9e1ea', 0, 0, 0, l).add(grosso(S(.84), 4.4, 1.6), '#3d7cc0', 0, 0, .9, l).add(grosso(S(.5), 4.6, 1.2), '#5c97d6', 0, .4, 1.7, l),
    binoculos: o => { for (const s of [-1, 1]) o.add(torno([[0, -17], [5.6, -17], [6.2, -16], [6.2, -9], [5.4, -7.5], [6, 1], [9, 8], [9.4, 16], [8.8, 17], [7.6, 17], [7.6, 15.4], [0, 15.4]], 36), '#3f4d47', s * 10.6, 0, 0, l).add(new T.TorusGeometry(8.6, .8, 8, 36).rotateX(1.5708), '#6d8078', s * 10.6, 17, 0, l).add(...vidro(7.7, '#6fb6b0', s * 10.6, 15.8, 0)); o.add(cil(3, 3, 12, 20), '#2f3a35', 0, 1, 0, l).add(caixa(12, 4, 5), '#2f3a35', 0, 7, 0, l).add(caixa(12, 4, 5), '#2f3a35', 0, -5, 0, l); },
    // poção: frasco redondo de vidro, com o líquido até ao ombro e uma rolha
    abuso: o => o.add(torno([[0, -19], [8, -19], [13, -16.5], [16.4, -11], [17, -5], [15.6, .6], [14.2, 3], [0, 3]], 40), '#e8642c', 0, 0, 0, l).add(torno([[14.2, 3], [11, 6.8], [6.6, 9.8], [5.2, 12], [5.2, 17], [6.8, 17.6], [6.8, 19.6], [0, 19.6]], 40), '#dcebee', 0, 0, 0, l).add(torno([[14, 3.1], [11.4, 3.3], [0, 3.3]], 40), '#f58b4f', 0, 0, 0, l).add(torno([[0, 19], [4.4, 19], [4.9, 25], [4.2, 26], [0, 26]], 28), '#b98a5a', 0, 0, 0, l).add(new T.SphereGeometry(3, 18, 12), '#f9a677', -8.4, -2, 12, { s: [.7, 1.5, .35], ao: 0 }),
    safe: o => { o.add(cil(18.5, 18.5, 5, 48), '#6f55a3', 0, 0, 0, { r: [1.5708, 0, 0], ao: .06 }).add(new T.TorusGeometry(17.6, 1.7, 12, 52), '#9b82cc', 0, 0, 2.6, l).add(new T.CircleGeometry(16.4, 44), '#f4efe4', 0, 0, 2.8, { ao: 0 }).add(new T.TorusGeometry(3, 1, 10, 24), '#9b82cc', 0, 21.6, 0, l);
      const seta = (c, a) => o.add(grosso(forma(s => { s.moveTo(-2.6, 0); s.lineTo(0, 12.5); s.lineTo(2.6, 0); s.closePath(); }), .6, .3), c, 0, 0, 3.8, { r: [0, 0, a], ao: 0 }); seta('#cf4450', -.6); seta('#6b6478', 2.54); o.add(new T.SphereGeometry(1.7, 14, 10), '#6f55a3', 0, 0, 4.4, { ao: 0 }); },
    // próximos drops: a marca de um sítio no mapa
    salas: o => { const m = grosso(forma(s => { s.moveTo(0, -22); s.bezierCurveTo(-4, -12, -15, -4, -15, 7); s.absarc(0, 7, 15, Math.PI, 0, true); s.bezierCurveTo(15, -4, 4, -12, 0, -22); }), 5, 2.2); o.add(m, '#e3a52a', 0, 0, 0, l).add(cil(6.6, 6.6, 1.4, 36), '#fbf6ea', 0, 7, 5, { r: [1.5708, 0, 0], ao: 0 }); },
    revive: o => o.add(grosso(C(.96), 5, 4), '#d9475f', 0, 0, 0, l),
  };
  const geo = k => { if (!feitos[k]) { const o = new Obra(); FAZ[k](o); feitos[k] = o.geo(); feitos[k].userData.meu = 0; } return feitos[k]; };
  const mat = () => zonar(new T.MeshLambertMaterial({ vertexColors: true })); // luz sem degraus
  return { geo, mat, COR, INCLINA };
})();
