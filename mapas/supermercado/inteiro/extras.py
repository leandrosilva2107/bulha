# mercearia: estantes em espinha, com uma tombada a fazer de esconderijo
p('prateleira',24.7,22.4,14,3); p('prateleira',24.9,27.0,-14,15); p('tombadas',24.3,31.6,0); p('prateleira',24.8,36.2,14,3); p('prateleira',24.7,40.5,-10,15)
p('piramide-latas',28.6,31.2,20); p('torre-promo',21.0,38.4); p('farinha',28.9,24.6,15); p('carrinho',21.6,25.0,40)
# bebidas: água, grades e frigoríficos
fila('palete-agua',61.8,21.8,14,[0,0,0],1.18); p('frigorifico',61.4,26.2,-12,2); p('caixa-gigante',59.4,31.0,10); fila('grades',64.4,31.2,-14,[0,0,0],1.0); p('prateleira',61.8,35.8,12,7); fila('palete-agua',60.0,40.4,-12,[0,0],1.18); fila('grades',64.8,40.0,16,[0,0],1.0)
p('maquina',67.7,28.9,-90,0); p('maquina',67.7,27.9,-90,1); p('carrinho',65.3,24.0,-30)
# lazer: tendas de campismo, bolas e balões
p('tenda',60.3,13.4,20,0); p('tenda',63.8,6.4,-20,1); fila('bolas',60.0,8.8,10,[0,0],1.15); p('baloes',64.4,12.8); p('bolas',65.6,15.6,-15)
# serviços à entrada
p('fotocabine',25.6,13.0,10); p('estacao-cestos',25.0,8.2,8); p('multibanco',27.6,4.4,-30); p('buxo',22.2,4.2)
# comida pronta, entre a padaria e a peixaria
fila('frangos',7.2,40.6,0,[0,0],1.95); p('banco',14.6,40.9,0)
p('torre-promo',22.0,50.6); p('arbusto',66.4,33.0); p('cipreste',24.6,18.2); p('cipreste',29.0,18.4)
# corredor do armazém: reposição a meio caminho, encostada ou no meio, sempre com passagem dos dois lados
p('caixa-gigante',22.6,61.2,0); p('monte-caixas',30.0,61.3,4); fila('palete-azul',37.7,61.6,0,[0,0],1.25); p('arbusto',45.4,60.2); p('gaiola',49.7,64.0,10); p('gaiola',51.0,63.9,-8); p('empilhador',57.6,61.2,28)
p('carrinho',26.6,60.6,25); p('carrinho',47.6,60.9,-20); fila('grades',64.6,61.1,0,[0,0],1.0); p('palote',68.4,60.5,0); p('barril-prova',72.0,60.55)
# corredor entre os frescos e a praça: descanso e promoções
p('banco',33.4,41.9,0); p('piramide-latas',44.0,42.0,20); p('floreira',50.6,42.1,0); p('torre-promo',56.0,42.0)
# corredor das caixas: cestos e bancos para quem espera
p('banco',34.4,20.0,0); p('pilha-cestos',43.4,20.2,0); p('pilha-cestos',44.4,20.2,0); p('floreira',52.2,20.0,0)
# corredor por baixo da roupa: canto de espera
p('grua',68.6,3.0); p('grua',70.2,3.0); p('banco',74.0,4.2,0); p('arbusto',78.2,3.4); fila('maquina',87.2,4.6,-90,[0,1],1.0); p('buxo',84.0,3.2)
# à porta: carros estacionados dos dois lados, a árvore ao meio e o passeio do outro lado da rua
p('carro-azul',26.4,-1.5,90); p('carro-vermelho',29.8,-1.5,-90); p('carro-verde',61.6,-1.5,90); p('arbusto',58.2,-1.5); p('arvore-grande',43.8,-1.9); p('fila-carrinhos',33.7,.9,0); p('arbusto',35.0,-3.2); p('floreira',52.6,-3.0,0); p('arbusto',54.4,.6)
p('banco',34.0,-13.4,0); p('buxo',28.6,-13.35); p('floreira',52.6,-13.4,0); p('buxo',59.6,-13.35)
# do lado de fora da vedação, só para se ver
for x,y,q in ((6,-1.4,'arvore-grande'),(14.5,-.8,'arvore-grande'),(20.4,-1.6,'buxo'),(67.6,-1.4,'buxo'),(74,-.8,'arvore-grande'),(82.5,-1.6,'arvore-grande'),(10,-16.8,'arvore-grande'),(25,-17,'arvore-grande'),(38.5,-16.6,'arvore-grande'),(49.4,-17,'arvore-grande'),(62.5,-16.7,'arvore-grande'),(78,-17,'arvore-grande')): p(q,x,y)
