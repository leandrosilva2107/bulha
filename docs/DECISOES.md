# Decisões atuais

Estado a 30/12/2026. O que o Jorge disser agora vale mais do que isto. "De teste" quer dizer que o valor foi escolhido por uma IA e pode mudar.

## O jogo
- 3D verdadeiro, visto de cima com a câmara inclinada, telemóvel deitado. Partidas curtas.
- O ataque vem da personagem; não há armas no chão. Cada personagem joga-se e mexe-se à sua maneira.
- Mapas em sítios do dia a dia. Primeiro o supermercado.
- Visão: cada jogo é um mini-torneio com final (50 jogadores em 5 arenas, passam 4 de cada). Está fora do menu até se decidir como volta.
- Destino final: uma aplicação de telemóvel.

## Ecrã inicial
- **Lugar (31/12):** uma garagem industrial em estilo cartoon, com uma lâmpada quente por cima da personagem e o resto na penumbra, mas sempre visível. Poucos objetos e bem desenhados. O letreiro BULHA! faz parte da parede.
- De teste, escolhido por uma IA: portão turquesa com o número 12 (os jogadores de uma partida), estrela vermelha pintada no chão, mapa e capacete do Zé Bob, fruta do Donny num carrinho do supermercado, marca de garras do Pseudo no cacifo, massa preta do Yipsilon no bidão. Na entrada do Pseudo, a lâmpada apaga-se e o portão sobe para se ver a lua.
- Botões e o que aparece no ecrã: por decidir.

## Partida no supermercado
- 12 jogadores. Quem cai fica de fora; no fim volta-se ao ecrã inicial.
- **Entrada:** cada um escolhe à vez, 6 segundos (30/12, antes eram 3), de quem tem menos medalhas para quem tem mais. Os locais escolhidos ficam à vista e ninguém aparece no mapa até todos escolherem. Nasce-se à volta do mapa, com o centro vazio (o Jorge ainda vai alterar os sítios de nascer e o aspeto).
- **Regiões principais (31/12):** peixe, frutas, armazém, camiões, talho, vinhos, roupa, padaria, jardim, caixas registadoras, rua e centro. Só elas têm título na escolha do local e só nelas aparecem itens (drops e máquinas de rebuçados).
- **Safe:** em círculo, à sorte, lenta e sem avisos. Tira o mesmo a toda a gente (de teste: 30 por segundo).
- **Rebuçados:** cada um dá mais 5% de vida e de dano, sobre o valor base. Saem de máquinas à terceira pancada, um a cada 30 segundos. Há pelo menos uma máquina em cada região principal, e nenhuma fora delas. Quem cai larga metade.
- **Drops:** primeiro aviso aos 15 segundos, a dizer o sítio e que falta meio minuto. O aviso não diz o item; quando cai, todos veem o que é. De teste: a safe não acaba na rua nem nos camiões.
- **Itens especiais:** revive (raro), escudo, binóculos, poção de abuso, próxima safe, próximos drops. Não acumulam nem se roubam.
- **Medalhas:** 10, 8, 6, 4, 2, 1, 0, -1, -2, -4, -6, -8 por lugar, mais 1 por kill. Provisórias.

## Combate
- Sem apontar, o ataque vai para onde o adversário está agora, sem prever o movimento e sem mostrar a linha.
- Voltar com o dedo ao centro cancela o tiro.
- A vida recupera aos poucos, só com a barra de ataque cheia. Só trava ao carregar um ataque que cresce.
- Miras brancas e lisas; param na parede, menos a do Zé Bob.
- O tronco vira-se para o tiro e as pernas seguem o andar. O Zé Bob e o Yipsilon viram o corpo todo.
- Esconderijos: roupa pendurada atravessa-se; tendas e cartão partem com um golpe; arbustos em vaso e caixotes têm salto para dentro e para fora.

## Personagens
| Nome | Id | Ataque | Super | Manha |
|---|---|---|---|---|
| Zé Bob | `obras` | Martela o chão; segurar aumenta a área e o dano | Parede de tijolo | Capacete |
| Pseudo | `lobo` | Garras, uma mão de cada vez; a faixa amarela dá sempre crítico | Lobisomem que salta por cima de obstáculos | Faro, Lamber as feridas |
| Donny | `arvore` | Atira fruta; três munições | Raízes que prendem 1,7 s | Casca grossa |
| Yipsilon | `sombra` | Segurar: braço elástico que o puxa. Toque: escudo que empurra | Poça de gosma, sai em meia bola | Por decidir |

O super enche ao acertar e acumula-se. A manha compra-se. A melhoria escolhe-se para a final.

## Economia e perfil
- Caricas vermelhas (normal) e berlindes roxos (rara). Medalhas por personagem, que dão cinturões.
- O cartão representa o jogador: fundo, emblema e moldura são independentes da personagem e ganham-se ou compram-se.

## Aspeto
- Personagens redondas, em 3D, com anatomia que faça sentido; roupa separada do corpo; todas com ar de serem do mesmo jogo.
- Se o Jorge der uma imagem, a personagem tem de ser fiel a ela. Ver de lado, de trás e a rodar antes de entregar.
- Movimento natural e seguido, sem saltos. Efeitos pequenos e transparentes, que não tapem o adversário.
- Ecrã de jogo minimalista: branco, sem caixas. Objetos do mapa reconhecíveis e com sentido no sítio.

## Recusado: não voltar a propor
- Jogar em pé, gráficos 2D, contorno preto grosso, figuras geométricas juntas.
- Troféus, "fama" e "galos". Caixas de abrir. Mecânicas de apanhar coisas cheias de regras.
- Zonas de congelados e de limpeza no supermercado. Lua grande no lobisomem. Braços cruzados na entrada do Pseudo.
- Avisos em etiquetas escuras. Estrelas coloridas nos golpes.
