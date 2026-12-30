# Supermercado, versão 3 (25/12/2026): "QUERO um supermercado real mas com todos os requisitos de battle royale". Uso: INDICE=... python3 loja3.py
# Parte da versão 2 (a que o Jorge mostrou). Móveis direitos como numa loja a sério, em blocos compridos; corredores de 2,2 ou mais;
# nada espelhado; cada secção tem um marco, um espaço aberto e os seus esconderijos.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../opcoes')
from base import *; import base
LG[0] = 2.2; LG[1] = 5.6; ANGS[0] = (0, 90, 180, -90, 10, -10)
F = [(0, 0), (60, 0), (60, -6), (85, -6), (85, 58), (77, 58), (77, 72), (12, 72), (12, 58), (0, 58)]; BORDA[0] = F
# ---- chão ----
chao('#f3d6b6', F); chao('#bce1f8', ret(14.6, .3, 25.4, 6.8)); chao('#bce1f8', ret(23, 7.4, 47.6, 12.4)); chao('#b9773f', ret(50, .3, 59.8, 11.4), 'taco')
chao('#d8ecaa', ret(.2, 13.4, 18.6, 34.2)); chao('#d9a877', [(.2, 36), (13, 36), (17, 40), (17, 57.8), (.2, 57.8)], 'madeira'); chao('#e6e8ee', ret(23.4, 14.8, 38, 40.4)); chao('#fdda95', [(41, 21), (57, 21), (57, 30), (53, 34.4), (41, 34.4)], 'taco')
chao('#5fa8e6', [(20.8, 42.8), (32, 42.8), (35, 45.6), (35, 50.2), (20.8, 50.2)], 'azulejo'); chao('#e23b34', ret(39.8, 43.6, 58.6, 50.2), 'xadrez'); chao('#cfeaf8', ret(20.8, 50.4, 58.6, 57.8))
chao('#b9773f', ret(62, 43.4, 84.8, 57.8), 'taco'); chao('#c9a5e8', ret(62, 19, 84.8, 41), 'alcatifa'); chao('#7fbf4f', ret(60.2, -5.8, 84.8, 16.8), 'relva')
via('#a9afbb', [(60.3, 5), (66, 5.4), (71.4, 8), (74, 12.4), (74.4, 16.8)], 3.4, 'pedra'); chao('#a9afbb', ret(12.2, 58.2, 76.8, 71.8), 'cimento')
CORT = (15, 31.6, 53, 70)
for x in CORT: chao('#ffc629', ret(x - 1.4, 58.2, x + 1.4, 59.8), 'riscas')
# ---- paredes ----
muro('#2f7de0', [(0, 11), (0, 0), (60, 0)], 'vidro'); muro('#7a63c9', [(0, 11), (0, 58), (85, 58), (85, 17)]); muro('#9aa0b5', [(12, 58), (12, 72), (77, 72), (77, 58)], 'chapa')
muro('#a5642f', [(60, 0), (60, -6), (85, -6), (85, 17)], 'madeira'); muro('#4fae3d', [(60, 0), (60, 11.4)], 'vidro'); muro('#8b5fd8', [(62, 17.8), (70.6, 17.8)], 'vidro'); muro('#8b5fd8', [(78.6, 17.8), (85, 17.8)], 'vidro')
muro('#2aa3b8', [(10.6, 12.4), (16.6, 12.4)]); muro('#4fae3d', [(19.4, 21), (19.4, 29.4)]); muro('#f58a2c', [(51, 11.8), (60, 11.8)]); muro('#c4694a', [(0, 35.2), (5, 35.2)], 'tijolo'); muro('#c4694a', [(10, 35.2), (15, 35.2)], 'tijolo'); muro('#c4694a', [(18.6, 47), (18.6, 58)], 'tijolo')
muro('#2aa3b8', [(20.8, 46), (20.8, 50.4), (35, 50.4)], 'azulejo'); muro('#e23b34', [(41.4, 50.4), (58.6, 50.4), (58.6, 44.6)], 'azulejo'); muro('#8b5fd8', [(61.6, 32), (61.6, 42), (72.4, 42)], 'vidro'); muro('#8b5fd8', [(61.6, 17.8), (61.6, 22.6)], 'vidro')
# ---- entrada, carrinhos e saída ----
c('porta', 8.6, 0, 0, 2); c('porta', 32.4, 0, 0, 2); c('porta', 45.4, 0, 0, 2)
for x in (8.6, 32.4, 45.4): c('alarme', x - 2.4, 2.4, 90, livre=True); c('alarme', x + 2.4, 2.4, 90, livre=True)
fila(16, 1.7, 0, ['fila-carrinhos', 'fila-carrinhos']); fila(17.2, 6.6, 0, ['abrigo-carrinhos', 'estacao-cestos']); c('tabuleta-carrinhos', 21, 0); fila(.5, 9.4, 90, ['flores'])
c('tabuleta-caixas', 13.6, 12.4); fila(10.9, 12.1, 0, ['multibanco', 'multibanco', 'fotocabine', 'maquina']); c('carrinho', 28.4, 4.6, 25); fila(38, 1.8, 0, ['arbusto', 'arbusto'])
# ---- caixas: quatro com tapete e uma ilha de caixas automáticas ----
for i, x in enumerate((25, 29, 33, 37)):
    with grupo(x, 9.8): c('caixa-tapete', 0, 0); i in (0, 2) and c('guloseimas', 1.08, .4, 90)
ilha(41.4, 9.8, 0, ['caixa-pagamento', ('caixa-pagamento', 1), 'caixa-pagamento'], [('caixa-pagamento', 1), 'caixa-pagamento', ('caixa-pagamento', 1)]); c('arbusto', 46.6, 9.8)
# ---- café ----
fila(51.4, 11.5, 0, ['cafe', 'cafe', 'vitrina-bolos']); c('mesa-sol', 52.8, 6.2); c('mesa-sol', 57, 3.2); fila(50.6, 1.7, 0, ['arbusto', 'arbusto'])
# ---- fruta: parede de legumes, mercado em L à volta do canteiro ----
[c('legumes', .95, y, 90, tag=9001) for y in (16.4, 19.5, 22.6, 25.7)]; c('balanca', .7, 28, 90, tag=9001); c('tabuleta-tomate', 12.5, 35.2)
ilha(5.6, 17.4, 0, ['banca-fruta', ('banca-legumes', 1), 'banca-fruta'], [('banca-legumes', 0), 'banca-fruta', ('banca-legumes', 2)]); c('canteiro-fruta', 8, 24.4)
with grupo(18.6, 21.4, 90): c('caixa-melancias', .8, .35); c('caixa-melancias', 2.2, .35); c('cestos-fruta', 3.6, .35); c('palote', 5.4, .1); c('cestos-fruta', 7.1, .35)
ilha(5.2, 31, 0, ['banca-fruta', 'banca-cenouras'], ['banca-legumes', 'banca-fruta']); c('palote', 14.2, 26.4); c('palote', 14.6, 31.8)
# ---- padaria: fornos ao fundo, balcão em U, bancas à frente ----
c('tabuleta-pao', 6, 58); fila(.6, 57.6, 0, ['forno', 'forno', ('movel-pao', 1)]); [c('movel-pao', .85, y, 90, 1, tag=9002) for y in (39.6, 42.8)]
with grupo(3.2, 50.4): fila(0, 0, 0, ['vitrina-bolos', 'banca-pao', 'vitrina-bolos']); c('carro-pao', 8.8, -.6); c('carro-pao', 8.8, .35)
ilha(6.6, 42.6, 0, ['banca-pao', 'queijos'], ['frangos', 'banca-pao']); c('carro-capa', 14.6, 47); c('carro-capa', 15.8, 50.6, 90); c('carro-capa', 3.4, 53.8, 90); c('farinha', 17.2, 55.6, -90)
# ---- corredores: filas compridas, com atravessamentos em sítios diferentes ----
corr(25, 15.8, 90, [prat('L', 3), prat('L', 3), 'racao']); corr(25, 32, 90, [prat('G', 3), prat('G', 1)])
corr(29.6, 15.8, 90, ['piramide-latas', prat('A', 3)]); corr(29.6, 26, 90, [prat('A', 3), prat('A', 3), 'papel'])
corr(34.2, 15.8, 90, [prat('T', 3), prat('T', 3), prat('T', 2)]); corr(34.2, 33.6, 90, ['caixote', prat('V', 3)])
corr(41, 16.8, 0, [prat('V', 3), prat('X', 3), 'torre-promo']); ilha(43, 38.4, 0, [('frigorifico', 2), ('frigorifico', 2), 'iogurtes'], ['iogurtes', ('frigorifico', 5), ('frigorifico', 5)]); corr(57.6, 24.4, 90, [prat('X', 2)]) 
# ---- centro: praça do sorteio ----
c('carro-sorteio', 46.6, 28.6); c('arvore-grande', 52.6, 24.4); c('cafe', 42.6, 33.4) ; c('mesa-sol', 51.6, 32.6)
with grupo(55.6, 30): c('arbusto', 0, 0); c('arbusto', .3, 1.6)
with grupo(42.4, 22.6): c('arbusto', 0, 0); c('arbusto', 1.6, .2)
# ---- corredor largo ao fundo, antes do peixe e da carne ----
c('limpeza', 21.4, 39.4, 90)
# ---- peixaria, com o barco ----
c('tabuleta-peixe', 26, 50.4); fila(21.3, 50.1, 0, ['aquario', 'aquario', 'caixas-peixe', 'camara-fria', 'caixas-peixe']); fila(23, 47, 0, [('peixaria', 2), 'bacalhau']); c('barco', 33.5, 44.3, 90)
# ---- talho: balcão em L ----
c('tabuleta-carne', 49.6, 50.4)
with grupo(43.4, 46.9): fila(0, 0, 0, ['talho', 'talho', 'talho']); c('frangos', 11.35, -.6)
fila(43.8, 50.1, 0, ['carne-pendurada', 'carne-pendurada', 'carne-pendurada', 'camara-fria']); c('caixa-gigante', 40.1, 46.2)
# ---- congelados, por trás do peixe e da carne ----
c('tabuleta-congelados', 42, 58); [c('cortina-tiras', x, 58) for x in CORT]; fila(21, 57.7, 0, ['camara-fria', 'congelador']); fila(35.4, 57.7, 0, ['congelador', 'congelador', 'congelador', 'congelador']); fila(55.8, 57.7, 0, ['gelados', 'gelados'])
corr(25.4, 53.6, 0, ['ilha-congelados', 'ilha-congelados']); c('gelado-gigante', 38, 53.2); corr(43.6, 53.8, 0, ['ilha-congelados', 'ilha-congelados', 'ilha-congelados']); c('iglu', 20.45, 52.6)
c('iglu', 56.9, 52.5); c('caixa-gigante', 33.8, 51.75, 180)
# ---- garrafeira e bebidas ----
c('tabuleta-bebidas', 78, 58); fila(72.6, 57.7, 0, ['vinhos', 'vinhos', 'vinhos', 'vinhos']); fila(61.4, 57.7, 0, ['vinhos', 'grades', 'grades']); [c('frigorifico', 84.25, y, -90, 2, tag=9003) for y in (53, 49.4, 45.8)]
ilha(73.4, 52, 0, ['vinhos', 'vinhos']); ilha(70.6, 46.4, 0, ['vinhos', 'vinhos', 'grades']); 
with grupo(65, 51): [c('palete-agua', i * 1.18, j * 1.18) for i in range(3) for j in range(2)]; [c('grades', 3.45, -.25 + j * .8) for j in range(2)]
with grupo(64.2, 45.6): c('caixa-gigante', 0, 0); c('caixote', 1.65, -.3)
c('caixa-gigante', 81, 44.8)
# ---- roupa ----
c('tabuleta-roupa', 67, 42); fila(62.2, 41.7, 0, ['sapatos', 'sapatos', 'prateleira-roupa']); [c('provadores', 84.1, y, -90, tag=9004) for y in (36.8, 34.2, 31.6)]
corr(64.6, 36.4, 0, ['varao', 'varao', 'varao-duplo']); corr(64.6, 32.6, 0, ['varao-duplo', 'varao']); corr(79, 32.6, 90, ['varao', 'varao-duplo']); c('saldos', 74, 31.6)
ilha(65.6, 27, 0, ['prateleira-roupa', 'prateleira-roupa']); corr(75, 21.6, 90, ['varao', 'varao'])
with grupo(80.8, 27): c('roupa', 0, 0); c('roupa', 1.9, -1.1)
c('roupa', 65.2, 22.6); c('manequins', 67.6, 20.2, 180); c('chapeus', 80.4, 21.2)
# ---- jardim ----
c('tabuleta-jardim', 82, 17.8); c('porta', 60, 5, 90, 1); c('arvore-grande', 69.8, .6); ilha(62.4, 12.6, 0, ['estante-plantas', 'flores'], ['estante-plantas', 'estante-plantas']); c('estufa', 82, 12.6, 0); c('ferramentas', 83.9, 6.4, -90)
with grupo(79.4, 7.4): c('sacos-terra', 0, 0); c('sacos-terra', 0, 1.2); c('laranjeira', 0, 2.65)
with grupo(76.6, -2.6, 8): c('tenda', 0, 0, -20); c('tenda', 3.2, .5, 15, 1)
with grupo(63.6, -3.4): c('moita-longa', 0, 0, 5); c('moita', 3.4, .3); c('moita', -1.7, 2.3, 90)
c('moita-longa', 78, 3, 0); c('mesa-sol', 72.8, -3.4); c('laranjeira', 65.4, 8.8)
# ---- armazém: só pelas cortinas ----
c('tabuleta-armazem', 40, 72); fila(13.2, 71.6, 0, ['porta-paletes', 'porta-paletes', 'porta-paletes']); fila(28, 71.6, 0, ['porta-paletes', 'porta-paletes', 'palete-agua']); fila(48, 71.6, 0, ['porta-paletes', 'porta-paletes', 'porta-paletes'])
corr(20.4, 60.4, 90, ['porta-paletes', 'porta-paletes']); c('castelo-caixas', 28.4, 65); ilha(36.6, 65.4, 0, ['porta-paletes', 'porta-paletes']); corr(52.6, 61.2, 90, ['porta-paletes', 'porta-paletes']); c('empilhador', 47.2, 65.6, 20); c('camiao', 69, 67.4, 180)
with grupo(60, 65.4): c('palete-agua', 0, 0); c('palete-agua', 0, 1.2); c('monte-caixas', 1.7, .1)
with grupo(38, 60.6): c('monte-caixas', 0, 0); c('caixote', 1.65, 0); c('gaiola', 2.8, 0)
c('contentor', 13.6, 64.4, 90); c('caixa-gigante', 56.8, 62.4, 90); c('caixa-gigante', 24, 61, 90); c('contentor', 75.4, 62, -90); c('caixa-gigante', 43.6, 69.6)
Z = {'entrada': (0, 0, 26, 12.4), 'caixas e saída': (26, 0, 49, 13), 'café': (49, 0, 60, 11.6), 'fruta': (0, 12.6, 19.3, 35), 'padaria': (0, 35.4, 18.4, 57.8), 'corredores': (22.6, 14, 39, 41), 'centro': (39, 14, 60, 41), 'peixe': (20.8, 41, 36.5, 50.2), 'carne': (39, 42, 58.5, 50.2), 'congelados': (19, 50.6, 60, 57.8), 'bebidas': (62, 42.2, 85, 57.8), 'roupa': (62, 18, 85, 41.8), 'jardim': (60, -6, 85, 17.6), 'armazém': (12, 58.2, 77, 72)}
if __name__ == '__main__':
    z = lambda n: ret(*Z[n]); R = ('caixa-gigante', 'arbusto')
    espalha(F, [(z('armazém'), ('caixa-gigante', 'contentor')), (z('padaria'), ('carro-capa',)), (z('fruta'), ('palote',)), (z('roupa'), ('roupa', 'varao', 'saldos')), (z('jardim'), ('moita', 'arbusto', 'moita-longa')), (z('congelados'), ('caixa-gigante',)), (z('peixe'), ('caixa-gigante',)), (z('carne'), ('caixa-gigante',)), (z('bebidas'), ('caixa-gigante',)), (z('entrada'), ('arbusto',)), (z('caixas e saída'), ('arbusto',)), (z('café'), ('arbusto',)), (z('corredores'), ('palote', 'caixa-gigante')), (ret(36.6, 14, 61, 20), ('palote', 'caixa-gigante'))], R)
    P[:] = [o for o in P if not (o['p'] == 'caixa-gigante' and 43.5 < o['x'] < 56 and 43 < o['y'] < 46.8)]  # nada à frente do balcão do talho
    acaba('Supermercado', os.path.abspath(__file__).replace('.py', '.json'), F, Z); print('desviadas:', desvios)
