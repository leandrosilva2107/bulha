# Marcos e esconderijos grandes, para os mapas terem identidade (25/12/2026)
import math, random
from pecas import *
from pecas2 import *
from pecas3 import CORES
from pecas4 import verde, abobora
V3 = Vector; pi = math.pi
def moita(L=2.6, D=2.1, sem=3, N=5):  # moita alta e larga, de vários tufos: entra-se e desaparece-se
    rg = random.Random(sem); q = P(); B = [(0, 0, .95, .8)]
    for i in range(N): a = i * 2 * pi / N + .4; r = rg.uniform(.6, .72); B.append((math.cos(a) * (L / 2 - r), math.sin(a) * (D / 2 - r), rg.uniform(.6, .8), r))
    if L > 3: B += [(-.95, .1, .95, .78), (1.0, -.05, .9, .8)]
    for x, y, z, r in B:
        q.bola(r * .84, (x, y, z), mat('#3f9a3c', .8), n=14)
        for i in range(46):
            c = 1 - 1.5 * (i + .5) / 46; s = math.sqrt(1 - c * c); a = i * 2.39996; folha(q, (x + r * .76 * s * math.cos(a), y + r * .76 * s * math.sin(a), z + r * .78 * c), a, .4 + c * .8, rg.uniform(.34, .46), rg.uniform(.1, .13), verde(int((c + 1) * 1.6 + rg.uniform(0, .8))), .8)
    return [q.ob(pesa=False)]
def rodas(q, xs, y, r=.33, w=.24):
    for x in xs:
        for s in (-1, 1): q.cil(r, w, (x, s * y + w / 2, r), mat('#2b2447', .7), (pi / 2, 0, 0), .06, 26); q.cil(r * .55, .04, (x, s * (y + w / 2) + .02, r), metal(), (pi / 2, 0, 0), .01, 18)
def carro(cor='#2f86e5', bag=0):  # carro de cidade estacionado, mais alto do que as personagens
    q = P(); c, e, v = mat(cor, .2), mat(ESC, .5), mat('#2b3f63', .08); q.caixa((3.5, 1.62, .66), (0, 0, .66), c, .24, seg=6); q.caixa((3.3, 1.5, .24), (0, 0, .36), e, .08); q.caixa((2.15, 1.44, .74), (-.18, 0, 1.28), c, .25, afina=.82, seg=6)
    for s in (-1, 1):
        q.caixa((.78, .03, .42), (-.62, s * .672, 1.27), v, .08, (s * .18, 0, 0)); q.caixa((.7, .03, .42), (.24, s * .672, 1.27), v, .08, (s * .18, 0, 0)); q.caixa((.16, .16, .13), (.84, s * .84, 1.02), c, .05); [q.caixa((.2, .03, .04), (x, s * .815, .86), metal(), .01) for x in (-.5, .3)]
        q.bola(.16, (1.7, s * .54, .74), mat('#fffbe0', .2, 1.1), (.5, 1, .9), n=16); q.bola(.11, (-1.72, s * .56, .8), mat('#ff5a4a', .3, .9), (.4, 1.3, 1), n=12)
    q.caixa((.03, 1.16, .46), (.83, 0, 1.27), v, .08, (0, -.3, 0)); q.caixa((.03, 1.12, .42), (-1.19, 0, 1.28), v, .08, (0, .3, 0)); q.caixa((.06, .84, .18), (1.75, 0, .5), e, .04); q.caixa((.03, .46, .12), (1.79, 0, .38), mat('#fff6ea'), .02); q.caixa((.03, .46, .12), (-1.77, 0, .55), mat('#fff6ea'), .02); rodas(q, (-1.05, 1.1), .72)
    if bag:
        [q.caixa((1.3, .06, .06), (-.18, 0 + s * .4, 1.68), e, .02) for s in (-1, 1)]; q.caixa((.72, .8, .3), (-.42, 0, 1.86), mat('#c98546', .6), .06); q.caixa((.5, .7, .24), (.24, .02, 1.83), mat(VERM, .5), .06)
    return [q.ob()]
def camiao():  # camião das entregas, de lado: a maior parede do mapa
    q = P(); c, w, e, v = mat('#ffbe1f', .3), mat('#fff6ea', .4), mat(ESC, .5), mat('#2b3f63', .08); q.caixa((5.1, 2.1, 1.62), (-.85, 0, 1.42), w, .12, seg=4); q.caixa((6.9, 1.7, .28), (0, 0, .5), e, .06)
    for s in (-1, 1): q.caixa((5.0, .03, .3), (-.85, s * 1.055, .92), c, .01); [abobora_plana(q, x, s, k) for x, k in ((-2.3, '#e8433a'), (-1.0, '#4fae3d'), (.3, '#f58a2c'))]
    q.caixa((1.55, 1.96, 1.42), (2.62, 0, 1.18), c, .26, seg=6); q.caixa((.03, 1.6, .54), (3.41, 0, 1.45), v, .1); [q.caixa((.72, .03, .5), (2.75, s * .985, 1.45), v, .08) for s in (-1, 1)]; [q.bola(.15, (3.38, s * .7, .82), mat('#fffbe0', .2, 1.1), (.4, 1, 1), n=16) for s in (-1, 1)]; q.caixa((.08, 1.2, .2), (3.42, 0, .76), e, .04)
    [q.caixa((.04, .96, 1.36), (-3.42, s * .5, 1.42), mat('#e9e2f2', .45), .03) for s in (-1, 1)]; [q.tubo([(-3.46, s * .12, .9), (-3.46, s * .12, 1.95)], .025, metal(), n=6) for s in (-1, 1)]; rodas(q, (-2.5, -1.7, 2.55), .85, .4, .28); return [q.ob()]
def abobora_plana(q, x, s, k): q.bola(.36, (x, s * 1.06, 1.62), mat(k, .4), (1, .1, .95), n=20); [q.bola(.13, (x + d, s * 1.09, 2.0), mat('#3c9a3f', .5), (1.2, .2, .5), (0, d * 5, 0), 10) for d in (-.09, .09)]
def tombadas(cor=LARANJA, cor2=AZUL):  # duas estantes que caíram uma contra a outra: há um vão por baixo
    q = P(); rg = random.Random(5); br, esc = mat('#f6f1ea', .45), mat('#cfc6de', .5)
    for s, c in ((-1, cor), (1, cor2)):
        a = s * .62; c = mat(c, .4); R = Matrix.Rotation(a, 3, 'X'); O = V3((0, s * .98, .1)); T = lambda x, y, z: O + R @ V3((x, y, z)); rot = (a, 0, 0)
        q.caixa((3.4, .1, 1.95), T(0, 0, .97), esc, .02, rot)
        for z in (.05, .52, 1.0, 1.48, 1.9): q.caixa((3.4, .46, .06), T(0, s * .24, z), br, .02, rot); q.caixa((3.42, .05, .11), T(0, s * .48, z), c, .02, rot)
        for x in (-1.72, 1.72): q.caixa((.1, .56, 2.0), T(x, s * .23, .98), c, .04, rot)
        for i in range(17): z = (.2, .68, 1.16, 1.62)[i % 4]; k = CORES[rg.randrange(len(CORES))]; q.caixa((rg.uniform(.2, .34), .24, rg.uniform(.22, .32)), T(rg.uniform(-1.45, 1.45), s * .26, z), mat(k, .45), .03, (a, 0, 0))
    q.caixa((3.2, 1.5, .02), (0, 0, .02), mat('#3a2f55', .9), 0)
    for i in range(9): x = -1.9 + i * .47; y = (-1 if i % 2 else 1) * rg.uniform(1.35, 1.62); q.cil(.1, .24, (x, y, .1), mat(CORES[i % len(CORES)], .35), (pi / 2, 0, rg.uniform(0, 3)), n=14) if i % 3 else q.caixa((.3, .22, .24), (x, y, .12), mat(CORES[(i + 2) % len(CORES)], .45), .03, (0, 0, rg.uniform(0, 1.5)))
    return [q.ob()]
def arvore(sem=1, H=2.7):  # árvore grande com banco à volta: marco que se vê de longe
    rg = random.Random(sem); q = P(); t = mat('#8a5a34', .8); q.tubo([(0, 0, 0), (.05, .03, .6), (-.04, .02, 1.2), (.03, 0, 1.7)], .3, t, n=14, raio=lambda u: 1.25 - .5 * u); q.torno([(1.05, 0), (1.05, .5), (1.12, .52), (1.12, .6), (.78, .6), (.78, 0)], (0, 0, 0), madeira('#c98546'), n=32); q.cil(.8, .4, (0, 0, .05), mat('#5b3826', .9), n=28)
    B = [(0, 0, 2.0, 1.02), (.72, .2, 1.75, .74), (-.7, -.12, 1.78, .76), (.1, -.72, 1.68, .7), (-.1, .7, 1.75, .74)]
    for x, y, z, r in B:
        q.bola(r * .86, (x, y, z), mat('#3f9a3c', .8), (1, 1, .8), n=16)
        for i in range(70):
            c = 1 - 1.6 * (i + .5) / 70; s = math.sqrt(1 - c * c); a = i * 2.39996; folha(q, (x + r * .78 * s * math.cos(a), y + r * .78 * s * math.sin(a), z + r * .66 * c), a, .4 + c * .8, rg.uniform(.34, .46), rg.uniform(.1, .13), verde(int((c + 1) * 1.6 + rg.uniform(0, .8))), .8)
    return [q.ob(pesa=False)]
def fonte():  # fonte da praça
    q = P(); p, a = mat('#e9dcc8', .6), mat('#5cc6ee', .12); q.torno([(0, 0), (2.0, 0), (2.05, .1), (2.05, .62), (2.0, .7), (1.75, .7), (1.7, .62), (1.7, .4), (0, .4)], (0, 0, 0), p, n=40); q.cil(1.72, .04, (0, 0, .5), a, n=36); q.torno([(.32, .4), (.24, .7), (.2, 1.1), (.3, 1.2), (.95, 1.34), (1.0, 1.44), (.92, 1.44), (0, 1.36)], (0, 0, 0), p, n=28); q.cil(.88, .03, (0, 0, 1.39), a, n=26); q.torno([(.16, 1.38), (.12, 1.75), (.42, 1.9), (.44, 1.97), (0, 1.94)], (0, 0, 0), p, n=22); q.bola(.17, (0, 0, 2.12), mat('#ff7043', .35), n=16)
    for i in range(8): t = i * pi / 4; q.tubo([((.9 + .32 * u) * math.cos(t), (.9 + .32 * u) * math.sin(t), 1.42 + .12 * math.sin(u * 3) - .9 * u * u) for u in (0, .25, .5, .75, 1)], .045, mat('#b9ecfb', .1), n=6)
    return [q.ob()]
def castelo():  # castelo feito com caixas de cartão: entra-se pela porta
    q = P(); m = [mat(c, .85) for c in ('#d6a066', '#c98f54', '#e0b27c')]; f = mat('#f1d9a8', .7); rg = random.Random(2)
    def cx(x, y, z, d=.72, h=.62): q.caixa((d - .02, d - .02, h - .01), (x, y, z + h / 2), m[rg.randrange(3)], .025, (0, 0, rg.uniform(-.05, .05))); q.caixa((.1, d, h + .008), (x, y, z + h / 2), f, .004)
    for k in range(3):
        for x in (-1.44, -.72, 0, .72, 1.44):
            for y in (-1.1, -.37, .37, 1.1):
                if abs(x) < 1.4 and abs(y) < 1: continue
                if x == 0 and y < 0 and k < 2: continue
                if k == 2 and (abs(x) < 1.4 or abs(y) < 1) and (round(x / .72) + round(y / .73)) % 2: continue
                cx(x, y, k * .62)
    q.caixa((2.9, 2.2, .04), (0, 0, 1.3), mat('#8d6136', .9), .01); q.caixa((.7, .4, 1.2), (0, -.95, .6), mat('#4a3020', .95), .01)
    for x in (-1.44, 1.44): q.cil(.03, .75, (x, 1.1, 1.86), metal(), n=8); q.caixa((.42, .02, .26), (x + .22, 1.1, 2.45), mat(VERM if x < 0 else AZUL, .6), .01)
    return [q.ob()]
def iglu():  # iglu de blocos de gelo: entra-se e fica-se tapado
    q = P(); R = 1.32; a, b = mat('#e9f7ff', .3), mat('#c4e6f8', .3)
    q.bola(R * .95, (0, 0, 0), mat('#a9d6f0', .4), (1, 1, 1.22), n=32); rows = 6
    for k in range(rows):
        t0 = k / rows * pi / 2 * .98; t = t0 + pi / 24; r = R * math.cos(t); z = R * 1.22 * math.sin(t); n = max(4, int(round(2 * pi * r / .62)))
        for i in range(n):
            g = (i + (k % 2) * .5) / n * 2 * pi
            if k < 3 and abs((g + pi / 2 + pi) % (2 * pi) - pi) < .42 / max(r, .3): continue
            q.caixa((2 * pi * r / n - .04, .2, .37), (r * math.cos(g), r * math.sin(g), z), (a, b)[(i * 7 + k) % 3 == 0], .06, (-t * .95, 0, g + pi / 2))
    for i in range(7): g = pi * i / 6; q.caixa((.32, .75, .24), (.62 * math.cos(g), -1.42, .06 + .98 * math.sin(g)), a if i % 2 else b, .06, (0, pi / 2 - g, 0))
    q.caixa((1.0, .3, .95), (0, -1.26, .45), mat('#23405c', .9), .2); return [q.ob()]
def gelado():  # gelado gigante: marco dos congelados
    q = P(); q.torno([(0, 0), (.95, 0), (.95, .16), (.86, .24), (0, .24)], (0, 0, 0), mat('#5fb7d8', .4), n=32); c = mat('#e0a458', .7); q.torno([(0, .15), (.28, .2), (.72, 1.35), (.74, 1.42), (0, 1.42)], (0, 0, 0), c, n=28)
    for s in (-1, 1): [q.tubo([((.3 + .43 * u) * math.cos(i * pi / 5 + s * u * 1.3), (.3 + .43 * u) * math.sin(i * pi / 5 + s * u * 1.3), .22 + 1.16 * u) for u in (0, .25, .5, .75, 1)], .025, mat('#b97a35', .7), n=6) for i in range(10)]
    for z, r, k in ((1.62, .84, '#ff9ec4'), (2.2, .66, '#fff1dc'), (2.68, .46, '#8a5236')): q.bola(r, (0, 0, z), mat(k, .45), (1, 1, .72), n=28); [q.bola(r * .24, (r * .86 * math.cos(i * .7), r * .86 * math.sin(i * .7), z - r * .34), mat(k, .45), n=10) for i in range(9)]
    q.bola(.17, (0, 0, 3.05), mat('#e8362f', .2), n=16); return [q.ob()]
def barco():  # barco de pesca da peixaria, cheio de gelo e peixe
    q = P(); az, w, e = mat('#2f7de0', .4), mat('#fff6ea', .45), mat(VERM, .45); L, B = 4.6, .92
    def cas(u, v): x = (u - .5) * L; k = max(0, 1 - abs(2 * u - 1) ** (2.6 if u > .5 else 5)) ** .5; h = 1.0 + .5 * max(0, 2 * u - 1) ** 2; t = (v - .5) * pi; return V3((x * (1 - .1 * (1 - abs(2 * v - 1))), B * k * math.copysign(abs(math.sin(t)) ** .7, t), .12 + h * (1 - abs(math.cos(t)) ** .55)))
    q.grelha(cas, 30, 18, az, .06)
    for s in (0, 1): q.tubo([tuple(cas(i / 30, s) + V3((0, 0, .03))) for i in range(31)], .07, w, n=8); q.tubo([tuple(cas(i / 30, .5 + (s - .5) * .86) * 1.0 + V3((0, (s - .5) * .1, -.02))) for i in range(1, 30)], .045, e, n=6)
    q.bola(1, (.1, 0, .9), mat('#dff4ff', .25), (1.9, .72, .34), n=22); rg = random.Random(1)
    for i in range(13): x, y = rg.uniform(-.5, 1.6), rg.uniform(-.42, .42); a = rg.uniform(-.6, .6); k = mat(('#ff8f6b', '#6fb4dc', '#9fc6d8')[i % 3], .25); q.bola(.3, (x, y, 1.26), k, (1, .36, .3), (0, 0, a), 14); q.bola(.12, (x - .33 * math.cos(a), y - .33 * math.sin(a), 1.27), k, (.7, 1.1, .3), (0, 0, a), 8)
    q.caixa((1.05, 1.06, .95), (-1.25, 0, 1.42), w, .12, seg=4); q.caixa((1.25, 1.26, .12), (-1.25, 0, 1.94), e, .05); q.caixa((.03, .7, .36), (-.71, 0, 1.55), mat('#2b3f63', .08), .06); [q.cil(.17, .03, (-1.25, s * .54 + .015, 1.55), mat('#2b3f63', .08), (pi / 2, 0, 0), n=18) for s in (-1, 1)]
    q.torno([(.24, -.07), (.34, -.07), (.34, .07), (.24, .07), (.24, -.07)], (.2, -B - .06, .95), e, (pi / 2, 0, 0), 22); [q.caixa((.12, .2, 1.0), (x, 0, .1), madeira(), .03, (pi / 2, 0, 0)) for x in (-1.3, 1.2)]; return [q.ob()]
def saldos():  # cesto gigante de roupa em saldo
    q = P(); m = mat('#e8b04a', .7); q.torno([(0, 0), (.9, 0), (1.02, 1.25), (.94, 1.25), (0, 1.1)], (0, 0, 0), m, n=30); [q.torno([(r, -.05), (r + .06, 0), (r, .05)], (0, 0, z), mat('#c98c2f', .7), n=30) for z, r in ((.1, .92), (.45, .945), (.8, .975), (1.24, 1.0))]; rg = random.Random(4)
    for i in range(24): r = .8 * math.sqrt((i + .5) / 24); a = i * 2.4; q.bola(.33, (r * math.cos(a), r * math.sin(a), 1.62 - r * .42), mat(CORES[i % len(CORES)], .8), (1.1, .7, .42), (rg.uniform(-.4, .4), rg.uniform(-.4, .4), a), 10)
    q.caixa((.75, .05, .5), (0, -1.02, .7), mat('#fff6ea'), .03); q.caixa((.62, .03, .37), (0, -1.05, .7), mat(VERM, .5), .03); [q.bola(.075, (s * .13, -1.07, .7 + s * .09), mat('#ffffff'), (1, .3, 1), n=10) for s in (-1, 1)]; q.caixa((.045, .02, .36), (0, -1.075, .7), mat('#ffffff'), .008, (0, .6, 0)); return [q.ob()]
