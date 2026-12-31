# Sala do Bulha!

Página privada do Jorge: telas com o estado de cada parte do jogo e um sítio para ele anotar o que quer mudar. Só se atualiza quando ele pede.

Para atualizar:
1. Ler as notas dele. Ficam guardadas na página (coleção `notas`: `texto`, `tela`, `estado` "nova" ou "feita", `criada`, `resposta`, `tipo` mudar/erro/ideia, `urgente`, `foto` e `legenda`), não aqui. Ler também `opinioes/<tela>` (`valor`: gosto, mudar, nao) e `decisoes/<id>` (`pergunta`, `escolha`): são respostas dele.
2. Mudar `estado.json`: textos, data, e a luz de cada tela (`ti` à espera dele, `curso` em curso, `ok` no jogo). As fotografias de cada tela estão em `fotos`: `[ficheiro, legenda]`; a primeira é a que se vê na parede. Trocá-las em `img/` se o aspeto mudou: `node fotografa.js <pasta> <grupo>` tira-as do jogo (instruções no topo).
   Quando ele responde a uma pergunta de `decisoes`, registar em `docs/DECISOES.md` e tirá-la da tela. Não mudar os `id`.
3. Publicar só os ficheiros mudados.
4. Nas notas tratadas, pôr `estado` "feita" e uma `resposta` curta. Nunca apagar notas dele.

`index.html` só muda se ele pedir outro aspeto. A ordem das telas vem do `estado.json`.
