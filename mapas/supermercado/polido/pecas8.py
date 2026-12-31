# Aba "Nova" do editor (31/12/2026, pedido do Jorge): oito esconderijos e oito itens. A frente é y negativo.
from pecas import *
from pecas2 import *
from pecas3 import *
from pecas6 import folhagem
from pecas7 import casaco
ALEGRES = ('#e8433a', '#ffc629', '#2f86e5', '#4fb35a', '#f58a2c', '#ef6fa0')
def anel(q, R, r, p, m, rot=(0, 0, 0), n=32, k=12): q.torno([(R + r * math.cos(a), r * math.sin(a)) for a in [i / k * 2 * pi for i in [*range(k), 0]]], p, m, rot, n)
def estrela(q, p, R, m, esp=.1):  # estrela de cinco pontas, de frente
    b = bmesh.new(); A = [(R * (1 if i % 2 == 0 else .48) * math.sin(i * pi / 5), R * (1 if i % 2 == 0 else .48) * math.cos(i * pi / 5)) for i in range(10)]; c = [b.verts.new((0, s * esp, 0)) for s in (-1, 1)]; v = [b.verts.new((x, 0, z)) for x, z in A]
    for i in range(10): j = (i + 1) % 10; b.faces.new([c[0], v[i], v[j]]); b.faces.new([c[1], v[j], v[i]])
    bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); q._j(b, m, Matrix.Translation(p))
# ---- esconderijos ----
def piscina_bolas():  # piscina de bolas com arcos insufláveis: entra-se por entre as bolas
    q = P(); rg = random.Random(4); R = 1.42; n = 12
    for z, d in ((.2, 0), (.54, .5)):
        for i in range(n):
            a = (i + d) * 2 * pi / n; q.tubo([(R * math.cos(a + t * 2 * pi / n), R * math.sin(a + t * 2 * pi / n), z) for t in (-.5, -.45, -.25, 0, .25, .45, .5)], .2, mat(('#2f86e5', '#fff6ea', '#ffc629')[i % 3], .3), n=12, raio=lambda t: .86 + .14 * math.sin(t * pi) ** .4)
    f = lambda r: .68 + .5 * math.cos(min(1, r / 1.3) * pi / 2); q.torno([(1.32, .5)] + [(r, f(r) - .08) for r in (1.25, 1, .75, .5, .25)] + [(0, 1.1)], (0, 0, 0), mat('#d7663a', .6), n=22)
    for i in range(72): r = 1.24 * math.sqrt((i + .5) / 72); a = i * 2.39996; q.bola(.165, (r * math.cos(a), r * math.sin(a), f(r) + rg.uniform(-.03, .05)), mat(ALEGRES[(i * 5 + i // 7) % 6], .3), n=12)
    for k, (x, c) in enumerate(((-.62, '#e8433a'), (.62, '#4fb35a'))): q.tubo([(x, 1.42 * math.cos(t), .6 + 1.3 * math.sin(t)) for t in [i / 16 * pi for i in range(17)]], .13, mat(c, .3), n=10)
    q.tubo([(-.62, 0, 1.9), (0, 0, 1.96), (.62, 0, 1.9)], .11, mat('#ffc629', .3), n=10); return [q.ob()]
def casinha():  # casinha de brincar de plástico, com porta, janelas e chaminé
    q = P(); w, r, r2, v, az, am = mat('#ffe3a1', .45), mat('#e8433a', .4), mat('#c9332c', .45), mat('#4fb35a', .4), mat('#2f86e5', .4), mat('#ffc629', .4); X, Y, H = 1.15, .92, 1.36; T = .62; jan = mat('#a9e4ff', .1)
    q.caixa((2 * X + .3, 2 * Y + .3, .07), (0, 0, .035), v, .03); q.caixa((2 * X, .1, H), (0, Y - .05, H / 2 + .04), w, .03); [q.caixa((.1, 2 * Y, H), (s * (X - .05), 0, H / 2 + .04), w, .03) for s in (-1, 1)]
    q.caixa((.5, .1, H), (-X + .25, -Y + .05, H / 2 + .04), w, .03); q.caixa((.86, .1, H), (X - .43, -Y + .05, H / 2 + .04), w, .03); q.caixa((2 * X, .1, .22), (0, -Y + .05, H - .05), w, .03)
    q.tubo([(-.66, -Y - .02, .06), (-.66, -Y - .02, 1.12), (-.56, -Y - .02, 1.22), (.2, -Y - .02, 1.22), (.3, -Y - .02, 1.12), (.3, -Y - .02, .06)], .06, az, n=8)
    q.caixa((.78, .07, 1.08), (-.9, -Y - .36, .6), az, .05, (0, 0, 1.25)); q.bola(.06, (-.72, -Y - .62, .6), am, n=10)  # porta aberta
    def janela(x, y, rz, l=.5):
        c, s = math.cos(rz), math.sin(rz); L = lambda a, b, h: (x + c * a - s * b, y + s * a + c * b, h); q.caixa((l, .05, .46), L(0, 0, .86), jan, .02, (0, 0, rz)); [q.caixa((.06, .09, .56), L(k * l / 2, 0, .86), az, .02, (0, 0, rz)) for k in (-1, 0, 1)]; [q.caixa((l + .075, .1, .06), L(0, 0, .86 + k * .256), az, .02, (0, 0, rz)) for k in (-1, 0, 1)]
        q.caixa((l + .16, .2, .16), L(0, -.12, .5), r, .04, (0, 0, rz))
        for i in range(4): a = L((i - 1.5) * .15, -.13, .64); q.bola(.075, a, mat(('#ffffff', '#ffc629', '#ef6fa0', '#ffffff')[i], .5), n=8)
    janela(.72, -Y - .02, 0); janela(X + .0, 0, pi / 2, .7); janela(-X - .0, 0, -pi / 2, .7)
    a = math.atan2(T, Y + .12); S = math.hypot(T, Y + .12)
    for s in (-1, 1):
        for k in range(4): t = (k + .5) / 4; q.caixa((2 * X + .3, S / 4 + .07, .09), (0, s * (Y + .12) * (1 - t), H + .02 + T * t + .04), (r, r2)[k % 2], .035, (-s * a - s * .07, 0, 0))
    q.tubo([(-X - .17, 0, H + T + .08), (X + .17, 0, H + T + .08)], .07, am, n=10)
    b = bmesh.new()  # empenas
    for s in (-1, 1):
        t = b.faces.new([b.verts.new((s * (X - .01), y, z)) for y, z in ((-Y, H - .05), (Y, H - .05), (Y, H + .07), (0, H + T + .03), (-Y, H + .07))]); t.normal_update()
        if t.normal.x * s < 0: t.normal_flip()
    g0 = P(); g0._j(b, w, Matrix()); [q.cil(.15, .05, (s * (X - .02) - (.0 if s > 0 else .05), 0, H + .2), jan, (0, pi / 2, 0), .01, 16) for s in (-1, 1)]
    q.caixa((.28, .28, .52), (.72, .38, H + .46), am, .04); q.caixa((.36, .36, .1), (.72, .38, H + .72), r, .03); return [q.ob(), g0.ob(pesa=False)]
def guarda_fatos():  # roupeiro aberto, cheio de casacos: entra-se pela frente
    q = P(); m, n, a = madeira('#c98546'), madeira('#a5642f'), mat(AMAR, .35); X, Y, H = 1.12, .62, 1.86
    q.caixa((2 * X, .08, H), (0, Y - .04, H / 2), n, .02); [q.caixa((.1, 2 * Y, H), (s * (X - .05), 0, H / 2), m, .03) for s in (-1, 1)]; q.caixa((2 * X + .14, 2 * Y + .14, .14), (0, 0, H + .05), m, .05); q.caixa((2 * X + .06, 2 * Y + .06, .14), (0, 0, .07), n, .04)
    q.torno([(0, 0), (.62, 0), (.6, .06), (0, .09)], (0, -Y - .02, H + .06), m, (pi / 2, 0, 0), 28, (1.15, .32, 1)); q.bola(.08, (0, -Y - .1, H + .13), a, n=12)
    for s in (-1, 1):  # portas abertas, com espelho por dentro
        x, y, g = s * (X + .3), -Y - .42, -s * 1.02; q.caixa((1.02, .08, H - .2), (x, y, H / 2 + .02), m, .03, (0, 0, g)); c, d = math.cos(g), math.sin(g)
        for k, z in ((-1, .55), (-1, 1.32), (1, .55), (1, 1.32)): q.caixa((.72, .025, .6), (x - d * k * .045, y + c * k * .045, z), n if k < 0 else mat('#cfeaf7', .08), .02, (0, 0, g))
        q.bola(.05, (x + c * -s * -.4, y + d * -s * -.4 - .06, .95), a, n=10)
    q.tubo([(-X + .06, .06, 1.7), (X - .06, .06, 1.7)], .035, inox(), n=8); [casaco(q, -.84 + i * .24, .08, 1.6, QUENTES_[i % 8], 1.4, .05 * (-1) ** i, .16, .42, i % 2) for i in range(8)]
    for i, (x, c, w) in enumerate(((-.55, '#2f86c9', .7), (.42, '#d8473c', .86))): q.caixa((w, .5, .3), (x, .05, H + .27), mat(c, .7), .08); [q.caixa((.07, .52, .32), (x + k * w * .28, .05, H + .27), mat('#8a5529', .6), .02) for k in (-1, 1)]
    return [q.ob()]
QUENTES_ = ['#d8473c', '#2f86c9', '#efb02e', '#5f9f45', '#7a57c2', '#f3e3c8', '#d9678f', '#e07f2e']
def tapetes():  # tapetes pendurados em três filas: atravessa-se por entre eles
    q = P(); m = inox(); L = 2.7; C = (('#b8322f', '#f3dfb8', '#27406e'), ('#2a6f78', '#f6e3b0', '#d9793a'), ('#7b3f7e', '#f2d6c0', '#e0a93a'), ('#cf7a2c', '#fbeccb', '#8c2f2f'), ('#2f5a9c', '#f3ead6', '#c9433a'), ('#4f7d3a', '#f6e9c4', '#b5522c'))
    for s in (-1, 1): q.caixa((.13, 1.75, .09), (s * L / 2, 0, .05), mat(ESC), .035); [q.cil(.045, 1.9, (s * L / 2, y, .04), m, n=10) for y in (-.6, .6)]; q.tubo([(s * L / 2, -.68, 1.94), (s * L / 2, .68, 1.94)], .04, m, n=8)
    def pano(x, y, w, k, fase):
        a, b, c = C[k]; z = lambda v: 1.9 - v * 1.74
        f = lambda u, v, d: V3((x + (u - .5) * w, y + math.copysign(.05 + .05 * v + .035 * math.sin(u * 11 + fase) * v, d) + d * .02, z(v)))
        for d in (-1, 1):
            q.grelha(lambda u, v: f(u, v, d), 12, 8, mat(a, .95))
            q.grelha(lambda u, v: f(.08 + .84 * u, .06 + .88 * v, d) + V3((0, d * .012, 0)), 12, 8, mat(b, .95)); q.grelha(lambda u, v: f(.15 + .7 * u, .11 + .78 * v, d) + V3((0, d * .024, 0)), 12, 8, mat(a, .95))
            for j in range(3): cz = .27 + j * .235; q.grelha(lambda u, v: f(.5 + (u - .5) * .56 * (1 - abs(2 * v - 1)), cz + (v - .5) * .2, d) + V3((0, d * .04, 0)), 4, 6, mat((b, c, b)[j], .95)); q.grelha(lambda u, v: f(.5 + (u - .5) * .28 * (1 - abs(2 * v - 1)), cz + (v - .5) * .1, d) + V3((0, d * .055, 0)), 2, 4, mat((c, b, c)[j], .95))
        q.tubo([(x - w / 2, y, 1.94), (x + w / 2, y, 1.94)], .075, mat(a, .95), n=8); [q.caixa((.035, .13, .11), (x - w / 2 + .06 + i * (w - .12) / 9, y, .11), mat(b, .95), .01) for i in range(10)]
    for y in (-.6, 0, .6): q.tubo([(-L / 2, y, 1.94), (L / 2, y, 1.94)], .035, m, n=8)
    for i, (x, y, w, k) in enumerate(((-.68, -.6, 1.2, 0), (.66, -.6, 1.22, 1), (0, 0, 1.5, 3), (-1.02, 0, .46, 5), (1.02, 0, .46, 4), (-.66, .6, 1.24, 2), (.68, .6, 1.2, 4))): pano(x, y, w, k, i * 1.3)
    return [q.ob(pesa=False)]
def barraca_praia(cor='#2f7de0'):  # barraca de praia às riscas, com as cortinas atadas à frente
    q = P(); c, w, p = mat(cor, .85), mat('#fff8ea', .85), madeira('#e0b070'); W, H, T = .98, 1.5, .55; n = 8
    [q.cil(.045, H - .03, (x * W, y * W, 0), p, n=10) for x in (-1, 1) for y in (-1, 1)]; q.caixa((2 * W - .06, 2 * W - .06, .03), (0, 0, .02), mat('#f0d9a0', .95), .01)
    A = [(-W, W), (W, W), (W, -W), (-W, -W)]
    def tira(a, b, i, k, f):  # duas folhas, uma virada para fora e outra para dentro
        for d in (1, -1):
            g = bmesh.new(); V = [[g.verts.new(f((i + u / 2) / k, v / 5, a, b) - (V3((0, 0, .02)) if f is teto else V3((a[0] + b[0], a[1] + b[1], 0)).normalized() * .02) * (d < 0)) for v in range(6)] for u in range(3)]
            for u in range(2):
                for v in range(5):
                    t = g.faces.new([V[u][v], V[u + 1][v], V[u + 1][v + 1], V[u][v + 1]] if f is not teto or v else [V[u][0], V[u + 1][1], V[u][1]]); t.normal_update()
                    if t.normal.dot(V3((a[0] + b[0], a[1] + b[1], 2 if f is teto else 0))) * d < 0: t.normal_flip()
            q._j(g, c if i % 2 else w, Matrix())
    lado = lambda t, v, a, b: V3((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0)) * (1 + .05 * math.sin(v * pi) + .012 * math.sin(t * 40)) + V3((0, 0, H - v * (H - .04)))
    teto = lambda t, v, a, b: (V3((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0)) * 1.1 * v + V3((0, 0, H + .02 + T * (1 - v) ** 1.25)))
    aba = lambda t, v, a, b: V3((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0)) * (1.1 + .03 * v) + V3((0, 0, H + .03 - v * (.13 + .09 * abs(math.sin(t * n * pi)))))
    for a, b in ((A[3], A[0]), (A[0], A[1]), (A[1], A[2])): [tira(a, b, i, n, lado) for i in range(n)]
    for i in range(4): [(tira(A[i], A[(i + 1) % 4], k, n, teto), tira(A[i], A[(i + 1) % 4], k, n, aba)) for k in range(n)]
    for s in (-1, 1):  # cortinas apanhadas
        for k in range(3): q.tubo([(s * (W - .03 - k * .1), -W, H - .02), (s * (W - .02 - k * .055), -W - .02, 1.0), (s * (W - .03 - k * .03), -W - .02, .72), (s * (W - .02 - k * .07), -W - .02, .1)], .075, (c, w)[k % 2], n=8)
        anel(q, .1, .03, (s * (W - .06), -W - .02, .74), mat('#ffc629', .6), n=12, k=6)
    q.bola(.09, (0, 0, H + T + .05), mat('#ffc629', .4), n=14); q.cil(.03, .1, (0, 0, H + T - .04), p, n=8)
    q.bola(.21, (W + .3, -W + .1, .21), w, n=20); [q.bola(.214, (W + .3, -W + .1, .21), mat(k, .3), (.42, 1.0, 1.0), (0, 0, g), 16) for k, g in ((cor, .4), ('#e8433a', 1.5))]
    return [q.ob(pesa=False)]
def urso(q, x, y, z, e, m, m2, laco):  # urso de peluche sentado
    L = lambda a, b, c: (x + a * e, y + b * e, z + c * e); pr = mat('#2a1a22', .25)
    q.bola(.5 * e, L(0, 0, .5), m, (1, .9, 1.05), n=22); q.bola(.36 * e, L(0, -.2, .48), m2, (.95, .75, 1), n=18); q.bola(.43 * e, L(0, -.04, 1.24), m, (1.1, .95, .95), n=22); q.bola(.2 * e, L(0, -.38, 1.14), m2, (1.1, .75, .8), n=16); q.bola(.065 * e, L(0, -.53, 1.21), pr, (1.3, .8, .9), n=10)
    q.tubo([L(-.09, -.525, 1.08), L(-.04, -.535, 1.05), L(0, -.53, 1.09), L(.04, -.535, 1.05), L(.09, -.525, 1.08)], .014 * e, pr, n=5)
    for s in (-1, 1):
        q.bola(.16 * e, L(s * .35, 0, 1.6), m, (1, .6, 1), n=14); q.bola(.1 * e, L(s * .35, -.07, 1.6), m2, (1, .5, 1), n=10); q.bola(.045 * e, L(s * .17, -.4, 1.32), pr, n=10)
        q.tubo([L(s * .42, -.05, .82), L(s * .6, -.25, .62), L(s * .52, -.48, .5)], .15 * e, m, n=12, raio=lambda t: .85 + .3 * t); q.bola(.17 * e, L(s * .52, -.5, .49), m, n=12)
        q.tubo([L(s * .3, -.2, .2), L(s * .42, -.55, .19), L(s * .46, -.72, .22)], .19 * e, m, n=12); q.bola(.21 * e, L(s * .46, -.78, .25), m, (1, .75, 1.1), n=14); q.bola(.13 * e, L(s * .46, -.92, .26), m2, (1, .3, 1.1), n=12)
        q.bola(.15 * e, L(s * .16, -.4, .87), laco, (1.2, .55, .85), (0, s * .3, 0), 12)
    q.bola(.07 * e, L(0, -.45, .87), laco, n=10)
def monte_peluches():  # monte de peluches com um urso enorme em cima: mergulha-se lá para dentro
    q = P(); rg = random.Random(7); q.torno([(0, .8), (.55, .72), (1.0, .42), (1.22, 0)][::-1], (0, 0, 0), mat('#e7bfa0', .95), n=20); K = ('#8fd0f5', '#ffd86b', '#ff9fbe', '#b7e08a', '#c9a6f0', '#f2efe6', '#e0a066')
    def bicho(x, y, z, r, c, t, g):
        m = mat(c, .95); X, Y = math.cos(g), math.sin(g); L = lambda a, b, h: (x + (-Y * a + X * b) * r, y + (X * a + Y * b) * r, z + h * r); pr = mat('#2a1a22', .25); q.bola(r, L(0, 0, 0), m, (1, 1, .92), n=12); q.bola(r * .42, L(0, .8, -.15), mat('#fff4e2', .9), n=10); q.bola(r * .13, L(0, 1.2, -.05), pr, n=6)
        for s in (-1, 1):
            q.bola(r * .13, L(s * .38, .86, .3), pr, n=6)
            if t == 0: q.bola(r * .36, L(s * .66, 0, .8), m, n=10)
            elif t == 1: q.bola(r * .3, L(s * .38, -.1, 1.35), m, (.75, .75, 2.1), n=10)
            else: q.bola(r * .4, L(s * 1.0, .1, .1), m, (.8, .8, 1.5), n=10)
    for i in range(13): a = i * 2 * pi / 13 + .1; bicho(1.12 * math.cos(a), 1.12 * math.sin(a), .25, .27, K[i % 7], i % 3, a)
    for i in range(10): a = i * 2 * pi / 10 + .3; bicho(.88 * math.cos(a), .88 * math.sin(a), .66, .26, K[(i * 3 + 1) % 7], (i + 1) % 3, a)
    for i in range(6): a = i * 2 * pi / 6 + .5; bicho(.62 * math.cos(a), .62 * math.sin(a) + .1, .97, .2, K[(i * 2 + 3) % 7], i % 3, a)
    urso(q, 0, .12, .68, .86, mat('#b98352', .95), mat('#f0d3a4', .95), mat('#e8433a', .6)); return [q.ob()]
def lavandaria():  # máquina de lavar de self-service, enorme: entra-se pela porta redonda
    q = P(); w, az, e, i, esp = mat('#f4f7fc', .3), mat('#2f86e5', .35), mat(ESC, .5), inox(), mat('#ffffff', .25); X, Y, H = 1.1, .85, 1.86; R, z = .72, .82
    q.caixa((.12, 2 * Y, H), (-X + .06, 0, H / 2), w, .05); q.caixa((.12, 2 * Y, H), (X - .06, 0, H / 2), w, .05); q.caixa((2 * X, .12, H), (0, Y - .06, H / 2), w, .05); q.caixa((2 * X, 2 * Y, .12), (0, 0, H - .06), w, .05); q.caixa((2 * X + .04, 2 * Y + .04, .1), (0, 0, .05), az, .03)
    b = bmesh.new(); n = 32  # frente com o buraco redondo
    A = [(R * math.cos(k / n * 2 * pi), z + R * math.sin(k / n * 2 * pi)) for k in range(n)]
    def fora(x, y): t = min((X - .02) / abs(x) if abs(x) > 1e-6 else 9, ((H - .02 - z) if y > 0 else z - .06) / abs(y) if abs(y) > 1e-6 else 9); return x * t, z + y * t
    F = [fora(x, y - z) for x, y in A]; ys = -Y - .008; an = []
    for t in (0, .13, .87, 1): an.append([b.verts.new((x + (p[0] - x) * u, ys, y + (p[1] - y) * u)) for (x, y), p in zip(A, F) for d in [math.dist((x, y), p)] for u in [t if t in (0, 1) else (min(.16 / d, .4) if t < .5 else max(1 - .1 / d, .6))]])
    for a, f in zip(an, an[1:]): [b.faces.new([a[k], f[k], f[(k + 1) % n], a[(k + 1) % n]]) for k in range(n)]
    for sx in (-1, 1):
        for zz in (.06, H - .02): v = b.verts.new((sx * (X - .02), ys, zz)); c = sorted(an[-1], key=lambda o: (o.co - v.co).length)[:2]; b.faces.new([v] + c)
    for t in b.faces:
        t.normal_update()
        if t.normal.y > 0: t.normal_flip()
    q._j(b, w, Matrix())
    anel(q, R, .09, (0, -Y - .02, z), i, (pi / 2, 0, 0), 36); L = 2 * Y - .26; g0 = P(); g0.grelha(lambda u, v: V3((R * math.cos(u * 2 * pi), -Y + .04 + v * L, z + R * math.sin(u * 2 * pi))), 36, 4, mat('#aeb8c8', .5)); bmesh.ops.reverse_faces(g0.bm, faces=g0.bm.faces[:]); q.cil(R + .03, .04, (0, -Y + .08 + L, z), mat('#8d98ac', .5), (pi / 2, 0, 0), n=30)
    for k in range(3): g = k * 2 * pi / 3 + .5; q.tubo([(R * .93 * math.cos(g), -Y + .15, z + R * .93 * math.sin(g)), (R * .93 * math.cos(g), Y - .25, z + R * .93 * math.sin(g))], .07, az, n=8)
    g = .62; cx, cy = -R - .12 - .66 * math.cos(g), -Y - .12 - .66 * math.sin(g); anel(q, .6, .09, (cx, cy, z), az, (pi / 2, 0, g), 32); q.torno([(0, .1), (.35, .08), (.55, 0), (.55, -.03), (0, -.03)], (cx, cy, z), mat('#bfe6ff', .08), (pi / 2, 0, g), 28); q.caixa((.16, .1, .3), (-R - .1, -Y - .1, z), i, .03)  # porta aberta para a esquerda
    q.caixa((2 * X - .1, .06, .26), (0, -Y - .02, H - .16), az, .02); q.caixa((.6, .03, .15), (-.62, -Y - .035, H - .16), mat('#9df0ff', .2, 1), .02); [q.cil(.075, .05, (.2 + k * .24, -Y - .01, H - .16), mat(('#ffc629', '#ffffff', '#6ddc5a')[k], .4), (pi / 2, 0, 0), .01, 16) for k in range(3)]
    for k, (x, y, r) in enumerate(((-.5, -.78, .2), (-.24, -.9, .24), (.08, -.86, .2), (.36, -.92, .26), (.62, -.8, .17), (.05, -1.12, .17), (-.42, -1.1, .15), (.5, -1.18, .14), (.3, -.7, .22))): q.bola(r, (x, y, .1 + r * .6), esp, n=14)
    q.torno([(0, 0), (.2, 0), (.23, .04), (.23, .36), (.15, .5), (.09, .56), (0, .56)], (.68, .3, H), mat('#ff8a2c', .3), n=20, esc=(1, .7, .62)); q.cil(.1, .1, (.68, .3, H + .33), mat('#fff6ea', .4), n=16)
    for k, (x, y, c) in enumerate(((-.7, .3, '#ef6fa0'), (-.35, .32, '#5fc4b8'), (-.05, .28, '#ffd86b'))): [q.caixa((.32, .42, .1), (x, y, H + .05 + j * .1), mat(c if j % 2 else '#fff6ea', .9), .045) for j in range(3 if k != 1 else 2)]
    return [q.ob(), g0.ob(pesa=False)]
def arvore_natal():  # árvore de Natal enorme com presentes à volta: fica-se debaixo dos ramos
    q = P(); rg = random.Random(12); q.cil(.16, .5, (0, 0, 0), madeira('#7a4a2a'), n=12); esc = mat('#1d5a34', .85); N = ((.14, 1.12, .72), (.58, .9, .7), (1.0, .66, .62), (1.38, .42, .6))
    for z, R, h in N:
        q.torno([(0, .06), (R * .8, 0), (R, .03), (R * .55, h * .5), (.05, h), (0, h)], (0, 0, z), esc, n=22); n = int(R * 62)
        for i in range(n):
            t = (i % 4) / 4 + .04; a = i * 2.39996; r = R * (1.0 - .72 * t); folha(q, (r * .86 * math.cos(a), r * .86 * math.sin(a), z + .06 + h * t * .85), a + rg.uniform(-.3, .3), -.12 + rg.uniform(-.15, .2), rg.uniform(.24, .32), .1, mat(('#2f8f4a', '#3fa95a', '#25793f', '#56bd66')[(i + i // 4) % 4], .7), .8)
        k = int(R * 9)
        for i in range(k): a = i * 2 * pi / k + z * 2; q.bola(.085, (R * 1.0 * math.cos(a), R * 1.0 * math.sin(a), z + .06), mat(('#e8433a', '#ffc629', '#3fa7e0', '#ffffff')[i % 4], .15), n=12)
        q.tubo([(R * .72 * math.cos(a) * (1 + .02), R * .72 * math.sin(a), z + h * .36 + .04 * math.sin(a * 3)) for a in [j / 30 * 2 * pi for j in range(30)]], .034, mat('#ffd75a', .3, .5), True, 6)
    estrela(q, (0, 0, 2.02), .22, mat('#ffd23f', .3, .8), .08)
    for x, y, w, h, c, f, g in ((-.95, -.86, .5, .4, '#e8433a', '#fff6ea', .3), (-.38, -1.16, .42, .5, '#2f86e5', '#ffc629', -.2), (.42, -1.12, .56, .34, '#ffc629', '#e8433a', .15), (1.0, -.72, .44, .46, '#8b5fd8', '#fff6ea', -.4), (1.18, .3, .46, .36, '#4fb35a', '#ffd23f', .2), (-1.2, .1, .42, .44, '#ef6fa0', '#fff6ea', 0)):
        q.caixa((w, w, h), (x, y, h / 2), mat(c, .5), .03, (0, 0, g)); q.caixa((w + .02, .09, h + .02), (x, y, h / 2), mat(f, .4), .01, (0, 0, g)); q.caixa((.09, w + .02, h + .02), (x, y, h / 2), mat(f, .4), .01, (0, 0, g)); [q.bola(.085, (x + s * .08 * math.cos(g), y + s * .08 * math.sin(g), h + .05), mat(f, .4), (1.2, .7, .7), (0, 0, g), 10) for s in (-1, 1)]
    return [q.ob(pesa=False)]
# ---- itens ----
def televisoes():  # parede de televisões ligadas, dos dois lados
    q = P(); e, d, m = mat('#1f1b33', .35), mat(ESC, .5), mat('#fff6ea', .45); L = 3.0; q.caixa((L + .2, .74, .36), (0, 0, .18), m, .06); q.caixa((L + .22, .76, .08), (0, 0, .05), mat(AZUL, .4), .02); q.caixa((L, .2, 1.5), (0, 0, 1.1), d, .04); q.caixa((L + .14, .36, .12), (0, 0, 1.88), mat(AZUL, .4), .05)
    K = [('#4fc3f7', '#fff3a8', '#3fa45b'), ('#ff8a5c', '#ffe169', '#7a3f98'), ('#1f3f8f', '#ffffff', '#2f6fd0'), ('#8fe0f0', '#ffffff', '#5fb53a'), ('#ffb6c9', '#e8433a', '#fff3d9'), ('#2aa3b8', '#ff9f43', '#0f5f78')]
    for s in (-1, 1):
        for i in range(3):
            for j in range(2):
                x, z = (i - 1) * .98, .76 + j * .72; a, b, c = K[(i + j * 3 + (s > 0) * 2) % 6]; y = s * .14; q.caixa((.93, .1, .64), (x, y, z), e, .03); B = lambda k, br=.55: mat(k, .3, br); Y = y + s * .052; q.caixa((.85, .012, .54), (x, Y, z), B(a), .004); t = (i + j * 3 + (s > 0) * 2) % 6
                if t == 3: [q.torno([(0, 0), (r, 0), (0, .02)], (x, Y + s * k * .004, z), B(h), (-s * pi / 2, 0, 0), 22) for k, (r, h) in enumerate(((.24, '#e8433a'), (.17, '#ffffff'), (.1, '#ffc629')))]
                elif t == 0: q.torno([(0, 0), (.09, 0), (0, .012)], (x + .22, Y, z + .13), B(b), (-s * pi / 2, 0, 0), 16); [q.torno([(0, 0), (r, 0), (0, .014)], (x + o, Y, z - .27), B(c), (-s * pi / 2, 0, 0), 3) for r, o in ()]; [q.caixa((w, .016, h), (x + o, Y, z - .27 + h / 2), B(c), .004) for w, h, o in ((.85, .14, 0), (.4, .22, -.18), (.22, .29, -.2))]
                elif t == 1: [q.caixa((.1, .016, h), (x - .3 + k * .15, Y, z - .24 + h / 2), B((b, c)[k % 2]), .004) for k, h in enumerate((.2, .34, .26, .42, .3))]
                elif t == 2: q.caixa((.85, .016, .2), (x, Y, z - .17), B('#3fa45b'), .004); q.torno([(0, 0), (.1, 0), (0, .02)], (x, Y, z - .05), B(b), (-s * pi / 2, 0, 0), 16); q.caixa((.3, .016, .03), (x + .2, Y, z + .17), B(b), .004)
                elif t == 4: [q.torno([(0, 0), (.13, 0), (0, .02)], (x + k * .1, Y, z + .05), B(b), (-s * pi / 2, 0, 0), 18) for k in (-1, 1)]; q.caixa((.215, .018, .215), (x, Y, z - .03), B(b), .004, (0, pi / 4, 0))
                else: q.torno([(0, 0), (.2, 0), (0, .02)], (x - .04, Y, z), B(b), (-s * pi / 2, 0, 0), 20, (1.2, .75, 1)); q.caixa((.17, .018, .17), (x + .24, Y, z), B(b), .004, (0, pi / 4, 0)); q.torno([(0, 0), (.03, 0), (0, .03)], (x - .16, Y + s * .008, z + .04), B(c), (-s * pi / 2, 0, 0), 10)
    for x, c in ((-1.15, '#ffc629'), (.1, '#e8433a'), (1.2, '#4fb35a')): q.caixa((.5, .22, .16), (x, -.24, .42), mat('#2a2540', .4), .03); [q.cil(.06, .03, (x + k * .14, -.33, .42), mat(c, .4), (pi / 2, 0, 0), .006, 14) for k in (-1, 1)]
    return [q.ob()]
def fonte_chocolate():  # fonte de chocolate de três andares, com morangos à volta
    q = P(); c, c2, i, w = mat('#6b3418', .12), mat('#8a4a24', .12), inox(), mat('#fff6ea', .4); q.cil(1.12, .5, (0, 0, 0), w, n=40, b=.06); q.torno([(1.13, .1), (1.17, .13), (1.17, .22), (1.13, .25)], (0, 0, 0), mat('#ef6fa0', .4), n=40); q.torno([(.98, .48), (1.15, .48), (1.18, .56), (1.12, .62), (.98, .58), (.98, .48)], (0, 0, 0), i, n=40); q.cil(1.0, .06, (0, 0, .5), c, n=36)
    q.cil(.12, 1.3, (0, 0, .5), i, n=16)
    for z, R, z0 in ((1.0, .74, .55), (1.42, .5, 1.05), (1.76, .3, 1.46)):
        q.torno([(0, .1), (R * .5, .1), (R * .92, .06), (R, 0), (R * .96, -.05), (R * .3, -.12), (0, -.12)][::-1], (0, 0, z), c, n=32)
        q.grelha(lambda u, v: V3(((R - .03 - .05 * v + .028 * math.sin(u * 2 * pi * 11)) * math.cos(u * 2 * pi), (R - .03 - .05 * v + .028 * math.sin(u * 2 * pi * 11)) * math.sin(u * 2 * pi), z - .02 - v * (z - z0))), 80, 4, c2)
    q.torno([(.12, 0), (.13, .08), (.08, .18), (0, .22)], (0, 0, 1.82), c, n=18)
    def morango(x, y, z, t, choc): q.torno([(0, -.13), (.05, -.11), (.1, -.02), (.115, .05), (.08, .1), (0, .11)], (x, y, z), mat('#e5312f', .3), (t, 0, x * 3), 12); q.torno([(0, .1), (.11, .09), (.03, .14), (0, .15)], (x, y, z), mat('#4fae3d', .6), (t, 0, x * 3), 6); choc and q.bola(.105, (x, y, z - .06), c, (1.02, 1.02, .85), n=10)
    for k in range(16): a = k * 2 * pi / 16; morango(1.0 * math.cos(a), 1.0 * math.sin(a), .72, .3 * (-1) ** k, k % 3 == 0)
    for k in range(6): a = k * 2 * pi / 6 + .2; x, y = .84 * math.cos(a), .84 * math.sin(a); q.tubo([(x, y, .62), (x * .98, y * .98, 1.02)], .012, madeira('#e0b070'), n=5); [q.bola(.075, (x * .99, y * .99, .8 + j * .11), mat(('#ffffff', '#ffb6c9', '#ffffff')[j], .8), (1, 1, .8), n=10) for j in range(3)]
    return [q.ob()]
def pneu(q, p, R, r, rot=(0, 0, 0), jante=None):
    b, d = mat('#2b2838', .8), mat('#1c1a27', .9); w = r * .95; q.torno([(R - r * 1.1, -w * .8), (R - r * .3, -w), (R - .02, -w * .8), (R, -w * .4), (R, w * .4), (R - .02, w * .8), (R - r * .3, w), (R - r * 1.1, w * .8), (R - r * 1.1, -w * .8)], p, b, rot, 30); M = P.T(p, rot)
    for k in range(20): a = k * 2 * pi / 20; q.caixa((.05, .07, w * 1.5), tuple(M @ V3((R * math.cos(a), R * math.sin(a), 0))), d, .012, (rot[0], rot[1], rot[2] + a) if rot[0] == 0 else (rot[0], -a if rot[0] else 0, rot[2]))
    if jante: q.torno([(0, -.05), (R - r * 1.05, -.05), (R - r * 1.05, .06), (R * .4, .02), (.09, .05), (0, .06)], p, inox(), rot, 26); q.torno([(0, .05), (.09, .05), (.07, .09), (0, .1)], p, mat(jante, .4), rot, 14); [q.bola(.055, tuple(M @ V3((R * .42 * math.cos(k * 1.2566), R * .42 * math.sin(k * 1.2566), .03))), d, n=8) for k in range(5)]
def pneus():  # pneus empilhados numa palete, com uma jante à mostra
    from pecas6 import palete
    q = P(); rg = random.Random(3); q.caixa((2.45, 1.3, .1), (0, 0, .05), mat('#ffc629', .5), .03); [q.caixa((.22, 1.31, .102), (-1.0 + k * .5, 0, .05), mat('#2f2a4a', .5), .02) for k in range(5)]
    for x, n in ((-.6, 6), (.6, 5)):
        for k in range(n): pneu(q, (x + rg.uniform(-.025, .025), rg.uniform(-.025, .025), .22 + k * .25), .56, .135, (0, 0, k * .3), '#e8433a' if k == n - 1 and x < 0 else None)
    pneu(q, (.6, 0, 1.36 + .13), .56, .135, (0, 0, .2), '#2f86e5'); q.caixa((.06, .9, .5), (0, .2, 1.94), mat('#fff6ea', .4), .02) if 0 else None
    return [q.ob()]
def cavalo(q, x, y, z, g, c, crina, sela):  # cavalinho de carrossel, virado para g
    C, S = math.cos(g), math.sin(g); L = lambda a, b, h: (x + C * a - S * b, y + S * a + C * b, z + h); m, n = mat(c, .3), mat(crina, .5); q.bola(.17, L(0, 0, .3), m, (1.55, .85, .95), (0, 0, g), 14); q.tubo([L(.18, 0, .36), L(.27, 0, .52), L(.33, 0, .62)], .1, m, n=10, raio=lambda t: 1.1 - .35 * t); q.bola(.095, L(.39, 0, .62), m, (1.6, .85, .9), (0, .5, g), 12)
    q.tubo([L(.13, 0, .5), L(.19, 0, .63), L(.27, 0, .73), L(.34, 0, .73)], .045, n, n=8); q.tubo([L(-.25, 0, .36), L(-.36, 0, .32), L(-.4, 0, .16)], .05, n, n=8, raio=lambda t: 1.2 - .7 * t); q.bola(.12, L(-.01, 0, .42), mat(sela, .4), (1.15, 1.1, .5), (0, 0, g), 12)
    for a, b, u in ((.18, .08, .16), (.2, -.08, .05), (-.17, .08, -.14), (-.19, -.08, -.04)): q.tubo([L(a, b, .24), L(a + u * .7, b, .11), L(a + u * .4, b, -.02)], .04, m, n=7)
    [q.bola(.018, L(.42, s * .075, .66), mat('#2a1a22', .2), n=6) for s in (-1, 1)]; q.cil(.022, 1.3, (x, y, .22), mat(AMAR, .25), n=8)
def carrossel():  # carrossel de feira para as crianças
    q = P(); r, w, o, b = mat('#e8433a', .4), mat('#fff6ea', .45), mat('#ffc629', .3), mat('#2f86e5', .4); q.cil(1.42, .16, (0, 0, 0), b, n=40, b=.04); q.cil(1.32, .06, (0, 0, .15), w, n=40, b=.02); [q.bola(.05, (1.42 * math.cos(a), 1.42 * math.sin(a), .1), mat('#fff2b0', .3, 1.3), n=8) for a in [k * pi / 10 for k in range(20)]]
    q.cil(.3, 1.3, (0, 0, .2), w, n=20); [q.caixa((.17, .02, .75), (.3 * math.cos(a), .3 * math.sin(a), .85), mat(('#8fd8ff', '#ffb6c9')[k % 2], .2), .02, (0, 0, a + pi / 2)) for k, a in enumerate([k * pi / 4 for k in range(8)])]
    for k, (c, n, s) in enumerate((('#fdf8ee', '#ef6fa0', '#e8433a'), ('#c98546', '#5a331a', '#2f86e5'), ('#fdf8ee', '#ffc629', '#8b5fd8'), ('#5a4a6a', '#fdf8ee', '#4fb35a'), ('#f2c48a', '#e8433a', '#2aa3b8'))): a = k * 2 * pi / 5 - 1.1; cavalo(q, .87 * math.cos(a), .87 * math.sin(a), .3 + .13 * (k % 2), a + pi / 2, c, n, s)
    n = 16; R = 1.48
    for i in range(n): a0, a1 = i * 2 * pi / n, (i + 1) * 2 * pi / n; q.grelha(lambda u, v: (lambda a, rr: V3((rr * math.cos(a), rr * math.sin(a), 1.5 + .46 * (1 - v) ** 1.35)))(a0 + (a1 - a0) * u, R * v), 2, 6, (r, w)[i % 2]); q.grelha(lambda u, v: (lambda a: V3((R * (1 + .015 * v) * math.cos(a), R * (1 + .015 * v) * math.sin(a), 1.51 - v * (.12 + .1 * math.sin(u * pi)))))(a0 + (a1 - a0) * u), 5, 2, (o, r)[i % 2], .02)
    anel(q, R, .035, (0, 0, 1.51), o, n=40, k=8); q.cil(1.4, .02, (0, 0, 1.47), mat('#ffe3a1', .6), n=32); q.bola(.1, (0, 0, 2.0), o, n=14); return [q.ob(pesa=False)]
def pastilhas():  # máquina gigante de pastilhas elásticas
    q = P(); g = P(); r, i, o = mat('#e8362f', .25), inox(), mat('#ffc629', .3); q.torno([(0, 0), (.66, 0), (.7, .05), (.66, .14), (.5, .2), (.47, .3), (.5, .62), (.58, .72), (.58, .8), (0, .8)], (0, 0, 0), r, n=32); q.torno([(.56, 0), (.62, .02), (.62, .08), (.56, .1)], (0, 0, .72), i, n=32); R, z = .62, 1.27
    q.bola(.44, (0, 0, z), mat('#c9566a', .6), n=18)
    for k in range(84): y = 1 - 2 * (k + .5) / 84; s = math.sqrt(1 - y * y); a = k * 2.39996; q.bola(.112, (.485 * s * math.cos(a), .485 * s * math.sin(a), z + .485 * y), mat(ALEGRES[(k * 5 + k // 5) % 6] if k % 7 else '#ffffff', .25), n=9)
    g.bola(R, (0, 0, z), mat('#dff3ff', .05, 0, 'vidro'), n=28); q.torno([(0, 0), (.4, 0), (.42, .05), (.3, .13), (.14, .16), (0, .16)], (0, 0, z + .5), r, n=28); q.bola(.09, (0, 0, z + .7), o, n=12)
    q.caixa((.42, .1, .4), (0, -.5, .47), i, .04); q.cil(.11, .06, (0, -.54, .54), o, (pi / 2, 0, 0), .01, 18); q.caixa((.2, .05, .055), (0, -.62, .54), i, .02, (0, .5, 0)); q.caixa((.24, .1, .16), (0, -.54, .36), mat(ESC, .5), .03); q.bola(.07, (.02, -.62, .34), mat('#2f86e5', .3), n=10); return [q.ob(), g.ob(pesa=False)]
def boias():  # expositor de boias de praia, com um flamingo em cima
    q = P(); w = mat('#fff6ea', .3); q.cil(.72, .1, (0, 0, 0), mat('#2aa3b8', .4), n=30, b=.03); q.cil(.06, 1.1, (0, 0, .08), inox(), n=12)
    for k, (c, d, R) in enumerate((('#e8433a', '#fff6ea', .56), ('#ffc629', '#ffffff', .54), ('#2f86e5', '#fff6ea', .52))):
        z = .28 + k * .3; anel(q, R, .165, (0, 0, z), mat(c, .25), n=30, k=12)
        [q.grelha(lambda u, v, a0=a0: (lambda a, t: V3(((R + .178 * math.cos(t)) * math.cos(a), (R + .178 * math.cos(t)) * math.sin(a), z + .178 * math.sin(t))))(a0 + (u - .5) * .5, v * 2 * pi), 8, 28, mat(d, .25)) for a0 in [j * pi / 2 + k * .5 for j in range(4)]]
    f, f2, pt = mat('#ff7fae', .25), mat('#ff5f98', .3), mat('#2a1a22', .25); anel(q, .47, .18, (0, 0, 1.2), f, n=30, k=12); q.cil(.32, .02, (0, 0, 1.2), f2, n=20)
    q.tubo([(0, -.44, 1.24), (0, -.6, 1.4), (0, -.58, 1.58), (0, -.42, 1.72), (0, -.36, 1.86), (0, -.44, 1.97), (0, -.56, 1.98)], .1, f, n=12, raio=lambda t: 1.25 - .35 * t); q.bola(.15, (0, -.56, 1.95), f, (.92, 1.15, .95), n=16); q.tubo([(0, -.68, 1.94), (0, -.82, 1.9), (0, -.87, 1.8)], .07, mat('#ffe0b0', .3), n=8, raio=lambda t: 1.15 - .45 * t); q.bola(.055, (0, -.875, 1.78), pt, (1, 1, 1.3), n=10)
    for s in (-1, 1): q.bola(.03, (s * .125, -.62, 1.99), pt, n=8); [q.bola(.2 - .03 * k, (s * (.55 + .05 * k), .02 + k * .17, 1.32 + k * .07), f2, (.45, 1.35, .7), (.35, 0, s * .15), 14) for k in range(3)]
    q.bola(.16, (0, .6, 1.42), f2, (1.1, .8, 1.3), (-.5, 0, 0), 12); return [q.ob()]
def lavadora_chao():  # máquina de lavar o chão, das que se conduzem
    q = P(); c, w, e, a = mat('#2aa3b8', .3), mat('#fff6ea', .35), mat(ESC, .5), mat('#ffc629', .35); q.caixa((2.05, 1.05, .42), (0, 0, .42), c, .15, seg=5); q.caixa((2.12, 1.1, .1), (0, 0, .3), e, .04); q.caixa((.82, .98, .82), (-.6, 0, .95), w, .17, seg=5); q.caixa((.5, .6, .1), (-.66, 0, 1.38), c, .04)
    q.caixa((.56, .66, .14), (-.02, 0, .78), e, .06); q.caixa((.14, .66, .68), (-.28, 0, 1.12), e, .06, (0, -.12, 0)); q.caixa((.5, .8, .62), (.76, 0, .8), c, .15, seg=5); q.caixa((.04, .56, .26), (1.02, 0, .88), w, .02); [q.bola(.08, (1.02, s * .34, .66), mat('#fffbe0', .2, 1.2), (.5, 1, 1), n=12) for s in (-1, 1)]
    q.tubo([(.6, 0, 1.05), (.44, 0, 1.3)], .04, e, n=8); anel(q, .2, .035, (.43, 0, 1.33), e, (0, -.55, 0), 22, 8); q.caixa((.3, .5, .05), (.76, 0, 1.13), e, .02); [q.cil(.035, .03, (.76, (k - 1) * .14, 1.15), mat(('#e8433a', '#6ddc5a', '#ffc629')[k], .4, .5), n=10) for k in range(3)]
    for s in (-1, 1):
        q.tubo([(-.92, s * .46, .9), (-.92, s * .46, 1.8), (-.8, s * .46, 1.88), (.5, s * .46, 1.88), (.66, s * .46, 1.78), (.86, s * .46, 1.1)], .04, a, n=8); q.cil(.24, .16, (-.55, s * .52 + .08, .24), e, (pi / 2, 0, 0), .05, 20); q.cil(.11, .18, (-.55, s * .52 + .09, .24), inox(), (pi / 2, 0, 0), .02, 14); q.cil(.3, .1, (.72, s * .42, .1), mat('#e8433a', .5), n=22); [q.caixa((.06, .025, .12), (.72 + .3 * math.cos(t), s * .42 + .3 * math.sin(t), .06), mat('#f7c5c0', .9), .008, (0, 0, t + pi / 2)) for t in [k * pi / 8 for k in range(16)]]
    q.caixa((1.5, 1.04, .09), (-.15, 0, 1.92), a, .04); q.cil(.09, .13, (-.6, 0, 1.95), mat('#ff8a2c', .3, 1.4), n=14, b=.03); q.tubo([(-1.02, -.3, .7), (-1.18, -.2, .5), (-1.16, 0, .2)], .06, e, n=8); q.caixa((.1, 1.25, .1), (-1.16, 0, .1), e, .03); [q.caixa((.02, .16, .1), (-1.1 + .0, -.5 + k * .33, .43), a, .005) for k in range(0)]
    q.grelha(lambda u, v: V3((-1.5 - .0 + (u - .5) * .55, (v - .5) * 1.1 * (1 - .25 * (2 * u - 1) ** 2), .012)), 6, 6, mat('#bfeaf7', .05)); return [q.ob()]
def ananas(q, x, y, z, e=1.0, k=0):
    q.torno([(0, 0), (.1, .01), (.17, .1), (.19, .24), (.165, .4), (.09, .48), (0, .49)], (x, y, z), mat('#d98c1f', .6), (0, 0, k), 12, (e, e, e))
    for j in range(5):
        for i in range(8): h = .07 + j * .085; r = (.148, .182, .186, .172, .135)[j] * e; a = (i + .5 * (j % 2)) * pi / 4 + k; q.bola(.052 * e, (x + r * math.cos(a), y + r * math.sin(a), z + h * e), mat(('#f2ad2f', '#ffc548')[(i + j) % 2], .5), n=6)
    for i in range(13): a = i * 2.4 + k; inc = 1.45 - .075 * i; folha(q, (x + .02 * math.cos(a), y + .02 * math.sin(a), z + .47 * e), a, inc, (.36 - .008 * i) * e, .052 * e, mat(('#3f9a45', '#5fb84f', '#2f7f3c')[i % 3], .6), .6)
def ananases():  # expositor de ananases em três degraus, com um cortado ao meio
    q = P(); m, n = madeira('#dba25e'), madeira('#b9783c'); w = mat('#4fae3d', .5)
    for z, R in ((0, 1.02), (.42, .7), (.84, .36)): q.cil(R, .36, (0, 0, z), n, n=8, b=.03); q.cil(R + .06, .09, (0, 0, z + .33), m, n=8, b=.03)
    [ananas(q, .86 * math.cos(a), .86 * math.sin(a), .41, .9, a) for a in [i * 2 * pi / 8 + .39 for i in range(8)]]; [ananas(q, .52 * math.cos(a), .52 * math.sin(a), .83, .9, a) for a in [i * 2 * pi / 5 + .3 for i in range(5)]]; ananas(q, 0, 0, 1.25, 1.02, .2); return [q.ob(pesa=False)]
