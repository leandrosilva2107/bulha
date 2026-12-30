// DONNY (a árvore) NO LOBBY: tudo o que decide como ele se mexe no ecrã principal.
// Só o lobby. Andar, mirar, o super e a casca grossa são da partida e não estão aqui.
// Usa three.js (THREE). Ângulos em radianos, tempos em segundos. Ele tem cerca de 120 unidades de altura.
// Eixos do corpo: x = esquerda dele (+) e direita dele (-), y = para cima, z = para a frente.

/* ---------- 1. ESQUELETO ----------
   [osso, osso-pai, posição x, y, z na pose de origem]. O modelo 3D está preso a estes ossos. */
const DONNY_OSSOS = [
  ['raiz', null, 0, 0, 0],
  ['anca', 'raiz', 0, 24, 0],          // base do tronco: mexe o corpo todo
  ['peito', 'anca', 0, 42, 0],         // meio do tronco
  ['cabeca', 'peito', 1, 62, 0],       // parte de cima do tronco, com a cara
  ['copa', 'cabeca', 1, 86, 0],        // folhas
  ['folhaT', 'copa', -2, 102, 0],      // folha do topo
  ['olhoD', 'cabeca', -6.5, 70, 18],
  ['olhoE', 'cabeca', 10.5, 70, 17],
  ['bracoD', 'peito', -19, 57, 0],     // ramo direito
  ['anteD', 'bracoD', -34, 57, 0],     // ponta do ramo direito
  ['maca', 'anteD', -59, 67.5, 14],    // maçã, pendurada no ramo direito
  ['bracoE', 'peito', 19, 52, 0],      // ramo esquerdo
  ['anteE', 'bracoE', 30, 46, 3],      // ponta do ramo esquerdo
  ['laranja', 'anteE', 47, 56, 15],    // laranja e pera, no ramo esquerdo
  ['pera', 'anteE', 50, 37.5, 18],
  ['peD', 'anca', -30, 11, 1],         // raiz direita (faz de pé)
  ['peE', 'anca', 22, 12, 1],          // raiz esquerda
  ['peT', 'anca', -3, 12, -20],        // raiz de trás
  ['cascaA', 'peito', 1, 60, 0],       // placas da casca grossa: no lobby ficam escondidas
  ['cascaB', 'peito', 1, 60, 0],
  ['cascaC', 'peito', -1, 38, 0],
];

/* ---------- 2. O QUE ACONTECE E QUANDO ----------
   entrou = segundos desde que ele apareceu no ecrã
   toque  = segundos desde o último toque nele
   vez    = lado do último toque (1 ou -1)
   t      = relógio que nunca para */
const DONNY_TEMPOS = {
  queda: 0.42,            // cai de cima
  alturaQueda: 190,
  fimAterragem: 0.62,     // encolhe-se com a pancada no chão
  fimFesta: 1.75,         // festeja aos saltos
  golpe: 0.45,            // duração da chicotada do ramo
  repete: 6,              // parado, dá uma chicotada sozinho a cada 6 s
  repeteEm: 4.4,          // em que segundo desses 6
};

function estadoDonny(entrou, toque, vez, t) {
  const T = DONNY_TEMPOS;
  const queda = Math.min(1, entrou / T.queda);
  const festa = entrou > T.fimAterragem && entrou < T.fimFesta;
  const ciclo = t % T.repete;
  let golpe = 0; // 0 = nada; de 0 a 1 = a meio da chicotada
  if (toque < T.golpe) golpe = toque / T.golpe;
  else if (!festa && ciclo > T.repeteEm && ciclo < T.repeteEm + T.golpe) golpe = (ciclo - T.repeteEm) / T.golpe;
  return {
    altura: T.alturaQueda * (1 - queda * queda),
    aterra: entrou > T.queda && entrou < T.fimAterragem,
    festa,
    golpe,
    lado: toque < T.golpe ? vez : Math.floor(t / T.repete) % 2 ? 1 : -1, // -1 = ramo direito, 1 = ramo esquerdo
    vira: Math.sin(t * 0.7) * 0.22, // balanço devagar do corpo todo, para um lado e para o outro
  };
}

/* ---------- 3. A POSE ----------
   Corre a cada fotograma e põe cada osso no sítio.
   b.O = os ossos pelo nome; osso.p0 = posição de origem em relação ao pai
   e = o que saiu de estadoDonny; dt = segundos desde o fotograma anterior
   raizes = onde cada raiz está presa ao chão (o jogo calcula): { o: osso, lx, lz: posição, y: altura, ly: rotação, inc, dx, dz: inclinação } */
function animaDonny(b, e, t, dt, raizes) {
  const O = b.O;
  const limita = v => Math.max(0, Math.min(1, v));
  const suave = v => { v = limita(v); return v * v * (3 - 2 * v); };

  // PARADO: respira e baloiça como uma árvore ao vento
  let altura = Math.sin(t * 1.9) * 0.4;       // a anca sobe e desce
  let salto = 0;                              // altura do corpo todo no ar
  let frente = 0;                             // avanço do corpo
  let inclina = 0;                            // para a frente (+) ou para trás (-)
  let torce = 0;                              // roda o tronco
  let pende = Math.sin(t * 0.95) * 0.025;     // cai para o lado
  let ramoD = Math.sin(t * 1.9 + 0.8) * 0.05; // ramos para cima e para baixo
  let ramoE = Math.sin(t * 1.9 + 1.7) * 0.05;
  let varreD = -0.05, varreE = 0.05;          // ramos para a frente e para trás
  let pontaD = 0, pontaE = 0;                 // dobra das pontas dos ramos

  // CHICOTADA: o ramo vem de trás para a frente, passa do ponto e volta a abanar
  if (e.golpe > 0) {
    const v = 1 - Math.min(1, e.golpe), L = e.lado; // v anda de 1 para 0
    const vai = 1 - (1 - limita(v / 0.3)) ** 3;
    const V = 1 - suave((v - 0.4) / 0.6);
    const varre = (-0.75 + 2.15 * vai) * V;
    const abana = Math.sin(v * 16) * 0.12 * (1 - V) * (1 - v) * 2;
    if (L < 0) { varreD = varre + abana; pontaD = (0.5 - 0.8 * vai) * V; }
    else { varreE = -varre - abana; pontaE = -(0.5 - 0.8 * vai) * V; }
    torce -= L * (-0.28 + 0.62 * vai) * V;
    inclina += 0.16 * vai * V;
    frente += 4 * vai * V;
    pende += L * 0.05 * V;
  }

  // FESTA: aos saltos, de ramos no ar
  if (e.festa) {
    const h = Math.abs(Math.sin(t * 5));
    salto = h * 15;
    altura = -2 + h * 3;
    pende = Math.sin(t * 5) * 0.16;
    ramoD = -0.75 + Math.sin(t * 10) * 0.18;
    ramoE = 0.75 - Math.sin(t * 10) * 0.18;
  }

  // ATERRAGEM: a pancada atira-o para trás
  if (e.aterra) { inclina -= 0.22; frente -= 4; torce += 0.1; }

  // tronco
  const extra = b.torce || 0; // torção que o jogo junta quando ele ataca virado para o lado
  O.anca.position.set(0, O.anca.p0.y + altura + salto, frente);
  O.anca.rotation.set(inclina * 0.5, torce * 0.3 - extra * 0.35, pende * 0.6);
  O.peito.rotation.set(inclina * 0.4, torce * 0.4 - extra * 0.65, pende * 0.3);

  // MOLA: a cabeça, a copa e os ramos chegam sempre um pouco depois do tronco
  const m = b.mola, d = Math.min(dt, 0.05);
  const paraLado = pende * 60 + torce * 30, paraFrente = inclina * 60 + frente;
  if (m.ant === null || dt > 0.2) m.y = m.v = m.x = m.w = 0;
  else {
    m.v += (m.ant - paraLado) * 7 - m.y * 150 * d - m.v * 9 * d; m.y += m.v * d;
    m.w += (m.antx - paraFrente) * 7 - m.x * 150 * d - m.w * 9 * d; m.x += m.w * d;
  }
  m.ant = paraLado; m.antx = paraFrente;
  const molaZ = Math.max(-9, Math.min(9, m.y)) * 0.022, molaX = Math.max(-9, Math.min(9, m.x)) * 0.022;

  // cabeça e folhas
  O.cabeca.rotation.set(-inclina * 0.55 + molaX * 0.6, torce * 0.2 + Math.sin(t * 0.7) * 0.07, -pende * 0.55 + molaZ * 0.7);
  O.copa.rotation.set(molaX, 0, molaZ + Math.sin(t * 1.5) * 0.025);
  O.folhaT.rotation.set(molaX * 2 + Math.sin(t * 2.3) * 0.06, 0, molaZ * 3 + Math.sin(t * 1.7) * 0.09);

  // ramos
  O.bracoD.rotation.set(0, varreD * 0.7, ramoD + molaZ * 0.8);
  O.anteD.rotation.set(0, varreD * 0.5 + pontaD, ramoD * 0.8 + molaZ);
  O.bracoE.rotation.set(0, varreE * 0.7, ramoE + molaZ * 0.8);
  O.anteE.rotation.set(0, varreE * 0.5 + pontaE, ramoE * 0.8 + molaZ);

  // raízes: ficam presas ao chão, faça o tronco o que fizer (só saem do chão com o salto)
  O.anca.updateMatrix();
  const paraAnca = O.anca.matrix.clone().invert(), giro = new THREE.Quaternion();
  for (const r of raizes) {
    r.o.position.set(r.lx, O.anca.p0.y + r.o.p0.y + r.y + salto, r.lz).applyMatrix4(paraAnca);
    giro.setFromEuler(new THREE.Euler(r.inc * r.dz, r.ly, -r.inc * r.dx, 'YXZ'));
    r.o.quaternion.copy(O.anca.quaternion).invert().multiply(giro);
  }

  // fruta a baloiçar
  ['maca', 'laranja', 'pera'].forEach((n, i) => {
    O[n].scale.setScalar(1);
    O[n].rotation.set(-inclina + molaX * 2, 0, Math.sin(t * 2 + i * 2) * 0.07 + molaZ * 3 - pende);
  });

  // olhos sonolentos: piscam a cada 4,1 s e abrem mais durante a chicotada
  const c = t % 4.1, pisca = c < 0.22 ? Math.abs(c - 0.11) / 0.11 : 1;
  const abre = Math.max(0.06, pisca) * (1 + 0.22 * (e.golpe > 0 ? 1 : 0));
  O.olhoD.scale.set(1, abre, 1);
  O.olhoE.scale.set(1, abre, 1);

  // casca grossa escondida
  for (const n of ['cascaA', 'cascaB', 'cascaC']) O[n].scale.setScalar(0.001);
}
