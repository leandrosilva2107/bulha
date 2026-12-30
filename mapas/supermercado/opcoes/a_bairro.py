# Opção A, "O Bairro": rua, praça e edifícios separados. Cada edifício é um sítio com nome; entre eles há terreno aberto com moitas.
from base import *; import base
F = [(8, 0), (47, 0), (55, 4), (86, 3), (88, 38), (80, 52), (66, 63), (24, 63), (9, 56), (0, 42), (1, 15)]; BORDA[0] = F; muro('#a5642f', F + F[:1], 'madeira')
chao('#8fc95a', F, 'relva')
via('#e9d3ae', [(1.5, 31), (14, 29), (27, 33), (41, 31), (56, 34), (70, 30), (87, 24)], 7); via('#e9d3ae', [(41, 31), (37, 20), (30, 9), (28, .6)], 6.4); via('#e9d3ae', [(41, 32), (45, 43), (56, 51), (60, 62.4)], 5.6); via('#e9d3ae', [(56, 34), (60, 24), (60, 12), (64, 5)], 5)
mancha('#d9c39c', 41, 31.5, 9.6, 8, 'pedra', 10, 3)
# parque de estacionamento
mancha('#8d93a3', 14.5, 12, 12, 9.4, 'cimento', 12, 5, 18, .07)
# edifícios: chão
with grupo(43, 9, -9): piso('#f1e7da', ret(0, 0, 14.5, 13.5)); w('#7a63c9', [(0, 8.2), (0, 13.5), (5, 13.5)]); w('#7a63c9', [(9.5, 13.5), (14.5, 13.5), (14.5, 9)]); w('#2f7de0', [(14.5, 4.6), (14.5, 0), (8.6, 0)], 'vidro'); w('#2f7de0', [(4, 0), (0, 0), (0, 3.6)], 'vidro')
with grupo(9, 40, 17): piso('#d9a877', ret(0, 0, 14, 10.5), 'madeira'); w('#c4694a', [(0, 3.4), (0, 10.5), (14, 10.5), (14, 7)], 'tijolo'); w('#c4694a', [(9, 0), (14, 0), (14, 2.4)], 'tijolo'); w('#c4694a', [(0, 0), (4, 0)], 'tijolo')
with grupo(27, 45, -7): piso('#5fa8e6', ret(0, 0, 9.4, 7.6), 'azulejo'); piso('#e23b34', ret(9.4, 0, 18.6, 7.6), 'xadrez'); piso('#d8effa', ret(0, 7.6, 18.6, 15.6)); w('#2aa3b8', [(0, 1.6), (0, 7.6), (7, 7.6)], 'azulejo'); w('#e23b34', [(11.4, 7.6), (18.6, 7.6), (18.6, 3)], 'azulejo'); w('#5fb7e8', [(0, 11.6), (0, 15.6), (13, 15.6)]); w('#5fb7e8', [(18.6, 15.6), (18.6, 11.6)])
A = [(68, 8), (86, 8), (86, 24), (68, 24)]
chao('#a9afbb', A, 'cimento'); muro('#9aa0b5', [(86, 24), (68, 24), (68, 8), (86, 8), (86, 24)], 'chapa'); [chao('#ffc629', q, 'riscas') for q in (ret(75, 24, 78.4, 25.6), ret(66.2, 12.4, 68, 15.8), ret(80, 6.4, 83.4, 8))]
mancha('#c9a5e8', 72, 40, 10, 7.4, 'alcatifa', -20, 4); 
# armazém: só pelas cortinas
c('cortina-tiras', 76.7, 24); c('cortina-tiras', 68, 14.1, 90); c('cortina-tiras', 81.7, 8); c('tabuleta-armazem', 71.5, 24)
fila(69, 23.6, 0, ['porta-paletes']); fila(85.6, 23, -90, ['porta-paletes', 'porta-paletes']); corr(71.6, 17.6, -24, ['porta-paletes', 'porta-paletes']); c('castelo-caixas', 81.2, 12.6, 20); c('empilhador', 75.6, 13.2, 35); c('monte-caixas', 70.6, 10, 40); c('gaiola', 72.4, 10.2, 10); c('caixa-gigante', 77.6, 20.4, -20)
# loja: corredores e caixas
with grupo(43, 9, -9):
    corr(2.6, 9.6, -30, [prat('V', 1), 'piramide-latas']); corr(7, 11.4, -56, [prat('A', 3), prat('T', 0)]); fila(4.6, 3.6, 24, ['caixa-tapete', .9, 'caixa-tapete']); c('torre-promo', 12.4, 11.4); c('frigorifico', 13.7, 2.6, -90, 2); c('tabuleta-caixas', 2, 13.5); c('fotocabine', 1.2, 11.8, 90)
# praça
c('fonte', 41.6, 31.6); c('arvore-grande', 35.2, 36.4); c('arvore-grande', 47.9, 27.4); c('mesa-sol', 48.2, 36.6, 20); c('mesa-sol', 50.6, 34.8, 50); c('cafe', 47.6, 39.3, -24); c('moita', 34.6, 27, 30); c('moita', 45, 38.4, 70)
# estacionamento
c('camiao', 9.8, 17, 62); c('carro-azul', 14.6, 6.4, 81); c('carro-vermelho', 18.2, 7.2, 76); c('carro-verde', 21.6, 14.4, -14); c('carro-azul', 7.8, 8.6, 118); c('abrigo-carrinhos', 24.4, 8, -80); fila(26, 13.4, 190, ['fila-carrinhos']); c('estacao-cestos', 38.2, 13.8, 100); c('moita-longa', 14.8, 12.6, 14); c('arvore-grande', 4.6, 24)
# padaria
with grupo(9, 40, 17):
    fila(.4, 10.1, 0, ['forno', 'forno', ('movel-pao', 1)]); c('farinha', 9.2, 9.2, 10); ilha(3.2, 4.6, -12, ['vitrina-bolos', ('banca-pao', 0)], ['queijos', 'carro-pao', 'carro-pao']); c('carro-capa', 11.4, 8.8, 20); c('tabuleta-pao', 11.5, 10.5); c('carro-capa', 12.3, 1.7, 90)
# peixe, carne e congelados por trás
with grupo(27, 45, -7):
    c('barco', 4.2, -2.6, 24); fila(1.6, 5, 0, [('peixaria', 2), 'bacalhau']); fila(.6, 7.2, 0, ['caixas-peixe', 'aquario']); fila(11.6, 4.8, 9, ['talho', 'frangos']); fila(12, 7.2, 0, ['carne-pendurada', 'camara-fria']); c('tabuleta-peixe', 3.4, 7.6); c('tabuleta-carne', 15, 7.6)
    fila(2.4, 15.2, 0, ['congelador', 'congelador', 'gelados']); c('iglu', 3.4, 10.7, 60); corr(9.4, 11.8, 18, ['ilha-congelados', 'ilha-congelados']); c('gelado-gigante', 16.2, 9.4); c('tabuleta-congelados', 6, 15.6)
# roupa ao ar livre, em toldos
with grupo(72, 40, -20):
    fila(-7.6, 3.2, 0, ['varao', 'varao']); c('saldos', 1.4, .4); c('roupa', -5.6, -2.4); c('roupa', -3.4, -3.4); fila(3.2, 4.4, -30, ['provadores', 'sapatos']); fila(2.6, -3.4, 24, ['prateleira-roupa', 'varao-duplo']); c('manequins', -1.6, 5.2, 10); c('chapeus', -7.8, -.2)
# fruta: mercado na relva
with grupo(16, 24.4, 8): ilha(0, 0, -16, ['banca-fruta', ('banca-legumes', 1)], [('banca-legumes', 0), 'banca-fruta'])
c('canteiro-fruta', 9.4, 34.2); c('palote', 21.6, 38, 15); c('caixa-melancias', 5, 33); c('palote', 25.4, 26.2, -20); c('banca-cenouras', 27.6, 38.4, 70); c('laranjeira', 4.4, 38)
# jardim
c('estufa', 68, 52.4, -30); c('estante-plantas', 74, 50, 40); c('ferramentas', 63.4, 47.8, 25); c('laranjeira', 70.6, 56.4); c('sacos-terra', 64.8, 57.6, 20); c('tenda', 78.8, 47.4, -50); c('tenda', 67, 46.4, 20, 1); c('flores', 60, 45.6, -30); c('arvore-grande', 77.6, 31.4); c('arvore-grande', 52.6, 58); c('gaiola', 66, 26.8)
c('carro-verde', 62.6, 28.4, -20); c('moita-longa', 63.4, 17.2, 80); c('caixote', 65.4, 10, 20); c('contentor', 66.6, 20, 90); c('moita-longa', 34, 17, 70); c('moita', 36.4, 5.4); c('moita-longa', 58.4, 27.6, 30); c('moita-longa', 22, 55.6, -20); c('moita', 6.6, 50)
Z = {'estacionamento': (2, 2, 27, 21), 'loja': (42, 6, 60, 23), 'armazém': (68, 8, 86, 24), 'praça': (31, 23, 52, 40), 'fruta': (1, 21, 31, 40), 'padaria': (5, 40, 24, 56), 'peixe e carne': (26, 40, 46, 52), 'congelados': (27, 52, 48, 61), 'roupa': (61, 32, 84, 48), 'jardim': (56, 44, 80, 62)}
with grupo(9, 40, 17): PAD = [pt(*q) for q in ret(0, 0, 14, 10.5)]
with grupo(27, 45, -7): CON = [pt(*q) for q in ret(0, 0, 18.6, 15.6)]
with grupo(43, 9, -9): LOJ = [pt(*q) for q in ret(0, 0, 14.5, 13.5)]
blocos((0, 1, 1))
RUA = [(1.5, 31), (14, 29), (27, 33), (41, 31), (56, 34), (70, 30), (87, 24)]; RUA2 = [(41, 31), (37, 20), (30, 9), (28, .6)]
FR = [['banca-fruta', ('banca-legumes', 1)], [('banca-legumes', 0), 'palote'], ['legumes', 'cestos-fruta']]
preenche(F, [(A, [['porta-paletes'], ['palete-agua', 'monte-caixas', 'caixote']]), (LOJ, [[prat('G', 2)], [prat('L', 1), 'torre-promo']]), (PAD, [['banca-pao']]), (CON, [['ilha-congelados']]), (ret(60, 33, 84, 47), [['varao', 'varao'], ['prateleira-roupa', 'chapeus'], ['varao-duplo', 'saldos']]), (ret(0, 21, 32, 41), FR), (ret(2, 0, 30, 21), [['carro-azul'], ['carro-verde'], ['carro-vermelho']]), (ret(56, 44, 88, 63), [['estante-plantas', 'sacos-terra'], ['arvore-grande'], ['tenda', 'tenda']]), (ret(0, 0, 90, 64), [['arvore-grande'], ['caixote', 'monte-caixas'], ['moita-longa', 'moita'], ['banca-fruta', 'cestos-fruta']])], [(41, 28, 5), (12, 11, 4), (77, 15, 3.4), (71, 40, 3.6), (30, 12, 3.5)] + ao_longo(RUA, 2.4) + ao_longo(RUA2, 2.2), 5)
espalha(F, [(A, ('caixa-gigante', 'contentor')), (PAD, ('carro-capa',)), (CON, ('caixa-gigante',)), (LOJ, ('palote', 'caixa-gigante')), (ret(63, 34, 81, 46), ('roupa', 'saldos')), (ret(33, 24, 50, 39), ('arbusto',))], evita=ao_longo(RUA, 2) + ao_longo(RUA2, 2))
acaba('O Bairro', 'a.json', F, Z)
