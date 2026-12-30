# Construir o mapa do supermercado

Vais desenhar um mapa novo para o jogo. **A arquitetura é livre**: a forma do edifício, o tamanho, as paredes e o sítio de cada zona são decisão tua. Tudo o que precisas está neste texto: as peças que existem, o formato da resposta e duas zonas feitas pelo Jorge, para veres o estilo dele. **Não precisas de abrir ficheiros nem de correr código.** Escreves a resposta em JSON na conversa e o Jorge copia-a para o editor.

Esquece os mapas que vinham no ZIP, incluindo o `modelo-supermercado.json`. Não são para continuar.

## Como respondes

- Primeiro diz em poucas linhas a forma do edifício e onde fica cada zona, com as coordenadas. Depois começa logo a construir.
- **Parte 1:** o chão grande com parede à volta, as portas e as paredes interiores. Leva `"novo": true`.
- **Partes seguintes:** uma zona de cada vez, com 20 a 40 peças. Assim o texto não vem cortado. Já sem `"novo"`.
- Cada resposta tem **um só bloco de código JSON completo**, sem "..." nem comentários lá dentro.
- Em cada parte envia **só o que é novo**. O editor junta-a às anteriores.
- Mantém sempre `"base": "super-chatgpt"`. É assim que o editor sabe que as partes são do mesmo mapa.
- Lembra-te do que já puseste, para não pôr nada por cima.
- Se o Jorge te colar avisos do editor, corrige só essas peças.

Exemplo do formato (os valores são só para mostrar). Parte 1:

```json
{
  "base": "super-chatgpt",
  "novo": true,
  "nome": "Supermercado ChatGPT",
  "chaos": [
    {"pts": [[-30, 0], [28, 0], [34, 22], [20, 48], [-26, 44]], "cor": "#f3d6b6", "muro": "#7a63c9", "mt": ""},
    {"pts": [[-20, 14], [-6, 14], [-5, 26], [-19, 27]], "tipo": "madeira", "cor": "#d9a877"}
  ],
  "muros": [
    {"pts": [[-22, 30], [-14, 30], [-14, 34]], "tipo": "tijolo", "cor": "#c4694a"}
  ],
  "pecas": [
    {"p": "porta", "v": 2, "x": 4, "y": 0}
  ]
}
```

Partes seguintes:

```json
{
  "base": "super-chatgpt",
  "pecas": [
    {"p": "banca-fruta", "v": 1, "x": -12, "y": 20, "graus": 0},
    {"p": "arbusto", "x": -8.5, "y": 24}
  ]
}
```

## Medidas e direções

- A personagem tem cerca de 0,6 de largura e 1,2 de altura.
- **x** cresce para a direita. **y** cresce para o fundo do mapa. A câmara está do lado do y mais pequeno, por isso convém a entrada ficar em baixo (y pequeno) e o fundo da loja em cima (y alto).
- O `x` e o `y` de uma peça são o seu centro.
- **graus** roda a peça no sentido contrário aos ponteiros do relógio. Com 0, a frente está virada para baixo (y menor), para a câmara. Com 90, para a direita. Com 180, para o fundo. Com 270, para a esquerda.
- Nas medidas "largura x fundo", a largura segue o x quando graus é 0 ou 180. Com 90 ou 270 trocam: a largura passa a seguir o y.
- `v` escolhe a variante (tamanho ou cor). Sem `v`, é a 0.
- `e` aumenta a peça, de 1 a 2.5. Sem `e`, é 1.

## Regras que o editor verifica

1. **Nenhuma peça pode atravessar outra nem uma parede.** Faz as contas com as medidas: duas peças lado a lado, com graus 0, precisam de uma distância entre centros maior do que metade de uma largura mais metade da outra. Deixa pelo menos 0,3 entre uma peça e o centro da linha de uma parede. Se se tocarem, o editor afasta a peça até 2,5; se não houver espaço, deixa-a de fora.
2. As **portas** (`porta`, `cortina-tiras`) e as **tabuletas** têm de ter o centro em cima da linha de uma parede. O editor alinha-as sozinho e abre a passagem nas portas. Uma porta também pode ficar na abertura entre as pontas de duas paredes, com 3 a 6 de abertura.
   - Um chão com `"muro"` fica **todo fechado**: precisa de duas portas ou mais nessa linha. Para uma zona meio aberta, faz o chão **sem** `"muro"` e desenha paredes soltas com aberturas.
   - Não ponhas uma parede em cima ou ao lado da parede que o chão já tem à volta.
3. Só existem as peças da lista em baixo. Não inventes nomes. Se fizer mesmo falta uma peça, diz ao Jorge fora do JSON.
4. Um chão é um polígono com 3 cantos ou mais; uma parede é uma linha com 2 pontos ou mais. Os cantos ficam redondos. Os chãos novos ficam por cima dos antigos.
5. Tudo tem de estar em cima de um chão. Se o chão grande tiver parede à volta, põe uma porta ou cortina nessa parede em cada sítio por onde se passa para fora.

Tipos de chão: {{TCHAO}}.
Tipos de parede: {{TMURO}}.
A cor é livre, no formato "#rrggbb". Um chão pode ter uma parede à volta com `"muro": "#cor"` e `"mt": "tipo de parede"`.

## Regras do jogo para o mapa

- É um battle royale: corredores com 2,5 livres ou mais, caminhos principais com 4 ou mais, e algumas praças abertas.
- Cada zona tem pelo menos duas saídas. Nada de becos.
- Nada espelhado e nada ao calhas. Cada secção só tem os seus produtos.
- Esconderijos espalhados por todo o mapa. Na lista estão marcados com ESCONDERIJO.
- Nada a meia altura: as peças da lista já respeitam isto, por isso não uses `e` abaixo de 1. A maior parte das peças não se parte; as que se partem estão marcadas.
- Mapa grande: para dar uma ideia, 60 a 80 de lado. É para 10 jogadores numa arena e 20 na final.

## Zonas que o mapa deve ter

Isto é o que o Jorge imaginou. **Se tiveres uma ideia melhor, ele aceita-a**: muda o que quiseres, junta zonas ou peças centrais novas, e explica em duas ou três linhas porque fica melhor. Só não mudam as regras do editor e do jogo, em cima.
- Entrada com carrinhos e cestos, e caixas de pagamento normais e automáticas.
- Um centro aberto, bom para disparar de longe, com o carro em exposição (`carro-sorteio`) e alguns esconderijos.
- Fruta perto do centro, sem encostar à parede. Padaria numa das bermas.
- Peixaria e talho ao fundo, antes do armazém, com os congelados por trás.
- Roupa, e vinhos com queijos e café.
- Armazém com entrada pelas cortinas de tiras e, por trás, um exterior pequeno com um ou dois camiões.
- Jardim num canto, com arbustos, flores e uma pequena esplanada.
- Algumas zonas com uma peça que se destaca ao meio, como `saldos` na roupa ou `barco` na peixaria. Mais tarde é aí que aparecem recompensas.

## Peças que existem

Formato: `id | nome | largura x fundo | o que faz`

{{TABELA}}

## Exemplo: duas zonas feitas pelo Jorge

São para veres **como ele monta uma zona**: o espaço que deixa, o que põe junto e onde se esconde. Não tens de as copiar nem de as pôr no mesmo sítio. A imagem que vem com este texto mostra-as vistas de cima (verde é esconderijo, laranja tapa, roxo é parede).

O que se repara nelas:
- As peças grandes ficam encostadas às paredes e o meio fica livre para andar.
- Na roupa há uma peça especial ao centro (`saldos`), com outras à volta e espaço entre elas.
- Os esconderijos estão espalhados e há vários junto às entradas.
- As zonas têm mais do que uma entrada e as paredes não fecham tudo.
- As paredes não são todas direitas e algumas peças estão rodadas, por isso não parece uma grelha.
- Cada zona tem o seu chão, de cor e tipo diferentes.

Formato das peças: `id | v | x | y | graus | e`

### Roupa

Chão de azulejo "#c9c0e7". Paredes: [[32,-2.5],[23.25,-2.5],[23.25,3.75]], [[23.75,14],[23.75,20],[29.75,19.75]], [[35.25,19.75],[37.25,19.75]], [[34,3.5],[34,-2.25]] e, do lado de fora, [[32,-2.4],[39.5,-2.5],[39.5,15.5],[37.5,19.75]].

```
{{ROUPA}}
```

### Vinhos, queijos e café

Chão de taco "#b9773f". Paredes: [[35.75,28.25],[39.75,27.25]], [[29.5,46],[33.25,45.75]] e, do lado de fora, [[39.75,27.25],[42,33.75],[45.25,40],[43.5,42],[40.5,45.75],[33,45.6]].

```
{{VINHOS}}
```

Começa agora: explica a tua ideia em poucas linhas e dá a parte 1.
