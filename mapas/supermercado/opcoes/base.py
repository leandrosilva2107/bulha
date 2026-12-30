# Regras com que as opções de mapa se montam (25/12/2026, depois de o Jorge dizer: zonas apertadas, coisas ao calhas ou espelhadas, poucos esconderijos).
# Cada secção é um grupo com o seu ângulo. Entre grupos fica sempre passagem de LARGO ou mais; o que não couber desvia-se ou sai.
# No fim, espalha() põe esconderijos até nenhum sítio ficar a mais de LONGE de um.
import sys, os, math, json, random, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../mapa-grande')
import montar as m
from montar import IND, cx, funde, cl, inf, ret, chao, muro, confirma, P, muros, chaos
LARGO = 1.7; LONGE = 6.5; LG = [LARGO, LONGE]; COR = dict(L=0, A=4, X=8, V=12, G=16, T=20); T = [(0, 0, 0)]; GR = [0]; TAG = []; fora = []; rg = random.Random(7)
LIVRE = ('parede', 'porta', 'chao', 'boneco')
def pt(x, y): a, b, g = T[-1]; g = math.radians(g); return a + x * math.cos(g) - y * math.sin(g), b + x * math.sin(g) + y * math.cos(g)
class grupo:  # with grupo(x, y, graus): tudo lá dentro usa medidas próprias e pode ficar encostado entre si
    def __init__(s, x, y, g=0): s.a = (x, y, g)
    def __enter__(s): x, y = pt(*s.a[:2]); T.append((x, y, T[-1][2] + s.a[2])); GR.append(GR[-1] if len(T) > 2 else max([GR[-1]] + [t for t in TAG if t is not None], default=0) + 1)
    def __exit__(s, *e): T.pop(); GR.pop()
def segs(): return [(q['pts'][i], q['pts'][i + 1]) for q in muros for i in range(len(q['pts']) - 1)]
def faixa(s, t, e=.21):
    l = math.hypot(t[0] - s[0], t[1] - s[1]) or 1; n = (-(t[1] - s[1]) / l * e, (t[0] - s[0]) / l * e); return [(s[0] - n[0], s[1] - n[1]), (t[0] - n[0], t[1] - n[1]), (t[0] + n[0], t[1] + n[1]), (s[0] + n[0], s[1] + n[1])]
def corta(a, b, s, t):
    k = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, s) * k(a, b, t) < 0 and k(s, t, a) * k(s, t, b) < 0
def serve(o, tag, borda):
    A = cx(o); esc = cl(o) == 'esconde'
    if borda and not all(dentro(borda, q) for q in A): return False
    for q, t in zip(P, TAG):
        if cl(q) in LIVRE:
            if cl(q) == 'porta' and math.hypot(q['x'] - o['x'], q['y'] - o['y']) < 2.9: return False
            continue
        if abs(q['x'] - o['x']) + abs(q['y'] - o['y']) > 13: continue
        d = -funde(A, cx(q))
        if d >= .03 and any(corta((o['x'], o['y']), (q['x'], q['y']), *s) for s in segs()): continue  # há uma parede entre os dois
        if d < .03 or (t != tag and d < LG[0] and not (esc and d < .12) and not (cl(q) == 'esconde' and d < .12)): return False
    for s, t in segs():
        d = -funde(A, faixa(s, t))
        if d < .02 or .4 < d < LG[0] - .2: return False
    return True
def dentro(F, p):
    d = False
    for i in range(len(F)):
        a, b = F[i - 1], F[i]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: d = not d
    return d
BORDA = [None]; desvios = []; ANGS = [(-25, -12, 8, 17, 30, 75, 100)]
def c(p, x, y, g=0, v=0, livre=False, tag=None):  # põe a peça; se ficar apertada, procura o sítio certo mais perto (até 1,8) e se não houver não entra
    X, Y = pt(x, y); tag = tag if tag is not None else (GR[-1] if len(T) > 1 else -len(P) - 1); o = dict(p=p, v=v, x=X, y=Y, r=math.radians(T[-1][2] + g), e=1)
    if cl(o) not in LIVRE and not livre:
        for i in range(120):
            k = 1.8 * math.sqrt(i / 119); a = i * 2.39996; o['x'], o['y'] = X + k * math.cos(a), Y + k * math.sin(a)
            if serve(o, tag, BORDA[0]):
                if k > .35: desvios.append((p, round(X, 1), round(Y, 1), round(k, 1)))
                break
        else: fora.append((p, round(X), round(Y))); return None
    o['x'], o['y'], o['r'] = round(o['x'], 2), round(o['y'], 2), round(o['r'], 3); P.append(o); TAG.append(tag); return o
def prat(cor, t): return ('prateleira', COR[cor] + t)
def fila(x, y, g, itens, folga=.06):  # peças ombro com ombro, de costas para uma linha que vai de (x, y) na direção g
    with grupo(x, y, g):
        a = 0
        for q in itens:
            if isinstance(q, (int, float)): a += q; continue
            p, v = q if isinstance(q, tuple) else (q, 0); f = inf(p, v)['cx']; c(p, a - f[0], -f[3] - .04, 0, v); a += f[2] - f[0] + folga
    return a
def ilha(x, y, g, frente, tras=None):  # bloco de duas filas de costas
    with grupo(x, y, g):
        L = sum((q if isinstance(q, (int, float)) else (lambda f: f[2] - f[0] + .06)(inf(*(q if isinstance(q, tuple) else (q, 0)))['cx'])) for q in frente); fila(0, 0, 0, frente); fila(L, 0, 180, tras or frente[::-1])
def corr(x, y, g, itens):  # prateleiras (já têm duas frentes) umas a seguir às outras: um corredor comprido
    with grupo(x, y, g):
        a = 0
        for q in itens:
            p, v = q if isinstance(q, tuple) else (q, 0); f = inf(p, v)['cx']; c(p, a - f[0], 0, 0, v); a += f[2] - f[0] + .05
def w(cor, pts, tipo=None): muro(cor, [pt(*p) for p in pts], tipo)
def piso(cor, pts, tipo=None): chao(cor, [pt(*p) for p in pts], tipo)
def mancha(cor, x, y, a, b, tipo=None, g=0, sem=1, n=16, tr=.14):  # chão de contorno solto
    r = random.Random(sem); G = math.radians(g); L = []
    for i in range(n): t = i / n * 2 * math.pi; k = 1 + r.uniform(-tr, tr); u, v = a * k * math.cos(t), b * k * math.sin(t); L.append((round(x + u * math.cos(G) - v * math.sin(G), 2), round(y + u * math.sin(G) + v * math.cos(G), 2)))
    chao(cor, L, tipo)
def suave(pts, n=6):  # curva que passa pelos pontos
    Q = [pts[0]] + list(pts) + [pts[-1]]; L = []
    for i in range(1, len(Q) - 2):
        a, b, d, e = Q[i - 1:i + 3]
        for k in range(n): t = k / n; L.append(tuple(.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3) for j in (0, 1)))
    return L + [pts[-1]]
def via(cor, pts, larg, tipo=None):  # caminho curvo com largura
    L = suave(pts); A, B = [], []
    for i, p in enumerate(L):
        a, b = L[max(0, i - 1)], L[min(len(L) - 1, i + 1)]; l = math.hypot(b[0] - a[0], b[1] - a[1]); n = (-(b[1] - a[1]) / l * larg / 2, (b[0] - a[0]) / l * larg / 2); A.append((round(p[0] + n[0], 2), round(p[1] + n[1], 2))); B.append((round(p[0] - n[0], 2), round(p[1] - n[1], 2)))
    chao(cor, A + B[::-1], tipo)
def grelha(F, G=.5):
    X = [p[0] for p in F]; Y = [p[1] for p in F]; S = [(o, cx(o)) for o in P if cl(o) not in LIVRE and cl(o) != 'esconde']; seg = [faixa(*s) for s in segs()]; por = [o for o in P if o['p'] in ('cortina-tiras', 'porta')]; L = set()
    for i in range(int(min(X) / G), int(max(X) / G) + 1):
        for j in range(int(min(Y) / G), int(max(Y) / G) + 1):
            p = (i * G, j * G)
            if not dentro(F, p): continue
            if any(abs(p[0] - o['x']) + abs(p[1] - o['y']) < 1.3 for o in por): L.add((i, j)); continue
            q = [(p[0] - .25, p[1] - .25), (p[0] + .25, p[1] - .25), (p[0] + .25, p[1] + .25), (p[0] - .25, p[1] + .25)]
            if any(abs(o['x'] - p[0]) + abs(o['y'] - p[1]) < 6 and funde(q, k) > 0 for o, k in S) or any(funde(q, k) > 0 for k in seg): continue
            L.add((i, j))
    return L
def espalha(F, temas, resto=('moita', 'moita-longa'), evita=()):  # temas: [(contorno, esconderijos que fazem sentido lá)]; fora deles nascem manchas de moitas
    G = .5; L = grelha(F, G); n0 = sum(cl(o) == 'esconde' for o in P); mau = set(); nf = len(fora)
    for _ in range(160):
        dist = {}; f = collections.deque()
        for o in P:
            if cl(o) == 'esconde':
                for k in L:
                    if abs(k[0] * G - o['x']) < 1.6 and abs(k[1] * G - o['y']) < 1.6: dist[k] = 0; f.append(k)
        while f:
            a = f.popleft()
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                b = (a[0] + d[0], a[1] + d[1])
                if b in L and b not in dist: dist[b] = dist[a] + G; f.append(b)
        K = sorted(((v, k) for k, v in dist.items() if v > LG[1] and k not in mau and not any(math.hypot(k[0] * G - x, k[1] * G - y) < r for x, y, r in evita)), reverse=True)
        if not K: break
        v, k = K[0]; x, y = k[0] * G, k[1] * G; op = next((q for z, q in temas if dentro(z, (x, y))), resto); ok = None
        for p in rg.sample(list(op), len(op)):
            g = rg.choice(ANGS[0]); ok = c(p, x, y, g)
            if ok: break
        if ok and ok['p'].startswith('moita'): cacho(ok, rg.choice((1, 1, 2)))
        if not ok: mau |= {q for q in L if abs(q[0] - k[0]) < 3 and abs(q[1] - k[1]) < 3}
    del fora[nf:]; print('esconderijos: já lá estavam', n0, '; agora', sum(cl(o) == 'esconde' for o in P))
def cacho(o, n):  # mais moitas coladas à primeira, para fazer uma mancha de contorno irregular
    t = TAG[P.index(o)]; a = rg.random() * 6.28; nf = len(fora)
    for i in range(n): b = a + i * 1.25; c(rg.choice(('moita', 'arbusto', 'moita')), o['x'] + 2.5 * math.cos(b), o['y'] + 2.2 * math.sin(b), rg.randrange(0, 180, 20), tag=t)
    del fora[nf:]
PAR = {  # o que faz sentido estar encostado a cada coisa, para haver blocos em vez de peças soltas
    'prateleira': ('piramide-latas', 'papel', 'racao', 'caixote', 'grades', 'palete-agua', 'limpeza'), 'banca-fruta': ('cestos-fruta', 'caixa-melancias', 'palote', 'banca-cenouras'), 'banca-legumes': ('cestos-fruta', 'caixa-melancias', 'banca-cenouras'), 'canteiro-fruta': ('cestos-fruta', 'caixa-melancias'), 'legumes': ('cestos-fruta', 'balanca'),
    'barco': ('caixas-peixe', 'caixas-peixe', 'caixote'), 'peixaria': ('caixas-peixe',), 'bacalhau': ('caixas-peixe',), 'talho': ('frangos',), 'camiao': ('caixote', 'monte-caixas', 'palete-agua'), 'porta-paletes': ('monte-caixas', 'palete-agua', 'caixote', 'grades', 'caixas-cartao'), 'empilhador': ('caixote',), 'castelo-caixas': ('caixas-cartao', 'monte-caixas'),
    'tombadas': ('piramide-latas', 'caixote', 'racao', 'palete-agua'), 'varao': ('chapeus', 'varao-duplo', 'roupa'), 'varao-duplo': ('chapeus', 'varao'), 'prateleira-roupa': ('varao', 'chapeus', 'manequins'), 'saldos': ('chapeus', 'manequins'), 'ilha-congelados': ('gelados', 'caixas-cartao', 'ilha-congelados'), 'congelador': ('gelados',), 'gelado-gigante': ('gelados', 'arbusto'), 'iglu': ('caixas-cartao',),
    'arvore-grande': ('moita', 'arbusto', 'flores'), 'estante-plantas': ('sacos-terra', 'laranjeira', 'flores'), 'estufa': ('estante-plantas', 'sacos-terra'), 'ferramentas': ('sacos-terra',), 'tenda': ('bolas', 'tenda'), 'laranjeira': ('sacos-terra', 'arbusto'), 'vitrina-bolos': ('carro-pao',), 'banca-pao': ('carro-pao', 'farinha'), 'forno': ('farinha',), 'vinhos': ('grades', 'caixote'), 'torre-promo': ('piramide-latas', 'papel'),
    'contentor': ('caixas-cartao', 'caixote'), 'caixa-tapete': ('guloseimas',), 'frigorifico': ('grades', 'palete-agua'), 'carro-azul': ('moita',), 'carro-verde': ('moita',), 'carro-vermelho': ('caixote',), 'fila-carrinhos': ('estacao-cestos',), 'caixa-gigante': ('caixas-cartao', 'caixote'), 'palote': ('cestos-fruta', 'caixa-melancias')}
def junta(o, n):  # encosta n coisas a condizer às pontas ou em L; devolve quantas couberam
    if o['p'] not in PAR: return 0
    t = TAG[P.index(o)]; f = inf(o['p'], o['v'])['cx']; h = 0; op = list(PAR[o['p']])
    for _ in range(n):
        p = rg.choice(op); v = rg.randrange(len(IND[p]['v'])) if p in ('tenda', 'varao') else 0; e = inf(p, v)['cx']; feito = False
        for s in rg.sample((-1, 1, -1, 1, 2, 3), 6):
            for dg in (0, 90, 12, -78, 20):
                g = math.radians(dg); w2 = abs((e[2] - e[0]) / 2 * math.cos(g)) + abs((e[3] - e[1]) / 2 * math.sin(g)); h2 = abs((e[2] - e[0]) / 2 * math.sin(g)) + abs((e[3] - e[1]) / 2 * math.cos(g))
                if abs(s) == 1: lx = (f[2] + w2 + .07) if s > 0 else (f[0] - w2 - .07); ly = rg.uniform(-.35, .35)
                else: lx = (f[0] + w2) if s == 2 else (f[2] - w2); ly = f[3] + h2 + .07
                C, S = math.cos(o['r']), math.sin(o['r']); q = dict(p=p, v=v, x=round(o['x'] + lx * C - ly * S, 2), y=round(o['y'] + lx * S + ly * C, 2), r=round(o['r'] + g, 3), e=1)
                if serve(q, t, BORDA[0]): P.append(q); TAG.append(t); h += 1; feito = True; break
            if feito: break
        if feito and rg.random() < .45: o = P[-1]; f = inf(o['p'], o['v'])['cx']; op = list(PAR.get(o['p'], op))
    return h
def blocos(n=(1, 2)):  # dá corpo ao que já está no mapa
    for o in list(P):
        if o['p'] in PAR and cl(o) != 'parede': junta(o, rg.choice(n))
def ao_longo(pts, r, passo=2.5):  # clareiras seguidas, para manter uma rua livre
    L = suave(pts); return [(x, y, r) for x, y in L]
def rumo(pts):  # ângulo da rua no ponto mais perto
    L = suave(pts)
    def f(x, y): i = min(range(len(L) - 1), key=lambda i: math.hypot((L[i][0] + L[i + 1][0]) / 2 - x, (L[i][1] + L[i + 1][1]) / 2 - y)); return math.degrees(math.atan2(L[i + 1][1] - L[i][1], L[i + 1][0] - L[i][0]))
    return f
def preenche(F, temas, clareiras, perto=4.3, ang=None):  # temas: [(contorno, [linhas de peças])]; cria blocos onde o chão está vazio demais, menos nas clareiras (x, y, raio)
    G = .5; L = {k for k in grelha(F, G)}; S = [(o['x'], o['y'], cx(o)) for o in P if cl(o) not in LIVRE]; seg = segs(); n = 0; mau = set(); D = {}
    def dp(p, q):
        m = 99
        for i in range(4): m = min(m, _dseg(p, q[i - 1], q[i]))
        return 0 if dentro(q, p) else m
    for k in L:
        p = (k[0] * G, k[1] * G)
        D[k] = min([_dseg(p, *s) for s in seg] + [dp(p, q) for x, y, q in S if abs(x - p[0]) + abs(y - p[1]) < 14] + [30]); 
        if any(math.hypot(p[0] - x, p[1] - y) < r + 1.4 for x, y, r in clareiras): D[k] = 0
    for _ in range(60):
        k = max((q for q in D if q not in mau), key=lambda q: D[q], default=None)
        if k is None or D[k] < perto: break
        x, y = k[0] * G, k[1] * G; op = next((q for z, q in temas if dentro(z, (x, y))), None); a = len(P)
        if op:
            it = rg.choice(op); g = ang(x, y) + rg.uniform(-7, 7) if ang else rg.choice((-62, -35, -15, 12, 28, 50, 75, 105)); Lg = sum(inf(*(q if isinstance(q, tuple) else (q, 0)))['cx'][2] * 2 for q in it) / 2; r = math.radians(g); corr(x - Lg * math.cos(r), y - Lg * math.sin(r), g, it)
            for o in P[a:]: junta(o, 1)
        if len(P) == a: mau |= {q for q in D if abs(q[0] - k[0]) < 3 and abs(q[1] - k[1]) < 3}; continue
        n += 1; nv = [cx(o) for o in P[a:]]
        for q in D: p = (q[0] * G, q[1] * G); D[q] = min([D[q]] + [dp(p, z) for z in nv]) if abs(p[0] - x) + abs(p[1] - y) < 16 else D[q]
    print('blocos novos:', n)
_dseg = m.dseg
def acaba(nome, fich, F, Z):
    from shapely.geometry import Polygon
    for q in chaos:  # nenhum chão sai para fora dos muros
        z = Polygon(q['pts']).buffer(0).intersection(Polygon(F)); z = max(z.geoms, key=lambda a: a.area) if hasattr(z, 'geoms') else z; q['pts'] = [[round(a, 2), round(b, 2)] for a, b in list(z.exterior.coords)[:-1]]
    from json import dump
    dump(dict(v=1, nome=nome, chaos=chaos, muros=muros, pecas=P), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), fich), 'w'), ensure_ascii=False); confirma(F, Z); print('não couberam:', fora)
