# Itens novos por secção. Mesmas regras de pecas.py: tapa >= 1,6; parte-se >= 1,25.
from pecas import *
V3 = Vector
BR, ESC, INOX = '#f4f6fb', '#3a3358', '#c3cad6'
inox = lambda: mat(INOX, .25)
# ---- fruta ----
def balanca():  # balança de pesar fruta, com visor e coluna
    q = P(); q.caixa((.72, .62, .95), (0, 0, .475), mat(VERDE, .4), .08); q.caixa((.6, .02, .6), (0, -.315, .48), mat('#fff6e6'), .05); [q.caixa((.4, .02, .05), (0, -.33, .36 + k * .12), mat(VERDE), .015) for k in range(3)]; q.caixa((.76, .66, .06), (0, 0, .97), mat(BR), .025); q.caixa((.6, .46, .05), (0, -.06, 1.04), inox(), .02); q.cil(.045, .75, (0, .24, .98), inox(), n=14); q.caixa((.56, .1, .38), (0, .2, 1.62), mat(ESC, .35), .05, (-.2, 0, 0)); q.caixa((.46, .02, .28), (0, .14, 1.63), mat('#8df0b0', .3, 1.1), .015, (-.2, 0, 0)); os = [q.ob()]
    return os + [copia(PR['maca'][0], p, i, .95) for i, p in enumerate(((-.12, -.1, 1.06), (.1, -.12, 1.06), (0, .04, 1.06), (0, -.07, 1.22)))]
def melancias():  # caixote grande de cartão cheio de melancias: parte-se
    rg = random.Random(3); q = P(); m = mat(CART, .8, 0, 'cartao'); [q.caixa((1.3, .06, .82), (0, s * .62, .53), m, .02) for s in (-1, 1)]; [q.caixa((.06, 1.3, .82), (s * .62, 0, .53), m, .02) for s in (-1, 1)]; q.caixa((1.2, 1.2, .3), (0, 0, .6), m, .02); q.caixa((1.32, .01, .3), (0, -.652, .5), mat(VERDE), .004); [q.caixa((.2, 1.3, .06), (x, 0, .1), madeira(), .015) for x in (-.5, 0, .5)]; os = [q.ob()]
    for k, (n, r, z) in enumerate(((6, .39, .72), (1, 0, .72), (3, .2, 1.0))): os += [copia(PR['melancia'][0], (r * math.cos(a), r * math.sin(a), z), a, .95, (rg.uniform(-.4, .4), rg.uniform(-.4, .4), a)) for a in [i / n * 2 * pi + k for i in range(n)]]
    return os
def cestos():  # três cestos de verga empilhados com fruta: parte-se
    q = P(); c = mat('#c98a4b', .7); d = mat('#a9692f', .7); os = []
    for k, (R, z) in enumerate(((.56, 0), (.45, .46), (.34, .88))):
        q.torno([(0, 0), (R * .78, 0), (R * .98, .3), (R * .9, .3), (R * .75, .2), (0, .2)], (0, 0, z), c, n=32)
        for h in (.07, .15, .23): q.tubo([((R * .8 + h * R * .62 + .012 * (-1) ** i) * math.cos(a), (R * .8 + h * R * .62 + .012 * (-1) ** i) * math.sin(a), z + h) for i, a in enumerate([j / 40 * 2 * pi for j in range(40)])], .022, d, True, 6)
        q.tubo([(R * math.cos(a), R * math.sin(a), z + .3) for a in [j / 30 * 2 * pi for j in range(30)]], .036, d, True, 8); t = ('laranja', 'macav', 'maca')[k]; n = (12, 9, 6)[k]; os += [copia(PR[t][0], (R * .74 * math.cos(a), R * .74 * math.sin(a), z + .24), a, .95) for a in [i / n * 2 * pi for i in range(n)]]
    q.cil(.22, .5, (0, 0, 0), c); q.cil(.18, .9, (0, 0, 0), c); os += [copia(PR['maca'][0], (.1 * math.cos(a), .1 * math.sin(a), 1.14), a) for a in (0, 2.1, 4.2)]; return [q.ob()] + os
def nebulizador():  # expositor alto de legumes com espelho e luz
    L = 3.0; q = P(); q.caixa((L, 1.0, .55), (0, 0, .275), mat('#2f7d4a', .4), .06); q.caixa((L, .12, 1.95), (0, .46, .97), mat('#2f7d4a', .4), .05); q.caixa((L + .04, .5, .14), (0, .25, 1.95), mat('#2f7d4a', .4), .06); q.caixa((L - .2, .3, .03), (0, .22, 1.87), mat('#fff7da', .4, 2), .01); [q.caixa((.08, 1.0, .5), (s * (L / 2 - .03), 0, .72), mat('#2f7d4a', .4), .04) for s in (-1, 1)]; os = []; T = ('alface', 'tomate', 'cenoura', 'macav', 'alface', 'laranja')
    for r in range(3):
        q.caixa((L - .12, .36, .05), (0, -.28 + r * .3, .62 + r * .28), mat(BR), .02, (.4, 0, 0))
        for i in range(10): t = T[(i // 2 + r * 2) % 6]; os.append(copia(PR[t][0], (-L / 2 + .24 + i * .28, -.3 + r * .3, .66 + r * .28), i, .95, (-.9, 0, 0) if t == 'cenoura' else None)); os.append(copia(PR[t][0], (-L / 2 + .33 + i * .28, -.17 + r * .3, .72 + r * .28), i + 1, .85, (-.9, 0, 0) if t == 'cenoura' else None))
    return [q.ob()] + os
# ---- pão ----
def saco_farinha(q, p, r, e=1):
    c, s = math.cos(r), math.sin(r); m = mat('#f3e4c8', .85)
    def f(u, v):
        a = u * 2 * pi; k = (abs(math.cos(a)) ** 7 + abs(math.sin(a)) ** 7) ** (-1 / 7); w = (.5 + .5 * math.sin(min(1, v * 1.15 + .12) * pi) ** .45) * (1 if v < .86 else 1 - (v - .86) * 1.8); x, y = .31 * k * w * math.cos(a), .21 * k * w * math.sin(a); return V3((p[0] + e * (c * x - s * y), p[1] + e * (s * x + c * y), p[2] + e * v * .78))
    q.grelha(f, 32, 18, m); q.bola(.2 * e, (p[0], p[1], p[2] + .66 * e), m, (1.2, .8, .3)); fx = (p[0] + e * s * .2, p[1] - e * c * .2, p[2] + .36 * e); q.bola(.15 * e, fx, mat('#d98a35', .7), (1.1, .25, 1), (0, 0, r), 18)
def farinha():  # sacos de farinha empilhados: rebentam e fazem nuvem
    q = P(); [q.caixa((.22, 1.0, .06), (-.55 + i * .275, 0, .13), madeira(), .015) for i in range(5)]; [q.caixa((1.34, .12, .1), (0, y, .05), madeira(MAD2), .015) for y in (-.4, 0, .4)]
    for p, r in (((-.35, -.18, .16), .08), ((.35, -.2, .16), -.1), ((-.33, .25, .16), -.05), ((.34, .26, .16), .1), ((0, .02, .84), .15)): saco_farinha(q, p, r)
    return [q.ob(pesa=False)]
def carropao():  # carro de tabuleiros do padeiro, 1,8
    q = P(); m = inox(); [q.cil(.03, 1.75, (x, y, .08), m, n=10) for x in (-.42, .42) for y in (-.36, .36)]; [q.caixa((.9, .06, .05), (0, y, 1.82), m, .02) for y in (-.36, .36)]; [q.caixa((.06, .76, .05), (x, 0, 1.82), m, .02) for x in (-.42, .42)]; os = []
    for k in range(5):
        z = .22 + k * .34; q.caixa((.84, .72, .03), (0, 0, z), mat('#8f98a8', .35), .012); t = ('broa', 'croissant', 'donut', 'broa', 'croissant')[k]; os += [copia(PR[t][0], (-.27 + i * .27, -.2 + j * .3, z + .015), i, .82) for i in range(3) for j in range(2)]
    q.caixa((.86, .74, .03), (0, 0, 1.85), mat('#8f98a8', .35), .012); os += [copia(PR['baguete'][0], (0, -.24 + j * .16, 1.87), .04 * j, 1.1) for j in range(4)]; [(q.bola(.06, (x, y, .06), mat(ESC), (.6, 1, 1), n=12)) for x in (-.42, .42) for y in (-.36, .36)]; return [q.ob()] + os
def vitrinebolos():  # vitrina de bolos, com vidro
    L = 2.6; q = P(); g = P(); q.caixa((L, .95, .62), (0, 0, .31), mat('#ff9fbe', .4), .07); q.caixa((L + .04, .99, .07), (0, 0, .64), mat(BR), .03); q.caixa((L, .1, 1.68), (0, .43, .84), mat('#ff9fbe', .4), .04); q.caixa((L + .06, .42, .1), (0, .3, 1.66), mat('#ff9fbe', .4), .045); [q.caixa((.06, .9, 1.0), (s * (L / 2 - .02), .02, 1.15), mat(BR), .025) for s in (-1, 1)]; q.caixa((L - .1, .6, .035), (0, .12, 1.12), mat('#dff4fb', .2), .01); g.caixa((L - .1, .02, .94), (0, -.42, 1.14), mat('#bfeeff', .05, 0, 'vidro'), .008)
    for k in range(5):
        x = -1.0 + k * .5; c = ('#fff1dc', '#7a3f22', '#ff9fbe', '#fff1dc', '#8b5fd8')[k]; q.cil(.19, .19, (x, -.1, .69), mat(c, .5), b=.04, n=28); q.cil(.194, .04, (x, -.1, .85), mat('#ffffff', .4), b=.018, n=28); [q.bola(.03, (x + .13 * math.cos(a), -.1 + .13 * math.sin(a), .9), mat('#e23b34', .2), n=10) for a in [i / 6 * 2 * pi for i in range(6)]]
    os = [copia(PR[('donut', 'croissant')[i % 2]][0], (-1.05 + i * .3, .05, 1.14), i, .8) for i in range(8)]; return [q.ob(), g.ob()] + os
# ---- peixe ----
def aquario():  # aquário grande com lagostas e peixes, 1,75
    q = P(); q.caixa((1.7, .85, .6), (0, 0, .3), mat('#1f5fae', .4), .06); [q.caixa((1.76, .12, .14), (0, y, 1.68), mat('#1f5fae', .4), .05) for y in (-.39, .39)]; [q.caixa((.12, .8, .14), (x, 0, 1.68), mat('#1f5fae', .4), .05) for x in (-.82, .82)]; q.caixa((1.56, .72, .92), (0, 0, 1.12), mat('#58c4ee', .1, .35), .03); g = P(); g.caixa((1.64, .8, .96), (0, 0, 1.13), mat('#bfeeff', .05, 0, 'vidro'), .02); [q.caixa((.05, .05, 1.0), (x * .82, y * .4, 1.12), mat(BR), .02) for x in (-1, 1) for y in (-1, 1)]
    for i, (x, z, c) in enumerate(((-.5, 1.3, '#ff8a2c'), (.1, 1.12, '#ffd034'), (.5, 1.4, '#ff6f91'), (-.15, 1.46, '#ff8a2c'), (.45, .92, '#ffffff'))): d = (-1) ** i; m = mat(c, .3); q.bola(.1, (x, -.38, z), m, (1.35, .35, .8), n=16); q.torno([(0, 0), (.09, .1), (0, .09)], (x - d * .1, -.38, z), m, (0, -d * pi / 2, 0), 12, (1, .3, 1)); q.bola(.02, (x + d * .08, -.42, z + .02), mat(INK), n=8)
    q.bola(.09, (-.45, -.38, .76), mat('#d8322b', .3), (1.5, .4, .6)); [q.bola(.05, (-.45 + s * .19, -.39, .8), mat('#d8322b', .3), (1.2, .5, .9), n=12) for s in (-1, 1)]; [q.bola(.025, (.65, -.38, .85 + k * .13), mat('#ffffff', .2, .4), n=8) for k in range(5)]; return [q.ob(), g.ob()]
INK = '#2b1233'
def caixaspeixe():  # caixas de esferovite com gelo e peixe: partem-se
    rg = random.Random(5); q = P(); w = mat('#f7fafc', .75)
    for k, (x, r) in enumerate(((0, .04), (.03, -.08), (-.02, .06), (.02, -.03))):
        z = k * .32; R = lambda a, b: (x + a * math.cos(r) - b * math.sin(r), a * math.sin(r) + b * math.cos(r)); q.caixa((1.15, .78, .29), (x, 0, z + .15), w, .05, (0, 0, r)); q.caixa((.5, .8, .08), (*R(0, 0), z + .17), mat('#2f86e5'), .02, (0, 0, r))
    q.caixa((1.02, .66, .05), (.02, 0, 1.27), mat('#d8effa', .3), .02); [q.caixa((.08, .07, .06), (rg.uniform(-.47, .47), rg.uniform(-.3, .3), 1.3), mat(('#f4fcff', '#c5e7f8')[i % 2], .15), .012, (rg.random(), rg.random(), rg.random() * 3), seg=2) for i in range(70)]
    for i, c in enumerate(('#6fa8dc', '#ff8a62', '#6fa8dc')): m = mat(c, .25); q.torno([(0, -.3), (.05, -.27), (.11, -.14), (.12, -.02), (.08, .12), (.03, .24), (0, .25)], (-.02, -.2 + i * .2, 1.37), m, (pi / 2, 0, pi / 2 + .1 * i), 18, (.8, 1, 1)); q.bola(.1, (-.3, -.2 + i * .2, 1.37), m, (.4, 1, .3), n=12)
    return [q.ob()]
def senhas(cor=VERM):  # máquina de tirar senhas com visor em cima
    q = P(); q.cil(.3, .06, (0, 0, 0), mat(ESC), n=28); q.cil(.05, 1.75, (0, 0, .03), inox(), n=16); q.torno([(0, 0), (.2, 0), (.24, .05), (.24, .34), (.19, .42), (0, .44)], (0, 0, .85), mat(cor, .35), n=28); q.bola(.1, (0, -.2, 1.04), mat('#ffffff'), (1.1, .6, .8), n=16); q.caixa((.11, .02, .24), (0, -.27, .93), mat('#fffbe8'), .008, (.25, 0, 0)); q.caixa((.95, .16, .5), (0, 0, 1.92), mat(ESC, .35), .06); q.caixa((.82, .02, .37), (0, -.085, 1.92), mat('#3a0f18', .3), .02)
    for k, n in enumerate(('4', '7')):  # dois algarismos acesos
        S = {'4': 'bcfg', '7': 'abc'}[n]; x = -.17 + k * .34; pos = dict(a=(0, .13, 1), b=(.08, .065, 0), c=(.08, -.065, 0), d=(0, -.13, 1), e=(-.08, -.065, 0), f=(-.08, .065, 0), g=(0, 0, 1))
        for s in S: a, b, h = pos[s]; q.caixa((.13, .015, .035) if h else (.035, .015, .12), (x + a, -.1, 1.92 + b), mat('#ff5a3c', .3, 3), .006)
    return [q.ob()]
# ---- carne ----
def peca_carne(q, t, p, r=0, e=1):  # t: presunto, salsichas, costeletas, frango, bife
    c, s = math.cos(r), math.sin(r); L = lambda x, y, z: (p[0] + e * (c * x - s * y), p[1] + e * (s * x + c * y), p[2] + e * z)
    if t == 'presunto': q.torno([(0, 0), (.1, .02), (.19, .14), (.2, .28), (.13, .46), (.06, .58), (.05, .66), (0, .67)], L(0, 0, 0), mat('#b5452f', .4), (0, 0, r), 24, (e, .75 * e, e)); q.torno([(0, 0), (.04, 0), (.04, .1), (.06, .14), (.03, .18), (0, .17)], L(0, 0, .63), mat('#fff3df', .4), n=14, esc=(e, e, e)); q.torno([(.13, .03), (.2, .15), (.21, .24), (.195, .3)], L(0, 0, .0), mat('#f6cfae', .5), (0, 0, r), 24, (e * 1.02, .77 * e, e))
    if t == 'salsichas':
        for i in range(6): a = -.9 + i * .36; q.bola(.05, L(math.sin(a) * .22, 0, .3 - math.cos(a) * .24), mat('#c8472f', .3), (1.7, .95, .95), (0, -a, r), 14)
    if t == 'bife': q.bola(.16, L(0, 0, .035), mat('#d63c3c', .35), (1.25, .85, .28), (0, 0, r), 22); q.tubo([L(.2 * math.cos(a), .136 * math.sin(a), .04) for a in [i / 20 * pi * 1.3 for i in range(21)]], .022 * e, mat('#fff0e2', .4), n=7); q.bola(.035, L(-.05, .02, .07), mat('#fff0e2', .4), (1, 1, .5), n=12)
    if t == 'frango': m = mat('#f3bd8c', .4); q.bola(.17, L(0, 0, .13), m, (1.2, .95, .8), (0, 0, r), 22); [(q.bola(.075, L(.15, k * .1, .13), m, (1.5, 1, 1), (0, -.3, r + k * .25), 14), q.bola(.03, L(.27, k * .14, .18), mat('#fff3df'), n=10)) for k in (-1, 1)]
def talho(L=3.4):  # vitrina do talho
    q = P(); g = P(); v = mat('#c8323a', .35); w = mat(BR, .35); q.caixa((L, 1.1, .7), (0, 0, .35), v, .06); q.caixa((L + .06, 1.16, .1), (0, 0, .72), w, .04); [q.caixa((L / 7 - .04, .03, .34), (-L / 2 + (i + .5) * L / 7, -.56, .38), w, .02) for i in range(7)]; q.caixa((L - .1, 1.0, .06), (0, 0, .8), mat('#ffffff', .3), .02)
    for i in range(int(L / .42)): x = -L / 2 + .3 + i * .42; peca_carne(q, ('bife', 'frango', 'bife', 'salsichas')[i % 4], (x, -.3, .83), .3 * (-1) ** i if i % 4 != 3 else 0, .95); peca_carne(q, ('frango', 'bife')[i % 2], (x, .08, .83), .2, .95)
    for i in range(12): x = -L / 2 + .16 + i * (L - .32) / 11; q.bola(.06, (x, -.49, .84), mat('#58b84a', .5), (1.3, .7, .8), n=10)
    [q.tubo([(s * (L / 2 - .03), .5, .72), (s * (L / 2 - .03), .5, 1.75), (s * (L / 2 - .03), .42, 1.9), (s * (L / 2 - .03), .2, 1.95)], .035, w, n=10) for s in (-1, 1)]; q.caixa((L + .06, .5, .09), (0, .3, 1.98), v, .04, (-.1, 0, 0)); q.tubo([(-L / 2, .3, 1.88), (L / 2, .3, 1.88)], .022, inox()); [peca_carne(q, ('presunto', 'salsichas')[i % 2], (-L / 2 + .4 + i * (L - .8) / 5, .3, 1.12 if i % 2 == 0 else 1.45), 0, .95) for i in range(6)]
    g.grelha(lambda u, t: V3(((u - .5) * (L - .1), -.52 + .3 * (1 - math.cos(t * pi / 2)), .78 + .55 * math.sin(t * pi / 2))), 2, 10, mat('#bfeeff', .05, 0, 'vidro'), .015); return [q.ob(), g.ob(pesa=False)]
def carnependurada():  # varão com peças penduradas: esconde quem passa
    L = 2.4; q = P(); m = inox(); [q.cil(.05, 2.1, (s * L / 2, 0, 0), m, n=14) for s in (-1, 1)]; [q.caixa((.14, .9, .08), (s * L / 2, 0, .04), mat(ESC), .03) for s in (-1, 1)]; q.tubo([(-L / 2 - .06, 0, 2.08), (L / 2 + .06, 0, 2.08)], .045, m, n=12)
    for i in range(5): x = -L / 2 + .3 + i * .45; q.tubo([(x, 0, 2.12), (x + .05, 0, 2.0), (x, 0, 1.9), (x - .04, 0, 1.84)], .015, m, n=6); q.torno([(0, 0), (.12, .03), (.21, .22), (.23, .5), (.19, .85), (.12, 1.15), (.09, 1.3), (0, 1.33)], (x, 0, .52), mat(('#c9493a', '#d9614c')[i % 2], .4), (0, 0, .3), 24, (1, .7, 1)); [q.tubo([(x + .235 * k * math.cos(a), .165 * k * math.sin(a), .72 + j * .17) for a in [-2.6 + t * .21 for t in range(11)]], .017, mat('#fbdcc6', .5), n=6) for j, k in enumerate((.93, 1.0, 1.02, .99, .92, .83))]
    return [q.ob()]
def camarafria():  # porta da câmara frigorífica com cortina de tiras: passa-se por dentro
    q = P(); m = mat('#dfe7f0', .35); [q.caixa((.5, .7, 2.2), (s * 1.0, 0, 1.1), m, .07) for s in (-1, 1)]; q.caixa((2.5, .74, .4), (0, 0, 2.2), m, .08); q.caixa((1.7, .05, .16), (0, -.38, 2.2), mat('#7fe0ff', .3, 1.5), .02); g = P(); [g.grelha(lambda u, v, i=i: V3((-.75 + i * .15 + u * .17, -.05 + (i % 2) * .05 + .05 * math.sin(v * 3 + i), 2.02 - v * 1.92)), 2, 10, mat(('#a9e2fa', '#cdf1ff')[i % 2], .1), .015) for i in range(10)]; q.caixa((.85, .12, 1.95), (1.6, -.45, 1.05), mat(BR, .3), .05, (0, 0, -.55)); q.caixa((.07, .14, .5), (1.3, -.38, 1.1), inox(), .03, (0, 0, -.55)); q.cil(.03, .06, (-1.0, -.35, 1.45), mat('#e23b34', .3, 2), (pi / 2, 0, 0), n=16); return [q.ob(), g.ob(pesa=False)]
# ---- caixas de pagamento ----
def caixapag(cor=VERM):  # caixa com tapete, divisória alta e luz
    q = P(); c = mat(cor, .4); w = mat(BR, .4); d = mat(ESC, .5); q.caixa((.8, 2.5, .78), (0, 0, .39), w, .07); q.caixa((.83, 2.53, .16), (0, 0, .1), c, .05); q.caixa((.56, 1.45, .05), (-.05, -.45, .8), d, .02); [q.caixa((.56, .012, .012), (-.05, -1.1 + i * .14, .828), mat('#5b5480'), .004) for i in range(10)]; q.caixa((.6, .7, .04), (-.05, .75, .8), inox(), .015); q.caixa((.12, 2.4, 1.68), (.42, 0, .84), c, .05); q.caixa((.03, 1.9, .55), (.35, 0, 1.25), mat('#fff1d9'), .02); q.caixa((.32, .1, .3), (.12, .28, 1.12), d, .04, (0, 0, .5)); q.caixa((.26, .02, .22), (.095, .235, 1.13), mat('#7fe0ff', .3, 1.4), .015, (0, 0, .5)); q.cil(.025, .3, (.14, .3, .8), inox(), n=10); q.cil(.035, .75, (.42, -1.0, 1.6), inox(), n=12); q.torno([(0, 0), (.12, 0), (.15, .05), (.15, .26), (.12, .32), (0, .32)], (.42, -1.0, 2.3), mat('#6ddc5a', .3, 1.8), n=24)
    return [q.ob()] + [copia(PR[t][k], p, r, 1.05) for t, k, p, r in (('caixa', 0, (-.1, -.95, .83), .5), ('leite', 0, (.05, -.6, .83), .1), ('garrafa', 2, (-.18, -.4, .83), 0), ('saco', 1, (-.02, -.12, .83), .3), ('melancia', 0, (-.08, .8, .82), .4))]
def cesta_pilha():  # cestos de compras empilhados: partem-se
    q = P()
    for k in range(9): z = .04 + k * .135; m = mat(('#e23b34', '#d02d2a')[k % 2], .4); q.caixa((.62 + .0 * k, .46, .11), (0, 0, z + .06), m, .04, afina=1.08); q.caixa((.7, .53, .035), (0, 0, z + .125), m, .015)
    q.caixa((.56, .4, .02), (0, 0, 1.36), mat('#7d1719'), .008); [q.tubo([(-.3, s * .24, 1.38), (-.26, s * .16, 1.5), (0, s * .1, 1.55), (.26, s * .16, 1.5), (.3, s * .24, 1.38)], .02, mat(ESC), n=8) for s in (-1, 1)]; q.caixa((.76, .6, .05), (0, 0, .025), mat(ESC), .02); return [q.ob()]
def guloseimas():  # expositor de pastilhas e chocolates à beira da caixa
    q = P(); q.caixa((1.0, .6, .16), (0, 0, .08), mat(ESC), .05); q.caixa((1.0, .1, 1.75), (0, .22, .95), mat('#ffcf3a', .4), .06); [q.caixa((.06, .56, 1.6), (s * .48, 0, .88), mat('#ffcf3a', .4), .03) for s in (-1, 1)]; rg = random.Random(1)
    for k in range(5):
        z = .24 + k * .29; q.caixa((.9, .34 - k * .02, .03), (0, -.06 + k * .02, z), mat(BR), .01); q.caixa((.92, .02, .08), (0, -.23 + k * .03, z + .02), mat(VERM), .008)
        for i in range(8): x = -.38 + i * .11; c = ('#e23b34', '#8b5fd8', '#2f9fe0', '#4fae3d', '#ff7fae')[(i // 2 + k) % 5]; q.caixa((.09, .05, .19), (x, -.1 + k * .02, z + .11), mat(c, .3), .015, (-.15, 0, rg.uniform(-.1, .1))); q.caixa((.092, .052, .05), (x, -.1 + k * .02, z + .12), mat('#fff3d9'), .01, (-.15, 0, 0))
    q.bola(.14, (0, .1, 1.95), mat('#ff5f8f', .2), n=22); q.tubo([(.13 * t * math.cos(t * 9), -.04 - .13 * (1 - t * t) ** .5 + .1, 1.95 + .13 * t * math.sin(t * 9)) for t in [i / 24 for i in range(25)]], .012, mat('#ffffff'), n=6); q.cil(.018, .2, (0, .1, 1.72), mat(BR), n=8); return [q.ob()]
def alarme():  # antenas antifurto da saída
    q = P(); [(q.caixa((.16, .72, .1), (s * .85, 0, .05), mat(ESC), .04), q.tubo([(s * .85, -.28, .08), (s * .85, -.3, 1.3), (s * .85, -.2, 1.6), (s * .85, 0, 1.68), (s * .85, .2, 1.6), (s * .85, .3, 1.3), (s * .85, .28, .08)], .07, mat(BR, .3), n=12), q.caixa((.1, .5, 1.15), (s * .85, 0, .78), mat('#2f86e5', .3), .02), q.bola(.1, (s * .85, 0, 1.76), mat('#ff4a3a', .3, 2.5), n=14)) for s in (-1, 1)]; return [q.ob()]
# ---- armazém ----
def portapaletes(L=3.4):  # estante industrial, 2,6
    q = P(); az = mat('#2456b8', .4); la = mat('#f5822a', .4); [q.caixa((.1, .1, 2.55), (x * (L / 2 - .05), y * .5, 1.27), az, .02) for x in (-1, 1) for y in (-1, 1)]; [q.tubo([(x * (L / 2 - .05), -.5 * (-1) ** k, .3 + k * .5), (x * (L / 2 - .05), .5 * (-1) ** k, .8 + k * .5)], .02, az, n=6) for x in (-1, 1) for k in range(4)]
    for z in (.12, .98, 1.84): [q.caixa((L - .1, .07, .13), (0, y * .5, z), la, .02) for y in (-1, 1)]; [q.caixa((.2, 1.05, .035), (-L / 2 + .25 + i * .3, 0, z + .08), madeira(), .01) for i in range(int((L - .3) / .3) + 1)]
    for k, z in enumerate((.2, 1.06, 1.92)):
        x = -L / 2 + .55
        for i, w in enumerate((.8, .68, .84, .5)): caixacartao(q, (w - .06, .8, (.62, .5, .66, .56)[(i + k) % 4]), (x, 0, z), .05 * (-1) ** i); x += w
    return [q.ob()]
def gaiola():  # carro-gaiola: empurra-se
    q = P(); m = inox(); q.caixa((.95, .8, .07), (0, 0, .2), mat('#2f86e5', .4), .03); os = []
    for x in (-.45, .45): [q.tubo([(x, y, .2), (x, y, 1.75)], .024, m, n=8) for y in (-.36, .36)]; q.tubo([(x, -.36, 1.75), (x, .36, 1.75)], .024, m, n=8); [q.tubo([(x, -.36, z), (x, .36, z)], .012, m, n=6) for z in (.5, .8, 1.1, 1.4)]; [q.tubo([(x, y, .22), (x, y, 1.75)], .01, m, n=5) for y in (-.18, 0, .18)]
    [q.tubo([(x, .36, .22), (x, .36, 1.75)], .01, m, n=5) for x in (-.27, -.09, .09, .27)]; [q.tubo([(-.45, .36, z), (.45, .36, z)], .018, m, n=6) for z in (.9, 1.75)]; [q.cil(.08, .05, (x, y + .025, .085), mat(ESC), (pi / 2, 0, 0), n=16) for x in (-.38, .38) for y in (-.3, .3)]; caixacartao(q, (.75, .6, .5), (0, 0, .24), .05); caixacartao(q, (.5, .5, .42), (-.12, 0, .74), -.15); caixacartao(q, (.62, .5, .36), (.03, .02, 1.16), .1); return [q.ob()]
def empilhador():  # empilhador com teto
    q = P(); a = mat('#ffbe1f', .35); d = mat(ESC, .45); m = inox(); q.caixa((1.35, .85, .5), (-.15, 0, .5), a, .13, seg=5); q.caixa((.5, .87, .5), (-.65, 0, .78), a, .16, seg=5); q.caixa((.45, .5, .14), (-.15, 0, .8), d, .06); q.caixa((.13, .5, .5), (-.4, 0, 1.05), d, .06, (0, -.15, 0)); [q.tubo([(-.72, y, .95), (-.6, y, 1.85), (.3, y, 1.85), (.45, y, .7)], .035, d, n=10) for y in (-.38, .38)]; q.caixa((1.05, .86, .06), (-.15, 0, 1.88), d, .025); [q.caixa((.08, .8, .07), (-.55 + i * .2, 0, 1.92), a, .02) for i in range(5)]; q.bola(.075, (-.55, 0, 2.02), mat('#ff8a1c', .3, 2.5), n=14)
    [q.caixa((.09, .1, 2.0), (.62, y, 1.05), d, .025) for y in (-.28, .28)]; [q.caixa((.07, .6, .1), (.62, 0, z), d, .025) for z in (.3, 1.1, 2.0)]; q.caixa((.06, .75, .36), (.71, 0, .3), m, .02); [q.caixa((.95, .13, .05), (1.2, y, .1), m, .02) for y in (-.22, .22)]; q.tubo([(.12, 0, .8), (.2, 0, 1.05)], .025, d, n=8); q.tubo([(.18 - .03 * math.sin(t), .14 * math.cos(t), 1.07 + .13 * math.sin(t) * .35) for t in [i / 20 * 2 * pi for i in range(20)]], .02, d, True)
    for x, r in ((-.6, .22), (.4, .26)): [(q.cil(r, .17, (x, y + .085, r), mat('#2b2447', .7), (pi / 2, 0, 0), .05, 26), q.cil(r * .5, .19, (x, y + .095, r), a, (pi / 2, 0, 0), .03, 20)) for y in (-.4, .4)]
    return [q.ob()]
def palete_agua():  # palete de garrafas de água: parte-se
    q = P(); [q.caixa((.2, 1.05, .05), (-.44 + i * .22, 0, .13), madeira('#dba25e'), .015) for i in range(5)]; [q.caixa((1.08, .12, .1), (0, y, .05), madeira(), .015) for y in (-.45, 0, .45)]; ag = P(); ag.torno([(0, 0), (.08, 0), (.092, .02), (.092, .11), (.08, .14), (.092, .17), (.092, .24), (.05, .31), (.032, .33), (0, .33)], (0, 0, 0), mat('#8fdcf7', .12), n=14); ag.cil(.093, .06, (0, 0, .05), mat('#2f6fd0'), n=14, b=.004); ag.cil(.036, .04, (0, 0, .32), mat('#ffffff'), n=10, b=.008); a = ag.ob(); os = []
    for k in range(3): z = .155 + k * .395; q.caixa((1.02, 1.02, .03), (0, 0, z), mat(CART, .8), .01); os += [copia(a, (-.41 + i * .205, -.41 + j * .205, z + .015), 0, 1.05) for i in range(5) for j in range(5) if k == 2 or i in (0, 4) or j in (0, 4)]
    return [q.ob()] + os
def grades():  # grades de garrafas empilhadas: partem-se
    q = P(); os = []
    for k in range(4): z = k * .33; m = mat((VERM, '#2f86e5', '#ffbe1f', '#4fae3d')[k], .4); q.caixa((.9, .64, .1), (0, 0, z + .06), m, .025); [q.caixa((.9, .05, .3), (0, s * .295, z + .16), m, .02) for s in (-1, 1)]; [q.caixa((.05, .64, .3), (s * .425, 0, z + .16), m, .02) for s in (-1, 1)]; [q.caixa((.3, .012, .07), (0, s * .322, z + .24), mat(ESC), .02) for s in (-1, 1)]
    return [q.ob()] + [copia(PR['garrafa'][2], (-.3 + i * .15, -.2 + j * .2, 1.06), 0, .95) for i in range(5) for j in range(3)]
def contentor():  # contentor do lixo com rodas e tampa entreaberta: esconderijo
    q = P(); m = mat('#2f9a55', .45); q.caixa((1.35, .95, 1.15), (0, 0, .72), m, .1, afina=1.08, seg=4); [q.caixa((.07, .04, .8), (-.45 + i * .3, -.49, .72), mat('#26804a', .45), .02) for i in range(4)]; q.caixa((1.3, .85, .12), (0, 0, 1.31), mat('#12321f', .9), .02); q.caixa((1.5, 1.08, .14), (0, .1, 1.55), mat('#37b064', .4), .06, (-.3, 0, 0), seg=4); [q.cil(.1, .07, (x, y + .035, .1), mat(ESC), (pi / 2, 0, 0), n=18) for x in (-.5, .5) for y in (-.35, .35)]; [q.caixa((.1, .3, .07), (s * .77, 0, 1.12), mat(ESC), .03) for s in (-1, 1)]; return [q.ob()]
def cortinaarm():  # passagem do armazém com tiras: atravessa-se
    q = P(); a = mat('#ffbe1f', .4); [q.caixa((.3, .4, 2.1), (s * 1.1, 0, 1.05), a, .06) for s in (-1, 1)]; [q.caixa((.32, .42, .16), (s * 1.1, 0, .3 + k * .42), mat(ESC), .03) for s in (-1, 1) for k in range(5)]; q.caixa((2.5, .44, .26), (0, 0, 2.12), a, .07); g = P(); [g.grelha(lambda u, v, i=i: V3((-.96 + i * .16 + u * .19, (i % 2) * .05 + .06 * math.sin(v * 3 + i * 1.7), 2.02 - v * 1.95)), 2, 10, mat(('#ff9a6b', '#ffb48c')[i % 2], .2), .015) for i in range(12)]; return [q.ob(), g.ob(pesa=False)]
# ---- mercearia, limpeza e lazer ----
def arcaalta():  # frigorífico aberto de iogurtes e queijos
    L = 2.6; q = P(); c = mat('#2aa3b8', .4); q.caixa((L, .95, .4), (0, 0, .2), c, .07); q.caixa((L, .14, 1.95), (0, .4, .97), c, .05); q.caixa((L + .04, .75, .2), (0, .08, 1.93), c, .08); q.caixa((L - .2, .5, .03), (0, .02, 1.82), mat('#eafcff', .3, 2), .01); [q.caixa((.08, .9, 1.75), (s * (L / 2 - .03), .02, .95), c, .04) for s in (-1, 1)]; os = []
    for k in range(4): z = .44 + k * .36; d = .8 - k * .1; q.caixa((L - .12, d, .035), (0, .36 - d / 2, z), mat(BR), .012); q.caixa((L - .14, .02, .07), (0, .35 - d, z + .01), mat('#ffffff'), .008); os += [copia(PR[t][(i // 3 + k) % len(PR[t])], (-L / 2 + .22 + i * .2, .46 - d, z + .02), 0, .85) for t in [('leite', 'frasco', 'leite', 'frasco')[k]] for i in range(12)]
    return [q.ob()] + os
def papel():  # monte de rolos de papel: parte-se
    os = []; O = []
    for cor in ('#f3f1fb', '#ffc2d6', '#bfe0fb'): r = P(); w = mat(cor, .8); r.torno([(.045, 0), (.13, 0), (.14, .012), (.14, .21), (.13, .22), (.045, .22), (.045, 0)], (0, 0, 0), w, n=22); r.cil(.046, .1, (0, 0, .02), mat('#c9a27a'), n=14); O.append(r.ob())
    for k in range(6):
        n = 5 if k < 3 else 4 if k < 5 else 3; os += [copia(O[(k // 2) % 3], ((i - (n - 1) / 2) * .285, (j - (n - 1) / 2) * .285, k * .222), 0, 1) for i in range(n) for j in range(n) if k in (2, 4, 5) or i in (0, n - 1) or j in (0, n - 1)]
    return os
def molhado():  # poça com sinal de chão molhado
    q = P(); q.torno([(0, 0), (.9, 0), (.93, .006), (.9, .014), (.8, .016), (0, .016)], (0, 0, .004), mat('#7fd3f5', .03), n=40, esc=(1.15, .8, 1)); q.bola(.2, (.75, -.55, .0), mat('#7fd3f5', .03), (1.3, 1, .06)); [q.caixa((.5, .04, 1.3), (.1, s * .17, .64), mat('#ffc629', .4), .02, (s * .26, 0, 0), .72) for s in (-1, 1)]; [q.caixa((.06, .02, .34), (.1, -.245, .72), mat(ESC), .02, (-.26, 0, 0)), q.bola(.045, (.1, -.305, .47), mat(ESC), (1, .4, 1), n=12)]; return [q.ob()]
def ilhapromo():  # torre redonda de promoção com chapéu
    q = P(); q.cil(.75, .16, (0, 0, 0), mat(ROXO, .4), n=40, b=.05); os = []
    for k, (R, z) in enumerate(((.66, .16), (.54, .6), (.42, 1.02))): q.cil(R, .05, (0, 0, z), mat(BR), n=36); q.cil(R * .55, .42, (0, 0, z), mat('#ffcf3a'), n=28); t = ('caixa', 'garrafa', 'lata')[k]; n = (13, 15, 13)[k]; os += [copia(PR[t][(i // 2) % len(PR[t])], ((R - .1) * math.cos(a), (R - .1) * math.sin(a), z + .05), a + pi / 2, .95) for i, a in enumerate([j / n * 2 * pi for j in range(n)])]
    q.cil(.03, .9, (0, 0, 1.4), inox(), n=10); [q.grelha(lambda u, v, i=i: (lambda a, r: V3((r * math.cos(a), r * math.sin(a), 2.32 - .42 * v ** 1.4 - .02 * math.sin(u * pi) * v)))((i + u) / 10 * 2 * pi, .02 + v * .72), 4, 8, mat((VERM, '#fff3e0')[i % 2], .7), .02) for i in range(10)]; q.bola(.05, (0, 0, 2.35), mat(AMAR), n=12); return [q.ob()] + os
def gelados():  # arca vertical de gelados com cone em cima
    q = P(); c = mat('#ff7fae', .35); q.caixa((1.0, .85, 1.62), (0, 0, .81), c, .1, seg=4); q.caixa((.78, .03, 1.2), (0, -.42, .86), mat('#e8fbff', .3, .8), .03); [q.caixa((.76, .04, .025), (0, -.44, .5 + k * .36), mat(BR), .008) for k in range(3)]
    for k in range(3):
        for i in range(4): x = -.27 + i * .18; z = .53 + k * .36; q.caixa((.1, .05, .19), (x, -.45, z + .13), mat(('#7a3f22', '#ff9fbe', '#8fe0c4', '#ffd66b')[(i + k) % 4], .4), .035); q.caixa((.03, .02, .1), (x, -.45, z + .0), mat('#e9c08a'), .006)
    q.torno([(0, 0), (.02, 0), (.2, .42), (.17, .42), (0, .4)], (0, 0, 1.6), mat('#e0a052', .6), n=24); [q.bola(r, (x, y, z), mat(k, .5), n=22) for r, x, y, z, k in ((.17, -.08, -.02, 2.08, '#ff9fbe'), (.17, .1, .02, 2.1, '#fff3dc'), (.16, .01, -.02, 2.28, '#8a4a2a'))]; q.bola(.045, (.01, -.02, 2.46), mat('#e23b34', .2), n=12); return [q.ob()]
