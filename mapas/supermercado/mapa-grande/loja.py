# Supermercado, versão 2: planta de uma loja a sério, pedida pelo Jorge a 25/12/2026. Uso: python3 loja.py [saida.json]
import sys
from montar import *
R = dict(L=0, A=4, X=8, V=12, G=16, T=20)  # cores das prateleiras: laranja, azul, roxo, vermelho, verde, turquesa
def prat(cor, x, y, g=90, t=3): c('prateleira', x, y, g, R[cor] + t)
F = [(0, 0), (53.5, 0), (53.5, -5), (72, -5), (72, 47.5), (62, 47.5), (62, 58), (10, 58), (10, 47.5), (0, 47.5)]

# ---- chão ----
chao('#f3d6b6', F); chao('#bce1f8', ret(11.4, .4, 21.6, 6.4)); chao('#bce1f8', ret(21.6, 7, 43.8, 11.6)); chao('#b9773f', ret(44.4, .4, 53.2, 11), 'taco')
chao('#d8ecaa', ret(.2, 11.4, 18.2, 30.2)); chao('#d9a877', [(.2, 31), (13, 31), (16.8, 34.8), (16.8, 47.3), (.2, 47.3)], 'madeira')
chao('#5fa8e6', ret(17.2, 34, 33.8, 40.8), 'azulejo'); chao('#e23b34', ret(38.2, 34, 54.3, 40.8), 'xadrez'); chao('#cfeaf8', ret(17.2, 41.2, 54.3, 47.3))
chao('#b9773f', ret(54.7, 35.2, 71.8, 47.3), 'taco'); chao('#c9a5e8', ret(54.7, 15, 71.8, 34.8), 'alcatifa')
chao('#7fbf4f', ret(53.7, -4.8, 71.8, 14.6), 'relva'); chao('#a9afbb', [(53.7, 3), (62, 3), (62, 6.4), (66, 8), (66, 14.6), (61, 14.6), (61, 9), (58, 6.2), (53.7, 6.2)], 'pedra')
chao('#a9afbb', ret(10.2, 47.7, 61.8, 57.8), 'cimento'); chao('#e6e8ee', ret(21.2, 14.2, 51.4, 30)); chao('#fdda95', ret(31.4, 17.6, 41, 27), 'taco')
for x in (13.2, 27, 45, 59): chao('#ffc629', ret(x - 1.4, 47.8, x + 1.4, 49.4), 'riscas')
# ---- paredes ----
muro('#2f7de0', [(0, 9), (0, 0), (53.5, 0)], 'vidro'); muro('#7a63c9', [(0, 9), (0, 47.5), (72, 47.5), (72, 14.8)]); muro('#9aa0b5', [(10, 47.5), (10, 58), (62, 58), (62, 47.5)], 'chapa')
muro('#a5642f', [(53.5, 0), (53.5, -5), (72, -5), (72, 14.8)], 'madeira'); muro('#4fae3d', [(53.5, 0), (53.5, 10)], 'vidro')
muro('#2aa3b8', [(12, 11), (18.6, 11), (18.6, 14.4)]); muro('#4fae3d', [(18.6, 20), (18.6, 26)]); muro('#f58a2c', [(44.6, 11.3), (51, 11.3)])
muro('#c4694a', [(0, 30.7), (3.6, 30.7)], 'tijolo'); muro('#c4694a', [(8.6, 30.7), (13.2, 30.7)], 'tijolo'); muro('#c4694a', [(17, 35.6), (17, 41)], 'tijolo'); muro('#c4694a', [(17, 44.4), (17, 47.5)], 'tijolo')
muro('#2aa3b8', [(17, 41), (34, 41), (34, 38.4)], 'azulejo'); muro('#e23b34', [(54.5, 44), (54.5, 41), (38, 41), (38, 38.4)], 'azulejo')
muro('#8b5fd8', [(54.5, 17.6), (54.5, 23.6)], 'vidro'); muro('#8b5fd8', [(54.5, 29), (54.5, 38)], 'vidro'); muro('#8b5fd8', [(58, 35), (66.4, 35)]); muro('#8b5fd8', [(57, 14.8), (61, 14.8)], 'vidro'); muro('#8b5fd8', [(66, 14.8), (72, 14.8)], 'vidro')
# ---- entrada: carrinhos e cestos ----
for x in (8, 28, 40): c('porta', x, 0, 0, 2); c('alarme', x - 2.3, 2.3, 90); c('alarme', x + 2.3, 2.3, 90)
c('fila-carrinhos', 13.6, 1.7); c('fila-carrinhos', 17.4, 1.7); c('abrigo-carrinhos', 14, 4.8); c('estacao-cestos', 17.6, 5.2); c('estacao-cestos', 20.2, 5.2); c('tabuleta-carrinhos', 20, 0)
c('estacao-cestos', 3, 7.6); c('carrinho', 24.4, 4.6, 20); c('carrinho', 33.4, 3.4, 170); c('planta', 1.5, 1.5); c('arbusto', 34.2, 1.2); c('arbusto', 23, 1.2); c('arbusto', 32.6, 1.2); c('flores', 2, 4.4, 90)
c('tabuleta-caixas', 15.3, 11); enc('multibanco', 'N', 11, 12.8); enc('multibanco', 'N', 11, 14); enc('fotocabine', 'N', 11, 15.8); enc('maquina', 'N', 11, 17.6)
# ---- caixas ----
for x in (23, 26, 29, 32, 35): c('caixa-tapete', x, 9.3)
for i, (x, y) in enumerate(((38.6, 8.2), (40.6, 8.2), (42.6, 8.2), (38.6, 10.4), (40.6, 10.4), (42.6, 10.4))): c('caixa-pagamento', x, y, 0, i % 2)
c('arbusto', 21.2, 8.4); c('arbusto', 44.1, 12.6); c('guloseimas', 24.5, 10.6); c('guloseimas', 36.6, 10.4)
# ---- café, à saída ----
enc('cafe', 'N', 11.3, 46.2); enc('cafe', 'N', 11.3, 48.2); enc('vitrina-bolos', 'N', 11.3, 50.6); c('mesa-sol', 46, 5.4); c('mesa-sol', 49.6, 6.6); c('mesa-sol', 48.4, 2.6); c('arbusto', 52.4, 1.2); c('arbusto', 44.8, 1.2)
# ---- fruta e legumes ----
c('tabuleta-tomate', 11, 30.7); [enc('legumes', 'O', 0, y) for y in (15, 18.1, 21.2, 24.3)]; enc('balanca', 'O', 0, 12.7); enc('balanca', 'O', 0, 26.6); enc('legumes', 'N', 30.7, 11.2)
costas('banca-legumes', 6.2, 15.4, 0, 1, 'banca-fruta', 0); costas('banca-fruta', 9.1, 15.4, 0, 0, 'banca-legumes', 1)
c('canteiro-fruta', 8.4, 20.8); costas('banca-fruta', 6.2, 26.3, 0, 0, 'banca-legumes', 1); costas('banca-legumes', 9.1, 26.3, 0, 1, 'banca-fruta', 0)
c('palote', 4.4, 20.8); c('palote', 13.4, 26.4); c('palote', 13.4, 15.4); c('banca-cenouras', 13.6, 20, 90); c('cestos-fruta', 17.3, 20.8); c('caixa-melancias', 17.3, 22.3); c('caixa-melancias', 17.3, 23.7); c('cestos-fruta', 17.3, 25.1)
# ---- padaria: fornos e bancada atrás, balcão ao meio, bancas à frente ----
c('tabuleta-pao', 6.4, 47.5); enc('forno', 'N', 47.5, 2.6); enc('forno', 'N', 47.5, 5.4); enc('movel-pao', 'N', 47.35, 9, 1); c('cortina-tiras', 13.2, 47.5); c('farinha', 1.4, 43.4, 90); c('carro-pao', 7.4, 44.6); c('carro-pao', 6.2, 44.6); c('farinha', 15.8, 46)
c('vitrina-bolos', 3.4, 41.4); c('banca-pao', 6.2, 41.4); c('vitrina-bolos', 9, 41.4); enc('movel-pao', 'O', 0, 38, 1); enc('movel-pao', 'O', 0, 34.2, 1)
costas('banca-pao', 6.2, 36, 0, 1); c('queijos', 10.8, 36.6, 0); c('frangos', 13.6, 36.6, 0); c('carro-capa', 13.4, 41.2); c('carro-capa', 14.4, 34.2, 90)
# ---- peixaria ----
c('tabuleta-peixe', 24.4, 41); c('peixaria', 21.8, 37.6, 0, 2); c('peixaria', 26.55, 37.6, 0, 2); c('bacalhau', 30.1, 37.6); enc('aquario', 'N', 41, 19.4); enc('aquario', 'N', 41, 21.5); c('caixas-peixe', 23.6, 40.1); c('caixas-peixe', 25, 40.1); enc('camara-fria', 'N', 41, 28); c('senhas', 24.2, 35.2); c('caixa-gigante', 32, 35.4, -12); c('molhado', 29.4, 35)
# ---- talho ----
c('tabuleta-carne', 46.8, 41); [c('talho', x, 37.6) for x in (42.2, 45.75, 49.3)]; c('carne-pendurada', 41.6, 40); c('carne-pendurada', 44.4, 40); enc('camara-fria', 'N', 41, 48.6); c('frangos', 52.6, 39.4); c('senhas', 45.8, 35.2)
# ---- congelados, por trás do peixe e da carne ----
c('tabuleta-congelados', 36, 47.5); enc('camara-fria', 'N', 47.5, 19.1); [enc('congelador', 'N', 47.5, x) for x in (22.6, 31.4, 34.4, 37.4, 40.4, 49.6)]; [c('ilha-congelados', x, 44) for x in (22.4, 30.6, 42.4, 50)]; c('cortina-tiras', 27, 47.5); c('cortina-tiras', 45, 47.5); enc('gelados', 'N', 47.5, 52.2); c('caixa-gigante', 36.6, 44.4, 12)
# ---- garrafeira e bebidas ----
c('tabuleta-bebidas', 66, 47.5); c('cortina-tiras', 59, 47.5); [enc('vinhos', 'N', 47.5, x) for x in (62.6, 65.4, 68.2)]; enc('frigorifico', 'E', 72, 43.6, 2); enc('frigorifico', 'E', 72, 39.4, 2); costas('vinhos', 65.4, 41.4)
[c('palete-agua', 58 + i * 1.2, 40.2 + j * 1.2) for i in range(2) for j in range(2)]; [c('grades', 61.4, 40.2 + j * .85) for j in range(2)]; c('caixa-gigante', 56, 46); c('caixa-gigante', 68, 37, 10); enc('maquina', 'S', 35, 62); enc('maquina', 'S', 35, 63.1, 1)
# ---- roupa ----
c('tabuleta-roupa', 62.2, 35); [enc('provadores', 'E', 72, y) for y in (20, 22.6, 25.2)]; enc('sapatos', 'N', 35, 59.6); enc('sapatos', 'N', 35, 62.2); enc('prateleira-roupa', 'N', 34.85, 65)
for x in (59.4, 63.2): c('varao', x, 19); c('varao', x, 21.6); c('varao-duplo', x, 24.6)
costas('prateleira-roupa', 61.4, 30); c('roupa', 57.6, 28); c('roupa', 66.4, 28.4); c('roupa', 57.6, 31.6); c('chapeus', 68.4, 32); c('roupa', 67.4, 19.6); c('roupa', 67.4, 23.8); c('chapeus', 56.6, 21.4); c('manequins', 56, 25.4, -90); c('manequins', 59.2, 16, 180); c('manequins', 67.6, 16, 180)
# ---- jardim ----
c('tabuleta-jardim', 69, 14.8); c('porta', 53.5, 4.6, 90, 1); costas('estante-plantas', 57.6, 10.4); c('estufa', 69.4, 11.6); c('ferramentas', 69.2, 5.6); c('sacos-terra', 55.2, 13); c('sacos-terra', 58, 13.4)
[c('laranjeira', x, y) for x, y in ((59.8, 7.8), (63.4, 4.6), (67.6, 7.6), (59, 1.4))]; c('flores', 63.6, 1.2); c('tenda', 67.2, 1, -10, 0); c('tenda', 69.6, -2.8, -60, 1); c('tenda', 64.6, -3, 15, 1); c('mesa-sol', 60.4, -2.2); c('bolas', 70.8, 2.6)
[c('arbusto', x, y) for x, y in ((54.8, -3.8), (56.4, -3.8), (55.6, -2.2), (70.9, .2), (70.8, 8.4), (60.4, 12.2))]
# ---- centro: praça com o carro do sorteio ----
c('carro-sorteio', 36.2, 22.3); [c('arbusto', x, y) for x, y in ((32.4, 18.6), (40, 18.6), (32.4, 26), (40, 26))]
# ---- corredores: prateleiras ao comprido, com cruzamentos desencontrados ----
prat('L', 22.6, 17.2); prat('G', 22.6, 25.2); prat('A', 26.2, 16.4, 90, 2); prat('A', 26.2, 23.2); prat('T', 29.6, 16.4, 90, 2); prat('T', 29.6, 27.2, 90, 2); c('piramide-latas', 26.2, 27.2)
prat('V', 43, 16.4, 90, 2); prat('V', 43, 27, 90, 2); costas('frigorifico', 46.4, 17.2, 90, 2, 'frigorifico', 5); prat('X', 46.4, 25); prat('L', 50, 16.6, 90, 2); prat('X', 50, 24.6); c('limpeza', 34, 15.4); c('iogurtes', 38.4, 15.4); prat('G', 36.2, 29.2, 0, 2)
c('racao', 46.4, 28.9); c('papel', 50, 28.6)
# ---- corredor largo à volta ----
c('torre-promo', 24.8, 32); c('palote', 31.4, 32); c('torre-promo', 47.6, 32); c('papel', 41, 32); c('palote', 20.4, 29.2); c('molhado', 28, 12.8)
# ---- armazém: só se entra pelas cortinas ----
[enc('porta-paletes', 'N', 58, x) for x in (13, 16.6, 20.2, 28.4, 32, 41.4, 45, 53.6, 57.2)]; [c('porta-paletes', x, y) for x, y in ((17.4, 52.6), (20.9, 52.6), (33.4, 52.8), (36.9, 52.8), (50.2, 52.6), (53.7, 52.6))]
c('tabuleta-armazem', 36.6, 58); c('empilhador', 27, 53, 20); c('empilhador', 43.4, 52.6, -15); c('contentor', 11.4, 55.4, 90); c('contentor', 60.6, 54.4, -90); c('caixa-gigante', 24.6, 56.4); c('caixa-gigante', 37, 56.2); c('caixa-gigante', 49.4, 56.4)
c('monte-caixas', 18, 49.4); c('monte-caixas', 39.4, 49.3); c('caixote', 22, 49, 6); c('gaiola', 31.6, 49); c('gaiola', 53.4, 49); c('grades', 50.4, 49); c('grades', 51.4, 49); c('caixas-cartao', 11.2, 50.8); c('caixas-cartao', 60.8, 51.4, 10); c('racao', 40.4, 53.2)
c('boneco-obras', 30, 13)
Z = {'entrada': (0, 0, 44, 7), 'caixas': (21.6, 7, 43.8, 11.6), 'café': (44.4, 0, 53.3, 11), 'fruta': (0, 11.2, 18.6, 30.5), 'padaria': (0, 30.9, 16.9, 47.3), 'peixe': (17.2, 34, 34, 40.8), 'carne': (38, 34, 54.4, 40.8), 'congelados': (17.2, 41.2, 54.4, 47.3), 'bebidas': (54.7, 35.2, 72, 47.3), 'roupa': (54.7, 15, 72, 34.8), 'jardim': (53.7, -5, 72, 14.6), 'armazém': (10, 47.8, 62, 58), 'praça': (31.4, 17.6, 41, 27), 'corredores': (21.2, 14.2, 51.4, 30)}
if __name__ == '__main__':
    json.dump(dict(v=1, nome='Supermercado', chaos=chaos, muros=muros, pecas=P), open(sys.argv[1] if len(sys.argv) > 1 else A + '/loja.json', 'w'), ensure_ascii=False); confirma(F, Z)
