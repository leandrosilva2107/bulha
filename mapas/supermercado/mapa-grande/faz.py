# Supermercado grande, protótipo para o Jorge partir daí. Escreve mapa-grande.json (formato do editor) e confirma-o.
# x para a direita, y para o fundo; 1 = 100 do jogo. A câmara olha de y baixo para y alto. Uso: python3 faz.py
import json, os, math, collections
A = os.path.dirname(os.path.abspath(__file__)); IND = {q['id']: q for q in json.load(open(A + '/../../editor/pagina/pecas/indice.json'))}
inf = lambda p, v=0: IND[p]['v'][v]
chaos, muros, P = [], [], []
def chao(cor, pts, tipo=None, muro=None, mt=None):
    o = dict(pts=[list(p) for p in pts], cor=cor, red=1)
    if tipo: o['tipo'] = tipo
    if muro: o['muro'] = muro
    if mt: o['mt'] = mt
    chaos.append(o)
def muro(cor, pts, tipo=None): muros.append(dict(pts=[list(p) for p in pts], cor=cor, red=1, **(dict(tipo=tipo) if tipo else {})))
def c(p, x, y, g=0, v=0, e=1): P.append(dict(p=p, v=v, x=round(x, 2), y=round(y, 2), r=round(math.radians(g), 3), e=e))
def enc(p, lado, w, a, v=0):  # encostado a uma parede: lado N, S, O ou E; w é onde está a parede, a é a posição ao longo dela
    f = inf(p, v)['cx'][3] + .3
    c(p, *{'N': (a, w - f, 0), 'S': (a, w + f, 180), 'O': (w + f, a, 90), 'E': (w - f, a, -90)}[lado], v)
def ret(a, b, d, e): return [(a, b), (d, b), (d, e), (a, e)]
R = dict(L=0, A=4, X=8, V=12, G=16, T=20)  # cores das prateleiras: laranja, azul, roxo, vermelho, verde, turquesa
def prat(cor, x, y, g=0, t=3): c('prateleira', x, y, g, R[cor] + t)

# ---- chão e paredes de fora ----
chao('#f3d6b6', [(4, 0), (0, 4), (0, 28), (-3, 31), (-3, 45), (0, 48), (14, 48), (17, 46), (46, 46), (49, 49), (67, 49), (70, 46), (70, 31), (67, 28), (67, 11), (70, 8), (70, -3), (67, -6), (50, -6), (47, -3), (47, 0)], muro='#7a63c9')
chao('#d8ecaa', ret(.2, 10, 17.5, 28)); chao('#d9a877', [(-2.8, 31), (0, 30), (13, 30), (16.3, 33.2), (16.3, 45.8), (14, 47.8), (0, 47.8), (-2.8, 45)], 'madeira')
chao('#5fa8e6', ret(17, 36.5, 32.2, 45.8), 'azulejo'); chao('#e23b34', ret(32.8, 36.5, 47.2, 45.8), 'xadrez')
chao('#a9afbb', [(47.8, 32.2), (51.2, 28.8), (66.8, 28.8), (69.8, 31.2), (69.8, 46), (67, 48.8), (49, 48.8), (47.8, 45.8)], 'cimento')
chao('#c9a5e8', ret(50, 9.5, 66.8, 28), 'alcatifa'); chao('#7fbf4f', [(47.2, 7.5), (47.2, -3), (50, -5.8), (67, -5.8), (69.8, -3), (69.8, 7.5)], 'relva')
chao('#e6e8ee', ret(20.8, 12, 46.2, 30.8)); chao('#fdda95', ret(29.8, 16.4, 38.2, 25.4), 'taco')
chao('#bce1f8', ret(17.5, 4, 45.5, 9)); chao('#a9afbb', [(56, 7.4), (56, 2), (52, 0), (52, -2.5), (61, -2.5), (61, 1), (59.5, 2.5), (59.5, 7.4)], 'pedra')
chao('#ffc629', ret(48.2, 33.6, 49.6, 36.6), 'riscas'); chao('#ffc629', ret(56, 29, 61, 30.4), 'riscas')
# ---- paredes de dentro: todas as secções têm pelo menos três saídas ----
muro('#4fae3d', [(10, 9.4), (18, 9.4), (18, 13)]); muro('#4fae3d', [(18, 21.5), (18, 26)])
muro('#c4694a', [(-1, 29.4), (3.5, 29.4)], 'tijolo'); muro('#c4694a', [(8, 29.4), (13, 29.4), (16.6, 33), (16.6, 36)], 'tijolo'); muro('#c4694a', [(16.6, 41), (16.6, 45.9)], 'tijolo')
muro('#2aa3b8', [(32.5, 41), (32.5, 45.8)], 'azulejo')
muro('#9aa0b5', [(47.5, 47.1), (47.5, 32), (51, 28.4), (56, 28.4)], 'chapa'); muro('#9aa0b5', [(61, 28.4), (67, 28.4)], 'chapa')
muro('#9aa0b5', [(55, 40.5), (55, 36), (59, 36)], 'rede')
muro('#8b5fd8', [(49.6, 25), (49.6, 20)], 'vidro'); muro('#8b5fd8', [(49.6, 15), (49.6, 9), (54.5, 9)], 'vidro'); muro('#8b5fd8', [(59.5, 9), (63.5, 9)], 'vidro')
# ---- entrada e pagamento ----
c('porta', 9, 0, 0, 2); c('porta', 26, 0, 0, 2); c('porta', 39, 0, 0, 1); c('porta', 58.5, -6, 0, 2)
for x, y in ((20, 6.4), (23, 6.4), (26, 6.4), (31, 6.8), (34, 6.8), (37, 6.8)): c('caixa-tapete', x, y)
for i in range(3): c('caixa-pagamento', 40.8 + i * 1.75, 7.6 - i * .5, 20, i % 2)
c('guloseimas', 28.5, 7.6); c('guloseimas', 38.9, 8.2)
c('alarme', 24, 2.2, 90); c('alarme', 28.2, 2.2, 90); c('alarme', 6.2, 2.4, 90); c('alarme', 11.8, 2.4, 90)
c('pilha-cestos', 13.5, 2, 180); c('pilha-cestos', 14.7, 2, 180); enc('multibanco', 'N', 9.4, 11.2); enc('multibanco', 'N', 9.4, 12.5); enc('fotocabine', 'N', 9.4, 14.6); enc('maquina', 'N', 9.4, 16.6); enc('maquina', 'N', 9.4, 17.8, 1)
for i in range(4): c('carrinho', 14.6 + i * .8, 4.6, 90)
c('carrinho', 36, 3.4, 25); c('planta', 17, 1.4); c('planta', 35.8, 1.3); c('flores', 2, 6.2, 90); c('flores', 4.6, 8.8, 0)
# ---- fruta ----
c('tabuleta-tomate', 14, 9.4); c('banca-legumes', 4, 13, 0, 2); c('banca-fruta', 9.6, 13.2, 0, 1); c('banca-cenouras', 14.6, 13.6, -12)
enc('legumes', 'O', 0, 17.4); enc('legumes', 'O', 0, 21); enc('balanca', 'O', 0, 14.8)
c('banca-fruta', 8.8, 19.6, 0, 1); c('banca-legumes', 8.8, 21, 180, 1); c('banca-fruta', 13.8, 18.2, 90, 0); c('banca-legumes', 4, 24.9, 0, 1); c('banca-cenouras', 12.6, 24.8, 14)
c('caixa-melancias', 15.6, 22.6, 10); c('caixa-melancias', 5.3, 17, -8); c('cestos-fruta', 8.6, 16, 0); c('cestos-fruta', 9.2, 25.2, 0); c('balanca', 16.8, 25.2, -90); c('caixote', 1.2, 24, 12); c('arbusto', 1.1, 27, 0); c('arbusto', 2.7, 27.2, 0)
# ---- pão, refeições e café ----
c('tabuleta-pao', 5, 48); enc('movel-pao', 'N', 48, 2.6, 1); enc('forno', 'N', 48, 6.4); enc('movel-pao', 'N', 48, 9.8, 0); enc('movel-pao', 'O', -3, 41.5, 1)
c('banca-pao', 3.6, 42.6, 0, 1); c('vitrina-bolos', 8.8, 42.6); c('carro-pao', 12.4, 46.6); c('carro-pao', 13.6, 46.3); c('farinha', -1.6, 45, 20); c('farinha', 6.2, 44.4, 0)
enc('queijos', 'E', 16.6, 43.6); c('frangos', 12.2, 39, 0); c('cafe', 2, 36.6, 0); c('cafe', 4.6, 36.6, 0); c('queijos', 7.8, 34.4, 20); c('banca-pao', 12.2, 33.6, -45, 0)
c('planta', -1.7, 36.5); c('planta', 15.2, 36.6); c('arbusto', -1.7, 32.4); c('arbusto', -1.7, 34); enc('maquina', 'O', -3, 38.8)
# ---- peixe ----
c('tabuleta-peixe', 24.5, 46); enc('peixaria', 'N', 46, 22, 2); enc('peixaria', 'N', 46, 27, 1); enc('aquario', 'E', 32.5, 43.6); enc('aquario', 'O', 16.6, 43.6)
c('peixaria', 20.6, 39.4, 0, 0); c('bacalhau', 25.4, 40.2); c('senhas', 23, 38.4); c('caixas-peixe', 29.6, 41.6, 12); c('caixas-peixe', 30.4, 40.2, -10); c('caixas-peixe', 19, 42.6, 5); c('molhado', 26.2, 37.6); c('aquario', 29.4, 37.4)
# ---- carne ----
enc('talho', 'N', 46, 35.4); enc('talho', 'N', 46, 39.6); enc('camara-fria', 'N', 46, 44.2); c('carne-pendurada', 36, 40.6); c('carne-pendurada', 39.6, 40.6); c('carne-pendurada', 44.6, 41.2, 90)
c('talho', 41, 37.6, 0); c('senhas', 34.4, 38.2); c('caixote', 46, 38.6, 8); c('frangos', 36.6, 37.4, 0)
# ---- armazém ----
c('cortina-tiras', 47.5, 42.4, 90); c('cortina-tiras', 47.5, 35.1, 90)
for x in (52, 56, 60, 64): enc('porta-paletes', 'N', 49, x)
c('porta-paletes', 52, 43, 0); c('porta-paletes', 60, 42.6, 0); c('porta-paletes', 63.6, 42.6, 0); enc('porta-paletes', 'E', 70, 39.6); enc('porta-paletes', 'E', 70, 35.8); c('porta-paletes', 63.4, 36.8, 90); c('porta-paletes', 59.6, 32.8, 0)
c('empilhador', 57.6, 39.6, 25); c('palete-agua', 56.6, 37.4); c('palete-agua', 57.9, 37.4); c('grades', 53.6, 38, 90); c('grades', 53.6, 39, 90); c('gaiola', 51, 38.6, 10); c('gaiola', 65.8, 45.6, -20); c('gaiola', 55.4, 31.4, 15)
c('contentor', 68, 45.8, -45); c('contentor', 51.7, 30.6, 135); c('monte-caixas', 51, 34.4, 60); c('monte-caixas', 66.6, 32, 0); c('caixas-cartao', 57.6, 45.6, 10); c('caixas-cartao', 67.8, 42.6, 30); c('caixote', 49.4, 46.6, 5); c('caixote', 50.8, 46.8, 20); c('caixas-cartao', 49.2, 45.2, 0); c('racao', 65.4, 30, 0)
# ---- roupa ----
enc('prateleira-roupa', 'N', 28.4, 53.4); enc('provadores', 'E', 67, 24.8); enc('provadores', 'E', 67, 22.2); enc('sapatos', 'E', 67, 17.4); enc('sapatos', 'E', 67, 14.8); enc('prateleira-roupa', 'N', 28.4, 64)
c('varao', 54, 23.6, 0); c('varao', 54, 21, 0); c('varao-duplo', 59, 23.8, 90); c('varao-duplo', 62.6, 24.2, 90); c('roupa', 58.4, 18.6); c('roupa', 62.6, 19.2); c('roupa', 60.4, 15.4)
c('manequins', 51.4, 17.6, -90); c('manequins', 57, 10.8, 0); c('chapeus', 54.4, 17.4); c('varao-duplo', 53.4, 13, 0); c('prateleira-roupa', 63.4, 11.6, 0); c('chapeus', 56.8, 14.2)
# ---- jardim e campismo ----
c('tenda', 50.4, 3.6, 25, 0); c('tenda', 66.8, 4.4, -30, 1); c('tenda', 65.4, -2.6, -150, 0); c('bolas', 62.6, 5.6); c('bolas', 63.9, 5.6); c('flores', 53.6, 5.8); c('flores', 50.2, -2, 60); c('limpeza', 62.6, 1.4, 0); c('racao', 54.8, -3.9, 0)
for x, y in ((48.2, -.6), (48.2, 1), (49.8, .4), (68.8, .2), (68.8, 1.8), (67.2, 1.2), (62, -4.4), (63.6, -4.4), (52, -4.4), (56.2, 3.8)): c('arbusto', x, y)
c('planta', 68.4, 6.6); c('planta', 60.8, 6.4)
# ---- corredores e praça do meio ----
c('canteiro-fruta', 34, 21, 0, 0, 1.15)
prat('L', 25, 13.6); prat('L', 26, 17.4); c('torre-promo', 22.2, 17.4); prat('A', 23.6, 21.3, 0, 2); c('piramide-latas', 27.4, 21.2)
prat('G', 22.2, 27.4, 90); prat('T', 26, 27.4, 90); prat('X', 29.8, 28.2, 90, 2)
c('vinhos', 33.4, 28.6, 90); c('vinhos', 34.25, 28.6, -90)
prat('V', 38.8, 28, 60); prat('X', 42.3, 26, 60); prat('T', 45, 22.6, 60, 1)
c('frigorifico', 42.6, 17.6, 0, 2); c('frigorifico', 42.6, 18.5, 180, 5); prat('V', 34.2, 13.6, 0, 2); c('iogurtes', 40, 13.4); c('iogurtes', 40, 14.42, 180); c('gelados', 43.8, 13.8); c('gelados', 45, 13.8)
c('limpeza', 41, 21.6); c('racao', 29.6, 12.9)
for x, y in ((30.9, 17.6), (37.1, 17.6), (30.9, 24.3), (37.1, 24.3)): c('arbusto', x, y)
# ---- anel: o corredor largo à volta, com pouca coisa ----
c('torre-promo', 24.6, 33.6); c('papel', 20.2, 32.8, 10); c('piramide-latas', 37.6, 33.4); c('gelados', 31.6, 33.2); c('gelados', 32.8, 33.2); c('tabuleta-leite', 10.6, 29.4); enc('iogurtes', 'N', 29.4, 10.6); c('carrinho', 19.6, 18, 80); c('carrinho', 43.2, 33.6, 15); c('papel', 40.6, 32.8, -8); c('carrinho', 47.8, 18, 100); c('molhado', 28.4, 10.6); c('piramide-latas', 19.7, 24.4); c('torre-promo', 47.6, 24.4)
c('boneco-obras', 34, 10.6)
m = dict(v=1, nome='Supermercado grande', chaos=chaos, muros=muros, pecas=P); json.dump(m, open(A + '/mapa-grande.json', 'w'), ensure_ascii=False)

# ---- confirmar ----
def cx(o, k=0):
    f = inf(o['p'], o['v'])['cx']; e = o['e']; C, S = math.cos(o['r']), math.sin(o['r'])
    return [(o['x'] + x * C - y * S, o['y'] + x * S + y * C) for x, y in ((f[0]*e-k, f[1]*e-k), (f[2]*e+k, f[1]*e-k), (f[2]*e+k, f[3]*e+k), (f[0]*e-k, f[3]*e+k))]
def funde(a, b):  # quanto duas caixas entram uma na outra
    m = 9
    for q in (a, b):
        for i in range(2):
            dx, dy = q[i+1][0]-q[i][0], q[i+1][1]-q[i][1]; l = math.hypot(dx, dy); n = (-dy/l, dx/l); u = [p[0]*n[0]+p[1]*n[1] for p in a]; v = [p[0]*n[0]+p[1]*n[1] for p in b]; m = min(m, min(max(u), max(v)) - max(min(u), min(v)))
    return m
def dseg(p, a, b):
    dx, dy = b[0]-a[0], b[1]-a[1]; t = max(0, min(1, ((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy))); return math.hypot(p[0]-a[0]-dx*t, p[1]-a[1]-dy*t)
cl = lambda o: IND[o['p']]['classe']; S = [o for o in P if cl(o) not in ('parede', 'porta', 'boneco') and o['p'] != 'molhado']; F = chaos[0]['pts']
def dentro(p):
    d = False
    for i in range(len(F)):
        a, b = F[i-1], F[i]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: d = not d
    return d
segs = [(F[i-1], F[i]) for i in range(len(F))] + [(q['pts'][i], q['pts'][i+1]) for q in muros for i in range(len(q['pts'])-1)]; erros = 0
for i, a in enumerate(S):
    for b in S[i+1:]:
        if (k := funde(cx(a), cx(b))) > 0: erros += 1; print('CHOCAM', a['p'], (a['x'], a['y']), b['p'], (b['x'], b['y']), round(k, 2))
    for s in segs:
        w = ((s[0][0], s[0][1]), (s[1][0], s[1][1])); l = math.hypot(w[1][0]-w[0][0], w[1][1]-w[0][1]); n = (-(w[1][1]-w[0][1])/l*.2, (w[1][0]-w[0][0])/l*.2); q = [(w[0][0]-n[0], w[0][1]-n[1]), (w[1][0]-n[0], w[1][1]-n[1]), (w[1][0]+n[0], w[1][1]+n[1]), (w[0][0]+n[0], w[0][1]+n[1])]
        if funde(cx(a), q) > .03: erros += 1; print('NA PAREDE', a['p'], (a['x'], a['y']), w)
    if not dentro((a['x'], a['y'])): erros += 1; print('FORA', a['p'], a['x'], a['y'])
# por onde se anda, com um boneco de raio r (o de editor tem 0,27)
G = .2; port = [o for o in P if cl(o) == 'porta' and o['p'] == 'cortina-tiras']
def anda(r):
    ocup = {}; X0, Y0, X1, Y1 = -3, -6, 70, 49; sol = [(o, inf(o['p'], o['v'])['cx']) for o in S if cl(o) != 'esconde']; liv = set()
    for i in range(int((X1-X0)/G)+1):
        for j in range(int((Y1-Y0)/G)+1):
            p = (X0+i*G, Y0+j*G)
            if not dentro(p): continue
            if any(dseg(p, *s) < r+.2 for s in segs) and not any(abs(p[0]-o['x']) < .7 and abs(p[1]-o['y']) < 1.05-r for o in port): continue
            ok = True
            for o, f in sol:
                dx, dy = p[0]-o['x'], p[1]-o['y']
                if dx*dx+dy*dy > 16: continue
                C, Q = math.cos(o['r']), math.sin(o['r']); u, v = (dx*C+dy*Q)/o['e'], (-dx*Q+dy*C)/o['e']
                if math.hypot(max(f[0]-u, 0, u-f[2]), max(f[1]-v, 0, v-f[3])) < r: ok = False; break
            if ok: liv.add((i, j))
    gr, vis = [], set()
    for s in liv:
        if s in vis: continue
        fila = [s]; vis.add(s); n = 0
        while fila:
            a = fila.pop(); n += 1
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                b = (a[0]+d[0], a[1]+d[1])
                if b in liv and b not in vis: vis.add(b); fila.append(b)
        gr.append((n, (round(X0+s[0]*G, 1), round(Y0+s[1]*G, 1))))
    gr.sort(reverse=True); print(f'raio {r}: zonas ligadas', len(gr), [(round(n*G*G, 1), p) for n, p in gr[:6]])
from concurrent.futures import ProcessPoolExecutor
if __name__ == '__main__':
    print(len(P), 'peças;', erros, 'erros;', sum(inf(o['p'], o['v'])['op'] + inf(o['p'], o['v'])['vd'] for o in P) // 3000, 'mil triângulos'); u = {o['p'] for o in P}; print('por usar:', [i for i in IND if i not in u])
    with ProcessPoolExecutor(3) as ex: list(ex.map(anda, (.3, .6, .9)))
