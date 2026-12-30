# Opção B, "O Acidente": supermercado fechado; um camião entrou pela montra e parou a meio. Tudo à volta ficou empurrado para longe dele.
from base import *
import base
F = [(0, 10), (9, 0), (56, 0), (60, 5), (82, 5), (82, 62), (58, 62), (54, 58), (14, 58), (0, 47)]; BORDA[0] = F
chao('#f3d6b6', F)
A = [(60, 38), (82, 38), (82, 62), (60, 62)]
mancha('#8fc95a', 71, 19, 13, 13.6, 'relva', 8, 3, 20, .13); mancha('#bdeaf8', 32, 52, 24, 6.6, '', -4, 6, 22, .1); mancha('#5fa8e6', 12.5, 38, 10.5, 6.4, 'azulejo', -20, 2, 16, .1); mancha('#e23b34', 31, 41.6, 8.6, 4.6, 'xadrez', 14, 5, 16, .08); mancha('#d9a877', 9, 20.5, 8.4, 9.6, 'madeira', 10, 8, 16, .1); mancha('#c9a5e8', 51, 31, 7.4, 9.6, 'alcatifa', 24, 4, 16, .1); mancha('#bce1f8', 17, 7, 12, 4.6, '', -6, 5, 16, .08)
via('#8a7f92', [(41, .4), (40, 7), (37, 14), (35.6, 22)], 4.6, 'cimento'); mancha('#d9c39c', 34.6, 24.6, 9, 8, 'pedra', 20, 11, 18, .16); chao('#a9afbb', [(60.2, 38.2), (81.8, 38.2), (81.8, 61.8), (60.2, 61.8)], 'cimento')
muro('#2f7de0', [(37.6, 0), (9, 0), (0, 10), (0, 16)], 'vidro'); muro('#2f7de0', [(44.6, 0), (56, 0), (60, 5)], 'vidro'); muro('#7a63c9', [(0, 16), (0, 47), (14, 58), (54, 58), (58, 62), (60, 62)]); muro('#a5642f', [(60, 5), (82, 5), (82, 38)], 'madeira'); muro('#9aa0b5', [(60, 62), (60, 38), (82, 38), (82, 62), (60, 62)], 'chapa')
for x, y, g, q in ((66.5, 38, 0, ret(65.1, 36.4, 67.9, 38)), (77.4, 38, 0, ret(76, 36.4, 78.8, 38)), (60, 44.6, 90, ret(58.4, 43.2, 60, 46)), (60, 56, 90, ret(58.4, 54.6, 60, 57.4))): chao('#ffc629', q, 'riscas'); c('cortina-tiras', x, y, g)
# o acidente: camião, estantes tombadas em leque, coisas espalhadas
c('camiao', 35.4, 21.6, 104); c('tombadas', 28.4, 27.6, 138); c('tombadas', 41, 29.8, 48); c('tombadas', 43.4, 18.4, -14); c('piramide-latas', 36.4, 32.4, 20); c('caixote', 30.6, 16, 30); c('monte-caixas', 41.4, 12.6, -30); c('molhado', 31.6, 23); c('carro-vermelho', 46.4, 7.4, 52)
corr(21.6, 23.4, 152, [prat('L', 2)]); corr(22.4, 30.6, 118, [prat('A', 3)]); corr(28, 34.6, 84, []) ; corr(43.6, 36, 62, [prat('T', 2)]); corr(47.4, 22.6, 8, [prat('V', 1)]); corr(24.6, 16.4, 200, [prat('G', 3), prat('G', 0), 'racao'])
# caixas e carrinhos
with grupo(9.6, 6.6, -14): fila(0, 1.6, 0, ['caixa-tapete', 1.9, 'caixa-tapete', 1.9, 'caixa-tapete'])
c('guloseimas', 20.6, 8.4, 20); fila(24.2, 9.8, -12, ['caixa-pagamento', ('caixa-pagamento', 1), 'maquina']); c('abrigo-carrinhos', 28.4, 3.6, 12); fila(18, 2.6, 170, ['fila-carrinhos']); c('estacao-cestos', 33.8, 6.4, 60); c('fotocabine', 3.4, 9.6, 50); c('carrinho', 24, 5, 60)
# padaria
w('#c4694a', [(0, 30.4), (8, 32), (13.4, 29.4)], 'tijolo'); w('#c4694a', [(17.4, 22), (16.2, 15.4)], 'tijolo'); fila(1, 29.6, 10, ['forno', 'forno']); fila(.7, 14.8, 90, [('movel-pao', 1), 'farinha']); ilha(6.4, 20.6, -34, ['banca-pao', 'queijos'], ['vitrina-bolos', 'vitrina-bolos']); c('carro-pao', 10.6, 27, 10); c('carro-capa', 13.8, 25.4, 30); c('tabuleta-pao', 4, 31.2, 11)
# peixaria com barco, talho, congelados por trás
w('#2aa3b8', [(3.4, 44.8), (14, 46.2), (20.6, 43.6)], 'azulejo'); w('#e23b34', [(25.4, 45.4), (33, 47), (39.6, 46.6), (41, 42)], 'azulejo')
c('barco', 9.6, 36.6, -28); fila(6.4, 44.6, 8, ['caixas-peixe', 'aquario', 'camara-fria']); fila(12, 41.6, -14, [('peixaria', 2), 'bacalhau']); c('caixas-peixe', 15.4, 35.4, 40); c('tabuleta-peixe', 9, 45.55, 8)
fila(27, 42.6, 10, ['talho', 'talho']); fila(27, 45.3, 12, ['carne-pendurada', 'carne-pendurada']); c('frangos', 37.6, 45, -10); c('tabuleta-carne', 30, 46.35, 12)
c('iglu', 17.4, 52.6, 20); c('iglu', 47.6, 48.6, -40); c('gelado-gigante', 36.4, 52.6); fila(20.6, 57.6, 0, ['congelador', 'congelador']); corr(24.6, 51, 14, ['ilha-congelados', 'ilha-congelados']); fila(41, 57.6, 0, ['congelador', 'congelador', 'congelador']); c('camara-fria', 6.6, 50.6, 40); corr(51.4, 54.6, 60, ['ilha-congelados']) ; c('tabuleta-congelados', 32, 58)
# roupa
fila(47.4, 28.6, 24, ['varao', 'varao']); c('saldos', 54.4, 27.6); c('roupa', 50.2, 34.4); c('roupa', 52.6, 36.6); c('manequins', 55.4, 34.8, 60); fila(56.6, 41.6, 205, ['prateleira-roupa', 'sapatos']); c('provadores', 47, 41.6, 30); c('chapeus', 51.6, 24)
# jardim que invadiu a fruta
c('arvore-grande', 71, 19.4); c('estufa', 78.6, 33.4, -20); c('estante-plantas', 79.4, 24, -80); c('ferramentas', 79.6, 17, -90); c('laranjeira', 76, 10.4); c('laranjeira', 66, 26.4); c('sacos-terra', 70.4, 33.8, 20); ilha(61.6, 14.4, 28, ['banca-fruta', ('banca-legumes', 1)], [('banca-legumes', 0), 'banca-fruta']); c('canteiro-fruta', 64.6, 32.4); c('palote', 72.6, 26.8, 20); c('caixa-melancias', 60.8, 22.4, 10); c('palote', 57.4, 14, -20); c('moita-longa', 67.4, 9.4, 12); c('moita-longa', 77.4, 28.4, 70); c('moita', 58.4, 20.4); c('moita', 62.4, 8); c('legumes', 71.6, 5.9, 180); c('tenda', 74.8, 14.6, 50); c('tabuleta-jardim', 71, 5)
# armazém
fila(61, 61.6, 0, ['porta-paletes', 'porta-paletes', 3, 'porta-paletes']); corr(65.6, 49.4, 32, ['porta-paletes', 'porta-paletes']); c('castelo-caixas', 77.4, 46.6, -16); c('empilhador', 70, 43.4, 24); fila(81.6, 58, -90, ['porta-paletes']); c('monte-caixas', 64.4, 41.6, 10); c('caixa-gigante', 66.4, 56, 24); c('gaiola', 75, 55, 10); c('contentor', 78.8, 41, -30); c('tabuleta-armazem', 71.6, 38)
c('torre-promo', 24.4, 37.4); c('arbusto', 48.4, 15); c('caixa-gigante', 30, 8.4, 30); c('iogurtes', 56, 47.4, -70)
Z = {'caixas': (3, 0, 36, 12), 'padaria': (0, 13, 18, 31), 'acidente': (24, 14, 46, 36), 'peixe': (0, 31, 23, 46), 'carne': (24, 37, 41, 47), 'congelados': (8, 46, 58, 58), 'roupa': (44, 22, 58, 43), 'jardim': (58, 5, 82, 37), 'armazém': (60, 38, 82, 62)}
blocos((0, 1, 1, 2))
roda = lambda x, y: math.degrees(math.atan2(y - 21, x - 36)) + 90 if x < 60 and y < 46 else 20
SP = [[prat('L', 3), prat('L', 1)], [prat('A', 2), prat('A', 2)], [prat('T', 3), prat('T', 0)], [prat('V', 3), prat('V', 1)], [prat('G', 3)]]
preenche(F, [(A, [['porta-paletes', 'porta-paletes'], ['palete-agua', 'monte-caixas', 'caixote']]), (ret(58, 5, 82, 38), [['banca-fruta', ('banca-legumes', 1)], ['arvore-grande'], ['estante-plantas', 'sacos-terra'], ['moita-longa', 'moita']]), (ret(6, 47, 58, 58), [['ilha-congelados', 'ilha-congelados'], ['iglu'], ['congelador', 'congelador']]), (ret(45, 22, 58, 44), [['varao', 'varao'], ['prateleira-roupa', 'varao-duplo'], ['saldos']]), (ret(0, 13, 17, 31), [['banca-pao', 'vitrina-bolos']]), (ret(0, 31, 22, 47), [['caixas-peixe', 'caixas-peixe', 'aquario'], [('peixaria', 1)]]), (ret(4, 0, 32, 12), [['caixa-tapete'], ['multibanco', 'multibanco', 'fotocabine']]), (ret(0, 0, 90, 64), SP)], [(36, 22, 7), (70, 17, 4.4), (33, 50, 3.6), (70, 53, 3.4), (51, 7, 3.4)] + ao_longo([(41, .4), (40, 7), (37, 14)], 2.6), 4.5, roda)
espalha(F, [(A, ('caixa-gigante', 'contentor')), (ret(0, 13, 18, 31), ('carro-capa',)), (ret(43, 22, 58, 44), ('roupa', 'saldos')), (ret(56, 5, 82, 38), ('moita', 'moita-longa')), (ret(6, 46, 58, 58), ('caixa-gigante', 'iglu'))], ('caixa-gigante', 'arbusto', 'tombadas'), evita=ao_longo([(41, .4), (40, 7), (37, 14)], 2.4))
acaba('O Acidente', 'b.json', F, Z)
