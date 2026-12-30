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

Tipos de chão: "" (mosaico), "madeira" (madeira), "taco" (taco cruzado), "xadrez" (xadrez), "azulejo" (azulejo antigo), "pedra" (pedra), "cimento" (cimento), "alcatifa" (alcatifa), "riscas" (faixas de aviso), "relva" (relva), "liso" (liso).
Tipos de parede: "" (lisa), "tijolo" (tijolo), "azulejo" (azulejos), "madeira" (tábuas), "riscas" (papel às riscas), "chapa" (chapa ondulada), "vidro" (vidro), "rede" (rede).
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

### Prateleiras
prateleira | Prateleira | v 0, 4, 8, 12, 16, 20: 1.7 x 1.2; v 1, 5, 9, 13, 17, 21: 2.7 x 1.2; v 2, 6, 10, 14, 18, 22: 3.5 x 1.2; v 3, 7, 11, 15, 19, 23: 5.1 x 1.2 | tapa
piramide-latas | Pirâmide de latas | 1.1 x 1.1 | tapa

### Fruta
banca-legumes | Banca de legumes | v 0: 2.2 x 1.2; v 1: 2.8 x 1.2; v 2: 3.6 x 1.2 | tapa
banca-fruta | Banca de fruta | v 0: 2.6 x 1.2; v 1: 3.4 x 1.2 | tapa
banca-cenouras | Banca de cenouras | 2.2 x 1.2 | tapa
canteiro-fruta | Canteiro da fruta gigante | 3.6 x 3.6 | tapa
legumes | Expositor de legumes | 3 x 1.2 | tapa
balanca | Balança | 0.8 x 0.7 | tapa
caixa-melancias | Caixa de melancias | 1.3 x 1.3 | tapa
cestos-fruta | Cestos de fruta | 1.2 x 1.2 | tapa
palote | Caixote gigante de abóboras | 1.8 x 1.9 | ESCONDERIJO

### Pão
banca-pao | Banca do pão | v 0: 2.6 x 1.2; v 1: 3.2 x 1.2 | tapa
movel-pao | Móvel do pão | v 0: 2.3 x 1; v 1: 3.5 x 1 | tapa
forno | Forno de lenha | 2.2 x 2 | tapa
vitrina-bolos | Vitrina de bolos | 2.7 x 1 | tapa
carro-pao | Carro de tabuleiros | 0.9 x 0.8 | tapa
farinha | Sacos de farinha | 1.3 x 1 | parte-se
carro-capa | Carro do pão tapado | 1.3 x 1.2 | ESCONDERIJO

### Peixe
peixaria | Balcão do peixe | v 0: 2.5 x 1.2; v 1: 3.5 x 1.2; v 2: 4.7 x 1.2 | tapa
aquario | Aquário | 1.8 x 0.9 | tapa
caixas-peixe | Caixas de peixe | 1.2 x 0.9 | tapa
senhas | Máquina de senhas | 0.9 x 0.6 | tapa
bacalhau | Bacalhau | 2.3 x 1 | tapa
barco | Barco da peixaria | 4.7 x 2 | tapa

### Frio
frigorifico | Frigoríficos | v 0, 3: 1.9 x 0.9; v 1, 4: 2.9 x 0.9; v 2, 5: 3.8 x 0.9 | tapa
maquina | Máquina de bebidas | 1 x 0.9 (v 0-1, só muda a cor) | tapa
congelador | Armário de congelados | 2.9 x 1 | tapa
ilha-congelados | Arca de congelados | 3 x 1.2 | tapa
iglu | Iglu | 2.9 x 3.2 | ESCONDERIJO
gelado-gigante | Gelado gigante | 1.9 x 1.9 | tapa

### Pagamento
caixa-pagamento | Caixa de pagamento | 1.2 x 0.6 (v 0-1, só muda a cor) | tapa
carrinho | Carrinho de compras | 1.4 x 0.7 | enfeite
caixa-tapete | Caixa com tapete | 1 x 2.5 | tapa
guloseimas | Expositor de guloseimas | 1 x 0.6 | tapa
pilha-cestos | Pilha de cestos | 0.8 x 0.6 | parte-se aos poucos
alarme | Antenas da saída | 1.9 x 0.7 | tapa
multibanco | Multibanco | 0.9 x 0.8 | tapa
fotocabine | Cabine de fotografias | 1.7 x 1.2 | ESCONDERIJO
fila-carrinhos | Carrinhos encaixados | 3 x 1 | tapa
abrigo-carrinhos | Abrigo dos carrinhos | 2.7 x 1.9 | ESCONDERIJO
estacao-cestos | Cestos da entrada | 2.4 x 0.7 | tapa

### Armazém
caixote | Caixote de madeira | 1.1 x 1.1 | tapa
monte-caixas | Monte de caixas | 1.9 x 1 | tapa
caixas-cartao | Duas caixas de cartão | 1 x 0.9 | tapa
porta-paletes | Estante de paletes | 3.4 x 1.1 | tapa
empilhador | Empilhador | 2.6 x 1 | tapa
gaiola | Carro-gaiola | 0.9 x 0.8 | tapa e empurra-se
palete-agua | Palete de água | 1.1 x 1.1 | tapa
grades | Grades de garrafas | 0.9 x 0.7 | tapa
contentor | Contentor | 1.6 x 1.1 | ESCONDERIJO
cortina-tiras | Cortina de tiras | 2.5 x 0.4 | porta
caixa-gigante | Caixa de cartão gigante | 2 x 1.9 | ESCONDERIJO
castelo-caixas | Castelo de caixas | 3.7 x 2.9 | ESCONDERIJO

### Esconder
tenda | Tenda | 2.3 x 2.3 (v 0-1, só muda a cor) | ESCONDERIJO
arbusto | Arbusto | 1.5 x 1.5 | ESCONDERIJO

### Roupa
roupa | Roupa pendurada | 1.8 x 1.8 | ESCONDERIJO
varao | Casacos compridos | 2.5 x 0.8 | ESCONDERIJO
varao-duplo | Cabides dos dois lados | 2.3 x 1.3 | ESCONDERIJO
provadores | Provadores | 2.5 x 1.1 | ESCONDERIJO
prateleira-roupa | Prateleira de roupa | 2.9 x 0.8 | tapa
sapatos | Parede de sapatos | 2.4 x 0.8 | tapa
manequins | Manequins | 1.7 x 0.9 | tapa
chapeus | Torre de chapéus | 1.2 x 1.2 | tapa
saldos | Cesto gigante de saldos | 2.2 x 2.2 | ESCONDERIJO

### Enfeites
planta | Planta | 2 x 2.1 | tapa
tabuleta-tomate | Tabuleta da fruta | 2.3 x 0.5 | tabuleta
tabuleta-pao | Tabuleta do pão | 2.3 x 0.5 | tabuleta
tabuleta-peixe | Tabuleta do peixe | 2.3 x 0.5 | tabuleta
tabuleta-leite | Tabuleta do leite | 2.3 x 0.4 | tabuleta
tabuleta-carne | Tabuleta da carne | 2.3 x 0.5 | tabuleta
tabuleta-congelados | Tabuleta dos congelados | 2.3 x 0.4 | tabuleta
tabuleta-roupa | Tabuleta da roupa | 2.3 x 0.4 | tabuleta
tabuleta-jardim | Tabuleta do jardim | 2.3 x 0.4 | tabuleta
tabuleta-carrinhos | Tabuleta dos carrinhos | 2.3 x 0.4 | tabuleta
tabuleta-caixas | Tabuleta das caixas | 2.3 x 0.4 | tabuleta
tabuleta-bebidas | Tabuleta das bebidas | 2.3 x 0.4 | tabuleta
tabuleta-armazem | Tabuleta do armazém | 2.3 x 0.4 | tabuleta

### Paredes
porta | Porta de vidro | v 0: 2.8 x 0.7; v 1: 3.5 x 0.7; v 2: 4.5 x 0.7 | porta

### Carne
talho | Balcão do talho | 3.5 x 1.2 | tapa
carne-pendurada | Carne pendurada | 2.5 x 0.9 | ESCONDERIJO
camara-fria | Porta da câmara fria | 3.2 x 1.1 | ESCONDERIJO

### Corredores
iogurtes | Iogurtes e queijos | 2.6 x 0.9 | tapa
gelados | Arca de gelados | 1 x 0.9 | tapa
torre-promo | Torre de promoção | 1.5 x 1.5 | tapa
papel | Rolos de papel | 1.4 x 1.4 | parte-se aos poucos
molhado | Chão molhado | 2.1 x 1.5 | no chão
vinhos | Garrafeira | 2.6 x 0.8 | tapa
flores | Flores | 2.3 x 1.2 | tapa
bolas | Gaiola de bolas | 1.1 x 1.1 | tapa
racao | Sacos de ração | 1.3 x 1.1 | tapa
limpeza | Vassouras e baldes | 2 x 0.8 | tapa
carro-sorteio | Carro do sorteio | 3.3 x 3.3 | tapa
tombadas | Estantes tombadas | 4.1 x 3.5 | ESCONDERIJO

### Refeições
queijos | Queijos | 2.9 x 1.1 | tapa
frangos | Assador de frangos | 1.9 x 1 | tapa
cafe | Café | 1.9 x 1 | tapa

### Jardim
estante-plantas | Estante de plantas | 2.6 x 1.5 | tapa
sacos-terra | Sacos de terra | 1.3 x 1.1 | tapa
estufa | Estufa | 2.5 x 2.4 | ESCONDERIJO
laranjeira | Laranjeira | 1.5 x 1.5 | tapa
mesa-sol | Mesa com guarda-sol | 1.9 x 1.9 | tapa
ferramentas | Pás e regadores | 2.2 x 0.8 | tapa
moita | Moita | 3 x 2.5 | ESCONDERIJO
moita-longa | Moita comprida | 4.6 x 2.5 | ESCONDERIJO

### Rua
carro-azul | Carro azul | 3.6 x 1.8 | tapa
carro-vermelho | Carro com malas | 3.6 x 1.8 | tapa
carro-verde | Carro verde | 3.6 x 1.8 | tapa
camiao | Camião das entregas | 6.9 x 2.2 | tapa
arvore-grande | Árvore com banco | 3.3 x 3.3 | tapa
fonte | Fonte | 4.1 x 4.1 | tapa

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
saldos | 0 | 31.25 | 8.5 | 0 | 1
provadores | 0 | 38.7 | -0.5 | 270 | 1
arbusto | 0 | 23.75 | 12.96 | 0 | 1
varao-duplo | 0 | 28.5 | 0.25 | 0 | 1
roupa | 0 | 28.75 | 10.5 | 0 | 1
provadores | 0 | 34.88 | 2.25 | 90 | 1
prateleira-roupa | 0 | 33.25 | 2.25 | 270 | 1
sapatos | 0 | 23.91 | -0.5 | 90 | 1
chapeus | 0 | 28.75 | 7 | 0 | 1
arbusto | 0 | 23.5 | 4.8 | 0 | 1
provadores | 0 | 38.7 | 2.25 | 270 | 1
pilha-cestos | 0 | 34.53 | -0.25 | 90 | 1
carrinho | 0 | 35.75 | 3.75 | 330 | 1
roupa | 0 | 33.25 | 6.25 | 0 | 1
sapatos | 0 | 23.91 | 2.21 | 90 | 1
prateleira-roupa | 0 | 33.27 | -0.59 | 270 | 1
varao-duplo | 0 | 28.5 | 3.25 | 0 | 1
chapeus | 0 | 33.25 | 10.5 | 0 | 1
planta | 0 | 38.07 | 15.31 | 270 | 1
planta | 0 | 25.02 | 18.73 | 270 | 1
varao | 0 | 27.25 | 16.5 | 0 | 1
varao | 0 | 35 | 16 | 45 | 1
manequins | 0 | 23.75 | 8.75 | 270 | 1.1
prateleira-roupa | 0 | 38.85 | 9.5 | 270 | 1
```

### Vinhos, queijos e café

Chão de taco "#b9773f". Paredes: [[35.75,28.25],[39.75,27.25]], [[29.5,46],[33.25,45.75]] e, do lado de fora, [[39.75,27.25],[42,33.75],[45.25,40],[43.5,42],[40.5,45.75],[33,45.6]].

```
vinhos | 0 | 36.75 | 31.25 | 345 | 1
cafe | 0 | 32.75 | 40 | 0 | 1
queijos | 0 | 38 | 40 | 305 | 1
arbusto | 0 | 30.75 | 30.5 | 0 | 1
gaiola | 0 | 30.5 | 33.5 | 310 | 1.1
caixas-cartao | 0 | 30.75 | 34.75 | 340 | 1
carrinho | 0 | 35.25 | 29.25 | 335 | 1
arbusto | 0 | 29.73 | 44.97 | 0 | 1
arbusto | 0 | 30 | 37 | 0 | 1
queijos | 0 | 38.86 | 40.58 | 125 | 1
gaiola | 0 | 42.5 | 37 | 295 | 1.1
cafe | 0 | 32.75 | 40.99 | 180 | 1
vinhos | 0 | 39.28 | 30.57 | 345 | 1
vinhos | 0 | 40.49 | 34.07 | 345 | 1
vinhos | 0 | 37.96 | 34.75 | 345 | 1
vinhos | 0 | 35.43 | 35.43 | 345 | 1
caixote | 0 | 33.13 | 44.9 | 0 | 1
monte-caixas | 0 | 34.32 | 43.67 | 315 | 1.1
planta | 0 | 33.6 | 28.67 | 0 | 1
```

Começa agora: explica a tua ideia em poucas linhas e dá a parte 1.
