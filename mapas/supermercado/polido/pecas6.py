# Peças pedidas zona a zona (a partir de 25/12/2026)
import math, random
from pecas import *
from pecas2 import *
V3 = Vector
def maquinasumo():  # máquina de sumo de laranja: cesto de laranjas em cima, janela com meias laranjas, torneira e garrafas
    q = P(); lj, br, e, ix, g = mat('#ff8a1f', .3), mat('#fff6ea', .4), mat(ESC, .5), metal(), mat('#ffb52e', .3); os = []
    q.caixa((1.9, .95, .12), (0, 0, .06), e, .04); q.caixa((1.84, .9, .82), (0, 0, .52), br, .07); q.caixa((1.92, .98, .09), (0, 0, .97), ix, .03)  # móvel de baixo
    for i, x in enumerate((-.6, 0, .6)): q.caixa((.54, .03, .6), (x, -.45, .52), (lj, g, lj)[i], .02); q.caixa((.2, .04, .035), (x, -.475, .74), ix, .012)
    q.caixa((1.02, .72, .92), (-.34, .06, 1.46), lj, .13, seg=4); q.caixa((.76, .04, .56), (-.34, -.305, 1.56), e, .06); q.caixa((.68, .03, .48), (-.34, -.325, 1.56), mat('#fff3cf', .4, .5), .05)  # corpo e janela
    for x, z, r in ((-.5, 1.65, .125), (-.18, 1.65, .125), (-.34, 1.45, .125)):  # meias laranjas a espremer
        q.cil(r, .05, (x, -.335, z), lj, (pi / 2, 0, 0), .012, 24); q.cil(r * .86, .012, (x, -.383, z), mat('#fff0c9', .5), (pi / 2, 0, 0), .003, 22)
        for k in range(8): a = k * pi / 4 + .2; q.bola(r * .27, (x + math.cos(a) * r * .5, -.394, z + math.sin(a) * r * .5), mat('#ffa726', .3), (1.25, .2, .8), (0, -a, 0), 8)
    q.caixa((.24, .14, .1), (-.34, -.34, 1.2), ix, .03); q.cil(.035, .1, (-.34, -.42, 1.08), ix, n=12); q.tubo([(-.34, -.42, 1.24), (-.34, -.5, 1.3)], .022, mat(VERM), n=8)  # torneira
    q.torno([(0, 0), (.055, 0), (.075, .11), (0, .11)], (-.34, -.42, 1.015), mat('#ffa726', .2), n=16)
    q.torno([(.3, 0), (.34, .03), (.52, .36), (.54, .4), (.5, .4), (.31, .07), (0, .05), (0, 0)], (-.34, .06, 1.92), ix, n=28)  # cesto
    rg = random.Random(4)
    for R, z, n in ((.36, 2.16, 8), (.33, 2.3, 7), (.17, 2.38, 4), (0, 2.46, 1)):
        for i in range(n): a = i * 2 * pi / n + z * 3; os.append(copia(PR['laranja'][0], (-.34 + R * math.cos(a), .06 + R * math.sin(a), z), rg.uniform(0, 6), 1.12))
    q.caixa((.68, .5, .06), (.57, .12, 1.52), ix, .02); q.caixa((.68, .5, .06), (.57, .12, 1.04), ix, .02); q.caixa((.68, .06, 1.02), (.57, .37, 1.5), lj, .03); [q.caixa((.06, .52, 1.02), (.57 + s * .33, .12, 1.5), lj, .025) for s in (-1, 1)]; q.caixa((.76, .56, .07), (.57, .12, 2.02), lj, .03)  # estante das garrafas
    for z in (1.07, 1.55):
        for y in (.0, .2):
            for i in range(3): x = .38 + i * .19; q.torno([(0, 0), (.068, 0), (.075, .02), (.075, .2), (.03, .28), (.03, .31), (0, .31)], (x, y, z), mat('#ffa01c', .15), n=14); q.cil(.036, .045, (x, y, z + .3), mat(VERDE, .4), n=10)
    q.cil(.3, .09, (.57, .06, 2.36), lj, (pi / 2, 0, 0), .025, 30); q.cil(.262, .012, (.57, -.028, 2.36), mat('#fff0c9', .5), (pi / 2, 0, 0), .003, 28)  # rodela em cima
    for k in range(8): a = k * pi / 4; q.bola(.082, (.57 + math.cos(a) * .15, -.045, 2.36 + math.sin(a) * .15), mat('#ff9a1f', .3), (1.25, .22, .72), (0, -a, 0), 12)
    q.cil(.03, .12, (.57, .06, 2.03), ix, n=10); q.bola(.1, (.66, .02, 2.68), mat(VERDE, .5), (1.5, .3, .6), (0, -.5, 0), 12)
    return [q.ob()] + os
def redes():  # redes de pesca a secar num varal, com boias: atravessa-se e fica-se tapado
    L = 2.5; q = P(); m = madeira('#a9713f'); rg = random.Random(8); os = []
    for s in (-1, 1):
        for k in (-1, 1): q.tubo([(s * L / 2, k * .4, 0), (s * L / 2, -k * .06, 2.08)], .055, m, n=8)
    q.tubo([(-L / 2 - .16, 0, 1.98), (L / 2 + .16, 0, 1.98)], .06, m, n=10)
    for y0, cor, fio, f in ((-.2, '#2f9a8c', '#1d6f68', 0), (.2, '#2b7fb8', '#1c5a8a', 1.7)):  # dois panos: por trás um tecido cheio, à frente a malha
        z = lambda u, v, d=0, y0=y0, f=f: V3(((u - .5) * (L - .16), y0 * min(1, v * 2.2) + math.sin(u * 15 + f) * .075 * (.35 + v) + (d if y0 > 0 else -d), 1.99 - v * (1.72 + .12 * math.sin(u * 6.28 * 2.5 + f))))
        q.grelha(lambda u, v: z(u, v), 44, 12, mat(cor, .85), .02)
        for i in range(-5, 12):  # fios cruzados
            for s in (1, -1):
                pts = [(i / 11 + s * t * .5 + (0 if s > 0 else .02), t) for t in (0, .2, .4, .6, .8, 1)]; pts = [tuple(z(u, v, .03)) for u, v in pts if 0 <= u <= 1]
                if len(pts) > 2: q.tubo(pts, .013, mat('#bfeee2' if y0 < 0 else '#bfe0f5', .7), n=4)
        for i in range(8): u = (i + .5) / 8; p = z(u, 1); q.bola(.085, (p.x, p.y, p.z), mat(('#ff8a1f', '#fff3dc')[i % 2], .4), (1, 1, .8), n=12)
    for x, c in ((-.95, VERM), (-.55, '#ffc531'), (.75, VERM)): q.tubo([(x, -.02, 2.02), (x, -.3, 1.8), (x, -.36, 1.62)], .014, mat('#f0e2c4', .8), n=5); q.bola(.17, (x, -.37, 1.47), mat(c, .3), n=18); q.cil(.172, .05, (x, -.37, 1.445), mat('#fff6ea', .4), n=18)
    q.torno([(.22, -.05), (.3, -.05), (.3, .05), (.22, .05), (.22, -.05)], (.2, -.36, 1.5), mat('#fff6ea', .4), (pi / 2, 0, 0), 22); [q.caixa((.1, .12, .11), (.2 + .26 * math.cos(a), -.36, 1.5 + .26 * math.sin(a)), mat(VERM, .4), .02, (0, -a, 0)) for a in (.78, 2.36, 3.93, 5.5)]
    return [q.ob()]
def covo():  # covo de lagostas gigante: armação de madeira redonda em cima, rede e uma lagosta a espreitar
    q = P(); m = madeira('#b9773f'); L, B = 1.8, 1.4; R = B / 2; H = lambda a: (R * math.cos(a), .95 + .78 * math.sin(a))
    q.caixa((L, B, .1), (0, 0, .08), m, .03); [q.caixa((.12, B + .06, .1), (x, 0, .05), m, .03) for x in (-.6, 0, .6)]
    for x in (-L / 2 + .06, 0, L / 2 - .06): q.tubo([(x, R - .03, .1), (x, R - .03, .95)] + [(x, H(a)[0] * .96, H(a)[1]) for a in [i * pi / 12 for i in range(1, 12)]] + [(x, -R + .03, .95), (x, -R + .03, .1)], .062, m, n=8)
    for a in [i * pi / 9 for i in range(10)]: y, z = H(a); q.caixa((L + .04, .13, .055), (0, y * .97, z), m, .02, (a - pi / 2, 0, 0))
    for z in (.32, .56, .8): [q.caixa((L + .04, .055, .11), (0, s * R * .98, z), m, .02) for s in (-1, 1)]
    r = mat('#2f8f86', .85)
    q.grelha(lambda u, v: V3(((u - .5) * (L - .12), (R - .09) * math.cos(v * pi), .95 + .69 * math.sin(v * pi))), 6, 14, r, .02)  # rede por dentro
    for s in (-1, 1):
        q.caixa((L - .12, .02, .85), (0, s * (R - .09), .53), r, 0)
        q.torno([(.26, 0), (.33, 0), (.33, .07), (.26, .07), (.26, 0)], (s * (L / 2 - .02) - .035, 0, .72), mat('#fff0d0', .6), (0, pi / 2, 0), 22); q.cil(.27, .03, (s * (L / 2 - .05) - .015, 0, .72), mat('#1f2f48', .8), (0, pi / 2, 0), n=22)
        for i in range(7): y = -R + .1 + i * (B - .2) / 6; q.caixa((.02, .035, 1.5 - abs(y) ** 2 * 1.4), (s * (L / 2 - .08), y, .8), mat('#bfeee2', .7), 0) if abs(y) > .3 else None
    c = mat('#e8452f', .3); q.bola(.2, (.25, -.52, 1.66), c, (1.5, .9, .75), (.5, 0, .2), 16); [q.bola(.13, (-.05 - i * .115, -.5 + i * .022, 1.66 - i * .008), c, (.75, 1.35 - i * .13, .8), n=12) for i in range(5)]; [q.bola(.12, (-.66, -.41 + k * .1, 1.63), c, (1.25, .5, .25), (0, 0, -k * .5), 10) for k in (-1, 0, 1)]  # lagosta em cima
    for s in (-1, 1): q.tubo([(.42, -.52 + s * .14, 1.64), (.6, -.56 + s * .27, 1.62), (.74, -.6 + s * .2, 1.62)], .04, c, n=7); q.bola(.12, (.84, -.6 + s * .17, 1.63), c, (1.35, .75, .6), (0, 0, -s * .4), 12); q.bola(.035, (.52, -.53 + s * .07, 1.78), mat('#1f1730', .2), n=8); q.tubo([(.52, -.53 + s * .05, 1.72), (.72, -.56 + s * .12, 1.92), (.95, -.6 + s * .24, 1.95)], .012, c, n=5)
    q.tubo([(-.7, -.3, 1.62), (-.8, -.72, 1.2), (-.62, -.86, .5), (-.4, -.9, .12)], .025, mat('#f0e2c4', .8), n=7); q.bola(.16, (-.36, -.88, .17), mat('#ffc531', .3), n=16)
    return [q.ob()]
# ---- talho ----
def presunto():  # presunto gigante no suporte: peça central do talho
    q = P(); m, e, ix = madeira('#a9653a'), mat(ESC, .5), metal(); G = mat('#f8d9b4', .45); C = mat('#c43a35', .35)
    q.caixa((3.3, 1.35, .2), (0, 0, .12), m, .07); [q.caixa((.3, 1.42, .1), (x, 0, .05), e, .03) for x in (-1.25, 1.25)]; q.tubo([(-1.5, .56, .235), (1.5, .56, .235)], .03, ix, n=8); q.tubo([(-1.5, -.56, .235), (1.5, -.56, .235)], .03, ix, n=8)
    A = lambda t: V3((-1.32 + 2.72 * t, 0, .86 + .5 * t ** 1.6))  # eixo, da maçã até ao pé
    def raio(t): return .02 + .66 * math.sin(min(1, t * 2.1) * pi / 2) ** .62 if t < .42 else .68 - .52 * ((t - .42) / .58) ** .72
    def f(u, v, k=1.0, d=0):
        a = u * 2 * pi; c = A(v); r = raio(v) * k; return V3((c.x, c.y + r * .86 * math.sin(a), c.z + d + r * math.cos(a) * (.95 if math.cos(a) > 0 else .9)))
    q.grelha(lambda u, v: f(u, v), 34, 30, mat('#d98a4f', .38), 0)  # couro dourado
    q.grelha(lambda u, v: f(-.17 + u * .34, .1 + v * .52, 1.012, .012), 14, 20, G, 0); q.grelha(lambda u, v: f(-.125 + u * .25, .15 + v * .42, 1.03, .018), 12, 18, C, 0)  # corte: gordura e carne
    for i in range(4): w = .2 + i * .1; q.tubo([tuple(f(-.1 + j * .02, w + .012 * math.sin(j), 1.05, .02)) for j in range(11)], .018, mat('#f7b9a4', .5), n=5)
    c = f(0, 1); q.cil(.13, .3, (1.36, 0, 1.24), mat('#fff1da', .4), (0, pi / 2 - .3, 0), .04, 18); q.bola(.17, (1.72, .06, 1.42), mat('#fff1da', .4), (1, .8, .9), n=16); q.bola(.15, (1.7, -.1, 1.36), mat('#fff1da', .4), n=14)  # osso
    for s in (-1, 1): q.tubo([(1.02, s * .5, .2), (1.02, s * .3, .85), (1.02, s * .14, 1.02)], .06, ix, n=10)
    q.torno([(.19, -.06), (.25, -.06), (.25, .06), (.19, .06), (.19, -.06)], (1.02, 0, 1.17), mat(VERM, .35), (0, pi / 2 - .3, 0), 24); [q.tubo([(-.95, s * .5, .2), (-.95, s * .42, .42)], .07, ix, n=10) for s in (-1, 1)]
    for s in (-1, 1): q.bola(.17, (1.02 + s * .13, -.3, 1.28), mat(VERM, .4), (1.1, .5, .7), (0, s * .5, 0), 14)  # laço
    q.bola(.085, (1.02, -.33, 1.28), mat('#ffcf3a', .35), n=12)
    q.caixa((.95, .02, .16), (-.2, -.695, .14), mat('#ffcf3a', .4), .02)
    return [q.ob()]
def cepo():  # cepo de talhante com o cutelo espetado
    q = P(); m, ix = madeira('#c98d52'), metal(); q.torno([(0, 0), (.6, 0), (.64, .04), (.64, 1.08), (.6, 1.14), (0, 1.14)], (0, 0, .12), m, n=26); [q.torno([(.645, 0), (.67, 0), (.67, .1), (.645, .1)], (0, 0, z), ix, n=26) for z in (.34, .98)]; [q.cil(.1, .14, (.42 * math.cos(a), .42 * math.sin(a), .06), mat(ESC), n=12) for a in (.8, 2.4, 3.9, 5.5)]
    q.cil(.5, .015, (0, 0, 1.265), mat('#e7b57a', .6), b=.004, n=26)
    q.caixa((.62, .045, .4), (-.02, .16, 1.47), ix, .02, (0, -.16, .12)); q.caixa((.62, .02, .07), (.01, .16, 1.29), mat('#f4f8fc', .2), .005, (0, -.16, .12)); q.tubo([(.28, .2, 1.6), (.52, .23, 1.68), (.74, .26, 1.75)], .062, mat('#7a2f24', .45), n=10); [q.bola(.022, (.42 + i * .15, .165 + i * .02, 1.67 + i * .045), ix, n=6) for i in range(3)]
    peca_carne(q, 'bife', (-.2, -.22, 1.27), .3, 1.25); peca_carne(q, 'bife', (.24, -.2, 1.27), -.5, 1.05); return [q.ob()]
def maturacao(L=2.3):  # armário de maturação: vidro, luz quente e peças de carne penduradas
    q = P(); g = P(); e, ix = mat('#3a2030', .4), metal(); H = 1.96
    q.caixa((L, .95, .34), (0, 0, .17), e, .05); q.caixa((L, .95, .2), (0, 0, H - .1), e, .05); q.caixa((L, .1, H - .3), (0, .42, H / 2), mat('#8c4a3a', .7), .02); [q.caixa((.1, .95, H - .3), (s * (L / 2 - .05), 0, H / 2), e, .03) for s in (-1, 0, 1)]
    q.caixa((L - .3, .05, .05), (0, -.2, H - .22), mat('#ffd9a0', .3, 2.2), .01); q.caixa((L - .2, .02, .11), (0, -.485, H - .1), mat('#ffcf3a', .4), .02); [q.cil(.022, .8, (s * .1, -.52, .6), ix, n=8) for s in (-1, 1)]
    q.tubo([(-L / 2 + .1, .05, H - .3), (L / 2 - .1, .05, H - .3)], .022, ix, n=6); q.caixa((L - .2, .8, .04), (0, 0, .72), ix, .01)
    for i, x in enumerate((-.88, -.56, -.24, .24, .56, .88)): c = mat(('#a83232', '#8f2a2f', '#b9423a')[i % 3], .45); q.torno([(0, 0), (.1, .02), (.155, .16), (.15, .4), (.09, .62), (0, .66)], (x, .02, .92), c, n=16, esc=(1, .8, 1)); q.tubo([(x - .05, -.105, 1.0), (x + .03, -.13, 1.2), (x - .02, -.1, 1.42)], .024, mat('#fbe3cf', .5), n=5); q.tubo([(x, .04, 1.56), (x, .05, 1.68)], .014, ix, n=4)
    [peca_carne(q, 'bife', (-.85 + i * .34, -.12, .36 + .02), .4 * (-1) ** i, .95) for i in (0, 1, 2, 3, 4, 5)]
    g.caixa((L - .2, .025, H - .56), (0, -.45, H / 2 + .07), mat('#bfeeff', .05, 0, 'vidro'), .005); return [q.ob(), g.ob(pesa=False)]
def enchidos():  # barraca de enchidos: chouriços pendurados e barrica por baixo
    q = P(); m = madeira('#9c5b34'); L = 1.9; [q.cil(.06, 1.94, (s * L / 2, .12, 0), m, n=12) for s in (-1, 1)]; [q.caixa((.14, .95, .1), (s * L / 2, 0, .05), m, .03) for s in (-1, 1)]; [q.tubo([(-L / 2 - .12, y, z), (L / 2 + .12, y, z)], .045, m, n=8) for y, z in ((.12, 1.92), (-.12, 1.72))]; [q.tubo([(s * L / 2, .12, 1.9), (s * L / 2, -.14, 1.7)], .045, m, n=8) for s in (-1, 1)]
    for r, y, z, n in ((0, -.12, 1.7, 6), (1, .12, 1.9, 5)):  # argolas de chouriço
        for i in range(n):
            x = -L / 2 + .2 + (i + r * .5) * (L - .4) / 5; c = mat(('#a5281f', '#c8472f', '#7d1f22')[(i + r) % 3], .32); q.tubo([(x + .115 * math.sin(a) * (1 + .12 * math.cos(a)), y - .03 * r, z - .26 - .22 * math.cos(a)) for a in [-pi + .25 + k * (2 * pi - .5) / 14 for k in range(15)]], .052, c, n=8); q.tubo([(x, y, z + .02), (x, y, z - .07)], .016, mat('#f0e2c4', .8), n=4); q.bola(.035, (x, y - .02, z - .07), mat('#fff3df', .6), n=8)
    for s, h in ((-.52, .86), (.5, .78)):  # barricas
        q.torno([(0, 0), (.33, 0), (.4, h * .3), (.42, h * .5), (.4, h * .7), (.34, h), (.29, h), (.29, h - .05), (0, h - .05)], (s, 0, .02), madeira('#b9773f'), n=22); [q.torno([(r, 0), (r + .025, 0), (r + .025, .06), (r, .06)], (s, 0, z), metal(), n=22) for r, z in ((.385, h * .24), (.385, h * .72))]
        [q.bola(.085, (s + .17 * math.cos(a), .17 * math.sin(a), h + .02), mat(('#a5281f', '#c8472f')[k % 2], .35), (2.0, .9, .9), (0, -.3, a), 10) for k, a in enumerate((0, 1.3, 2.5, 3.8, 5))]
    return [q.ob()]
def gelo():  # blocos de gelo empilhados, com peças de carne lá dentro
    q = P(); g = P(); rg = random.Random(3); a = [mat(c, .12) for c in ('#9fdcf5', '#b9e8fb', '#86cdee')]; q.caixa((1.72, 1.32, .12), (0, 0, .07), madeira('#b98a58'), .03)
    B = [((-.42, -.3, .42), .82, .62, .6), ((.42, -.28, .42), .8, .64, .6), ((-.4, .33, .42), .84, .6, .6), ((.43, .33, .42), .78, .6, .6), ((-.3, -.05, 1.0), .86, .8, .56), ((.5, .08, .98), .62, .74, .52), ((.02, .05, 1.53), .8, .64, .5)]
    for i, (p, x, y, z) in enumerate(B): q.caixa((x, y, z), p, a[i % 3], .07, (0, 0, rg.uniform(-.09, .09))); q.caixa((x * .8, y * .75, .012), (p[0], p[1], p[2] + z / 2 + .004), mat('#eefaff', .3), .004, (0, 0, rg.uniform(-.1, .1)))
    for x, y, z, r in ((-.42, -.625, .42, 0), (.42, -.615, .44, 0), (-.28, -.465, 1.0, 0)):  # a carne presa no gelo, vista pela frente
        q.bola(.15, (x, y, z), mat('#e0585a', .35), (1.3, .12, .85), (0, .3, 0), 14); q.bola(.05, (x - .03, y - .018, z + .02), mat('#ffe9dc', .4), (1.2, .2, 1), n=8)
    for i in range(9): t = i * .7; q.bola(rg.uniform(.05, .1), (.78 * math.cos(t), .6 * math.sin(t), .16), mat('#eefaff', .3), (1.2, 1, .7), n=8)  # neve
    return [q.ob()]
def carrocarne():  # carro de inox com tabuleiros de carne
    q = P(); ix, e = metal(), mat(ESC, .5); L, B, H = 1.7, .85, 1.86
    [q.cil(.045, H - .12, (x * (L / 2 - .05), y * (B / 2 - .05), .12), ix, n=10) for x in (-1, 1) for y in (-1, 1)]; [q.cil(.09, .07, (x * (L / 2 - .05), y * (B / 2 - .05) - .035, .1), e, (pi / 2, 0, 0), n=12) for x in (-1, 1) for y in (-1, 1)]
    q.caixa((L, B, .07), (0, 0, H), ix, .03); q.caixa((L - .06, .03, H - .3), (0, B / 2 - .03, H / 2 + .1), mat('#c6d3df', .4), .01)
    for k, z in enumerate((.3, .72, 1.14, 1.56)):
        q.caixa((L - .1, B - .1, .05), (0, -.01, z), mat('#eef3f8', .35), .015); q.caixa((L - .1, .04, .1), (0, -B / 2 + .05, z + .03), (mat(VERM, .4), mat('#3f95cf', .4))[k % 2], .015)
        for i in range(4): peca_carne(q, ('bife', 'frango', 'salsichas', 'bife')[(i + k) % 4], (-.6 + i * .4, -.08, z + .03), .2 * (-1) ** i if (i + k) % 4 != 2 else 0, .82)
    for i, x in enumerate((-.5, .02, .52)): peca_carne(q, ('frango', 'bife', 'frango')[i], (x, 0, H + .035), .3 * i, 1.15)
    return [q.ob()]
def cestogigante():  # cesto de verga enorme cheio de baguetes: entra-se pela abertura da frente e fica-se tapado
    q = P(); v1, v2, esc = mat('#c98a45', .7), mat('#a9692d', .7), mat('#5a331a', .8); rg = random.Random(5); os = []; ab = .62  # meia abertura, em radianos
    R = lambda z: .84 + .16 * z / 1.0
    def arco(z, r, m, k=0): q.tubo([((R(z) + (.03 if (i + k) % 2 else -.03)) * math.sin(a), -(R(z) + (.03 if (i + k) % 2 else -.03)) * math.cos(a), z) for i, a in enumerate(ab + (2 * pi - 2 * ab) * j / 26 for j in range(27))], r, m, n=7)
    for i in range(9): arco(.12 + i * .115, .064, (v1, v2)[i % 2], i)
    q.tubo([(1.02 * math.sin(a), -1.02 * math.cos(a), 1.15) for a in (2 * pi * j / 34 for j in range(34))], .09, v2, True, 9); q.cil(.84, .07, (0, 0, .02), esc, n=30)
    for s in (-1, 1): q.tubo([(s * .5, -.71, .05), (s * .56, -.79, .6), (s * .6, -.83, 1.12)], .075, v2, n=8)  # ombreiras
    q.tubo([(.58 * math.cos(a), -.86 - .02 * math.sin(a), 1.12 + .0 * a) for a in (pi * j / 8 for j in range(9))], .05, v2, n=7)
    for i in range(17):  # baguetes de pé, encostadas à borda
        a = i * 2 * pi / 17 + .1; r = .78 if i % 2 else .66; h = rg.uniform(.92, 1.12); t = rg.uniform(.1, .22); x, y = r * math.sin(a), -r * math.cos(a); c = mat(('#e6a452', '#dc9440', '#eab265')[i % 3], .5)
        q.bola(.135, (x * 1.06, y * 1.06, 1.38), c, (1, 1, h * 3.7), (t * math.cos(a), t * math.sin(a), 0), 12)
        for k in (-.16, .02, .2): q.bola(.05, (x * 1.06 + (.115 + .1 * k) * math.sin(a), y * 1.06 - (.115 + .1 * k) * math.cos(a), 1.46 + k), mat('#fbe3b4', .6), (1.5, .8, .6), (0, .5, a), 8)
    return [q.ob()]
def bancadapao():  # bancada de amassar: massa, rolo, farinha e pães a levedar
    q = P(); w, w2, m, f = madeira('#d9a365'), madeira('#a9713f'), mat('#fbe9c8', .6), mat('#ffffff', .8); L, B = 2.5, 1.15; rg = random.Random(2)
    q.caixa((L, B, .16), (0, 0, 1.02), w, .05); q.caixa((L - .2, B - .2, .1), (0, 0, .3), w2, .03); [q.caixa((.17, .17, .96), (x * (L / 2 - .14), y * (B / 2 - .14), .48), w2, .04) for x in (-1, 1) for y in (-1, 1)]; [q.caixa((L - .3, .06, .16), (0, y * (B / 2 - .1), .88), w2, .02) for y in (-1, 1)]
    q.bola(.4, (-.62, .02, 1.12), f, (1.35, 1.05, .05), n=22); q.bola(.36, (-.62, .02, 1.2), m, (1.15, 1, .56), n=24); q.bola(.1, (-.5, -.1, 1.38), m, (1.6, .5, .35), (0, 0, .5), 12)
    q.cil(.1, .8, (.05, -.22, 1.2), madeira('#c4823f'), (0, pi / 2, .28), .03, 18); [q.cil(.045, .2, (.05 + s * .0 + (.8 if s > 0 else -.2) * math.cos(.28), -.22 + (.8 if s > 0 else -.2) * math.sin(.28), 1.2), mat(VERM, .4), (0, pi / 2, .28), .02, 12) for s in (-1, 1)]
    q.torno([(0, 0), (.2, 0), (.3, .2), (.27, .2), (.18, .04), (0, .04)], (.98, .3, 1.1), mat('#5fc4b8', .35), n=24); q.bola(.25, (.98, .3, 1.27), f, (1, 1, .4), n=18)
    for i in range(4): q.bola(.13, (.15 + i * .2, .36 - (i % 2) * .06, 1.15), m, (1, 1, .65), n=14)
    for x, c in ((-.7, '#fff6ea'), (.0, '#fff6ea'), (.7, '#fff6ea')): q.torno([(0, 0), (.24, 0), (.29, .16), (.26, .36), (.12, .46), (.17, .54), (0, .54)], (x, 0, .34), mat(c, .8), n=18); q.cil(.1, .02, (x, -.285, .52), mat('#e8a23c'), (pi / 2, 0, 0), .004, 16)
    return [q.ob()]
def sebe(L=2.7, B=.86, H=1.62, sem=4):  # sebe aparada a direito, com floricos: tapa como uma parede
    from pecas4 import verde
    rg = random.Random(sem); q = P(); q.caixa((L - .12, B - .12, H - .1), (0, 0, H / 2), mat('#3f9a3c', .8), .16, seg=4); q.caixa((L + .02, B + .02, .16), (0, 0, .08), madeira('#b98a58'), .04)
    def fl(x, y, z, a, inc, k): folha(q, (x, y, z), a, inc, rg.uniform(.24, .33), rg.uniform(.08, .105), verde(k), .8)
    nx, nz = 12, 6
    for lado in (-1, 1):
        for i in range(nx):
            for j in range(nz): z = .26 + (H - .42) * (j + .5) / nz; fl(-L / 2 + .12 + (L - .24) * (i + .5 * (j % 2) + .25) / nx, lado * (B / 2 - .1), z, lado * pi / 2 + rg.uniform(-.7, .7), .35 + rg.uniform(-.2, .25), int(j / nz * 2 + rg.random()))
        for i in range(4):
            for j in range(nz): fl(lado * (L / 2 - .1), -B / 2 + .14 + (B - .28) * (i + .5) / 4, .26 + (H - .42) * (j + .5) / nz, (0 if lado > 0 else pi) + rg.uniform(-.6, .6), .35 + rg.uniform(-.2, .25), int(j / nz * 2 + rg.random()))
    for i in range(14):
        for j in range(4): fl(-L / 2 + .14 + (L - .28) * (i + .5) / 14, -B / 2 + .12 + (B - .24) * (j + .5) / 4, H - .1, rg.uniform(0, 6.3), .5 + rg.uniform(-.3, .3), 2 + int(rg.random() * 1.7))
    for i in range(13):  # floricos
        c = mat(('#ff7fae', '#ffffff', '#ffd23f')[i % 3], .5); t = i % 3; x = -L / 2 + .2 + (L - .4) * ((i * .618) % 1); y, z = ((-B / 2 - .04, rg.uniform(.5, 1.4)) if t else (rg.uniform(-.25, .25), H + .06))
        for k in range(5): a = k * 1.2566; q.bola(.062, (x + .075 * math.cos(a), y + (.0 if t else .075 * math.sin(a)), z + (.075 * math.sin(a) if t else 0)), c, (1, .5, 1) if t else (1, 1, .5), n=8)
        q.bola(.045, (x, y - (.03 if t else 0), z + (0 if t else .03)), mat('#ff9a1f' if i % 3 != 2 else '#8a5a2a', .5), n=8)
    return [q.ob(pesa=False)]
def curva(pts, n=5):  # passa uma linha suave pelos pontos
    P_ = [V3(p) for p in pts]; P_ = [P_[0]] + P_ + [P_[-1]]; o = []
    for a, b, c, d in zip(P_, P_[1:], P_[2:], P_[3:]):
        for k in range(n): t = k / n; o.append(tuple(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o + [tuple(P_[-1])]
def regadorgigante():  # regador enorme de lata, a peça que se vê de longe no jardim
    q = P(); c, c2, e, w = mat('#ff8a5c', .28), mat('#e2643a', .35), metal(), mat('#fff6ea', .4)
    q.torno([(0, 0), (.86, 0), (.92, .05), (.8, 1.2), (.74, 1.28), (.66, 1.28), (.68, 1.12), (0, 1.1)], (-.25, 0, .03), c, n=36); [q.torno([(r, 0), (r + .05, .03), (r + .05, .1), (r, .13)], (-.25, 0, z), w, n=36) for r, z in ((.885, .16), (.805, 1.06))]
    q.cil(.66, .03, (-.25, 0, 1.17), mat('#3fb4e6', .15), n=32)
    q.tubo(curva([(.42, 0, .42), (.85, 0, .62), (1.2, 0, 1.0), (1.48, 0, 1.45)]), .15, c2, n=14, raio=None); q.torno([(0, 0), (.15, 0), (.36, .26), (.36, .32), (0, .36)], (1.44, 0, 1.38), w, (0, .62, 0), 26)
    for i in range(12): a = i * 2.4; r = .28 * math.sqrt(i / 12); q.bola(.028, (1.44 + (.36 * math.sin(.62)) + r * math.cos(a) * math.cos(.62), r * math.sin(a), 1.38 + .365 * math.cos(.62) - r * math.cos(a) * math.sin(.62)), mat(ESC), n=6)
    q.tubo(curva([(-1.0, 0, .35), (-1.55, 0, .55), (-1.72, 0, 1.0), (-1.5, 0, 1.42), (-.98, 0, 1.2)]), .085, c2, n=12); q.tubo(curva([(-.9, 0, 1.28), (-.62, 0, 1.72), (-.1, 0, 1.86), (.28, 0, 1.6), (.42, 0, 1.22)]), .085, c2, n=12)
    for s in (-1, 1):  # malmequer pintado de cada lado
        for k in range(8): a = k * pi / 4; q.bola(.13, (-.25 + .2 * math.cos(a), s * .845, .66 + .2 * math.sin(a)), w, (1, .22, 1), n=10)
        q.bola(.115, (-.25, s * .865, .66), mat('#ffd23f', .4), (1, .35, 1), n=12)
    return [q.ob()]
def girassois():  # floreira com girassóis da altura das personagens
    rg = random.Random(6); q = P(); q.caixa((1.9, .8, .5), (0, 0, .25), madeira('#c98546'), .06); q.caixa((1.96, .86, .1), (0, 0, .5), madeira('#a9713f'), .03); q.caixa((1.74, .64, .04), (0, 0, .54), mat('#5b3826', .9), .01); g1, g2 = mat('#4aa53f', .5), mat('#6cbf48', .5, 0, 'folha')
    for i, (x, y, h) in enumerate(((-.62, .06, 1.42), (0, .12, 1.72), (.62, .04, 1.5), (-.3, -.16, 1.12), (.33, -.16, 1.2))):
        q.tubo([(x, y, .5), (x + .03, y + .03, h * .7), (x, y - .02, h)], .042, g1, n=8)
        for k in range(3): folha(q, (x, y, .62 + k * (h - .75) / 3.2), i * 1.7 + k * 2.3, .35, .42, .13, g2, .8)
        r = .3 if h > 1.3 else .24; inc = .95; C = V3((x, y - .06, h + .06)); n = V3((0, -math.sin(inc), math.cos(inc))); u = V3((1, 0, 0)); v = n.cross(u)
        for k in range(14):
            a = k * 2 * pi / 14; d = u * math.cos(a) + v * math.sin(a); o = C + d * r * .95; q.bola(r * .4, tuple(o), mat(('#ffc21f', '#ffae12')[k % 2], .45), (1.1, .5, .3), (0, 0, 0) if False else (inc, 0, 0), 8)
        q.bola(r * .72, tuple(C + n * .02), mat('#7a4322', .7), (1, 1, .38), (inc, 0, 0), 16); q.bola(r * .4, tuple(C + n * .085), mat('#5a2f18', .8), (1, 1, .3), (inc, 0, 0), 12)
    return [q.ob()]
def presente(cor='#3fa7e0', fita='#ffffff', bolas='#6cc0ee'):  # presente enorme com a tampa levantada: entra-se pela frente e fica-se tapado
    q = P(); m, m2, f, esc = mat(cor, .45), mat(bolas, .45), mat(fita, .35), mat('#2f2440', .9); W, H = 1.0, 1.42; rg = random.Random(3)
    q.caixa((2 * W, .07, H), (0, W, H / 2), m, .02); [q.caixa((.07, 2 * W, H), (s * W, 0, H / 2), m, .02) for s in (-1, 1)]; [q.caixa((.42, .07, H), (s * (W - .21), -W, H / 2), m, .02) for s in (-1, 1)]; q.caixa((2 * W, .07, .3), (0, -W, H - .15), m, .02)
    q.caixa((2 * W - .1, 2 * W - .1, .04), (0, 0, .03), esc, .01); q.caixa((2 * W - .14, .03, H - .08), (0, W - .06, H / 2), mat('#4a3a5e', .9), .01); q.caixa((2 * W - .1, 2 * W - .1, .03), (0, 0, H - .06), esc, .01)
    for s in (-1, 1):  # pintas dos lados e da frente
        for i in range(7): q.cil(.09, .014, (s * (W + .034), -.78 + .52 * (i % 4) + .13 * (i // 4), .3 + .36 * ((i * 2) % 4) * .9), m2, (0, s * pi / 2, 0), .003, 16)
        q.cil(.085, .014, (s * .72, -W - .034, .36), m2, (pi / 2, 0, 0), .003, 16); q.cil(.085, .014, (s * .9, -W - .034, .82), m2, (pi / 2, 0, 0), .003, 16)
        q.caixa((.03, .3, H), (s * (W + .035), 0, H / 2), f, .01)
    T = (.1, -.06, .05); q.caixa((2 * W + .2, 2 * W + .2, .26), (.02, .05, H + .16), m2, .05, T); q.caixa((.32, 2 * W + .23, .29), (.02, .05, H + .16), f, .03, T); q.caixa((2 * W + .23, .32, .29), (.02, .05, H + .16), f, .03, T)
    for s in (-1, 1):  # laço
        q.tubo(curva([(0, .03, H + .32), (s * .26, -.06, H + .55), (s * .56, -.05, H + .56), (s * .58, .06, H + .4), (s * .28, .08, H + .33), (0, .03, H + .32)]), .068, f, n=9); q.tubo(curva([(0, .0, H + .33), (s * .2, -.32, H + .36), (s * .34, -.62, H + .3)]), .06, f, n=8)
    q.bola(.13, (0, .03, H + .38), f, (1.1, 1, .85), n=14)
    return [q.ob()]
def tombola():  # tômbola do sorteio, com as senhas às voltas
    q = P(); r, o, e, w = mat(VERM, .4), mat('#ffc629', .35), mat(ESC, .5), mat('#fff6ea', .5); rg = random.Random(7); R = .68; C = (0, 0, 1.2)
    q.caixa((1.9, 1.1, .16), (0, 0, .08), r, .05); q.caixa((1.7, .9, .08), (0, 0, .19), o, .03)
    for s in (-1, 1):
        for y in (-1, 1): q.tubo([(s * .8, y * .42, .2), (s * .8, 0, 1.2)], .055, r, n=9)
        q.cil(.13, .14, (s * .73, 0, 1.2), o, (0, s * pi / 2, 0), .03, 18); q.cil(R + .02, .06, (s * .6, 0, 1.2), o, (0, s * pi / 2, 0), .02, 36)
    q.tubo([(.88, 0, 1.2), (1.02, 0, 1.2), (1.02, -.3, 1.42)], .035, e, n=8); q.bola(.08, (1.05, -.3, 1.43), r, n=12)
    for k in range(10): a = k * pi / 5; q.caixa((1.2, .045, .045), (0, R * math.sin(a), 1.2 + R * math.cos(a)), o, .012, (-a, 0, 0))  # varas do tambor
    q.cil(R - .05, .03, (0, 0, 1.2), mat('#ffe08a', .5), (0, pi / 2, 0), .01, 30)
    for i in range(46):  # senhas
        a = rg.uniform(0, 6.3); d = (R - .14) * math.sqrt(rg.random()); y, z = d * math.cos(a), d * math.sin(a) * .62 - .16; q.caixa((.24, .15, .014), (rg.uniform(-.46, .46), y, 1.2 + z), mat(('#ff7fae', '#ffffff', '#ffd84a', '#7fd3ff', '#8fe08a')[i % 5], .7), .003, (rg.uniform(0, 3), rg.uniform(0, 3), rg.uniform(0, 3)))
    q.caixa((1.1, .05, .24), (0, -.55, .36), w, .02); [q.caixa((.1, .02, .1), (-.4 + i * .2, -.585, .36), mat(('#e23b34', '#3f95cf')[i % 2], .5), .02) for i in range(5)]
    return [q.ob()]
def baloes():  # molho de balões preso a um peso
    q = P(); rg = random.Random(5); q.caixa((.62, .62, .3), (0, 0, .15), mat('#7a63c9', .4), .05); q.caixa((.66, .16, .32), (0, 0, .16), mat('#ffc629', .35), .03); q.caixa((.16, .66, .32), (0, 0, .16), mat('#ffc629', .35), .03); f = mat('#fff6ea', .6)
    for i, (x, y, z) in enumerate(((-.42, .05, 1.3), (.42, .05, 1.36), (0, -.28, 1.2), (0, .34, 1.45), (-.24, -.06, 1.72), (.26, -.06, 1.74), (0, .1, 2.02))):
        c = mat(('#e8362f', '#ffc629', '#3fa7e0', '#8a6fd6', '#5fbf57', '#ff7fae', '#e8362f')[i], .18); q.bola(.29, (x, y, z), c, (1, 1, 1.16), n=18); q.torno([(0, 0), (.05, 0), (0, .06)], (x, y, z - .375), c, n=8); q.bola(.05, (x - .1, y - .2, z + .16), mat('#ffffff', .2), (1.1, .5, 1.4), n=8); q.tubo([(x, y, z - .36), (x * .45, y * .45, .75), (0, 0, .3)], .009, f, n=4)
    return [q.ob(pesa=False)]
# ---- praça do carro: quiosques com balcão, arbustos altos em vaso ----
def balcao(q, cor, topo, frente, W=1.6, B=1.2, H=.95):  # balcão em U, aberto atrás: entra-se por lá
    q.caixa((2 * W, .62, H), (0, -B + .31, H / 2), cor, .06); q.caixa((2 * W + .08, .7, .08), (0, -B + .31, H + .03), topo, .03); q.caixa((2 * W + .04, .66, .12), (0, -B + .31, .06), mat(ESC, .6), .02)
    for s in (-1, 1): q.caixa((.46, 2 * B - .6, H), (s * (W - .23), .3, H / 2), cor, .05); q.caixa((.52, 2 * B - .56, .08), (s * (W - .23), .3, H + .03), topo, .03)
    n = 9; [q.caixa((2 * W / n - .06, .03, H - .3), (-W + (i + .5) * 2 * W / n, -B - .01, H / 2 + .05), frente, .012) for i in range(n)]
    q.caixa((2 * W - .9, 2 * B - .64, .03), (0, .3, .015), mat('#d8c3a5', .8), .008)
def cobertura(q, a, b, W=1.6, B=1.2, z=1.5, n=8):  # toldo às riscas, com franja a toda a volta
    w = W + .12; y0, y1 = -.6, B + .02  # o balcão da frente fica à vista
    for i in range(n):
        m = a if i % 2 else b; q.grelha(lambda u, v, i=i: V3((-w + (i + u) * 2 * w / n, y0 + (y1 - y0) * v, z + .3 * math.sin(v * pi) ** .75)), 1, 10, m, .04)
        x = -w + (i + .5) * 2 * w / n; [q.caixa((2 * w / n - .01, .04, .2), (x, y, z - .07), m, .015) for y in (y0, y1)]
    [q.cil(.05, z, (x * (W - .1), y, 0), mat('#fff6ea', .4), n=12) for x in (-1, 1) for y in (-.52, B - .12)]
def letreiro(q, cor, z=1.84, y=-.8):  # tabuleta redonda deitada para a câmara; devolve onde pôr o desenho
    s, c = math.sin(.6), math.cos(.6); f = lambda x, h, f=.1: (x, y - s * f + c * h, z + c * f + s * h)
    q.cil(.47, .07, f(0, 0, 0), mat('#fff6ea', .4), (.6, 0, 0), .02, 32); q.cil(.4, .03, f(0, 0, .055), cor, (.6, 0, 0), .01, 32); return f
def quiosque_gelados():
    q = P(); g = P(); r, w = mat('#ff86b0', .35), mat('#fff6ea', .4); balcao(q, r, w, w); S = ('#ff9fbe', '#8fe0c4', '#7a3f22', '#ffe08a', '#ffffff', '#b892e8', '#ff8a5c')
    q.caixa((2.5, .56, .1), (0, -.86, 1.04), inox(), .02)
    for i in range(6): x = -1.02 + i * .41; q.caixa((.36, .46, .05), (x, -.86, 1.1), w, .015); [q.bola(.11, (x + dx, -.86 + dy, 1.16), mat(S[i], .55), (1.1, 1.1, .8), n=12) for dx, dy in ((-.07, -.1), (.08, -.08), (-.06, .09), (.08, .1))]
    g.grelha(lambda u, t: V3(((u - .5) * 2.6, -1.16 + .22 * (1 - math.cos(t * pi / 2)), 1.0 + .34 * math.sin(t * pi / 2))), 2, 8, mat('#cdf3ff', .05, 0, 'vidro'), .012)
    for i in range(3): q.torno([(0, 0), (.02, 0), (.12, .3), (.1, .3), (0, .25)], (-1.37, .0 + i * .3, 1.0), mat('#e0a052', .6), n=14); q.bola(.13, (-1.37, i * .3, 1.36), mat(S[i], .5), n=14)
    for i in range(4): q.torno([(0, 0), (.08, 0), (.11, .16), (0, .16)], (1.37, -.1 + i * .27, .99), mat(S[(i + 3) % 7], .4), n=14)
    cobertura(q, r, w); p = letreiro(q, mat('#8fe0f0', .4), 1.86, -.28); q.tubo([p(0, -.3), p(0, -.02)], .1, mat('#e0a052', .6), n=10, raio=None); [q.bola(k, p(x, h, .12), mat(c, .5), n=14) for k, x, h, c in ((.13, -.1, .06, '#ff86b0'), (.13, .1, .06, '#fff3dc'), (.12, 0, .2, '#7a3f22'))]
    return [q.ob(), g.ob(pesa=False)]
def quiosque_cafe():
    q = P(); d, c, w = madeira('#7a4428'), mat('#2f7d6b', .4), mat('#fff1dc', .4); balcao(q, d, w, madeira('#a9683c')); r = mat('#d8322b', .3)
    q.caixa((.95, .46, .42), (-.72, -.86, 1.3), r, .08, seg=4); q.caixa((.9, .5, .08), (-.72, -.88, 1.03), inox(), .02); q.caixa((.98, .48, .05), (-.72, -.86, 1.53), inox(), .02); [q.cil(.045, .12, (-.72 + s * .22, -1.1, 1.12), inox(), n=12) for s in (-1, 1)]
    for i in range(3): q.torno([(0, 0), (.05, 0), (.08, .11), (.065, .11), (0, .04)], (-.05 + i * .2, -.98, .99), mat('#ffffff', .3), n=14)
    q.cil(.24, .03, (.95, -.86, .99), w, n=24); q.torno([(0, 0), (.19, 0), (.19, .13), (0, .13)], (.95, -.86, 1.02), mat('#8a4a2a', .5), n=22); q.bola(.05, (.95, -.86, 1.2), mat(VERM, .3), n=10); [q.bola(.045, (.95 + .15 * math.cos(a), -.86 + .15 * math.sin(a), 1.16), w, n=8) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.25)]
    for i in range(3): q.cil(.13, .28, (1.37, .0 + i * .34, .99), mat(('#d8322b', '#2f7d6b', '#e8a23c')[i], .4), n=16); q.cil(.14, .04, (1.37, i * .34, 1.27), mat(ESC, .5), n=16)
    [q.caixa((.3, .24, .12), (-1.37, .0 + i * .36, 1.05), madeira('#d99a55'), .04) for i in range(3)]
    for i in range(3): x = -1.0 + i * 1.0; q.cil(.2, .04, (x, -1.66, .02), mat(ESC, .5), n=18); q.cil(.04, .6, (x, -1.66, .04), inox(), n=10); q.cil(.21, .1, (x, -1.66, .64), c, n=20, b=.03)
    W, B, z = 1.6, 1.2, 1.55; [q.caixa((.11, .11, z), (x * (W - .1), y, z / 2), d, .02) for x in (-1, 1) for y in (-B + .08, B - .2)]; [q.caixa((2 * W + .3, .1, .14), (0, y, z), d, .02) for y in (-B + .08, B - .2)]
    for i in range(11): q.caixa((.17, 2 * B + .1, .06), (-W + .02 + i * (2 * W - .04) / 10, -.04, z + .1), (c, w)[i % 2], .02)
    for i in range(9): q.bola(.06, (-W + .1 + i * (2 * W - .2) / 8, -B - .02, z - .12), mat('#ffd84a', .3, 1.6), n=8)
    p = letreiro(q, mat('#7a4428', .4), 1.88, -.8); q.cil(.17, .1, p(-.03, 0, .06), w, (.6, 0, 0), .03, 22); q.cil(.13, .02, p(-.03, 0, .165), mat('#5a2d1b', .4), (.6, 0, 0), .005, 20); q.tubo([p(.12, .07, .1), p(.25, .06, .1), p(.25, -.06, .1), p(.12, -.07, .1)], .03, w, n=8)
    return [q.ob()]
def quiosque_flores():
    from pecas4 import verde
    q = P(); g, w = mat('#58b368', .4), mat('#fff6ea', .4); rg = random.Random(8); balcao(q, madeira('#d9a873'), w, madeira('#c08a50')); S = ('#ff5f8f', '#ffd23f', '#ffffff', '#a374e0', '#ff8a3c', '#e8362f')
    def ramo(x, y, z, k, e=1.0):
        q.torno([(0, 0), (.13 * e, 0), (.17 * e, .28 * e), (.14 * e, .28 * e), (0, .22 * e)], (x, y, z), mat(('#8fd0e8', '#b9a1e6', '#ffb6c9')[k % 3], .35), n=10); q.bola(.17 * e, (x, y, z + .34 * e), verde(1), (1, 1, .7), n=8)
        for i in range(5): a = i * 2.4; rr = .15 * e * math.sqrt(i / 5); q.bola(.1 * e, (x + rr * math.cos(a), y + rr * math.sin(a), z + (.5 - .02 * i) * e), mat(S[(k + (i % 3 == 0)) % 6], .5), (1, 1, .75), n=6)
    [ramo(-1.2 + i * .48, -.86, .98, i, .95) for i in range(6)]; [ramo(s * 1.37, .1 + i * .5, .98, i + (3 if s > 0 else 0), .9) for s in (-1, 1) for i in range(2)]
    q.caixa((2.9, .42, .3), (0, -1.48, .15), madeira('#b27a45'), .03); [ramo(-1.2 + i * .48, -1.48, .22, i + 2, 1.05) for i in range(6)]
    cobertura(q, g, w); p = letreiro(q, g, 1.86, -.28); [q.bola(.12, p(.17 * math.cos(a), .17 * math.sin(a), .1), mat('#ff5f8f', .45), (1, 1, .7), n=12) for a in [i * 2 * pi / 5 + .3 for i in range(5)]]; q.bola(.1, p(0, 0, .14), mat('#ffd23f', .4), n=12)
    return [q.ob()]
def quiosque_telemoveis():  # ilha de vitrinas com telemóveis e capas
    q = P(); g = P(); b, w, e = mat('#3b6fd4', .35), mat('#f4f7ff', .35), mat(ESC, .4); S = ('#ff5f8f', '#ffd23f', '#35c2a5', '#a374e0', '#ff8a3c', '#4fa8f0'); X, Y = 1.35, 1.05
    q.caixa((2 * X, 2 * Y, .7), (0, 0, .35), w, .1, seg=4); q.caixa((2 * X + .03, 2 * Y + .03, .12), (0, 0, .08), b, .05); q.caixa((2 * X + .03, 2 * Y + .03, .08), (0, 0, .7), b, .03); q.caixa((2 * X - .1, 2 * Y - .1, .04), (0, 0, .75), mat('#e6ecff', .4), .01)
    def tel(x, y, z, c, r, s=1.0): q.caixa((.17 * s, .03, .3 * s), (x, y, z), mat(c, .3), .025, r); 
    for s in (-1, 1):
        for i in range(8): q.caixa((.19, .32, .035), (-1.12 + i * .32, s * .78, .84), mat(S[i % 6], .3), .02, (-s * -.45, 0, 0)); q.caixa((.15, .26, .02), (-1.12 + i * .32, s * .79, .865), mat('#1d2540', .1), .01, (-s * -.45, 0, 0))
        for i in range(3): q.caixa((.32, .19, .035), (s * 1.1, -.42 + i * .42, .84), mat(S[(i + 2) % 6], .3), .02, (0, s * .45, 0))
    q.caixa((1.3, .8, 1.15), (0, 0, 1.3), b, .08, seg=4); q.caixa((1.36, .86, .1), (0, 0, 1.88), w, .03)
    for s in (-1, 1):
        for i in range(5):
            for j in range(2): q.caixa((.17, .04, .3), (-.46 + i * .23, s * .42, 1.12 + j * .4), mat(S[(i + j * 2) % 6], .35), .03)
    q.caixa((.52, .86, .07), (0, 0, 1.96), e, .06); q.caixa((.44, .7, .03), (0, 0, 2.0), mat('#7fe0ff', .2, .8), .02); q.caixa((.16, .16, .02), (-.1, .16, 2.02), mat('#ffd23f', .4), .03); q.caixa((.16, .16, .02), (.1, .16, 2.02), mat('#ff5f8f', .4), .03); q.caixa((.16, .16, .02), (-.1, -.06, 2.02), mat('#35c2a5', .4), .03); q.caixa((.16, .16, .02), (.1, -.06, 2.02), w, .03)
    return [q.ob()]
def pipocas():  # carrinho das pipocas
    q = P(); r, w, o = mat(VERM, .35), mat('#fff6ea', .4), mat('#ffc629', .35); rg = random.Random(6); q.caixa((1.5, .9, .6), (0, 0, .62), r, .06); [q.caixa((.14, .02, .5), (-.6 + i * .3, s * .455, .62), w, .008) for i in range(5) for s in (-1, 1)]; q.caixa((1.58, .98, .07), (0, 0, .94), o, .02)
    for s in (-1, 1): q.cil(.36, .08, (.35, s * .5 + .04, .36), o, (pi / 2, 0, 0), .02, 26); q.cil(.27, .1, (.35, s * .5 + .05, .36), r, (pi / 2, 0, 0), .02, 22); q.cil(.07, .13, (.35, s * .5 + .065, .36), o, (pi / 2, 0, 0), .02, 12); q.tubo([(-.7, s * .36, .78), (-1.05, s * .36, .9)], .035, o, n=8)
    q.tubo([(-1.05, -.4, .9), (-1.05, .4, .9)], .05, mat(ESC, .5), n=8); q.cil(.05, .35, (-.55, 0, 0), mat(ESC, .5), n=10)
    [q.caixa((.06, .06, .72), (x * .68, y * .38, 1.32), o, .015) for x in (-1, 1) for y in (-1, 1)]; q.caixa((1.28, .7, .3), (0, 0, 1.1), mat('#fff0b8', .7), .06)
    for i in range(70): q.bola(.075, (rg.uniform(-.58, .58), rg.uniform(-.32, .32), 1.27 + rg.uniform(0, .1)), mat(('#fff6d8', '#ffe79a')[i % 2], .7), (1, rg.uniform(.7, 1.1), .9), n=7)
    n = 8; W = .86
    for i in range(n): q.grelha(lambda u, v, i=i: V3((-W + (i + u) * 2 * W / n, -.58 + 1.16 * v, 1.7 + .26 * math.sin(v * pi) ** .75)), 1, 10, r if i % 2 else w, .04); [q.caixa((2 * W / n - .01, .03, .14), (-W + (i + .5) * 2 * W / n, y, 1.66), r if i % 2 else w, .01) for y in (-.58, .58)]
    return [q.ob()]
def folhagem(q, rg, f, n, L=.2):  # folhas espalhadas por uma superfície f(u, v) -> ponto, ângulo, subida
    from pecas4 import verde
    for i in range(n): p, a, inc = f((i + .5) / n, i * 2.39996); folha(q, p, a + rg.uniform(-.5, .5), inc + rg.uniform(-.2, .3), L * rg.uniform(.85, 1.2), L * .36, verde(int(p[2] * 1.3 + rg.random() * 1.6)), .7)
def vasoq(q, L, B, H, m, f):  # floreira quadrada com pé e rebordo
    q.caixa((L - .1, B - .1, .08), (0, 0, .04), mat(ESC, .6), .01); q.caixa((L, B, H - .06), (0, 0, H / 2 + .03), m, .04); q.caixa((L + .08, B + .08, .1), (0, 0, H - .02), f, .03); q.caixa((L - .1, B - .1, .03), (0, 0, H + .03), mat('#5b3826', .9), .01)
def cipreste():  # arbusto alto em bico, em vaso
    q = P(); rg = random.Random(2); vasoq(q, .78, .78, .55, mat('#f3ede2', .5), mat('#c9a063', .4)); q.torno([(0, 0), (.3, .02), (.4, .25), (.3, .85), (.12, 1.32), (0, 1.42)], (0, 0, .56), mat('#2a7a3a', .8), n=18)
    folhagem(q, rg, lambda u, a: ((r := .41 * (1 - u ** 1.6) + .02) * math.cos(a), r * math.sin(a), .66 + 1.26 * u) and (((.41 * (1 - u ** 1.6) + .02) * math.cos(a), (.41 * (1 - u ** 1.6) + .02) * math.sin(a), .66 + 1.26 * u), a, 1.0), 170, .19); return [q.ob(pesa=False)]
def buxo():  # arbusto de duas bolas, aparado
    q = P(); rg = random.Random(3); vasoq(q, .72, .72, .5, mat('#f3ede2', .5), mat('#c9a063', .4)); q.cil(.06, .9, (0, 0, .5), madeira('#8a5a36'), n=10)
    for z, r, n in ((.98, .39, 110), (1.7, .27, 65)):
        q.bola(r - .04, (0, 0, z), mat('#2a7a3a', .8), n=18)
        folhagem(q, rg, lambda u, a, z=z, r=r: (((s := r * math.sqrt(1 - (2 * u - 1) ** 2)) * math.cos(a) * .95, s * math.sin(a) * .95, z + r * (2 * u - 1) * .95), a, (2 * u - 1) * 1.3 + .3), n, .16)
    return [q.ob(pesa=False)]
def floreira(L=2.8):  # floreira comprida com arbustos altos: tapa como uma parede
    q = P(); rg = random.Random(5); vasoq(q, L, .8, .55, mat('#f3ede2', .5), mat('#c9a063', .4)); N = 5
    for k in range(N):
        x = -L / 2 + .36 + k * (L - .72) / (N - 1); h = (1.25, 1.02, 1.36, 1.08, 1.22)[k]; R = .34; q.bola(1, (x, 0, .55 + h / 2), mat('#2a7a3a', .8), (R - .03, R - .03, h / 2), n=14)
        folhagem(q, rg, lambda u, a, x=x, h=h: ((x + R * (s := math.sqrt(max(0, 1 - (2 * u - 1) ** 2))) * math.cos(a), R * s * math.sin(a), .55 + h / 2 + h / 2 * (2 * u - 1) * .96), a, .5 + .7 * u), 56, .22)
    from pecas3 import flor
    [q.bola(.07, (-L / 2 + .16 + i * (L - .32) / 13, s * .33, .66), mat(('#ff7fae', '#ffffff', '#ffd23f')[i % 3], .5), (1, 1, .8), n=8) for i in range(14) for s in (-1, 1)]; return [q.ob(pesa=False)]
def carro_exposto():  # o carro do sorteio com cordão de veludo à volta
    from pecas4 import carro_sorteio
    q = P(); o, r = mat('#e8b53a', .25), mat('#c22f3a', .5); n = 10; R = 2.12; A = [i * 2 * pi / n + .3 for i in range(n)]
    for a in A: x, y = R * math.cos(a), R * math.sin(a); q.torno([(0, 0), (.17, 0), (.15, .05), (.035, .08), (.035, .8), (.07, .84), (.07, .9), (0, .94)], (x, y, 0), o, n=12)
    for i, a in enumerate(A): b = a + 2 * pi / n; q.tubo([(R * math.cos(a + (b - a) * t) * (1 if t in (0, 1) else .985), R * math.sin(a + (b - a) * t), .78 - .24 * math.sin(t * pi)) for t in (0, .17, .33, .5, .67, .83, 1)], .035, r, n=7)
    return carro_sorteio() + [q.ob()]
def banco_praca():  # banco comprido entre dois vasos com arbustos altos
    q = P(); rg = random.Random(9); m, e = madeira('#c98a4e'), mat('#f3ede2', .5); [q.caixa((2.0, .15, .08), (0, -.3 + i * .2, .52), m, .02) for i in range(4)]; q.caixa((1.9, .5, .4), (0, 0, .24), e, .03)
    for s in (-1, 1):
        x = s * 1.32
        for a, b, z, k in ((.76, .86, .3, e), (.82, .92, .6, mat('#c9a063', .4))): q.caixa((a, b, .6 if k is e else .1), (x, 0, z), k, .03)
        q.bola(1, (x, 0, 1.18), mat('#2a7a3a', .8), (.31, .31, .56), n=14); folhagem(q, rg, lambda u, a, x=x: ((x + .35 * (s := math.sqrt(max(0, 1 - (2 * u - 1) ** 2))) * math.cos(a), .35 * s * math.sin(a), 1.18 + .58 * (2 * u - 1)), a, .5 + .7 * u), 70, .21)
    return [q.ob(pesa=False)]
# ---- caixas de pagamento e entrada ----
def algarismo(q, n, x, y, z, e, m, r=.035):  # 1, 2 ou 3 deitado, para se ler da câmara
    T = {1: [(-.3, .3), (0, .55), (0, -.55)], 2: [(-.32, .32), (-.18, .53), (.16, .53), (.32, .3), (.24, .02), (-.34, -.53), (.36, -.53)], 3: [(-.3, .46), (.1, .54), (.32, .3), (.04, .03), (.34, -.24), (.1, -.54), (-.32, -.44)]}[n]
    q.tubo([(x + a * e, y + b * e, z) for a, b in T], r, m, n=8)
def caixa_dupla(n=1, cor='#e8433a'):  # duas caixas de tapete com o corredor de quem atende no meio, debaixo do letreiro: passa-se por dentro
    q = P(); c, w, d, i = mat(cor, .4), mat('#fbf6ec', .4), mat(ESC, .5), inox(); L = 3.2; k0 = [('caixa', 0), ('leite', 0), ('garrafa', 2), ('saco', 1), ('melancia', 0), ('caixa', 0), ('leite', 0), ('garrafa', 2)]; os = []
    for s in (-1, 1):
        x = s * 1.22; q.caixa((.76, L, .86), (x, 0, .43), w, .07, seg=4); q.caixa((.79, L + .03, .15), (x, 0, .1), c, .05); q.caixa((.79, L + .03, .07), (x, 0, .84), c, .03)
        q.caixa((.54, 1.9, .05), (x, .52, .89), d, .02); [q.caixa((.54, .014, .014), (x, -.36 + j * .16, .918), mat('#5b5480'), .004) for j in range(12)]; q.caixa((.6, .86, .04), (x, -1.08, .885), i, .015); q.caixa((.5, .06, .1), (x, -.5, .94), mat('#ffc629', .4), .02)
        q.caixa((.07, .5, .32), (s * .92, -.42, 1.14), d, .03, (0, 0, s * .3)); q.caixa((.02, .42, .24), (s * .92 + s * .045, -.42, 1.15), mat('#7fe0ff', .3, 1.2), .01, (0, 0, s * .3)); q.cil(.03, .26, (s * .92, -.42, .86), i, n=10)  # ecrã
        q.caixa((.16, .2, .09), (s * 1.42, -.62, .97), mat('#3b4a7a', .4), .03, (.3, 0, 0)); q.caixa((.09, .3, .5), (s * 1.5, 1.4, 1.1), c, .03)
        for j in range(6): t, k = k0[(j + (3 if s > 0 else 0)) % 8]; os.append(copia(PR[t][k], (x + (-1) ** j * .11, 1.3 - j * .3, .92), .6 * j, 1.0))
        for j in range(2): q.caixa((.3, .22, .34), (x - .02 + j * .04, -1.36 + j * .32, 1.07), mat(('#ffd23f', '#5fc4b8')[(j + (s > 0)) % 2], .7), .04); q.tubo([(x - .1, -1.36 + j * .32, 1.24), (x, -1.36 + j * .32, 1.36), (x + .1, -1.36 + j * .32, 1.24)], .014, d, n=6)
        [q.cil(.045, .9, (s * .88, y, .86), i, n=12) for y in (.95, -.95)]
    q.cil(.24, .1, (0, -.1, .56), mat('#4a78d0', .5), n=20, b=.03); q.cil(.04, .5, (0, -.1, .06), i, n=10); q.cil(.26, .05, (0, -.1, .02), d, n=18)
    q.caixa((1.96, 2.2, .16), (0, 0, 1.78), c, .07, seg=4); q.caixa((1.72, 1.96, .04), (0, 0, 1.87), w, .03); q.cil(.62, .05, (0, -.12, 1.87), c, n=36); algarismo(q, n, 0, -.12, 1.935, .72, mat('#ffffff', .4), .075); [q.bola(.1, (s * .7, .8, 1.92), mat(('#6ddc5a', '#6ddc5a')[s > 0], .3, 1.7), (1, 1, .7), n=14) for s in (-1, 1)]
    return [q.ob()] + os
def caixa_auto():  # caixa automática, com balança e sacos
    q = P(); b, w, d = mat('#2f86e5', .35), mat('#f6f8ff', .35), mat(ESC, .45); q.caixa((1.5, .85, .82), (0, 0, .41), w, .08, seg=4); q.caixa((1.53, .88, .14), (0, 0, .09), b, .04); q.caixa((1.53, .88, .06), (0, 0, .82), b, .03); q.caixa((.52, .6, .04), (-.42, -.08, .87), inox(), .015); q.caixa((.3, .34, .02), (-.42, -.1, .895), d, .01)
    q.caixa((.58, .3, 1.0), (.0, .24, 1.3), b, .08, seg=4); q.caixa((.5, .08, .46), (0, .06, 1.5), d, .04, (-.3, 0, 0)); q.caixa((.42, .03, .37), (0, .015, 1.51), mat('#9df0ff', .2, 1.3), .02, (-.3, 0, 0)); [q.caixa((.14, .02, .07), (-.1 + k * .2, -.0, 1.42), mat(('#6ddc5a', '#ffc629')[k], .4, .6), .015, (-.3, 0, 0)) for k in range(2)]; q.caixa((.12, .16, .1), (.17, .0, 1.05), mat('#3b4a7a', .4), .03, (-.5, 0, 0))
    q.cil(.03, .16, (0, .24, 1.8), inox(), n=8); q.cil(.1, .12, (0, .24, 1.9), mat('#6ddc5a', .3, 1.8), n=18, b=.03)
    for k, c in enumerate(('#ff8a3c', '#5fc4b8')): x = .48 + k * .0; q.caixa((.36, .24, .4), (x, -.18 + k * .32, 1.05), mat(c, .7), .05); q.tubo([(x - .11, -.18 + k * .32, 1.24), (x, -.18 + k * .32, 1.38), (x + .11, -.18 + k * .32, 1.24)], .016, d, n=6)
    q.torno([(0, 0), (.07, 0), (.07, .2), (.03, .28), (.03, .34), (0, .34)], (-.5, .08, .89), mat('#58b84a', .2), n=14); q.bola(.1, (-.34, -.14, .98), mat('#e8362f', .3), n=14); return [q.ob()]
def cacifos():  # parede de cacifos coloridos, na entrada
    q = P(); L = 2.7; C = ('#e8433a', '#ffc629', '#2f86e5', '#4fb35a', '#8a6fd6'); q.caixa((L, .72, 1.86), (0, 0, .95), mat('#dfe5f2', .4), .05); q.caixa((L + .06, .78, .1), (0, 0, .05), mat(ESC, .5), .02); q.caixa((L + .06, .78, .09), (0, 0, 1.88), mat('#2f86e5', .4), .03)
    for i in range(5):
        for j in range(3): x, z = -L / 2 + .28 + i * .535, .4 + j * .56; q.caixa((.49, .05, .51), (x, -.36, z), mat(C[(i + j * 2) % 5], .4), .03); q.cil(.035, .05, (x + .15, -.385, z), inox(), (pi / 2, 0, 0), .008, 12); [q.caixa((.2, .015, .02), (x - .06, -.392, z + .13 + k * .05), mat(ESC, .5), .004) for k in range(2)]; q.caixa((.49, .05, .51), (x, .36, z), mat('#c8d0e2', .5), .03)
    [q.caixa((.42, .4, .03), (-L / 2 + .28 + i * .535, 0, 1.935), mat(C[i], .4), .02) for i in range(5)]; return [q.ob()]
def foguetao():  # foguetão de moedas para as crianças, à saída
    q = P(); r, w, o, b = mat('#e8362f', .2), mat('#fdf8ee', .2), mat('#ffc629', .3), mat('#2f86e5', .3); q.torno([(0, 0), (.95, 0), (.98, .06), (.9, .3), (0, .3)], (0, 0, 0), b, n=36); q.torno([(0, 0), (.8, 0), (.8, .05), (0, .05)], (0, 0, .3), o, n=36); [q.bola(.06, (.87 * math.cos(a), .87 * math.sin(a), .31), mat('#fff2b0', .3, 1.6), n=8) for a in [k * pi / 7 for k in range(14)]]
    q.cil(.16, .3, (0, 0, .3), inox(), n=16); R = (0, 1.22, 0); D = V3((math.sin(1.22), 0, math.cos(1.22))); O = V3((-.86, 0, .72)); f = lambda t: tuple(O + D * t)
    q.torno([(0, 0), (.26, 0), (.4, .28), (.45, .75), (.4, 1.15)], f(0), w, R, 32); q.torno([(.4, 0), (.41, .02), (.27, .4), (.1, .64), (0, .68)], f(1.14), r, R, 32); q.torno([(.44, 0), (.47, .02), (.47, .12), (.43, .14)], f(.98), o, R, 32); q.torno([(0, -.2), (.2, -.2), (.3, -.02), (.26, .02)], f(0), mat(ESC, .4), R, 24); q.torno([(0, -.5), (.1, -.34), (.17, -.2), (0, -.16)], f(0), mat('#ff9a2e', .4, 1.0), R, 16)
    for a in (0, 2.1, 4.2):  # barbatanas
        y, h = math.sin(a + pi / 2), math.cos(a + pi / 2); n = V3((-math.cos(1.22), 0, math.sin(1.22))) * math.cos(a) + V3((0, 1, 0)) * math.sin(a); P0 = [O + D * .05 + n * .28, O + D * .6 + n * .4, O + D * .1 + n * .78, O + D * -.22 + n * .74]; P0 = P0 if a else [P0[0], P0[3], P0[2], P0[1]]; q.grelha(lambda u, v, P0=P0: P0[0].lerp(P0[1], u).lerp(P0[3].lerp(P0[2], u), v), 3, 3, r, .07)
    q.bola(.27, f(.62)[:2] + (f(.62)[2] + .33,), mat('#8fe0ff', .1), (1.25, .95, .8), n=20); q.torno([(.24, 0), (.3, .02), (.3, .08), (.24, .1)], (f(.62)[0], 0, f(.62)[2] + .27), o, (0, -.35, 0), 24, (1.25, 1, 1)); q.caixa((.3, .24, .62), (.72, -.6, .5), o, .06); q.caixa((.16, .03, .05), (.72, -.735, .66), mat(ESC, .4), .01); q.caixa((.18, .03, .12), (.72, -.735, .5), r, .02)
    return [q.ob()]
def grua():  # máquina de apanhar peluches
    q = P(); g = P(); r, d, o = mat('#d94f9b', .3), mat(ESC, .5), mat('#ffc629', .3); rg = random.Random(4); q.caixa((1.15, 1.05, .8), (0, 0, .4), r, .07, seg=4); q.caixa((1.18, 1.08, .1), (0, 0, .05), d, .03); q.caixa((1.02, .34, .1), (0, -.58, .8), o, .04); q.cil(.03, .16, (-.22, -.6, .84), d, n=8); q.bola(.07, (-.22, -.6, 1.02), mat('#e8362f', .3), n=12); q.cil(.07, .05, (.18, -.6, .85), mat('#6ddc5a', .3, .8), n=14); q.caixa((.42, .03, .3), (.22, -.53, .38), d, .02)
    [q.caixa((.08, .08, 1.0), (x * .52, y * .47, 1.28), o, .02) for x in (-1, 1) for y in (-1, 1)]; q.caixa((1.2, 1.1, .2), (0, 0, 1.84), r, .06); q.caixa((.8, .7, .04), (0, 0, 1.95), o, .03); q.torno([(0, 0), (.24, 0), (.24, .04), (0, .04)], (0, 0, 1.96), mat('#fff6ea', .4), n=20)
    for k in range(17):  # peluches
        x, y = rg.uniform(-.38, .38), rg.uniform(-.34, .34); z = .92 + (k % 3) * .11; c = mat(('#8fd0f5', '#ffd86b', '#ff9fbe', '#b7e08a', '#c9a6f0', '#e0a066')[k % 6], .8); q.bola(.13, (x, y, z), c, (1, 1, .92), n=12); [q.bola(.05, (x + s * .08, y, z + .11), c, n=8) for s in (-1, 1)]; [q.bola(.017, (x + s * .045, y - .118, z + .03), d, n=6) for s in (-1, 1)]
    q.cil(.02, .25, (.05, 0, 1.5), inox(), n=8); q.bola(.06, (.05, 0, 1.48), inox(), n=10); [q.tubo([(.05, 0, 1.47), (.05 + .13 * math.cos(a), .13 * math.sin(a), 1.4), (.05 + .06 * math.cos(a), .06 * math.sin(a), 1.28)], .017, inox(), n=6) for a in (0, 2.1, 4.2)]
    return [q.ob()]
# ---- armazém ----
def camiao_aberto():  # camião a descarregar: entra-se por trás e sai-se pela porta do lado
    from pecas5 import rodas
    q = P(); c, w, e, v = mat('#2f9fd8', .3), mat('#fff6ea', .4), mat(ESC, .5), mat('#2b3f63', .08); H = 1.78; rg = random.Random(3)
    q.caixa((5.1, 2.1, .08), (-.85, 0, .06), madeira('#b98a58'), .02)
    def lado(x0, x1, s): m = (x0 + x1) / 2; q.caixa((x1 - x0, .2, H), (m, s * 1.0, H / 2 + .08), w, .05); q.caixa((x1 - x0 - .02, .22, .26), (m, s * 1.0, .42), c, .02)
    lado(-3.4, 1.7, 1); lado(-3.4, -.45, -1); lado(1.3, 1.7, -1); q.caixa((.2, 2.1, H), (1.62, 0, H / 2 + .08), w, .05)
    q.caixa((5.12, 2.16, .12), (-.85, 0, H + .12), w, .06, seg=4); [q.caixa((.16, 2.0, .05), (-3.0 + i * 1.07, 0, H + .19), mat('#d9e4ee', .4), .02) for i in range(5)]; q.caixa((1.5, 1.2, .03), (-.9, 0, H + .19), c, .02); q.caixa((.62, .62, .02), (-.9, 0, H + .22), madeira('#d99a55'), .02, (0, 0, .3)); q.caixa((.66, .12, .02), (-.9, 0, H + .235), mat('#fff6ea', .5), .004, (0, 0, .3))
    [q.caixa((.95, .06, H - .1), (-3.4 - .1, s * 1.42, H / 2 + .08), mat('#e9e2f2', .45), .03, (0, 0, s * 2.2)) for s in (-1, 1)]
    q.caixa((1.55, 1.96, 1.42), (2.62, 0, 1.02), c, .26, seg=6); q.caixa((.03, 1.6, .54), (3.41, 0, 1.3), v, .1); [q.caixa((.72, .03, .5), (2.75, s * .985, 1.3), v, .08) for s in (-1, 1)]; [q.bola(.15, (3.38, s * .7, .66), mat('#fffbe0', .2, 1.1), (.4, 1, 1), n=14) for s in (-1, 1)]; q.caixa((.1, 1.8, .24), (3.4, 0, .34), e, .05)
    for x in (-2.7, -2.0, 2.55):
        for s in (-1, 1): q.cil(.36, .2, (x, s * 1.03 + .1, .36), e, (pi / 2, 0, 0), .05, 22); q.cil(.18, .22, (x, s * 1.04 + .11, .36), inox(), (pi / 2, 0, 0), .02, 16)
    caixacartao(q, (.62, .56, .6), (1.18, .52, .1), .1); caixacartao(q, (.5, .46, .44), (1.2, .5, .7), -.2)
    return [q.ob()]
def caixas_nivel(q, rg, L, z, h=.62):
    x = -L / 2 + .16
    while x < L / 2 - .5: w = min(rg.uniform(.55, .86), L / 2 - .1 - x); caixacartao(q, (w - .05, .82, h * rg.uniform(.78, 1)), (x + w / 2, 0, z), rg.uniform(-.05, .05)); x += w
def estante_tunel(L=3.4):  # estante industrial sem o andar de baixo: passa-se por baixo
    q = P(); rg = random.Random(8); az, la = mat('#2456b8', .4), mat('#ffc629', .4); [q.caixa((.12, .12, 2.02), (x * (L / 2 - .06), y * .5, 1.01), az, .02) for x in (-1, 1) for y in (-1, 1)]
    for x in (-1, 1): q.caixa((.14, .14, .5), (x * (L / 2 - .06), -.5, .3), la, .02); q.caixa((.14, .14, .5), (x * (L / 2 - .06), .5, .3), la, .02); q.tubo([(x * (L / 2 - .06), -.5, 1.2), (x * (L / 2 - .06), .5, 1.9)], .02, az, n=6)
    [q.caixa((L - .1, .08, .16), (0, y * .5, 1.18), la, .02) for y in (-1, 1)]; q.caixa((L - .15, 1.02, .05), (0, 0, 1.24), madeira('#c98a4e'), .01); caixas_nivel(q, rg, L, 1.27, .72); return [q.ob()]
def tapete_rolante(L=5.4):  # passadeira de rolos com caixas a andar
    q = P(); rg = random.Random(6); v, e, o = mat('#3fa45b', .4), mat(ESC, .5), mat('#ffc629', .4)
    for s in (-1, 1): q.caixa((L, .1, .2), (0, s * .48, .82), v, .03); [q.caixa((.1, .1, .8), (-L / 2 + .3 + i * (L - .6) / 4, s * .46, .4), e, .02) for i in range(5)]
    q.caixa((L - .1, .84, .5), (0, 0, .42), mat('#4a4468', .6), .03); n = 26; [q.cil(.075, .86, (-L / 2 + .12 + i * (L - .24) / (n - 1), .43, .84), inox(), (pi / 2, 0, 0), .01, 10) for i in range(n)]
    for s in (-1, 1): q.caixa((.16, 1.1, .3), (s * (L / 2 + .02), 0, .78), o, .04); q.caixa((.3, .3, .5), (s * (L / 2 - .25), -.62, .7), o, .05); q.cil(.07, .05, (s * (L / 2 - .25), -.77, .8), mat('#e8362f', .3, .6), (pi / 2, 0, 0), .01, 14)
    for i, (w, h) in enumerate(((.8, .7), (.62, .55), (.86, .82), (.66, .62), (.8, .78), (.6, .6))): x = -L / 2 + .55 + i * .86; caixacartao(q, (w, .7, h), (x, 0, .92), rg.uniform(-.2, .2)); 
    for i in (0, 3): x = -L / 2 + .55 + i * .86; caixacartao(q, (.5, .48, .4), (x, 0, .92 + (.7, .62)[i // 3]), .3)
    return [q.ob()]
def palete(q, x, y, z, r=0):
    m = madeira('#c98f52'); c, s = math.cos(r), math.sin(r); [q.caixa((.2, 1.06, .045), (x + c * u, y + s * u, z + .13), m, .01, (0, 0, r)) for u in (-.5, -.25, 0, .25, .5)]; [q.caixa((1.2, .13, .1), (x - s * w, y + c * w, z + .055), madeira('#a8713a'), .01, (0, 0, r)) for w in (-.45, 0, .45)]
def paletes_vazias():
    q = P(); rg = random.Random(2); [palete(q, rg.uniform(-.04, .04), rg.uniform(-.04, .04), i * .158, rg.uniform(-.06, .06)) for i in range(11)]; return [q.ob()]
def palete_filme(cor='#3fa7e0', k=1):  # palete cheia, embrulhada em película
    q = P(); rg = random.Random(k); palete(q, 0, 0, 0); m, m2 = mat(cor, .3), mat('#fff6ea', .4)
    for z in range(4):
        for i in range(3):
            for j in range(2): q.caixa((.375, .49, .375), (-.385 + i * .385, -.25 + j * .5, .36 + z * .385), (m, m2)[(i + j + z) % 2], .035)
    f = mat('#e6f6ff', .08); [q.caixa((1.19, 1.05, .035), (0, 0, z), f, .01) for z in (.42, .8, 1.18, 1.56)]; [q.caixa((.06, 1.07, 1.56), (x, 0, .94), mat('#ffc629', .5), .01) for x in (-.3, .3)]; return [q.ob()]
def escritorio():  # cabine do encarregado, com janelas: esconde
    q = P(); b, w, e, t = mat('#e8862e', .4), mat('#fdf5e6', .4), mat(ESC, .5), mat('#3b5f8f', .15); X, Y, H = 1.5, 1.15, 1.72; q.caixa((2 * X, 2 * Y, .04), (0, 0, .03), mat('#8d9ab8', .7), .01)
    q.caixa((2 * X, .1, H), (0, Y - .05, H / 2), w, .03); [q.caixa((.1, 2 * Y, H), (s * (X - .05), 0, H / 2), w, .03) for s in (-1, 1)]; q.caixa((1.5, .1, H), (-X + .75, -Y + .05, H / 2), w, .03); q.caixa((.3, .1, H), (X - .15, -Y + .05, H / 2), w, .03)
    q.caixa((1.5, .13, .3), (-X + .75, -Y + .05, .2), b, .02); [q.caixa((.13, 2 * Y + .02, .3), (s * (X - .05), 0, .2), b, .02) for s in (-1, 1)]; q.caixa((1.16, .14, .62), (-X + .76, -Y + .05, 1.15), t, .03); [q.caixa((.14, 1.6, .62), (s * (X - .05), 0, 1.15), t, .03) for s in (-1, 1)]
    q.caixa((2 * X + .24, 2 * Y + .24, .14), (0, 0, H + .07), b, .05); q.caixa((2 * X - .1, 2 * Y - .1, .04), (0, 0, H + .15), mat('#f3a75c', .4), .03); q.caixa((.9, .7, .22), (.7, .35, H + .24), inox(), .04); q.cil(.26, .03, (.7, .35, H + .345), e, n=22); q.cil(.1, .12, (-1.1, -.7, H + .15), mat('#ffc629', .3, 1.6), n=16, b=.03)
    q.caixa((.72, .56, .02), (-.55, .2, H + .175), mat('#fff6ea', .5), .03); [q.caixa((.5, .05, .02), (-.55, .06 + k * .13, H + .19), e, .008) for k in range(3)]; return [q.ob()]
# ---- roupa (25/12/2026): a loja que o Jorge montou, refeita ----
def cabide(q, p, m, e=1.0):  # símbolo de um cabide; p(x, h) dá o ponto na placa
    q.tubo([p(0, .1 * e), p(-.36 * e, -.12 * e), p(.36 * e, -.12 * e)], .035 * e, m, True, 8); q.tubo([p(0, .1 * e), p(0, .19 * e), p(.08 * e, .25 * e), p(0, .33 * e), p(-.07 * e, .27 * e)], .03 * e, m, n=8)
def montra_roupa():  # montra comprida com três manequins e um painel atrás
    from pecas3 import manequim
    q = P(); l, r, w, a = mat('#c9a5e8', .5), mat('#7a56c8', .45), mat('#fff6ea', .5), mat(AMAR, .4); q.caixa((4.2, 1.3, .16), (0, 0, .08), l, .06); q.caixa((4.0, 1.1, .05), (0, 0, .18), w, .03)
    q.caixa((4.1, .12, 1.55), (0, .52, .95), r, .05); q.caixa((4.2, .18, .12), (0, .52, 1.76), a, .04); [q.caixa((.05, .02, 1.3), (-1.8 + i * .6, .45, .95), l, .01) for i in range(7)]
    for x, c1, c2, g, h, s in ((-1.3, '#2f9fe0', '#2f4a8c', .2, None, False), (0, '#ef6fa0', '#ffc629', 0, '#e8433a', True), (1.3, '#6cbf3f', '#7a4a2a', -.2, '#fff1dc', False)): manequim(q, x, -.1, c1, c2, g, h, s)
    return [q.ob()]
def balcao_roupa():  # balcão de pagamento da loja, com sacos, roupa dobrada e o símbolo do cabide atrás
    from pecas3 import dobrada
    q = P(); l, r, w, a, e, m = mat('#c9a5e8', .5), mat('#7a56c8', .45), mat('#fff6ea', .4), mat(AMAR, .4), mat(ESC, .4), madeira('#dba25e')
    q.caixa((3.0, .8, .95), (0, -.25, .48), r, .1, seg=4); q.caixa((3.12, .92, .1), (0, -.25, .98), m, .04); q.caixa((3.02, .82, .12), (0, -.25, .08), e, .04); [q.caixa((.62, .04, .5), (-1.05 + i * .7, -.66, .52), l, .04) for i in range(4)]
    q.caixa((.5, .4, .1), (-.15, -.2, 1.08), e, .03); q.caixa((.5, .06, .36), (-.15, -.12, 1.32), e, .03, (-.25, 0, 0)); q.caixa((.42, .02, .28), (-.15, -.16, 1.32), mat('#8fe0f0', .2, .4), .01, (-.25, 0, 0))
    dobrada(q, .55, -.3, 1.03, 2, 3); dobrada(q, .98, -.25, 1.03, 5, 2)
    for x, c in ((-1.2, '#ef6fa0'), (-.78, '#35c2a5')): q.caixa((.34, .2, .4), (x, -.3, 1.23), mat(c, .5), .02); q.tubo([(x - .09, -.3, 1.42), (x - .07, -.3, 1.56), (x + .07, -.3, 1.56), (x + .09, -.3, 1.42)], .014, w, n=6)
    q.caixa((3.0, .14, 1.8), (0, .6, .9), l, .05); q.caixa((3.1, .22, .12), (0, .6, 1.82), a, .04); q.caixa((1.1, .05, .8), (.95, .52, 1.38), w, .05); cabide(q, lambda x, h: (.95 + x, .47, 1.34 + h), mat('#7a56c8', .4), 1.05)
    return [q.ob()]
def espelho_prova():  # espelho de três faces, com um pufe à frente
    q = P(); m, v, l = mat(AMAR, .4), mat('#cfeaf7', .05), mat('#ef6fa0', .8)
    for s, x, y, w in ((0, 0, .32, .95), (-1, -.8, .1, .8), (1, .8, .1, .8)): q.caixa((w, .1, 1.95), (x, y, .98), m, .04, (0, 0, -s * .6)); c, n = math.cos(-s * .6), math.sin(-s * .6); q.caixa((w - .16, .03, 1.75), (x + .05 * n, y - .05 * c, 1.0), v, .02, (0, 0, -s * .6))
    q.torno([(0, 0), (.4, 0), (.46, .1), (.46, .3), (.38, .42), (0, .45)], (0, -.5, 0), l, n=28); q.bola(.05, (0, -.5, .44), m, n=10); return [q.ob()]
def mesa_roupa():  # mesa redonda de dois andares com camisolas dobradas e um busto em cima
    from pecas3 import CORES as K
    q = P(); m, w = madeira('#dba25e'), mat('#fff6ea', .5); q.cil(1.12, .1, (0, 0, .62), m, n=40, b=.03); q.cil(.85, .56, (0, 0, .04), w, n=36, b=.05); q.cil(.62, .42, (0, 0, .72), w, n=32, b=.04); q.cil(.7, .08, (0, 0, 1.12), m, n=32, b=.03)
    for R, z, n, k in ((.88, .72, 9, 3), (.5, 1.2, 5, 2)):
        for i in range(n):
            a = i * 2 * pi / n
            for j in range(k): q.caixa((.36, .32, .085), (R * math.cos(a), R * math.sin(a), z + .045 + j * .083), mat(K[(i * 3 + j * 2) % 8], .85), .035, (0, 0, a + pi / 2))
    p = mat('#f1e4d6', .4); q.torno([(0, 0), (.16, 0), (.17, .08), (.16, .2), (.2, .38), (.16, .47), (.065, .52), (.06, .62), (0, .63)], (0, 0, 1.2), mat('#e8433a', .85), n=26); q.torno([(.09, .0), (.12, .03), (.08, .09), (.06, .06)], (0, 0, 1.7), mat('#ffc629', .8), n=20); q.bola(.07, (0, 0, 1.86), p, n=12); return [q.ob()]
# ---- vinhos (25/12/2026): a garrafeira que o Jorge montou, refeita ----
def aduelas(q, R, L, n=26, z0=0, a0=0, a1=2 * pi, eixo='x', c=(0, 0), esp=.07, tons=('#a9623a', '#b87245', '#9a5632')):  # barril deitado (eixo x) ou de pé (eixo z), feito de tábuas
    M = [madeira(t) for t in tons]; b = lambda t: R * (1 - .16 * (2 * t - 1) ** 2)
    for i in range(n):
        u0, u1 = a0 + (a1 - a0) * i / n - .012, a0 + (a1 - a0) * (i + 1) / n + .012
        def f(u, v, u0=u0, u1=u1):
            a, r, h = u0 + (u1 - u0) * u, b(v), (v - .5) * L
            return V3((c[0] + h, c[1] + r * math.cos(a), max(0, z0 + r * math.sin(a)))) if eixo == 'x' else V3((c[0] + r * math.cos(a), c[1] + r * math.sin(a), z0 + L / 2 + h))
        q.grelha(f, 2, 8, M[i % 3], esp)
    return b
def arco(q, R, x, z0, m, a0=0, a1=2 * pi, larg=.07, y=0):  # cinta de ferro num barril deitado
    n = 30; p = [(a0 + (a1 - a0) * i / n) for i in range(n + 1)]; q.tubo([(x, y + (R + .04) * math.cos(a), max(.05, z0 + (R + .04) * math.sin(a))) for a in p], larg, m, n=10)
def pipa_gigante():  # pipa deitada, aberta dos dois lados: passa-se por dentro
    q = P(); R, L, z = 1.22, 3.5, .8; a = -.7; fe, am = mat('#4a4658', .4), mat(AMAR, .4); b = aduelas(q, R, L, 24, z, a, pi - a, esp=.09)
    for v in (.03, .2, .8, .97): arco(q, b(v), (v - .5) * L, z, am if v in (.03, .97) else fe, a, pi - a, .08)
    q.caixa((L - .3, 1.7, .03), (0, 0, .02), madeira('#7a4428'), .01)
    for s in (-1, 1):
        for k in (-1, 1): q.caixa((.3, .36, .34), (s * 1.0, k * 1.12, .17), madeira('#6b3a22'), .04)
    [q.bola(.11, (dx, dy, 2.02 + dz), mat('#7b3fa8', .35), n=12) for dx, dy, dz in ((-.2, 0, 0), (0, 0, 0), (.2, 0, 0), (-.1, .17, 0), (.1, .17, 0), (-.1, -.17, 0), (.1, -.17, 0), (0, 0, .1), (0, -.33, -.05), (0, .33, -.05))]
    for s in (-1, 1): q.bola(.2, (.42 * s, .05, 2.03), mat(VERDE, .6), (1.1, .75, .22), (0, .2 * s, .5 * s), 12)
    return [q.ob()]
def tampo(q, x, y, z, R, m, f):  # frente de um barril deitado, virada para -y
    q.torno([(0, 0), (R, 0), (R, .09), (0, .09)], (x, y + .02, z), m, (pi / 2, 0, 0), 26); q.torno([(R - .05, 0), (R + .05, 0), (R + .05, .14), (R - .05, .14), (R - .05, 0)], (x, y + .03, z), f, (pi / 2, 0, 0), 26); [q.caixa((.02, .02, 1.7 * R * math.cos(k * .5)), (x + k * R * .5, y - .075, z), madeira('#8a4a2a'), .004) for k in (-1, 0, 1)]
def barril_deitado(q, x, y, z, R, L):  # ao longo de y
    q.torno([(0, 0), (R * .84, 0), (R * .96, L * .22), (R, L * .5), (R * .96, L * .78), (R * .84, L), (0, L)], (x, y + L / 2, z), madeira('#b06a3c'), (pi / 2, 0, 0), 26); fe = mat('#4a4658', .4)
    for v, r in ((.17, .955), (.83, .955), (.36, 1.0), (.64, 1.0)): q.torno([(R * r - .03, -.035), (R * r + .025, -.035), (R * r + .025, .035), (R * r - .03, .035)], (x, y + L / 2 - v * L, z), fe, (pi / 2, 0, 0), 26)
    tampo(q, x, y - L / 2, z, R * .8, madeira('#d9a066'), fe); q.cil(.05, .12, (x, y - L / 2 - .06, z - R * .45), mat(AMAR, .3), (pi / 2, 0, 0), .01, 12); q.caixa((.03, .04, .12), (x, y - L / 2 - .15, z - R * .36), mat(AMAR, .3), .01)
def pilha_barris():  # três barris deitados com torneira, dois em baixo e um em cima
    q = P(); R, L = .54, 1.25; m = madeira('#7a4428'); [q.caixa((2.35, .16, .14), (0, y, .07), m, .03) for y in (-.38, .38)]
    for x, z in ((-.57, .64), (.57, .64), (0, 1.52)): barril_deitado(q, x, 0, z, R, L)
    for x in (-1.14, 0, 1.14): q.caixa((.18, 1.0, .2), (x, 0, .22), m, .03)
    return [q.ob()]
def barril_prova():  # barril de pé a fazer de mesa de provas, com garrafa, copos, queijo e uvas
    q = P(); g = P(); R, L = .62, 1.2; b = aduelas(q, R, L, 18, .02, eixo='z'); fe = mat('#4a4658', .4)
    for v in (.12, .32, .68, .88): q.torno([(b(v) - .02, -.035), (b(v) + .05, -.035), (b(v) + .05, .035), (b(v) - .02, .035)], (0, 0, .02 + v * L), fe, n=30)
    q.cil(.88, .09, (0, 0, 1.2), madeira('#d9a066'), n=36, b=.03); v = mat('#1f4a2c', .12)
    for x, y, c in ((-.18, .3, v), (.16, .38, mat('#5a1626', .12))): q.torno([(0, 0), (.1, 0), (.11, .03), (.11, .36), (.08, .46), (.042, .52), (.04, .66), (0, .66)], (x, y, 1.29), c, n=16); q.cil(.113, .17, (x, y, 1.4), mat('#fff1d6'), n=16, b=.004)
    for x, y in ((.5, .1), (.4, -.28), (-.55, .12)): g.torno([(0, 0), (.1, 0), (.1, .012), (.014, .03), (.014, .16), (.09, .22), (.105, .32), (.085, .4)], (x, y, 1.29), mat('#dff1ff', .08), n=16); g.bola(.085, (x, y, 1.55), mat('#8f1d3a', .15), (1, 1, .6), n=12)
    q.caixa((.62, .36, .04), (-.1, -.42, 1.31), madeira('#8a4a2a'), .015); q.torno([(0, 0), (.17, 0), (.17, .12), (0, .12)], (-.24, -.42, 1.33), mat('#ffc94a', .5), n=20); [q.bola(.055, (.08 + dx, -.42 + dy, 1.38 + dz), mat('#7b3fa8', .35), n=10) for dx, dy, dz in ((0, 0, 0), (.09, 0, 0), (.04, .08, 0), (.04, -.08, 0), (.05, 0, .08), (.13, .07, 0))]
    return [q.ob(), g.ob(pesa=False)]
def caixas_vinho():  # caixas de madeira empilhadas; as de cima estão abertas, com garrafas em palha
    q = P(); m, n, p = madeira('#d9a873'), madeira('#c08a50'), mat('#f0cf74', .9); G = ('#1f4a2c', '#5a1626', '#c9a23a')
    def cx(x, y, z, r, aberta, k):
        ca, sa = math.cos(r), math.sin(r); T = lambda a, b, h: (x + ca * a - sa * b, y + sa * a + ca * b, z + h); w, d, h = .98, .72, .52
        q.caixa((w, d, .05), T(0, 0, .03), n, .01, (0, 0, r)); [q.caixa((w, .05, h), T(0, s * (d / 2 - .02), h / 2), m, .012, (0, 0, r)) for s in (-1, 1)]; [q.caixa((.05, d, h), T(s * (w / 2 - .02), 0, h / 2), m, .012, (0, 0, r)) for s in (-1, 1)]
        q.caixa((.42, .015, .2), T(0, -d / 2 - .008, h / 2), mat('#8f1d3a', .6), .01, (0, 0, r))
        if not aberta: return q.caixa((w, d, .05), T(0, 0, h), n, .012, (0, 0, r))
        q.caixa((w - .1, d - .1, .3), T(0, 0, .2), p, .05, (0, 0, r))
        for i in range(4):
            for j in range(2): c = mat(G[(i + j + k) % 3], .15); o = T(-.33 + i * .22, -.15 + j * .3, .3); q.torno([(0, 0), (.085, 0), (.085, .12), (.035, .2), (.033, .32), (0, .32)], o, c, n=12); q.cil(.038, .1, (o[0], o[1], o[2] + .24), mat(('#b3202c', '#e0a62c')[(i + j) % 2], .3), n=10, b=.006)
    cx(-.52, 0, 0, .05, False, 0); cx(.55, .04, 0, -.06, False, 1); cx(-.45, .02, .56, -.08, False, 2); cx(.56, 0, .56, .1, True, 1); cx(-.4, 0, 1.12, .12, True, 0); return [q.ob()]
