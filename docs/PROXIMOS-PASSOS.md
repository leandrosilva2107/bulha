# Onde ficou e o que falta

Atualizado a 31/12/2026.

## O que se joga hoje
Supermercado com 12 jogadores (o Jorge e 11 bots) e um mapa de treino. Quatro personagens. Antes da partida: cartões dos 12 jogadores e escolha do local de entrada. Na partida: safe à sorte, rebuçados, drops com itens especiais, minimapa e lista de kills. No fim: medalhas e perfil.

## A ser feito a 30/12/2026, noutras conversas
- Mapa novo no editor.

## À espera da opinião do Jorge
- Garagem do ecrã inicial (31/12). A seguir: o que aparece no ecrã, depois o estilo dos botões, que ainda são caixas pesadas.
- Zé Bob redesenhado (31/12, à espera da opinião do Jorge): corpo contínuo em vez de peças, contorno fino, mesmos ossos e movimentos. Gera-se com jogo/fontes/zebob2-esculpe.py e depois `boneco` de mapas/alivia.py.
- Yipsilon redesenhado (31/12, à espera da opinião do Jorge): uma só pele dos ombros aos sapatos, elmo, capa de ombros; mesmos ossos e movimentos. Gera-se com jogo/fontes/yipsilon2-esculpe.py e depois `boneco` de mapas/alivia.py.
- Entrada do Yipsilon refeita (31/12, jogo/yipsilon.js, 5,7 s): gota, poça, sobe inteiro da cabeça aos pés com a tinta a escorrer, tira os pés, sacode a cabeça e agacha-se.
- Donny, Pseudo e lobisomem redesenhados a 31/12 pelo mesmo método (à espera da opinião do Jorge): jogo/fontes/arvore2-esculpe.py, lobo3-esculpe.py e lobisomem3-esculpe.py (com lobos-comum.py). Depois de gerar os dois lobos com PARTES=1, correr muda-lobisomem.py e `boneco` de mapas/alivia.py.
- Esqueleto humano em todas (pedido do Jorge, 31/12): cada dedo com duas dobras (dedoN, dedoNb), polegar (pol, polb), pulso, cotovelo, joelho e pontas dos pés (ponN). `articula` em figura.js dobra os dedos e os pés a partir da pose; no Zé Bob, `O.maoE.abre` (0 a 1) abre a mão.
- Entrada do Zé Bob refeita (31/12): salta à vista por cima do muro, martelada que abre o chão e rebenta o muro, mapa rodado nos dedos, martelo ao ombro (6,3 s).
- Cartões de entrada (29/12) e escolha do local, polida a 30/12: marcadores em três estados, zona acesa, 6 segundos. Desde 31/12 só as 12 regiões principais têm título e itens; os pontos de entrada fora delas ficam sem nome.
- Cara, luvas e roupa do Pseudo; modelo novo do lobisomem.
- Super e passada do Yipsilon.
- Avisos animados, medalhas e perfil.
- Fluidez num telemóvel real: só foi testado em ecrãs simulados.

## O Jorge disse que ainda vai alterar
- Os sítios de nascer e o aspeto da escolha do local (31/12).

## Por decidir (é o Jorge que decide)
- O que dá experiência: o nível está parado, porque só o torneio a dava. Proposta: cada partida, conforme o lugar e as kills.
- Como o torneio volta. O código existe, mas está fora do menu.
- Pontos fracos e melhorias da final de cada personagem; segunda manha do Donny; manhas do Yipsilon.
- Equilíbrio: nas simulações, o Pseudo ganha quase sempre.
- Nome do jogo, cartões de carimbos, clãs e amigos (precisam de jogo online).
- Medalhas conforme o nível de medalhas que já se tem.

## Mais à frente
- Passar a aplicação. Sugestão por confirmar: Capacitor.
- Redesenhar as personagens: o aspeto atual não é final.
