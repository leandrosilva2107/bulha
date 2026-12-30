# Ajudas para montar um mapa no formato do editor e para o confirmar: choques, caminhos, saídas de cada zona, esconderijos e espaço aberto.
# x para a direita, y para o fundo; 1 = 100 do jogo. INDICE pode apontar para outro indice.json (peças ainda por juntar ao editor).
import json, os, math, random, collections
A = os.path.dirname(os.path.abspath(__file__)); IND = {q['id']: q for q in json.load(open(os.environ.get('INDICE', A + '/../../editor/pagina/pecas/indice.json')))}
inf = lambda p, v=0: IND[p]['v'][v]
chaos, muros, P = [], [], []
def chao(cor, pts, tipo=None): chaos.append(dict(pts=[list(p) for p in pts], cor=cor, red=1, **(dict(tipo=tipo) if tipo else {})))
def muro(cor, pts, tipo=None): muros.append(dict(pts=[list(p) for p in pts], cor=cor, red=1, **(dict(tipo=tipo) if tipo else {})))
def c(p, x, y, g=0, v=0, e=1): P.append(dict(p=p, v=v, x=round(x, 2), y=round(y, 2), r=round(math.radians(g), 3), e=e))
def enc(p, lado, w, a, v=0, folga=.3):  # encostado a uma parede: lado N, S, O ou E; w é onde está a parede, a é a posição ao longo dela
    f = inf(p, v)['cx'][3] + folga; c(p, *{'N': (a, w - f, 0), 'S': (a, w + f, 180), 'O': (w + f, a, 90), 'E': (w - f, a, -90)}[lado], v)
def costas(p, x, y, g=0, v=0, p2=None, v2=None):  # dois móveis de costas um para o outro, centrados em (x, y)
    p2 = p2 or p; v2 = v if v2 is None else v2; r = math.radians(g)
    for q, w, k in ((p, v, 0), (p2, v2, 180)): d = inf(q, w)['cx'][3] + .02; s = -1 if k == 0 else 1; c(q, x - math.sin(r) * d * s, y + math.cos(r) * d * s, g + k, w)
def ret(a, b, d, e): return [(a, b), (d, b), (d, e), (a, e)]
cl = lambda o: IND[o['p']]['classe']
def cx(o):
    f = inf(o['p'], o['v'])['cx']; e = o['e']; C, S = math.cos(o['r']), math.sin(o['r']); return [(o['x'] + x * C - y * S, o['y'] + x * S + y * C) for x, y in ((f[0]*e, f[1]*e), (f[2]*e, f[1]*e), (f[2]*e, f[3]*e), (f[0]*e, f[3]*e))]
def funde(a, b):  # quanto duas caixas entram uma na outra (negativo: distância)
    m = 9
    for q in (a, b):
        for i in range(2):
            dx, dy = q[i+1][0]-q[i][0], q[i+1][1]-q[i][1]; l = math.hypot(dx, dy); n = (-dy/l, dx/l); u = [p[0]*n[0]+p[1]*n[1] for p in a]; v = [p[0]*n[0]+p[1]*n[1] for p in b]; m = min(m, min(max(u), max(v)) - max(min(u), min(v)))
    return m
def dseg(p, a, b):
    dx, dy = b[0]-a[0], b[1]-a[1]; t = max(0, min(1, ((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy))); return math.hypot(p[0]-a[0]-dx*t, p[1]-a[1]-dy*t)
def confirma(F, zonas, nasc=None):
    S = [o for o in P if cl(o) not in ('parede', 'porta', 'boneco', 'chao')]; port = [o for o in P if cl(o) == 'porta' and o['p'] == 'cortina-tiras']; erros = 0
    segs = [(q['pts'][i], q['pts'][i+1]) for q in muros for i in range(len(q['pts'])-1)]
    def dentro(p):
        d = False
        for i in range(len(F)):
            a, b = F[i-1], F[i]
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: d = not d
        return d
    for i, a in enumerate(S):
        for b in S[i+1:]:
            if (k := funde(cx(a), cx(b))) > -.015: erros += 1; print('CHOCAM', a['p'], (a['x'], a['y']), b['p'], (b['x'], b['y']), round(k, 2))
        for s, t in segs:
            l = math.hypot(t[0]-s[0], t[1]-s[1]); n = (-(t[1]-s[1])/l*.22, (t[0]-s[0])/l*.22); q = [(s[0]-n[0], s[1]-n[1]), (t[0]-n[0], t[1]-n[1]), (t[0]+n[0], t[1]+n[1]), (s[0]+n[0], s[1]+n[1])]
            if funde(cx(a), q) > 0: erros += 1; print('NA PAREDE', a['p'], (a['x'], a['y']), s, t)
        if not dentro((a['x'], a['y'])): erros += 1; print('FORA', a['p'], a['x'], a['y'])
    G = .25; X0, Y0, X1, Y1 = min(p[0] for p in F), min(p[1] for p in F), max(p[0] for p in F), max(p[1] for p in F); nx, ny = int((X1-X0)/G)+1, int((Y1-Y0)/G)+1; xy = lambda i, j: (X0+i*G, Y0+j*G)
    D = {}; solid = [(o, inf(o['p'], o['v'])['cx'], math.cos(o['r']), math.sin(o['r'])) for o in S if cl(o) != 'esconde']
    for i in range(nx):
        for j in range(ny):
            p = xy(i, j)
            if not dentro(p): continue
            d = 9 if any(abs((p[0]-o['x'])*math.cos(o['r'])+(p[1]-o['y'])*math.sin(o['r'])) < .7 and abs(-(p[0]-o['x'])*math.sin(o['r'])+(p[1]-o['y'])*math.cos(o['r'])) < .9 for o in port) else min(dseg(p, *s) for s in segs) - .2
            for o, f, C, Q in solid:
                dx, dy = p[0]-o['x'], p[1]-o['y']
                if abs(dx) > 5 or abs(dy) > 5: continue
                u, v = dx*C+dy*Q, -dx*Q+dy*C; d = min(d, math.hypot(max(f[0]-u, 0, u-f[2]), max(f[1]-v, 0, v-f[3])))
            D[i, j] = d
    viz = ((1, 0), (-1, 0), (0, 1), (0, -1))
    def grupos(L):
        vis, gr = set(), []
        for s in L:
            if s in vis: continue
            f = [s]; vis.add(s); g = []
            while f:
                a = f.pop(); g.append(a)
                for d in viz:
                    b = (a[0]+d[0], a[1]+d[1])
                    if b in L and b not in vis: vis.add(b); f.append(b)
            gr.append(g)
        return sorted(gr, key=len, reverse=True)
    for r in (.3, .6): g = grupos({k for k, d in D.items() if d >= r}); print(f'com raio {r}: {len(g)} zonas ligadas;', [(round(len(q)*G*G, 1), xy(*q[0])) for q in g[1:5]])
    L = set(grupos({k for k, d in D.items() if d >= .3})[0]); esc = [o for o in S if cl(o) == 'esconde']; dist = {}; f = collections.deque()
    for o in esc:
        for k in L:
            if math.hypot(xy(*k)[0]-o['x'], xy(*k)[1]-o['y']) < .8 and k not in dist: dist[k] = 0; f.append(k)
    while f:
        a = f.popleft()
        for d in viz:
            b = (a[0]+d[0], a[1]+d[1])
            if b in L and b not in dist: dist[b] = dist[a] + G; f.append(b)
    print('pior sítio até um esconderijo:', max((v, xy(*k)) for k, v in dist.items()), ' média:', round(sum(dist.values())/len(dist), 1)); tot = 0
    for n, (a, b, d, e) in zonas.items():
        Z = {k for k in D if a <= xy(*k)[0] <= d and b <= xy(*k)[1] <= e}; borda = {k for k in Z if D[k] >= .45 and any((k[0]+u, k[1]+v) in D and (k[0]+u, k[1]+v) not in Z and D[k[0]+u, k[1]+v] >= .45 for u, v in viz)}; m = max(Z, key=lambda k: D[k]); liv = sum(D[k] >= .3 for k in Z)/len(Z); ds = [dist[k] for k in Z if k in dist]
        gb = [g for g in grupos({(k[0]+u, k[1]+v) for k in borda for u in (-1, 0, 1) for v in (-1, 0, 1)}) if len(g) > 12]; print(f"{n:12} saídas {len(gb)}  esconderijos {sum(a <= o['x'] <= d and b <= o['y'] <= e for o in esc)}  livre {liv:.0%}  maior largo {2*D[m]:.1f} em ({xy(*m)[0]:.0f},{xy(*m)[1]:.0f})  até esconder {sum(ds)/len(ds):.1f}/{max(ds):.0f}")
    rg = random.Random(1); vi = []; K = sorted(L)
    for _ in range(220):
        p = xy(*rg.choice(K)); a = rg.random()*6.283; t = 0
        while t < 60:
            t += .25; q = (round((p[0]+t*math.cos(a)-X0)/G), round((p[1]+t*math.sin(a)-Y0)/G))
            if D.get(q, 0) < .05: break
        vi.append(t)
    vi.sort(); print('até onde se vê: metade das vezes', vi[110], ' 9 em 10', vi[198], ' máximo', vi[-1])
    print(len(P), 'peças;', erros, 'erros;', sum(inf(o['p'], o['v'])['op'] + inf(o['p'], o['v'])['vd'] for o in P) // 3000, 'mil triângulos;', len(esc), 'esconderijos; por usar:', [i for i in IND if i not in {o['p'] for o in P}])
