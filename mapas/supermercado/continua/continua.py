# Continuação do mapa que o Jorge montou à mão (jorge.json, 25/12/2026, 16:48). As peças, paredes e chãos dele não se mexem; só o contorno da loja cresce.
# A lógica dele: secções meio fechadas com duas entradas, arbustos a marcar passagens, um marco sobre um tapete ao centro (sítio de futuros drops), prateleiras em roda.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../opcoes')
from base import *; import base
J = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/jorge.json')); LG[0] = 1.9; LG[1] = 5.6; ANGS[0] = (0, 15, -15, 30, -30, 90, 75)
D = [tuple(p) for p in J['chaos'][0]['pts']]; dir_ = D[1:D.index((33.91, 61.53)) + 1]  # lado direito e frente dele, tal e qual
TOPO = [(24, 63), (-27, 63), (-34.6, 57), (-36, 40), (-34, 18), (-36.6, 8), (-36.6, -7.1)]; LOJA = dir_ + TOPO
EXT = [(17, 63), (17, 73.4), (-13, 73.4), (-13, 63)]; F = dir_ + TOPO[:1] + EXT + TOPO[1:]; BORDA[0] = F
chaos.append(dict(J['chaos'][0], pts=[list(p) for p in LOJA])); 
def tapete(cor, x, y, r, tipo='liso', r2=None): mancha(cor, x, y, r, r2 or r, tipo, 0, 1, 12, .03)
# ---- chão novo (por baixo do dele, que vem no fim) ----
chao('#a9afbb', [(-13, 63), (17, 63), (17, 73.4), (-13, 73.4)], 'cimento'); chao('#a9afbb', [(-35.4, 50.5), (22.5, 50.5), (22.5, 63), (-27, 63), (-34.6, 57)], 'cimento')
chao('#cfeaf8', [(-35.2, 43.4), (-20, 43), (19.6, 43), (21, 50.4), (-35.2, 50.4)]); chao('#5fa8e6', [(-19.4, 34.4), (-16.6, 31.6), (-4.6, 31.8), (-2.6, 35), (-3.4, 43), (-19.6, 43)], 'azulejo'); chao('#e23b34', [(3.4, 34), (14.6, 32.6), (18.6, 36), (18.6, 43), (3, 43)], 'xadrez')
chao('#d9a877', [(-34.2, 19.4), (-24, 19.4), (-21.6, 24), (-22, 34), (-25, 39.4), (-36, 39.4)], 'madeira'); chao('#d8ecaa', [(-21.6, 8.8), (-15, 7.2), (-8.6, 9), (-7, 15), (-9.6, 20.8), (-16, 22), (-22, 19.4), (-23.4, 14)])
chao('#e6e8ee', [(9.8, 7), (20.6, 6.6), (21.6, 18.4), (12, 19.4)]); chao('#bce1f8', [(-10, -1.8), (10.4, -1.8), (10.8, 5), (-10.6, 5.4)]); chao('#7fbf4f', [(-36.6, -7), (-20.2, -7), (-19.4, .6), (-23, 7.8), (-36.4, 8.6)], 'relva')
via('#a9afbb', [(-19.8, -2.4), (-24, -1), (-28, 1), (-31, 4.4), (-31.4, 8.4)], 2.6, 'pedra')
chao('#b9773f', [(-29, -6.8), (-19.9, -6.8), (-19.9, -3.2), (-24.4, -2.4), (-28.6, -1.8)], 'madeira'); tapete('#fdda95', 2, 18.4, 6.2, 'taco'); tapete('#fff1d0', 2, 18.4, 3); tapete('#a9d3f2', -10.6, 35.6, 3.3, 'liso', 2.3); tapete('#f6c9c4', 10.4, 36, 2.6, 'liso', 1.9); tapete('#f3dcb8', -28.4, 28.6, 2.6, 'liso', 2.2); tapete('#bfe08a', -15, 14.6, 2.9); tapete('#9fd8f2', -.4, 45.3, 1.7)
CORT = (-23, -4, 13.4)
for x in CORT: chao('#ffc629', ret(x - 1.4, 50.6, x + 1.4, 52.2), 'riscas')
chao('#ffc629', ret(20.9, 54.6, 22.4, 57.4), 'riscas'); [chao('#ffc629', ret(x - 1.4, 61.4, x + 1.4, 63), 'riscas') for x in (-.6, 13.4)]; tapete('#c9b79c', -6, 57, 2.6)
chaos.extend(J['chaos'][1:]); muros.extend(J['muros'])
# ---- paredes novas ----
muro('#7a63c9', [(-35.3, 50.5), (22.5, 50.5), (22.5, 63)]); muro('#9aa0b5', [(17, 63), (17, 73.4), (-13, 73.4), (-13, 63)], 'rede')
muro('#2aa3b8', [(-19.6, 37.6), (-19.6, 43), (-3.4, 43), (-3.4, 40)], 'azulejo'); muro('#e23b34', [(3, 43), (18.8, 43), (18.8, 37.4)], 'azulejo'); muro('#c4694a', [(-34.2, 19.2), (-28.4, 19.2)], 'tijolo'); muro('#c4694a', [(-35.8, 39.6), (-28.6, 39.6)], 'tijolo'); muro('#c4694a', [(-22, 32), (-22, 26.4)], 'tijolo')
muro('#a5642f', [(-36.4, 8.8), (-33.4, 8.8)], 'madeira'); muro('#a5642f', [(-29.4, 8.8), (-24.4, 8.8)], 'madeira'); muro('#7a63c9', [(-19.6, -7), (-19.6, -4.4)]); muro('#7a63c9', [(-10.6, 1), (-10.6, 5.2)])
nm = len(muros); L0 = LOJA + LOJA[:1]; muros.append(dict(pts=[list(p) for p in L0], cor='', red=1))  # a parede do contorno, só para as contas
for i, o in enumerate(J['pecas']): P.append(dict(o)); TAG.append(-5000 - i)
JN = len(P)
# ---- entrada da esquerda e caixas: tapetes de um lado, automáticas ao pé dos carrinhos ----
c('alarme', -17.6, -5.2, 90, livre=True); c('alarme', -13.4, -5.2, 90, livre=True)
for i, (x, y, g) in enumerate(((-8.6, 2, 10), (-5, 1.6, 5), (-1.4, 1.5, 0))):
    with grupo(x, y, g): c('caixa-tapete', 0, 0); i != 1 and c('guloseimas', 1.08, .4, 90)
ilha(3.2, 1.8, -8, ['caixa-pagamento', ('caixa-pagamento', 1), 'caixa-pagamento'], [('caixa-pagamento', 1), 'caixa-pagamento', ('caixa-pagamento', 1)]); fila(14.9, -2, 0, ['maquina', ('maquina', 1)][:0]); fila(11.5, -1.9, 0, ['maquina', ('maquina', 1)]); c('carrinho', 1.6, -4.4, 35); c('tabuleta-caixas', 13.4, -1.5)
with grupo(10, 5.4): c('arbusto', 0, 0)
c('arbusto', -10.6, -.3, livre=True)
with grupo(-3, -6.1): c('planta', 0, 0); c('arbusto', -1.3, 0)
c('estacao-cestos', -10, -6.4, 180)
# ---- centro: carro em exposição, aberto para disparar de longe ----
c('carro-sorteio', 2, 18.4); P[-1]['e'] = 1.35
with grupo(-5.6, 24): c('arbusto', 0, 0); c('arbusto', 1.5, .5); c('planta', -1.8, .5)
with grupo(8.2, 25.6): c('arbusto', 0, 0); c('arbusto', .9, -1.35)
with grupo(-3.6, 10): c('arbusto', 0, 0); c('arbusto', -1.5, .3)
c('torre-promo', 4.6, 9.6); tapete('#8fcf6a', 14.2, 24.2, 2.7, 'relva', 2.2); c('tenda', 13.8, 24.3, 15); c('bolas', 16, 23.7, 15, livre=True)
# ---- corredores ----
corr(12.2, 8, 82, [prat('A', 3), prat('A', 2), 'piramide-latas']); corr(16, 7.4, 82, [prat('L', 3), prat('L', 1)]); corr(19.8, 9.6, 82, ['papel', prat('T', 3), prat('T', 1)])
corr(-17.6, 25.4, 6, [prat('G', 3), prat('G', 2), 'papel']); corr(-18.4, 29, 6, ['limpeza', prat('V', 3)]); c('tombadas', -8.6, 29, 8, livre=True)
corr(23.6, 37.4, 80, [prat('X', 3), prat('X', 1)]); c('arbusto', 25.2, 46.4); c('arbusto', 22.6, 35.6)
c('arbusto', 16.6, 5.9); c('caixa-gigante', 16.8, 20.3, 15)
corr(10.4, 28.6, -10, [prat('X', 2), 'torre-promo'])
# ---- fruta: mercado em roda, longe das paredes ----
c('canteiro-fruta', -15, 14.6); ilha(-21.2, 16.2, 52, ['banca-fruta', ('banca-legumes', 1)], [('banca-legumes', 0), 'banca-fruta']) ; ilha(-13.6, 20.6, -20, ['banca-fruta'], [('banca-legumes', 2)])
with grupo(-9.4, 11.2, -62): c('palote', 0, 0); c('caixa-melancias', 1.75, .1); c('cestos-fruta', 3.1, .1)
with grupo(-18.6, 9.6, -14): c('legumes', 0, 0, 180); c('balanca', 2.05, 0, 180); c('palote', -2.6, .2)
c('palote', -9.2, 17.6, 25)
# ---- padaria, encostada à parede da esquerda ----
g = math.degrees(math.atan2(22, -2)); fila(-33.95, 20.6, g, [('movel-pao', 1), ('movel-pao', 1), 'farinha']); fila(-34.3, 38.9, 0, ['forno', 'forno']); ilha(-29.9, 28.6, -12, ['banca-pao'], ['banca-pao']); fila(-22.5, 31.7, -90, ['vitrina-bolos', 'carro-pao']); c('carro-capa', -32.6, 33.6, 15); c('carro-capa', -25.8, 22.6, -15); c('tabuleta-pao', -31.6, 39.6); c('arbusto', -27.3, 19.4); c('arbusto', -27.2, 39.6, livre=True)
# ---- peixaria, com o barco ao centro ----
c('barco', -10.6, 35.4, 14); fila(-16, 41, 0, [('peixaria', 2), 'bacalhau']) ; fila(-7.2, 42.7, 0, ['caixas-peixe', 'aquario']); fila(-19.3, 37.8, 90, ['camara-fria', 'caixas-peixe']); c('tabuleta-peixe', -11, 43); c('senhas', -5, 33.4, -20); c('bacalhau', -17, 34, 35); c('arbusto', -19.6, 36.3, livre=True); c('arbusto', -3.2, 38.9)
# ---- talho, com as carnes penduradas ao centro ----
ilha(9.1, 36, -8, ['carne-pendurada'], ['carne-pendurada']); fila(6.2, 41, 0, ['talho', 'talho', 'frangos']); fila(18.5, 42, -90, []); fila(3.6, 42.7, 0, []); c('camara-fria', 17.7, 39.6, -90); c('tabuleta-carne', 10, 43); c('senhas', 5, 34.4, 15); c('arbusto', 18.7, 35.9); c('arbusto', 3.2, 41.6); corr(15.4, 34.6, 80, ['carne-pendurada'])
# ---- congelados, entre o balcão e o armazém ----
c('gelado-gigante', -.4, 45.3); [c('cortina-tiras', x, 50.5) for x in CORT]; fila(-20.8, 50.2, 0, ['congelador', 'congelador', 'camara-fria', 'congelador', 'congelador']); fila(-1.8, 50.2, 0, ['camara-fria', 'congelador', 'congelador', 'congelador'][:4]); corr(-13, 46.4, -8, ['ilha-congelados', 'ilha-congelados']); c('iglu', -29.4, 46.2, 30); corr(5.4, 46, 8, ['ilha-congelados', 'gelados']); fila(15.4, 50.2, 0, ['iogurtes', ('frigorifico', 2)]); c('tabuleta-congelados', -13, 50.5); c('caixa-gigante', 9.8, 45.4, 15)
# ---- bebidas frescas, ao pé dos vinhos dele ----
c('cortina-tiras', 22.5, 56, 90)
fila(33.3, 60.4, -70, [('frigorifico', 1), ('frigorifico', 1), ('frigorifico', 1)][:3])
with grupo(28, 56.6, -15): c('palete-agua', 0, 0); c('palete-agua', 1.2, 0); c('palete-agua', 0, 1.2); c('palete-agua', 1.2, 1.2); c('grades', 2.5, .1); c('grades', 2.5, 1.2)
corr(27.6, 50.8, -15, ['grades', 'palete-agua', 'palete-agua', 'grades']); c('caixa-gigante', 24.8, 60.6, 15); c('tabuleta-bebidas', 22.5, 60, 90); c('arbusto', 36.5, 51.3, livre=True)
# ---- armazém ----
c('castelo-caixas', -6, 57); fila(-26, 62.7, 0, ['porta-paletes', 'porta-paletes', 'porta-paletes']); fila(3.2, 62.7, 0, ['porta-paletes', 'porta-paletes']); corr(-29.4, 52.6, 78, ['porta-paletes', 'porta-paletes']); corr(-19, 56.2, -12, ['porta-paletes', 'porta-paletes']); corr(3, 56.4, 15, ['porta-paletes', 'porta-paletes']); c('empilhador', 15.6, 58, 30)
with grupo(18, 52.6): c('monte-caixas', 0, 0); c('caixote', 1.65, 0)
with grupo(-14.6, 52.2): c('monte-caixas', 0, 0); c('palete-agua', 1.65, 0); c('gaiola', 2.8, 0)
c('contentor', 20.9, 61, -90); c('caixa-gigante', -23.6, 59.6, 15); c('caixa-gigante', 4.6, 52.6, -15); c('tabuleta-armazem', -26.6, 50.5); c('caixa-gigante', -32.4, 57.4, 30); c('caixa-gigante', 9.8, 53, 15); c('contentor', 10.2, 60.4); c('caixa-gigante', -11.4, 61, 15)
# ---- cais de descarga, atrás do armazém ----
[c('cortina-tiras', x, 63) for x in (-.6, 13.4)]; c('camiao', -7.4, 68.4, 92); c('camiao', 6.6, 68.6, 86)
with grupo(-1.2, 67.6, 10): c('palete-agua', 0, 0); c('caixote', 1.2, .1); c('monte-caixas', .4, 1.3)
with grupo(12.6, 70.6, -15): c('monte-caixas', 0, 0); c('caixas-cartao', 1.5, 0); c('caixa-gigante', .2, -1.8)
c('contentor', -11.6, 71.4, 90); c('contentor', 1, 72.2); c('caixa-gigante', -3.4, 71, 20)
# ---- jardim com esplanada, no canto da entrada ----
c('arvore-grande', -32, -.6); fila(-35.8, -2, 90, ['estante-plantas', 'flores', 'flores', 'estante-plantas']); fila(-30.2, -6.4, 180, ['sacos-terra', 'sacos-terra']); c('laranjeira', -24.2, 7, livre=True)
c('ferramentas', -26.8, 8); c('estufa', -26.2, 3.8, 15); c('mesa-sol', -21.4, -5.2, livre=True); c('mesa-sol', -24.5, -5.4, livre=True); c('mesa-sol', -27.8, -4, livre=True); c('cafe', -20.9, -.2, 80); c('moita-longa', -22, 4.2, 112, livre=True); c('moita', -34.6, -4.6, 0, livre=True); c('arbusto', -33, 8.3); c('tabuleta-jardim', -26.8, 8.8)
Z = {'entrada e caixas': (-19, -7, 23, 6), 'jardim': (-37, -7, -19.4, 8.8), 'fruta': (-24, 7, -7, 22.4), 'padaria': (-36, 19, -21.6, 39.6), 'centro': (-6.6, 7, 9.4, 28), 'corredores': (9.6, 6.6, 22, 22), 'corredores de trás': (-20, 23, -4, 31), 'peixe': (-20, 31.6, -3, 43), 'talho': (3, 32.6, 19, 43), 'congelados': (-23, 43.2, 21, 50.4), 'armazém': (-35, 50.6, 22.4, 63), 'exterior': (-13, 63.2, 17, 73.4), 'bebidas': (22.6, 46, 37, 62), 'roupa (Jorge)': (23, -3, 40, 20), 'vinhos (Jorge)': (29, 27, 45, 46)}
if __name__ == '__main__':
    json.dump(dict(v=1, nome='O meu mapa, continuado', chaos=chaos, muros=muros[:nm], pecas=P), open(os.path.abspath(__file__).replace('.py', '.json'), 'w'), ensure_ascii=False)
    assert [dict(o) for o in P[:JN]] == J['pecas']; confirma(F, Z); print('não couberam:', fora); print('desviadas:', [d for d in desvios if d[3] > .7])
