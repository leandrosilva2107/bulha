# Sala do Bulha!

Página privada do Jorge: telas com o estado de cada parte do jogo e um sítio para ele anotar o que quer mudar. Só se atualiza quando ele pede.

Para atualizar:
1. Ler as notas dele. Ficam guardadas na página (coleção `notas`: `texto`, `tela`, `estado` "nova" ou "feita", `criada`, `resposta`), não aqui.
2. Mudar `estado.json`: textos, data, e a luz de cada tela (`ti` à espera dele, `curso` em curso, `ok` no jogo). Trocar a imagem em `img/` se o aspeto mudou.
3. Publicar só os ficheiros mudados.
4. Nas notas tratadas, pôr `estado` "feita" e uma `resposta` curta. Nunca apagar notas dele.

`index.html` só muda se ele pedir outro aspeto. A ordem das telas vem do `estado.json`.
