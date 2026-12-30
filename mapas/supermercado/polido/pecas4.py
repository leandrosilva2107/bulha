# Peças da versão 2 do supermercado: carrinhos, congelados, jardim, tabuletas, centro e esconderijos. Nada mais baixo do que as personagens (1,2).
from pecas import *
from pecas2 import *
from pecas3 import CORES, flor
AG = '#2f86e5'
# ---- carrinhos e cestos ----
def fila_carrinhos(n=6):  # carrinhos encaixados uns nos outros, com guardas e sinal
    c = carrinho()[0]; q = P(); L = 1.25 + (n - 1) * .3; os = [copia(c, (-L / 2 + .62 + i * .3, 0, 0), 0, 1.15) for i in range(n)]
    for s in (-1, 1): q.tubo([(-L / 2 + .1, s * .46, 0), (-L / 2 + .1, s * .46, .62), (L / 2, s * .46, .62), (L / 2, s * .46, 0)], .04, mat(AG, .4), n=8)
    q.cil(.045, 1.6, (L / 2 + .06, 0, 0), inox(), n=12); q.caixa((.1, .62, .5), (L / 2 + .06, 0, 1.62), mat(AG, .4), .06); q.caixa((.03, .5, .38), (L / 2 + .0, 0, 1.62), mat('#fff6ea'), .03); return os + [q.ob()]
def abrigo_carrinhos(L=2.6):  # telheiro dos carrinhos, fechado atrás e dos lados: esconde
    q = P(); m, w = mat(AG, .4), mat('#fff6ea', .45); W = .85; n = 8
    for i in range(n): q.grelha(lambda u, v, i=i: V3((-L / 2 + (i + u) * L / n, -W + 2 * W * v, 1.42 + .55 * math.sin(v * pi) ** .8)), 1, 14, m if i % 2 else w, .05)
    for x in (-1, 1):
        q.tubo([(x * L / 2, -W + 2 * W * k / 16, 1.42 + .55 * math.sin(k / 16 * pi) ** .8) for k in range(17)], .05, m, n=8); [q.cil(.05, 1.45, (x * L / 2, y, 0), m, n=12) for y in (-W, W)]; q.caixa((.05, 1.5, 1.0), (x * L / 2, 0, .75), mat('#cfe6fb', .3), .02)
    q.caixa((L - .1, .05, 1.1), (0, W - .02, .78), mat('#cfe6fb', .3), .02); [q.caixa((L - .05, .07, .07), (0, W - .02, z), m, .02) for z in (.24, 1.32)]; q.caixa((1.3, .08, .42), (0, -W - .02, 1.5), w, .06); q.tubo([(-.3, -W - .08, 1.64), (-.2, -W - .08, 1.62), (-.12, -W - .08, 1.42), (.2, -W - .08, 1.42), (.28, -W - .08, 1.58), (-.17, -W - .08, 1.58)], .025, m, n=6); [q.bola(.035, (x, -W - .08, 1.35), m, n=8) for x in (-.08, .17)]; return [q.ob(pesa=False)]
def estacao_cestos():  # suporte com três pilhas de cestos
    q = P(); L = 2.3; g = mat(ESC, .5); q.caixa((L, .7, .08), (0, 0, .04), g, .03); [q.cil(.04, 1.85, (s * (L / 2 - .06), .25, .05), inox(), n=12) for s in (-1, 1)]; q.caixa((L + .1, .16, .42), (0, .25, 1.82), mat(VERM, .4), .08); q.caixa((L - .3, .04, .26), (0, .16, 1.82), mat('#fff6ea'), .05); q.torno([(.0, 0), (.13, 0), (.17, .15), (0, .15)], (0, .12, 1.74), mat(VERM, .4), n=14, esc=(1, .3, 1)); q.tubo([(-.14, .11, 1.88), (-.07, .11, 1.95), (.07, .11, 1.95), (.14, .11, 1.88)], .016, mat(VERM), n=6)
    for i, n in enumerate((9, 7, 10)):
        x = -.72 + i * .72
        for k in range(n): z = .1 + k * .125; m = mat((VERM, '#c92a27')[k % 2], .4); q.caixa((.54, .44, .1), (x, -.05, z + .05), m, .035, afina=1.08); q.caixa((.6, .5, .032), (x, -.05, z + .115), m, .014)
        q.caixa((.48, .38, .02), (x, -.05, .1 + n * .125 + .01), mat('#7d1719'), .008); q.tubo([(x - .26, -.28, .1 + n * .125), (x, -.2, .28 + n * .125), (x + .26, -.28, .1 + n * .125)], .018, g, n=6)
    return [q.ob()]
# ---- congelados ----
def floco(q, x, y, z, R, m, e=.02):  # floco de neve virado para a frente
    for i in range(6):
        a = i * pi / 3; u, w = math.cos(a), math.sin(a); q.tubo([(x, y, z), (x + R * u, y, z + R * w)], e, m, n=6)
        for s in (-1, 1): b = a + s * .75; q.tubo([(x + R * .58 * u, y, z + R * .58 * w), (x + R * .58 * u + R * .34 * math.cos(b), y, z + R * .58 * w + R * .34 * math.sin(b))], e * .85, m, n=6)
def congelador(n=3):  # armário de congelados com portas de vidro e gelo
    L = n * .92 + .1; q = P(); g = P(); c, b = mat('#7cc8ee', .35), mat('#f4fbff', .4); q.caixa((L, .16, 2.0), (0, .33, 1), b, .04); q.caixa((L, .85, .2), (0, 0, .1), c, .04); q.caixa((L, .92, .36), (0, -.03, 2.0), c, .08); q.caixa((L - .1, .03, 1.7), (0, .23, 1.05), mat('#dff5ff', .5, .5), .01); [floco(q, -L / 2 + .3 + i * (L - .6) / 2, -.51, 2.0, .13, mat('#ffffff', .4, .6)) for i in range(3)]
    for i in range(n + 1): q.caixa((.08, .8, 1.8), (-L / 2 + .05 + i * .92, 0, 1), b, .03)
    for i in range(n):
        x = -L / 2 + .51 + i * .92; g.caixa((.8, .02, 1.6), (x, -.38, 1.02), mat('#bfeeff', .05, 0, 'vidro'), .008); [q.caixa(a, (x + d, -.39, z), mat('#f2f6fb', .3), .015) for a, d, z in (((.05, .05, 1.64), -.4, 1.02), ((.05, .05, 1.64), .4, 1.02), ((.84, .05, .05), 0, .22), ((.84, .05, .05), 0, 1.82))]; q.tubo([(x + .3, -.44, .8), (x + .3, -.47, .84), (x + .3, -.47, 1.2), (x + .3, -.44, 1.24)], .018, inox(), n=6)
        for k in range(4):
            z = .24 + k * .4; q.caixa((.8, .55, .03), (x, .0, z), mat('#ffffff', .4), .01)
            for j in range(3): co = CORES[(i * 3 + k * 2 + j * 5) % 8]; q.caixa((.23, .3, .27 - .05 * (j == 1)), (x - .26 + j * .26, -.08, z + .15), mat(co, .5), .02); q.caixa((.15, .012, .1), (x - .26 + j * .26, -.235, z + .15), mat('#fff6ea'), .01)
        [q.bola(.05, (x - .36 + j * .12, -.4, .24), mat('#ffffff', .5), (1.2, .6, .7), n=8) for j in range(7)]
    return [q.ob(), g.ob()]
def ilha_congelados(L=3.0):  # arca comprida com vidro e prateleira por cima
    q = P(); g = P(); c, b = mat('#7cc8ee', .35), mat('#f4fbff', .4); q.caixa((L, 1.15, .78), (0, 0, .39), b, .1); q.caixa((L + .03, 1.18, .16), (0, 0, .1), c, .05); q.caixa((L + .03, 1.18, .1), (0, 0, .76), c, .04); q.caixa((L - .2, .95, .04), (0, 0, .72), mat('#e9f8ff', .5, .3), .01); n = int(L / .36)
    for i in range(n):
        for s in (-1, 1): co = CORES[(i * 3 + (s > 0) * 2) % 8]; q.caixa((.28, .36, .16), (-L / 2 + .28 + i * (L - .56) / (n - 1), s * .23, .81), mat(co, .5), .02, (.12 * s, 0, .06 * (-1) ** i)); q.caixa((.17, .16, .01), (-L / 2 + .28 + i * (L - .56) / (n - 1), s * .23, .897), mat('#fff6ea'), .003, (.12 * s, 0, .06 * (-1) ** i))
    for s in (-1, 1): g.caixa((L - .1, .5, .02), (0, s * .29, .95), mat('#bfeeff', .05, 0, 'vidro'), .005, (s * -.12, 0, 0)); q.caixa((.08, .1, 1.1), (s * (L / 2 - .08), 0, 1.3), inox(), .03)
    q.caixa((L, .62, .06), (0, 0, 1.36), b, .02); q.caixa((L, .62, .06), (0, 0, 1.84), c, .025); q.caixa((L - .1, .04, .5), (0, 0, 1.6), b, .01)
    for i in range(int(L / .3)):
        for s in (-1, 1): co = CORES[(i * 5 + (s > 0) * 3) % 8]; q.caixa((.22, .22, .3 + .07 * (i % 3 == 0)), (-L / 2 + .22 + i * (L - .44) / (int(L / .3) - 1), s * .17, 1.56), mat(co, .5), .02)
    floco(q, 0, -.61, .42, .2, mat(AG, .4), .024); [floco(q, s * L * .32, -.61, .42, .13, mat('#7cc8ee', .4)) for s in (-1, 1)]; return [q.ob(), g.ob()]
# ---- esconderijos de cada secção ----
def abobora(q, x, y, z, r, c, a=0):
    for i in range(7): t = a + i * 2 * pi / 7; q.bola(r * .62, (x + r * .45 * math.cos(t), y + r * .45 * math.sin(t), z + r * .7), mat(c, .5), (1, .72, 1.15), (0, 0, t), 12)
    q.tubo([(x, y, z + r * 1.3), (x + .02, y, z + r * 1.62), (x + r * .25, y, z + r * 1.75)], r * .12, mat('#6a8f3a', .7), n=6)
def palote():  # caixote gigante de abóboras: cabe lá uma personagem
    q = P(); m, n = madeira('#dba25e'), madeira('#c98546'); W = .82; [q.caixa((.14, .14, 1.3), (x * W, y * W, .65), n, .03) for x in (-1, 1) for y in (-1, 1)]
    for k in range(5): z = .2 + k * .25; [q.caixa((2 * W + .1, .07, .2), (0, s * W, z), m, .025) for s in (-1, 1)]; [q.caixa((.07, 2 * W + .1, .2), (s * W, 0, z), m, .025) for s in (-1, 1)]
    q.caixa((2 * W, 2 * W, .1), (0, 0, 1.12), mat('#e9c46a', .9), .04); q.caixa((.7, .03, .42), (0, -W - .05, .75), mat('#fff1dc'), .03); abobora(q, 0, -W - .07, .62, .13, '#f07f1f')
    for i, (x, y, r, c) in enumerate(((-.42, -.4, .33, '#f07f1f'), (.38, -.42, .3, '#ffb02e'), (.42, .3, .34, '#f07f1f'), (-.36, .36, .3, '#e8662a'), (.0, .0, .27, '#7da23c'))): abobora(q, x, y, 1.14 + (.16 if i == 4 else 0), r, c, i)
    return [q.ob(pesa=False)]
def carro_capa():  # carro da padaria tapado com um pano: esconde
    q = P(); a, b = .56, .52; m = mat('#fff1dc', .9)
    def f(u, v):
        t = u * 2 * pi; k = (abs(math.cos(t)) ** 5 + abs(math.sin(t)) ** 5) ** (-1 / 5); s = min(1, v / .22); R = math.sin(s * pi / 2) ** .7; o = 1 + max(0, v - .25) * (.13 + .05 * math.sin(t * 14)); z = 1.86 - .1 * (1 - math.cos(s * pi / 2)) - max(0, v - .22) / .78 * 1.52; return V3((a * k * R * o * math.cos(t), b * k * R * o * math.sin(t), z))
    q.grelha(f, 56, 14, m, .015)
    for h, c in ((.62, '#e8433a'), (.7, '#e8433a')): q.tubo([tuple(f(i / 40, h) * 1.012 + V3((0, 0, -.012 * f(i / 40, h).z))) for i in range(40)], .022, mat(c, .8), True, 6)
    q.bola(.17, (0, -b - .06, 1.3), mat('#dd9443', .5), (1.5, .3, .8), n=18); [q.bola(.035, (-.12 + i * .12, -b - .11, 1.31), mat('#f8d79b'), (.6, .4, 2.4), (0, .4, 0), 8) for i in range(3)]
    for x in (-.42, .42):
        for y in (-.38, .38): q.cil(.09, .06, (x, y + .03, .09), mat(ESC), (pi / 2, 0, 0), n=16); q.cil(.03, .25, (x, y, .12), inox(), n=8)
    q.caixa((1.0, .92, .05), (0, 0, .28), inox(), .02); return [q.ob(pesa=False)]
def caixa_gigante():  # caixa de cartão de um frigorífico, com buraco para entrar
    q = P(); m, n = mat('#cf9a5f', .85), mat('#b9834b', .85); W, D, H = .62, .56, 1.72; q.caixa((2 * W, .05, H), (0, D, H / 2), m, .015); [q.caixa((.05, 2 * D, H), (s * W, 0, H / 2), m, .015) for s in (-1, 1)]; q.caixa((.3, .05, H), (-W + .15, -D, H / 2), m, .015); q.caixa((.3, .05, H), (W - .15, -D, H / 2), m, .015); q.caixa((2 * W, .05, .55), (0, -D, H - .275), m, .015); q.caixa((2 * W - .06, 2 * D - .06, .03), (0, 0, .03), mat('#5b3826', .9), .01); q.caixa((2 * W - .1, .03, H - .1), (0, D - .06, H / 2), mat('#6a4526', .9), .01)
    q.caixa((2 * W, .5, .04), (0, D + .17, H + .13), n, .012, (.65, 0, 0)); q.caixa((2 * W, .5, .04), (0, -D - .2, H - .08), n, .012, (.5, 0, 0)); [q.caixa((.45, 2 * D, .04), (s * (W + .17), 0, H + .06), n, .012, (0, s * .35, 0)) for s in (-1, 1)]; q.caixa((2 * W - .08, 2 * D - .08, .03), (0, 0, H - .12), mat('#8d6136', .9), .01)
    for x in (-.42, .42): [q.caixa((.05, .02, .22), (x, -D - .03, 1.42), mat(VERM, .6), .008), [q.caixa((.05, .02, .13), (x + s * .04, -D - .03, 1.51), mat(VERM, .6), .008, (0, -s * .75, 0)) for s in (-1, 1)]]
    q.caixa((.34, .02, .2), (0, -D - .03, 1.4), mat('#fff6ea'), .01); return [q.ob()]
# ---- jardim ----
def verde(i): return mat(('#2f8f3c', '#46a93f', '#6cc24a', '#93d85c')[i % 4], .5, 0, 'folha')
def estante_plantas(L=2.5):  # degraus de madeira com vasos
    q = P(); m = madeira('#c98546'); rg = random.Random(4)
    for k, (y, h) in enumerate(((-.36, .42), (.0, .86), (.36, 1.3))):
        q.caixa((L, .38, .07), (0, y, h), m, .02); [q.caixa((.08, .34, h), (x, y, h / 2), madeira(MAD2), .02) for x in (-L / 2 + .08, 0, L / 2 - .08)]
        for i in range(5):
            x = -L / 2 + .27 + i * (L - .54) / 4; vaso(q, .13, (x, y, h + .03), ('#e07a45', '#fff1dc', '#5fb7d8')[(i + k) % 3]); t = (i * 2 + k) % 4; n = 9
            for j in range(n): folha(q, (x, y, h + .2), j * 2.4 + i, (1.35, .7, 1.1, .5)[t] - .05 * j, (.4, .3, .34, .26)[t] * rg.uniform(.85, 1.1), (.035, .07, .055, .08)[t], verde(j + t), .8)
            if t == 1: [flor(q, x + .1 * math.cos(a), y + .1 * math.sin(a) - .02, h + .46, ('#ef4a5a', '#ffffff', '#ef7fb4')[k], .05) for a in (0, 2.1, 4.2)]
            if t == 3: [q.bola(.045, (x + .12 * math.cos(a), y + .12 * math.sin(a), h + .36), mat(VERM, .3), n=8) for a in (.4, 1.9, 3.4, 5)]
    return [q.ob(pesa=False)]
def sacos_terra():  # sacos de terra empilhados numa palete
    q = P(); [q.caixa((.22, 1.05, .05), (-.55 + i * .275, 0, .13), madeira('#dba25e'), .015) for i in range(5)]; [q.caixa((1.34, .12, .1), (0, y, .05), madeira(), .015) for y in (-.43, 0, .43)]
    for k in range(7):
        for s in (-1, 1):
            x, z = s * .33, .16 + k * .21; c = ('#5a3d2b', '#4c9a3f')[(k // 2 + (s > 0)) % 2]; r = .05 * (-1) ** k * s; q.caixa((.63, .95, .2), (x, 0, z + .1), mat(c, .5), .085, (0, 0, r), seg=4); q.caixa((.5, .03, .1), (x, -.475, z + .1), mat('#ffe07a'), .02, (0, 0, r))
            if k == 6: q.caixa((.42, .5, .02), (x, 0, z + .2), mat('#ffe07a', .6), .02, (0, 0, r)); [folha(q, (x, -.05, z + .215), a, .35, .24, .07, verde(1), .3) for a in (.8, 2.3)]; q.bola(.05, (x, -.1, z + .22), mat('#5a3d2b'), (1, 1, .5), n=8)
    return [q.ob()]
def estufa():  # estufa pequena: entra-se e fica-se tapado
    q = P(); g = P(); w, v = mat('#ffffff', .4), mat('#a9dfc2', .35); L, D, H = 2.3, 1.7, 1.45; T = .55
    for x in (-1, 1):
        for y in (-1, 1): q.caixa((.08, .08, H), (x * L / 2, y * D / 2, H / 2), w, .02)
        q.tubo([(x * L / 2, -D / 2, H), (x * L / 2, 0, H + T), (x * L / 2, D / 2, H)], .045, w, n=6); q.caixa((.03, D - .1, H - .2), (x * L / 2, 0, H / 2 + .05), v, .008); q.grelha(lambda u, t: V3((x * L / 2, (u - .5) * D * (1 - t), H + T * t)), 4, 4, v)
    a = math.atan2(T, D / 2); S = math.hypot(T, D / 2)
    for s in (-1, 1):
        q.caixa((L + .16, S + .1, .04), (0, s * D / 4, H + T / 2 + .02), v, .01, (-s * a, 0, 0)); [q.caixa((.05, S + .12, .07), (-L / 2 + i * L / 4, s * D / 4, H + T / 2 + .03), w, .015, (-s * a, 0, 0)) for i in range(5)]
    q.caixa((L + .2, .1, .1), (0, 0, H + T + .03), w, .03); q.caixa((L, .04, H - .1), (0, D / 2, H / 2 + .05), v, .01)
    for s in (-1, 1): q.caixa((.68, .04, H - .1), (s * .8, -D / 2, H / 2 + .05), v, .01); q.caixa((.07, .07, H), (s * .45, -D / 2, H / 2), w, .02); vaso(q, .16, (s * .82, -D / 2 - .24, 0)); [folha(q, (s * .82, -D / 2 - .24, .22), j * 2.4, 1.2 - .06 * j, .42, .07, verde(j), .8) for j in range(9)]
    q.caixa((L + .06, .07, .22), (0, D / 2, .11), madeira(), .02); q.caixa((L + .1, D, .04), (0, 0, .02), madeira('#c98546'), .01); q.caixa((L, .07, .08), (0, -D / 2, H), w, .02); return [q.ob(pesa=False)]
def laranjeira():  # laranjeira em vaso grande: tapa e deixa cair laranjas
    q = P(); rg = random.Random(9); vaso(q, .42, (0, 0, 0), '#e07a45'); q.cil(.37, .03, (0, 0, .57), mat('#5b3826', .9)); q.tubo([(0, 0, .5), (.04, 0, .85), (-.02, .02, 1.2)], .09, madeira('#8a5a36'), n=10); R = .62; C = V3((0, 0, 1.55)); q.bola(R * .86, tuple(C), mat('#1f6b33', .8), n=20)
    for i in range(130):
        y = 1 - 2 * (i + .5) / 130; r = math.sqrt(1 - y * y); a = i * 2.39996; k = R * rg.uniform(.8, .95); folha(q, (C.x + r * math.cos(a) * k, C.y + r * math.sin(a) * k, C.z + y * k), a + rg.uniform(-.4, .4), .3 + y + rg.uniform(-.2, .2), rg.uniform(.2, .28), .075, verde(int((y + 1) * 1.6 + rg.random())), .8)
    for i in range(16): y = 1 - 2 * (i + .5) / 16; r = math.sqrt(1 - y * y); a = i * 2.4 + .5; q.bola(.095, (C.x + r * math.cos(a) * R * 1.08, C.y + r * math.sin(a) * R * 1.08, C.z + y * R * 1.05), mat('#ff9a2a', .4), n=12)
    return [q.ob(pesa=False)]
def mesa_sol(cor=VERM):  # mesa de esplanada com guarda-sol e duas cadeiras
    q = P(); w = mat('#ffffff', .4); m = madeira('#c98546'); q.cil(.3, .08, (0, 0, 0), mat(ESC), n=24, b=.03); q.cil(.035, 2.1, (0, 0, .05), w, n=10); q.cil(.5, .06, (0, 0, .78), m, n=32, b=.025); q.bola(.05, (0, 0, 2.27), mat(cor), n=10)
    for i in range(8): q.grelha(lambda u, v, i=i: (lambda a, r: V3((r * math.cos(a), r * math.sin(a), 2.24 - .45 * v ** 1.25 - .05 * math.sin(u * pi) * v)))((i + u) * pi / 4, .02 + v * .92), 6, 7, mat((cor, '#fff6ea')[i % 2], .8), .02)
    for s in (-1, 1): x = s * .72; q.caixa((.36, .38, .05), (x, 0, .46), mat(cor, .5), .02); q.caixa((.05, .38, .42), (x + s * .17, 0, .72), mat(cor, .5), .02, (0, s * .12, 0)); [q.tubo([(x + a * .15, b * .15, .45), (x + a * .18, b * .18, 0)], .018, w, n=6) for a in (-1, 1) for b in (-1, 1)]
    q.torno([(0, 0), (.035, 0), (.055, .08), (0, .03)], (.2, -.18, .84), w, n=12); q.torno([(0, 0), (.035, 0), (.055, .08), (0, .03)], (-.22, .12, .84), w, n=12); return [q.ob(pesa=False)]
def ferramentas(L=2.2):  # pás, ancinhos e regadores
    q = P(); m = mat('#3f9a57', .45); w = madeira('#dba25e'); q.caixa((L, .1, 1.85), (0, .32, .93), m, .04); q.caixa((L, .8, .28), (0, 0, .14), m, .05); q.caixa((L - .1, .1, .08), (0, .24, 1.05), mat('#fff1dc'), .02)
    for i in range(6):
        x = -L / 2 + .25 + i * (L - .5) / 5; q.cil(.022, 1.1, (x, .2, .3), w, n=10); c = mat(CORES[(i * 3) % 8], .4)
        if i % 3 == 0: q.torno([(0, 0), (.1, .06), (.12, .2), (.11, .34), (0, .36)], (x, .2, 1.36), inox(), n=16, esc=(1, .3, 1)); q.caixa((.16, .05, .05), (x, .2, .32), c, .02)
        elif i % 3 == 1: q.caixa((.3, .05, .05), (x, .2, 1.42), c, .02); [q.tubo([(x - .13 + j * .052, .2, 1.43), (x - .13 + j * .052, .17, 1.62)], .012, c, n=5) for j in range(6)]
        else: q.cil(.03, .1, (x, .2, 1.36), c, n=10); [q.tubo([(x, .2, 1.42), (x + (j - 3) * .03, .19, 1.55), (x + (j - 3) * .052, .15, 1.7)], .01, c, n=5) for j in range(7)]
    for i in range(3):
        x = -.68 + i * .68; c = mat(('#5fb7d8', '#ffc629', '#ef6fa0')[i], .4); q.torno([(0, 0), (.17, 0), (.18, .03), (.15, .3), (.12, .32), (0, .3)], (x, -.12, .28), c, n=22); q.tubo([(x + .14, -.12, .38), (x + .26, -.12, .5), (x + .3, -.12, .62)], .03, c, n=8); q.torno([(0, 0), (.03, 0), (.075, .06), (0, .07)], (x + .3, -.12, .6), c, (0, .4, 0), 14); q.tubo([(x - .13, -.12, .36), (x - .27, -.12, .48), (x - .2, -.12, .68), (x, -.12, .7), (x + .08, -.12, .6)], .02, c, n=6)
    return [q.ob()]
# ---- centro ----
def carro_sorteio():  # o carro do sorteio, com laço, num estrado redondo
    q = P(); g = P(); c, e, w = mat('#e8362f', .18), mat(ESC, .5), mat('#fff6ea', .4); q.torno([(0, 0), (1.66, 0), (1.66, .1), (1.6, .17), (0, .17)], (0, 0, 0), mat('#7a63c9', .4), n=48); q.torno([(0, 0), (1.5, 0), (1.5, .05), (0, .05)], (0, 0, .16), w, n=48); [q.bola(.055, (1.58 * math.cos(i * pi / 12), 1.58 * math.sin(i * pi / 12), .16), mat('#ffd84a', .3, 1.6), n=8) for i in range(24)]; z = .2
    q.caixa((2.7, 1.2, .5), (0, 0, z + .47), c, .2, seg=6); q.caixa((2.5, 1.12, .2), (0, 0, z + .26), e, .06); q.caixa((1.6, 1.06, .52), (-.12, 0, z + .92), c, .2, afina=.8, seg=6)
    v = mat('#2b3f63', .08)
    for s in (-1, 1):
        q.caixa((.56, .03, .3), (-.44, s * .485, z + .92), v, .06, (s * .17, 0, 0)); q.caixa((.52, .03, .3), (.16, s * .485, z + .92), v, .06, (s * .17, 0, 0)); q.caixa((.12, .1, .1), (.62, s * .64, z + .74), c, .04); q.caixa((.16, .02, .03), (-.3, s * .605, z + .6), inox(), .01); q.caixa((.16, .02, .03), (.3, s * .605, z + .6), inox(), .01)
        for x in (-.82, .84): q.cil(.27, .2, (x, s * .52 + .1, z + .27), e, (pi / 2, 0, 0), .05, 28); q.cil(.16, .03, (x, s * .635 + .015, z + .27), inox(), (pi / 2, 0, 0), .01, 20); q.bola(.05, (x, s * .655, z + .27), w, n=10)
        q.bola(.12, (1.3, s * .4, z + .52), mat('#fffbe0', .2, 1.2), (.5, 1, .9), n=16); q.bola(.08, (-1.32, s * .42, z + .55), mat('#ff5a4a', .3, 1), (.4, 1.2, .9), n=12)
    q.caixa((.03, .86, .34), (.64, 0, z + .91), v, .06, (0, -.42, 0)); q.caixa((.03, .84, .3), (-.86, 0, z + .92), v, .06, (0, .42, 0)); q.caixa((.06, .7, .14), (1.34, 0, z + .33), e, .03); q.caixa((.03, .36, .1), (1.38, 0, z + .24), w, .02)
    y = mat('#ffc629', .45); q.caixa((.16, 1.14, .02), (-.12, 0, z + 1.19), y, .008); [q.caixa((.16, .02, .74), (-.12, s * .575, z + .72), y, .008, (s * .13, 0, 0)) for s in (-1, 1)]
    for s in (-1, 1): q.tubo([(-.12 + s * a, -.05 + b, z + 1.24 + h) for a, b, h in ((.03, 0, .02), (.2, -.04, .24), (.4, -.02, .3), (.46, .02, .14), (.3, .02, .02))], .06, y, True, 10); q.tubo([(-.12, -.06, z + 1.24), (-.12 + s * .16, -.24, z + 1.23), (-.12 + s * .26, -.42, z + 1.21)], .05, y, n=8)
    q.bola(.12, (-.12, 0, z + 1.27), y, n=16); return [q.ob()]
# ---- tabuletas das secções ----
def placa2(tipo, cor, fundo='#fff3dc'):
    q = P(); q.caixa((2.3, .22, 1.35), (0, 0, .67), mat(cor, .45), .2, seg=6); q.caixa((2.02, .1, 1.08), (0, -.1, .67), mat(fundo, .5), .16, seg=6); y = -.2; M = lambda c: mat(c, .4)
    if tipo == 'carne': q.bola(.36, (-.06, y, .66), M('#fff0e4'), (1.35, .3, 1), n=26); q.bola(.31, (-.06, y - .05, .66), M('#d9413b'), (1.35, .3, 1), n=26); q.bola(.1, (-.22, y - .13, .72), M('#fff0e4'), (1.1, .4, .8), n=14); [q.bola(.09, (.5, y, .66 + s * .07), M('#fff8ec'), n=12) for s in (-1, 1)]; q.cil(.055, .2, (.32, y, .66), M('#fff8ec'), (0, pi / 2, 0), n=12)
    elif tipo == 'gelo': floco(q, 0, y, .67, .44, M('#2f86e5'), .05)
    elif tipo == 'roupa': c = M('#ef4a5a'); q.caixa((.5, .14, .66), (0, y, .6), c, .06); [q.caixa((.24, .13, .36), (s * .33, y, .78), c, .05, (0, s * -.7, 0)) for s in (-1, 1)]; q.torno([(0, 0), (.11, 0), (.11, .08), (0, .08)], (0, y - .0, .97), mat('#fff3dc', .5), (pi / 2, 0, 0), 18)
    elif tipo == 'flor': [q.bola(.15, (.2 * math.cos(a), y, .78 + .2 * math.sin(a)), M('#ef6fa0'), (1.2, .4, .8), (0, -a, 0), 14) for a in [i * pi / 3 for i in range(6)]]; q.bola(.12, (0, y - .06, .78), M('#ffc629'), (1, .6, 1), n=16); q.tubo([(0, y, .6), (.02, y, .22)], .035, M('#3f9a57'), n=8); [q.bola(.12, (s * .14, y, .32), M('#46a93f'), (1.3, .3, .5), (0, s * -.5, 0), 12) for s in (-1, 1)]
    elif tipo == 'carrinho': c = M('#2f86e5'); q.tubo([(-.62, y, 1.02), (-.42, y, .98), (-.26, y, .46), (.4, y, .46)], .045, c, n=8); q.tubo([(-.38, y, .86), (.55, y, .86), (.42, y, .56), (-.29, y, .56)], .045, c, True, 8); [q.tubo([(x, y, .86), (x * .85 - .0, y, .56)], .028, c, n=6) for x in (-.12, .12, .34)]; [q.bola(.08, (x, y, .3), M(ESC), (1, .5, 1), n=14) for x in (-.18, .34)]
    elif tipo == 'moeda': [(q.cil(.34 - .0 * i, .08, (x, y - i * .05 + .04, z), M(c), (pi / 2, 0, 0), .025, 28), q.cil(.25, .03, (x, y - i * .05 - .03, z), M(d), (pi / 2, 0, 0), .01, 28)) for i, (x, z, c, d) in enumerate(((-.24, .62, '#e8a21c', '#ffd34d'), (.26, .72, '#e8a21c', '#ffd34d')))]
    elif tipo == 'garrafa': q.torno([(0, 0), (.13, 0), (.15, .03), (.15, .42), (.055, .62), (.055, .82), (0, .84)], (-.24, y, .24), M('#2f8f4e'), n=20, esc=(1, .5, 1)); q.caixa((.26, .05, .2), (-.24, y - .08, .46), M('#fff3dc'), .02); q.torno([(0, 0), (.14, 0), (.14, .02), (.025, .05), (.025, .28), (.15, .4), (.17, .62), (0, .62)], (.26, y, .24), M('#c7324a'), n=20, esc=(1, .5, 1))
    elif tipo == 'caixa': m = M('#cf9a5f'); q.caixa((.78, .2, .62), (0, y, .62), m, .04); q.caixa((.16, .22, .64), (0, y, .62), M('#f5dca6'), .02); q.caixa((.2, .02, .14), (.24, y - .11, .46), M('#fff6ea'), .01)
    return [q.ob()]
