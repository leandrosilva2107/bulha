# Bulha! (nome provisório)

Battle royale 3D para telemóvel, visto de cima, com o ecrã deitado. JavaScript simples com three.js: sem compilação e sem npm. O dono é o Jorge, que decide o que o jogo é e testa a jogar.

## Antes de mexer
1. Lê `docs/PROXIMOS-PASSOS.md` (onde ficou e o que falta) e só a parte de `docs/DECISOES.md` que toca no teu pedido.
2. Corre o jogo: `cd jogo && python3 -m http.server 8124` e abre `http://localhost:8124`. Precisa de servidor, porque o mapa é lido com `fetch`.

## Regras
- Responde em português europeu, com frases simples. O Jorge não tem de saber programar.
- Muda só o que foi pedido. Mudanças a mais já foram recusadas.
- Não abras nem edites à mão os ficheiros gerados, que são enormes: `obras.js`, `lobo.js`, `lobis.js`, `arvore.js`, `sombra.js`, `muda.js`, `zona-mercado.json`, `three.min.js` (em `jogo/`). Como se geram: `docs/CODIGO.md`.
- O código tem linhas muito compridas. Procura a palavra e lê só essa zona.
- Os `.js` do jogo são `<script>` normais e partilham nomes globais: não repitas nomes de funções entre ficheiros. A ordem está em `jogo/index.html`.
- Nada copiado de outros jogos. O Brawl Stars é referência de sensação e de qualidade, nunca de conteúdo.
- Nada fica decidido por ti. Se escolheres um valor, regista-o como "de teste".
- Diz sempre o que testaste e o que não testaste.

## Ao acabar
- Atualiza `docs/PROXIMOS-PASSOS.md`, e `docs/DECISOES.md` se o Jorge decidiu algo. Substitui o que deixou de ser verdade, em vez de acumular.
- Faz um commit por mudança: o que mudou na primeira linha, o porquê por baixo. O histórico do git é o registo passo a passo.
- Só nas conversas do projeto no Claude: trabalha-se em `/mnt/project-files` e grava-se com `python3 ferramentas/grava.py` (instruções no topo do ficheiro).
