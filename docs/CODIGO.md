# Mapa do código

## Regras (sem desenho), em `jogo/`
| Ficheiro | O que faz |
|---|---|
| `sim.js` | Regras do combate, mapas e jogadores. Os valores de equilíbrio estão em `CFG`, no início |
| `safe.js` | Safe e drops: `SAFE`, `DROP`, `SALAS`, `ESPECIAIS` |
| `doces.js` | Rebuçados e máquinas |
| `bots.js` | Como pensam os bots |

## O que se vê, em `jogo/`
| Ficheiro | O que faz |
|---|---|
| `cena.js` | Cena 3D, câmara e efeitos |
| `zona.js` | Desenha o mapa a partir de `zona-mercado.json` |
| `figura.js` | Personagens: luz, esqueleto e animação |
| `modelos.js` | Bonecos e cenário feitos por código; rotação do corpo |
| `golpes.js`, `gosma.js`, `vinhas.js` | Golpes, super do Yipsilon, raízes do Donny |
| `itens.js`, `mira.js`, `botoes.js`, `draw.js` | Itens especiais, miras, botões, letras e desenho 2D |

## Ecrãs, em `jogo/`
| Ficheiro | O que faz |
|---|---|
| `main.js` | Ciclo do jogo, menus, controlos, minimapa, medalhas e progresso guardado |
| `palco.js` | Personagem no ecrã inicial e rotação do ecrã |
| `garagem.js` | A garagem do ecrã inicial: lâmpada, portão, ventoinha, pó e luz das personagens. Valores em `AR`, `LUZ` e `PELE`, no topo |
| `donny.js`, `pseudo.js`, `zebob.js`, `yipsilon.js` | Entradas dessas personagens. Tempos em `TP`, no topo |
| `cartoes.js`, `arranque.js` | Cartões dos jogadores e a sua apresentação |
| `entrada.js` | Escolha do local, antes da partida |
| `avisos.js` | Avisos animados |

## Ficheiros gerados
- **Personagens:** `jogo/fontes/*-esculpe.py` gera `obras.js`, `lobo.js`, `lobis.js`, `arvore.js` e `sombra.js`. Precisa de scikit-image, pymeshlab e libopengl0. Os atuais do Pseudo são `lobo2-esculpe.py` e `lobisomem2-esculpe.py`. Se um deles mudar, gerar os dois e correr `muda-lobisomem.py`.
- **Mapa:** `mapas/supermercado/inteiro/super-3d.py`, depois, em `mapas/`, `node passa-ao-jogo.js supermercado/inteiro/super.json mercado "Supermercado"`.
- **Garagem do ecrã inicial:** `jogo/fontes/garagem/` gera `garagem-dados.js` (formas e imagens com a luz já calculada). Precisa de `pip install bpy`; os passos estão no topo de `garagem.py`. As imagens são vistas da câmara do lobby: se a câmara de `palco.js` mudar muito, gerar outra vez. As entradas contam com a base de raio 63 e topo a 27.
- **Depois de gerar uma personagem ou o mapa:** `python3 mapas/alivia.py <pasta do jogo>` (precisa de meshoptimizer). É obrigatório para o mapa.
- **Se o mapa mudar:** refazer o minimapa (`mapas/mini.js`) e o mapa da entrada (`mapas/mapa-entrada.js`), com o servidor a correr.
- `mapas/editor/pagina` é o editor de mapas do Jorge. As peças são modeladas no Blender, em `mapas/supermercado/polido`.

## Personagem nova
Juntar em `CFG.personagens` (`sim.js`), `LISO` e `ALTO` (`figura.js`), `LASCAS` (`golpes.js`), `COR_KILL` (`main.js`) e `RET` (`palco.js`). Usar `Mira.mostra` para a mira.

## Testes, em `mapas/testes/`
- **Só regras:** `node safe.js regras`.
- **No browser:** `python3 srv.py` a correr e o Playwright instalado (`npm i playwright`). Por exemplo `node lobby.js`, `node cartoes.js 686 395`, `node entrada.js 686 395`. O ecrã do telemóvel do Jorge mede 686 x 395.
- Alguns gravam imagens em `/root/w` ou `/tmp/w`: criar a pasta antes ou mudar o caminho.
- Desatualizados: `medalhas.js` e `fim.js` contam com um fluxo antigo; `tm.js`, `par.js` e `reg.js` só carregam `sim.js`, que agora também precisa de `bots.js` e `doces.js`.
- Conferidos a 30/12/2026 num clone deste repositório: `safe.js regras`, `lobby.js`, `cartoes.js` e `entrada.js`.
