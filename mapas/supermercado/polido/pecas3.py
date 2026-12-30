# Roupa e mais itens de supermercado. Mesmas regras: nada mais baixo do que as personagens (1,2).
from pecas import *
from pecas2 import *
CORES = ['#e8433a', '#ffc629', '#2f9fe0', '#fff1dc', '#6cbf3f', '#ef6fa0', '#8b5fd8', '#f58a2c']
def peca_roupa(q, x, y, z, c, r=0, tipo=0, e=1):  # roupa num cabide, de lado para quem olha; z é a altura do varão
    m = mat(c, .85); ca, sa = math.cos(r), math.sin(r); T = lambda a, b, h: V3((x + ca * a - sa * b, y + sa * a + ca * b, z + h)); comp = (.72, 1.15, .95)[tipo] * e; lg = (.5, .54, .5)[tipo] * e
    larg = lambda v: (.3 + 2.8 * v if v < .1 else .58 + (v - .1) * 3 if v < .24 else 1 if tipo == 0 else 1 - .22 * math.sin((v - .24) * 4.1) + (.35 * v if tipo == 2 else .1 * v))
    for s in (-1, 1): q.grelha(lambda u, v: T((u - .5) * lg * larg(v), s * (.02 + .055 * max(0, math.sin(u * pi)) ** .5 * (.4 + .6 * v)) + .014 * math.sin(u * 15) * v, -.07 - v * comp), 10, 10, m)
    if tipo == 0:  # mangas
        for s in (-1, 1): q.tubo([tuple(T(s * lg * .44, 0, -.16)), tuple(T(s * lg * .55, 0, -.32)), tuple(T(s * lg * .57, 0, -.5))], .062, m, n=10)
    if tipo == 1:
        for s in (-1, 1): q.tubo([tuple(T(s * lg * .43, 0, -.17)), tuple(T(s * lg * .56, -.01, -.42)), tuple(T(s * lg * .58, -.03, -.74))], .06, m, n=10)
    if tipo == 1:  # casaco: botões e gola
        [q.bola(.022, tuple(T(.03, -.09, -.35 - k * .17)), mat('#fff6e0'), n=8) for k in range(4)]; q.tubo([tuple(T(-.12, -.05, -.1)), tuple(T(0, -.09, -.2)), tuple(T(.12, -.05, -.1))], .03, mat('#fff1dc', .8), n=8)
    q.tubo([tuple(T(0, 0, -.08)), tuple(T(0, 0, -.01)), tuple(T(.03, 0, .035)), tuple(T(0, 0, .055)), tuple(T(-.03, 0, .035))], .011, metal(), n=6)
def pes(q, L, z=.0):
    for s in (-1, 1): q.caixa((.12, .85, .08), (s * L / 2, 0, .05), mat(ESC), .035); q.cil(.038, 1.78, (s * L / 2, 0, .04), inox(), n=14); [q.bola(.055, (s * L / 2, y, .04), mat(ESC), n=12) for y in (-.38, .38)]
def varao(sem=0, L=2.4):  # charriot comprido com casacos até ao chão: esconde
    rg = random.Random(sem); q = P(); pes(q, L); q.tubo([(-L / 2, 0, 1.78), (L / 2, 0, 1.78)], .035, inox(), n=12); n = int(L / .17)
    for i in range(n): peca_roupa(q, -L / 2 + .17 + i * (L - .34) / (n - 1), 0, 1.76, CORES[(i // 2 * 3 + sem) % 8], pi / 2 - .5 + rg.uniform(-.12, .12), (1, 1, 2)[i // 4 % 3], 1.12)
    q.caixa((L - .1, .5, .05), (0, 0, .28), inox(), .02); return [q.ob(pesa=False)]
def varao2(sem=1):  # charriot de dois andares, em frente e verso: esconde
    q = P(); L = 2.2; rg = random.Random(sem); pes(q, L)
    for y in (-.3, .3):
        q.tubo([(-L / 2, y, 1.72), (L / 2, y, 1.72)], .03, inox(), n=10); [q.tubo([(s * L / 2, 0, 1.72), (s * L / 2, y, 1.72)], .026, inox(), n=8) for s in (-1, 1)]
        for i in range(11): peca_roupa(q, -L / 2 + .2 + i * .18, y, 1.7, CORES[(i // 2 + (3 if y > 0 else 0) + sem) % 8], pi / 2 - .5 + rg.uniform(-.12, .12), (0, 2)[y > 0], 1.18)
    q.caixa((L - .2, .55, .07), (0, 0, 1.82), mat('#fff1dc', .5), .03); [caixa_sapato(q, -.7 + i * .47, 0, 1.855, i) for i in range(4)]; return [q.ob(pesa=False)]
def caixa_sapato(q, x, y, z, i, r=0): q.caixa((.36, .24, .15), (x, y, z + .075), mat(CORES[i * 3 % 8], .6), .015, (0, 0, r)); q.caixa((.38, .26, .05), (x, y, z + .15), mat('#fff6ea', .6), .012, (0, 0, r))
def dobrada(q, x, y, z, i, n=3, w=.34):  # pilha de roupa dobrada
    for k in range(n): c = CORES[(i * 3 + k * 2) % 8]; q.caixa((w, .34, .085), (x, y, z + .045 + k * .083), mat(c, .85), .035, (0, 0, .04 * (-1) ** (k + i))); q.caixa((w * .32, .1, .02), (x, y - .1, z + .087 + k * .083), mat('#fff6ea', .8), .01)
def movel_roupa(L=2.8):  # prateleiras fixas com roupa dobrada
    q = P(); m, n = madeira('#dba25e'), mat('#fff6ea', .5); q.caixa((L, .1, 1.85), (0, .36, .93), n, .04); [q.caixa((.09, .8, 1.85), (x, 0, .93), m, .03) for x in (-L / 2 + .045, 0, L / 2 - .045)]; q.caixa((L + .06, .84, .09), (0, 0, .06), m, .03)
    for k, z in enumerate((.12, .56, 1.0, 1.44, 1.86)):
        d = (.8, .78, .72, .62, .56)[k]; q.caixa((L - .02, d, .055), (0, .4 - d / 2, z), m, .018)
        for i in range(6):
            x = (-L / 2 + .29 + i * .4) if i < 3 else (.29 + (i - 3) * .4)
            if k == 4 and i in (1, 4): caixa_sapato(q, x, .08, z + .03, i + 1, .1); continue
            dobrada(q, x, .4 - d + .22, z + .028, i + k * 2, 3 if k < 4 else 2)
    return [q.ob()]
def sapato(q, x, y, z, c, r=0, e=1):
    ca, sa = math.cos(r), math.sin(r); L = lambda a, b, h: (x + e * (ca * a - sa * b), y + e * (sa * a + ca * b), z + e * h); R = (0, 0, r); m = mat(c, .45); w = mat('#ffffff', .5)
    q.bola(.1 * e, L(0, -.07, .05), m, (.72, 1.25, .75), R, 14); q.bola(.085 * e, L(0, .07, .08), m, (.75, 1.05, 1.15), R, 14); q.caixa((.13 * e, .34 * e, .035 * e), L(0, 0, .018), w, .017, R); q.bola(.052 * e, L(0, .085, .16), mat('#3a3358', .8), (.8, 1.05, .4), R, 10); [q.caixa((.085 * e, .014 * e, .014 * e), L(0, -.045 + k * .035, .122 + k * .012), w, .006, R) for k in range(3)]
def sapatos(L=2.4):  # parede de sapatos, em prateleiras inclinadas
    q = P(); c = mat('#2aa3b8', .45); q.caixa((L, .12, 1.95), (0, .36, .97), mat('#fff1dc', .5), .04); [q.caixa((.09, .85, 1.95), (s * (L / 2 - .02), 0, .97), c, .04) for s in (-1, 1)]; q.caixa((L, .85, .14), (0, 0, .07), c, .04); q.caixa((L + .04, .3, .12), (0, .27, 1.95), c, .05)
    for k in range(4):
        z = .28 + k * .42; y = -.18 + k * .1; q.caixa((L - .1, .42, .04), (0, y, z), mat('#ffffff', .4), .015, (.3, 0, 0))
        for i in range(4): x = -L / 2 + .36 + i * (L - .72) / 3; [sapato(q, x + s * .095, y, z + .05, CORES[(i * 2 + k * 3) % 8], .12 * s, 1.0) for s in (-1, 1)]
    return [q.ob()]
def provadores(n=2):  # cabines de prova com cortina: esconde
    q = P(); W = 1.15; L = n * W; m = madeira('#dba25e'); q.caixa((L + .1, .1, 2.0), (0, .52, 1.0), m, .04); q.caixa((L + .1, 1.1, .05), (0, 0, .025), mat('#c9a5e8', .9), .02); q.caixa((L + .16, .12, .16), (0, -.52, 1.98), mat(AMAR, .4), .05); q.tubo([(-L / 2, -.42, 1.86), (L / 2, -.42, 1.86)], .022, inox())
    for i in range(n + 1): q.caixa((.1, 1.12, 2.0), (-L / 2 + i * W, 0, 1.0), m, .04)
    for i in range(n):
        x0 = -L / 2 + i * W + .08; c = mat(('#e8433a', '#8b5fd8')[i % 2], .85); fr = (1, .62)[i % 2]; q.grelha(lambda u, v: V3((x0 + u * (W - .16) * fr, -.42 + .055 * math.sin(u * 40) * (.5 + .5 * v), 1.85 - v * 1.7)), 60, 6, c, .02); q.caixa((.6, .02, 1.2), (x0 + W / 2 - .08, .46, 1.0), mat('#cfeaf7', .05), .02); q.torno([(0, 0), (.24, 0), (.26, .06), (.24, .12), (0, .13)], (x0 + .55, .2, .3), mat('#ffcf3a', .8), n=22)
    return [q.ob(pesa=False)]
def manequim(q, x, y, c1, c2, r=0, chapeu=None, saia=False):  # veste camisola e calças ou saia
    p = mat('#f1e4d6', .4); ca, sa = math.cos(r), math.sin(r); L = lambda a, b, h: (x + ca * a - sa * b, y + sa * a + ca * b, .16 + h); R = (0, 0, r); q.cil(.3, .06, (x, y, .13), mat('#ffffff', .3), n=28); a, b = mat(c1, .85), mat(c2, .85)
    for s in (-1, 1): q.tubo([L(s * .1, 0, .75), L(s * .115, -.01, .4), L(s * .12, 0, .1)], .075, p if saia else b, n=12); q.bola(.085, L(s * .12, -.05, .08), p if saia else mat(ESC), (.8, 1.5, .7), R, 12); q.tubo([L(s * .2, 0, 1.24), L(s * .33, -.02, 1.02), L(s * .27, -.14, .82)], .068, a, n=12); q.bola(.062, L(s * .26, -.16, .79), p, n=12)
    if saia: q.torno([(0, 0), (.33, 0), (.3, .12), (.19, .42), (0, .43)], L(0, 0, .45), b, R, 28, (1, .85, 1))
    else: q.bola(.19, L(0, 0, .76), b, (1.05, .8, .7), R, 18)
    q.torno([(0, 0), (.17, 0), (.18, .08), (.17, .22), (.215, .4), (.17, .5), (.07, .55), (0, .56)], L(0, 0, .78), a, R, 26, (1.08, .74, 1)); q.cil(.055, .13, L(0, 0, 1.3), p, n=14); q.bola(.15, L(0, 0, 1.53), p, (.88, .95, 1.12), R, 22)
    if chapeu: q.torno([(0, .0), (.27, 0), (.28, .015), (.16, .035), (.15, .15), (.1, .19), (0, .2)], L(0, 0, 1.6), mat(chapeu, .8), R, 26); q.torno([(.158, .03), (.163, .03), (.16, .08), (.155, .08)], L(0, 0, 1.6), mat('#fff1dc', .8), R, 26)
    else: q.tubo([L(.1 * math.cos(t), -.02 + .1 * math.sin(t), 1.36) for t in [i / 18 * 2 * pi for i in range(18)]], .035, mat('#ffc629', .9), True, 8)
def manequins():  # montra com dois manequins
    q = P(); q.caixa((1.7, .95, .13), (0, 0, .065), mat('#c9a5e8', .5), .05); manequim(q, -.42, .02, '#e8433a', '#2f5fb8', .15); manequim(q, .42, .02, '#ffc629', '#ef6fa0', -.15, '#8b5fd8', True); return [q.ob()]
def chapeus():  # torre rotativa de chapéus e óculos
    q = P(); q.cil(.5, .1, (0, 0, 0), mat(ESC), n=32, b=.04); q.cil(.045, 1.85, (0, 0, .08), inox(), n=14); q.bola(.09, (0, 0, 1.96), mat(AMAR), n=16)
    for k in range(4):
        z = .42 + k * .42; q.torno([(0, 0), (.09, 0), (.09, .05), (0, .05)], (0, 0, z), mat(ESC), n=16)
        for i in range(4): a = i * pi / 2 + k * .78; x, y = .37 * math.cos(a), .37 * math.sin(a); q.tubo([(0, 0, z), (x, y, z)], .016, inox(), n=6); c = mat(CORES[(i * 3 + k) % 8], .8); q.torno([(0, 0), (.24, 0), (.25, .015), (.145, .04), (.14, .15), (.09, .19), (0, .2)], (x, y, z), c, (0, 0, 0), 24); q.torno([(.144, .035), (.152, .035), (.148, .085), (.14, .085)], (x, y, z), mat('#fff1dc', .8), n=24)
    return [q.ob()]
# ---- mais supermercado ----
def garrafeira(L=2.6):  # vinhos deitados em nichos de madeira
    q = P(); m, n = madeira('#8a4a2a'), madeira('#a9623a'); q.caixa((L, .1, 1.8), (0, .36, .9), m, .03); nx = 7; w = (L - .1) / nx; [q.caixa((.055, .8, 1.8), (-L / 2 + .05 + i * w, 0, .9), n, .02) for i in range(nx + 1)]; [q.caixa((L, .8, .055), (0, 0, z), n, .02) for z in (.06, .5, .94, 1.38, 1.8)]
    b = P(); b.torno([(0, 0), (.085, 0), (.095, .02), (.095, .32), (.07, .42), (.036, .48), (.034, .62), (0, .62)], (0, 0, 0), mat('#1f4a2c', .12), n=16); b.cil(.097, .16, (0, 0, .1), mat('#fff1d6'), n=16, b=.004); b.cil(.04, .13, (0, 0, .51), mat('#b3202c', .35), n=12, b=.008); b2 = P(); b2.torno([(0, 0), (.085, 0), (.095, .02), (.095, .32), (.07, .42), (.036, .48), (.034, .62), (0, .62)], (0, 0, 0), mat('#5a1626', .12), n=16); b2.cil(.097, .16, (0, 0, .1), mat('#ffe2a0'), n=16, b=.004); b2.cil(.04, .13, (0, 0, .51), mat('#e0a62c', .3), n=12, b=.008); B = [b.ob(), b2.ob()]; os = [q.ob()]
    for k in range(4):
        for i in range(nx):
            for j, (dx, dz) in enumerate(((-.085, .125), (.085, .125), (0, .275))): os.append(copia(B[(i + k + j // 2) % 2], (-L / 2 + .05 + (i + .5) * w + dx, .22, .06 + k * .44 + dz), 0, .92, (pi / 2, 0, 0)))
    for i in range(6): os.append(copia(B[i % 2], (-L / 2 + .3 + i * .4, -.05, 1.82), 0, .95))
    return os
def frangos():  # assador de frangos
    L = 1.9; q = P(); g = P(); d = mat('#3a3040', .35); v = mat('#d8432f', .4); q.caixa((L, .95, .7), (0, 0, .35), v, .07); q.caixa((L - .2, .03, .34), (0, -.475, .36), mat('#fff1dc'), .06); [(q.bola(.1, (x, -.49, .35), mat('#d9822f', .4), (1.25, .3, 1), n=18), q.bola(.05, (x + .12, -.505, .4), mat('#d9822f', .4), (1.5, .4, .9), (0, -.5, 0), 12), q.bola(.024, (x + .2, -.51, .445), mat('#ffffff'), n=8), q.bola(.024, (x + .18, -.51, .47), mat('#ffffff'), n=8)) for x in (-.5, 0, .5)]; q.caixa((L, .1, 1.35), (0, .42, 1.3), d, .04); [q.caixa((.1, .95, 1.3), (s * (L / 2 - .05), 0, 1.3), d, .04) for s in (-1, 1)]; q.caixa((L + .04, .5, .16), (0, .24, 1.96), v, .06); q.caixa((L - .2, .03, 1.1), (0, .36, 1.28), mat('#ff9a3c', .5, 1.6), .01)
    m = mat('#c9742c', .3)
    for k in range(3):
        z, y = .92 + k * .36, -.12 + k * .12; q.tubo([(-L / 2 + .06, y, z), (L / 2 - .06, y, z)], .018, inox(), n=8)
        for i in range(4): x = -.6 + i * .4; q.bola(.15, (x, y, z), m, (1.05, .95, .9), (0, 0, 0), 18); [(q.bola(.065, (x + .11, y - .08, z + s * .09), m, (1.5, 1, 1), (0, -.4 * s, .3), 12), q.bola(.026, (x + .22, y - .12, z + s * .13), mat('#fff3df'), n=8)) for s in (-1, 1)]
    g.caixa((L - .2, .02, 1.08), (0, -.44, 1.3), mat('#bfeeff', .05, 0, 'vidro'), .008); return [q.ob(), g.ob()]
def queijo(q, x, y, z, R, h, c, fatia=True, r=0):  # roda de queijo com uma fatia tirada
    n = 30; k0 = 4 if fatia else 0; pts = [(math.cos(r + i / n * 2 * pi), math.sin(r + i / n * 2 * pi)) for i in range(k0, n + (0 if not fatia else 1))]; casca, miolo = mat(c, .45), mat('#ffe08a', .5)
    if not fatia: q.cil(R, h, (x, y, z), casca, n=30, b=.03); return
    q.grelha(lambda u, v: (lambda a: V3((x + R * (1 + .04 * math.sin(v * pi)) * math.cos(a), y + R * (1 + .04 * math.sin(v * pi)) * math.sin(a), z + v * h)))(r + (k0 + u * (n - k0)) / n * 2 * pi), 28, 5, casca); q.grelha(lambda u, v: (lambda a: V3((x + R * v * math.cos(a), y + R * v * math.sin(a), z + h)))(r + (k0 + u * (n - k0)) / n * 2 * pi), 28, 2, casca)
    for a in (r + k0 / n * 2 * pi, r): q.grelha(lambda u, v: V3((x + R * u * math.cos(a), y + R * u * math.sin(a), z + v * h)), 3, 2, miolo)
def queijaria(L=2.8):  # balcão de queijos e enchidos
    q = P(); m = madeira('#c98546'); a = mat('#f2b631', .4); q.caixa((L, 1.0, .72), (0, 0, .36), a, .06); [q.caixa((L / 6 - .05, .03, .44), (-L / 2 + (i + .5) * L / 6, -.505, .36), m, .02) for i in range(6)]; q.caixa((L + .06, 1.06, .08), (0, 0, .75), m, .03); q.caixa((L, .1, 1.9), (0, .45, .95), a, .04); q.caixa((L - .06, .4, .06), (0, .24, 1.28), m, .02)
    for i, (R, h, c) in enumerate(((.26, .2, '#e9a92c'), (.22, .26, '#c8372d'), (.26, .18, '#fff0c4'), (.24, .22, '#d9862b'))): queijo(q, -L / 2 + .42 + i * .66, -.17, .79, R, h, c, True, 4.2)
    for i in range(6): c = ('#fff0c4', '#e9a92c', '#c8372d')[i % 3]; queijo(q, -L / 2 + .32 + i * .44, .22, 1.31, .17, .15, c, False); queijo(q, -L / 2 + .32 + i * .44, .22, 1.46, .16, .13, ('#e9a92c', '#c8372d', '#fff0c4')[i % 3], False) if i % 2 == 0 else None
    q.tubo([(-L / 2 + .05, .2, 1.92), (L / 2 - .05, .2, 1.92)], .025, inox()); [q.tubo([(s * (L / 2 - .05), .45, 1.85), (s * (L / 2 - .05), .2, 1.92)], .025, inox()) for s in (-1, 1)]; return [q.ob()]
def bacalhau():  # bacalhau seco, empilhado e pendurado
    q = P(); L = 2.2; m = madeira(); w = mat('#fff3d6', .8); w2 = mat('#e3bd78', .8); q.caixa((L, .95, .8), (0, 0, .4), m, .04); [q.caixa((L / 5 - .03, .03, .7), (-L / 2 + (i + .5) * L / 5, -.48, .4), madeira('#dba25e'), .015) for i in range(5)]; [q.caixa((.1, .1, 2.1), (s * (L / 2 - .05), .4, 1.05), madeira(MAD2), .03) for s in (-1, 1)]; q.caixa((L + .08, .12, .12), (0, .4, 2.06), madeira(MAD2), .035)
    def peixe(o, cx, r=0, curva=.05):  # bacalhau aberto, em leque, com rabo
        for mm, k, dz in ((w2, 1.0, 0), (w, .84, .035)):
            def f(u, v):
                s = (u - .5) * 2; t = v; lg = .25 * (math.sin(min(1, t * 1.25 + .14) * pi * .62) ** 1.1) * (1 - .55 * max(0, t - .45)) * k; lg = lg if t < .82 else .07 * k + (t - .82) * .75 * k; return V3(cx(s * lg, (t - .45) * .95 * (.97 if k < 1 else 1), dz + curva * (1 - s * s * k * k) + .012 * math.sin(t * 20) * (1 - abs(s))))
            q.grelha(f, 10, 18, mm)
        q.tubo([tuple(cx(0, (t - .45) * .93, .04 + curva + .012)) for t in [.1 + j * .09 for j in range(9)]], .013, w2, n=6)
    for i in range(3):
        for k in range(3): z = .84 + k * .06; a = .06 * (-1) ** (i + k); peixe(None, lambda x, y, h, i=i, z=z, a=a: (-.68 + i * .68 + x * 1.1 - y * a, -.08 - y * .85, z + h))
    for i in range(3): peixe(None, lambda x, y, h, i=i: (-.68 + i * .68 + x * 1.05, .3 - h, 1.5 + y * -1.15), curva=.03); q.tubo([(-.68 + i * .68, .36, 2.05), (-.68 + i * .68, .3, 1.96)], .012, mat(ESC), n=6)
    return [q.ob(pesa=False)]
def flor(q, x, y, z, c, r=.07, m2='#ffd034'):
    for i in range(6): a = i * pi / 3; q.bola(r * .62, (x + r * .85 * math.cos(a), y + r * .85 * math.sin(a), z), mat(c, .6), (1, .75, .42), (0, -.35, a), 8)
    q.bola(r * .5, (x, y, z + .015), mat(m2, .6), (1, 1, .6), n=8)
def flores():  # banca de flores em baldes, em degraus
    q = P(); m = madeira('#dba25e'); L = 2.3; rg = random.Random(3); G = [mat(c, .5, 0, 'folha') for c in ('#3a9a3f', '#5cb947')]
    for k, (y, h) in enumerate(((-.38, .3), (.0, .72), (.38, 1.14))):
        q.caixa((L, .4, h), (0, y, h / 2), m if k % 2 else madeira(MAD), .03)
        for i in range(5):
            x = -L / 2 + .24 + i * .455; q.torno([(0, 0), (.12, 0), (.165, .26), (.18, .27), (.165, .29), (0, .27)], (x, y, h), mat(('#8fd0ee', '#fff1f5', '#b9a6ec')[(i + k) % 3], .35), n=20); c = ('#ef4a5a', '#ffffff', '#ffb21f', '#ef7fb4', '#9a6be0')[(i * 2 + k) % 5]
            for j in range(5): a = j * 1.26 + i; R = .12 if j else 0; fx, fy, fz = x + R * math.cos(a), y + R * math.sin(a) - .02, h + .5 + (.07 if not j else 0) + rg.uniform(-.03, .03); q.tubo([(x, y, h + .22), (fx, fy, fz)], .01, G[0], n=5); flor(q, fx, fy, fz, c, .072, '#ffd034' if c != '#ffb21f' else '#8a4a2a')
            for j in range(4): folha(q, (x, y, h + .28), j * 1.57 + .4, .9, .24, .045, G[j % 2], .8)
    return [q.ob(pesa=False)]
def bolas():  # gaiola alta cheia de bolas
    q = P(); m = inox(); S = .52; q.caixa((1.14, 1.14, .1), (0, 0, .07), mat('#2f86e5', .4), .04); [q.caixa((.06, .06, 1.75), (x * S, y * S, .92), mat('#2f86e5', .4), .02) for x in (-1, 1) for y in (-1, 1)]
    for z in (.45, .9, 1.35, 1.78): q.tubo([(-S, -S, z), (S, -S, z), (S, S, z), (-S, S, z)], .018, m, True, 6)
    for i in range(1, 6): t = -S + i * S / 3; [q.tubo([(t, s * S, .1), (t, s * S, 1.78)], .009, m, n=5) for s in (-1, 1)]; [q.tubo([(s * S, t, .1), (s * S, t, 1.78)], .009, m, n=5) for s in (-1, 1)]
    rg = random.Random(6); i = 0
    for k in range(5):
        for x in (-.26, .26):
            for y in (-.26, .26):
                c = CORES[(i * 3) % 8]; r = .235; p = (x + rg.uniform(-.02, .02), y + rg.uniform(-.02, .02), .37 + k * .36); q.bola(r, p, mat(c, .3), n=22); R = Matrix.Rotation(rg.uniform(0, 3), 3, 'X') @ Matrix.Rotation(rg.uniform(0, 3), 3, 'Y')
                for b in range(2): q.tubo([tuple(V3(p) + R @ V3(((r + .003) * math.cos(a), (r + .003) * math.sin(a), 0) if b == 0 else ((r + .003) * math.cos(a), 0, (r + .003) * math.sin(a)))) for a in [j / 26 * 2 * pi for j in range(26)]], .012, mat('#ffffff', .4), True, 5)
                i += 1
    return [q.ob()]
def multibanco():  # caixa multibanco, sem marca
    q = P(); c = mat('#2f6fd0', .35); d = mat('#1d2a55', .4); q.caixa((.95, .7, 1.0), (0, .05, .5), c, .07); q.caixa((.95, .5, .95), (0, .15, 1.42), c, .09); q.caixa((.75, .36, .06), (0, -.2, 1.02), mat('#dfe6f2', .3), .02, (.18, 0, 0)); q.caixa((.6, .03, .42), (0, -.115, 1.42), d, .03, (-.12, 0, 0)); q.caixa((.5, .02, .32), (0, -.135, 1.42), mat('#8fe3ff', .2, 1.3), .015, (-.12, 0, 0)); [q.caixa((.055, .05, .03), (-.13 + i * .085, -.3 + j * .075, 1.05 + j * .013), mat('#5a6688', .4), .01, (.18, 0, 0)) for i in range(3) for j in range(3)]; q.caixa((.1, .05, .04), (.24, -.27, 1.07), mat('#4fae3d', .3, 1), .01, (.18, 0, 0)); q.caixa((.62, .03, .12), (0, -.31, .78), d, .02); q.caixa((.34, .12, .02), (0, -.34, .78), mat('#7fcf8a', .7), .006, (.2, 0, 0)); q.caixa((.95, .3, .22), (0, .1, 1.98), mat('#ffffff', .4, .5), .07); q.cil(.075, .03, (0, -.05, 1.98), mat('#ffc629', .3), (pi / 2, 0, 0), .01, 20); return [q.ob()]
def fotocabine():  # cabine de fotografias com cortina: esconde
    q = P(); c = mat('#ff6f91', .4); w = mat('#fff1dc', .5); q.caixa((1.7, .1, 1.95), (0, .5, .97), c, .04); q.caixa((.1, 1.1, 1.95), (.8, 0, .97), c, .04); q.caixa((.72, 1.1, 1.95), (-.49, 0, .97), c, .07); q.caixa((1.74, 1.14, .14), (0, 0, 1.98), mat('#8b5fd8', .4), .06); q.caixa((1.7, 1.1, .06), (0, 0, .03), mat(ESC), .02); q.caixa((.4, .03, .5), (-.49, -.56, 1.35), w, .03)
    for k in range(3): q.caixa((.3, .02, .13), (-.49, -.58, 1.5 - k * .15), mat(('#8fd8ff', '#ffe07a', '#b5f0a0')[k], .4), .01); q.bola(.042, (-.49, -.592, 1.5 - k * .15), mat(('#c98146', '#f0c49a', '#7a4a2a')[k]), (1, .3, 1), n=12)
    q.caixa((.2, .04, .1), (-.49, -.56, .85), mat(ESC), .02); m = mat('#ffc629', .85); q.grelha(lambda u, v: V3((-.1 + u * .84, -.5 + .045 * math.sin(u * 34), 1.88 - v * 1.35)), 50, 6, m, .02); q.torno([(0, 0), (.2, 0), (.22, .05), (.2, .1), (0, .11)], (.35, .05, .45), mat(ESC), n=22); q.cil(.04, .45, (.35, .05, .03), inox(), n=12); q.cil(.13, .1, (-.35, .0, 2.04), w, n=24); q.bola(.085, (-.35, -.02, 2.14), mat('#ffffff', .2, 2), n=16); return [q.ob(pesa=False)]
def limpeza():  # vassouras, esfregonas e baldes
    q = P(); L = 2.0; q.caixa((L, .1, 1.85), (0, .32, .93), mat('#4fb3a5', .45), .04); q.caixa((L, .8, .3), (0, 0, .15), mat('#4fb3a5', .45), .05); [q.caixa((.08, .75, .9), (s * (L / 2 - .02), 0, .45), mat('#4fb3a5', .45), .035) for s in (-1, 1)]; q.caixa((L - .1, .1, .08), (0, .24, 1.2), mat('#fff1dc'), .02)
    for i in range(6):
        x = -L / 2 + .24 + i * .3; c = CORES[(i * 3) % 8]; q.cil(.022, 1.35, (x, .2, .32), mat(('#ffffff', '#ffd98a')[i % 2], .4), n=10)
        if i % 2: q.caixa((.26, .1, .09), (x, .2, 1.7), mat(c, .5), .035); [q.caixa((.03, .08, .16), (x - .105 + j * .035, .2, 1.8), mat('#ffe2a0' if j % 2 else '#f5cd74', .8), .012) for j in range(7)]
        else: q.cil(.05, .1, (x, .2, 1.62), mat(c, .5), n=14, b=.02); [q.tubo([(x, .2, 1.72), (x + .09 * math.cos(a), .2 + .07 * math.sin(a), 1.8), (x + .13 * math.cos(a), .2 + .1 * math.sin(a), 1.62)], .02, mat('#fdfaf2', .9), n=6) for a in [j * .63 for j in range(10)]]
    for i in range(4): x = -.72 + i * .48; c = mat(CORES[(i * 2 + 2) % 8], .4); [q.torno([(0, 0), (.14, 0), (.19, .27), (.21, .28), (.2, .31), (.175, .3), (.16, .2), (0, .18)], (x, -.17, .3 + k * .1), c, n=24) for k in range(2)]; q.tubo([(x + .2 * math.cos(a), -.17 - .04, .68 + .13 * math.sin(a)) for a in [j / 12 * pi for j in range(13)]], .01, inox(), n=6)
    return [q.ob()]
def racao():  # sacos de ração empilhados numa palete, com osso no rótulo
    q = P(); [q.caixa((.22, 1.05, .05), (-.55 + i * .275, 0, .13), madeira('#dba25e'), .015) for i in range(5)]; [q.caixa((1.34, .12, .1), (0, y, .05), madeira(), .015) for y in (-.43, 0, .43)]
    for k in range(6):
        for s in (-1, 1):
            c = ('#e07a2c', '#2f86e5', '#4fae3d')[(k // 2 + (s > 0)) % 3]; x, z = s * .33, .16 + k * .235; m = mat(c, .45); r = .04 * (-1) ** k * s
            q.caixa((.62, .92, .22), (x, 0, z + .115), m, .09, (0, 0, r), seg=4); q.caixa((.6, .06, .05), (x, -.47, z + .115), mat('#fff1dc'), .02, (0, 0, r))
            if k == 5: w = mat('#fff6e6', .6); q.caixa((.26, .08, .03), (x, 0, z + .235), w, .014, (0, 0, .5)); [q.bola(.055, (x + e * .13 * math.cos(.5) - f * .035 * math.sin(.5), e * .13 * math.sin(.5) + f * .035 * math.cos(.5), z + .235), w, (1, 1, .35), n=12) for e in (-1, 1) for f in (-1, 1)]
    return [q.ob()]
def cafe():  # máquina de café e copos, no balcão do café
    q = P(); L = 1.8; m = madeira('#8a4a2a'); q.caixa((L, .85, .9), (0, 0, .45), m, .05); q.caixa((L + .08, .93, .08), (0, 0, .94), mat('#fff1dc', .35), .03); [q.caixa((L / 4 - .06, .02, .62), (-L / 2 + (i + .5) * L / 4, -.43, .46), madeira('#a9623a'), .02) for i in range(4)]; r = mat('#d8322b', .3); q.caixa((.95, .55, .5), (-.3, .08, 1.36), r, .1, seg=4); q.caixa((.85, .5, .1), (-.3, .05, 1.03), inox(), .03); q.caixa((.98, .5, .07), (-.3, .08, 1.64), inox(), .025); [q.cil(.045, .1, (-.3 + s * .22, -.2, 1.16), inox(), n=14) for s in (-1, 1)]; [q.tubo([(-.3 + s * .22, -.24, 1.2), (-.3 + s * .22, -.42, 1.17)], .024, mat(ESC), n=8) for s in (-1, 1)]; [q.torno([(0, 0), (.04, 0), (.065, .09), (.055, .09), (0, .03)], (-.3 + s * .22, -.2, 1.08), mat('#ffffff', .3), n=16) for s in (-1, 1)]; [q.bola(.03, (-.5 + k * .13, -.2, 1.48), mat(('#6ddc5a', '#ffc629', '#ffffff')[k], .3, 1), (1, .4, 1), n=10) for k in range(3)]
    for i in range(3):
        for j in range(3): q.torno([(0, 0), (.04, 0), (.065, .09), (.055, .09), (0, .03)], (-.62 + i * .16, -.02 + j * .13, 1.68), mat('#ffffff', .3), n=14)
    q.torno([(0, 0), (.15, 0), (.17, .3), (.12, .36), (0, .36)], (.52, .05, .98), mat('#bfe6f2', .1), n=24); [q.bola(.03, (.52 + .13 * math.cos(a * 2.4), .05 + .13 * math.sin(a * 2.4), 1.02 + a * .012), mat('#5a2d1b', .4), n=7) for a in range(24)]; q.cil(.15, .3, (.52, .05, .99), mat('#5a2d1b', .6), n=20); q.cil(.16, .06, (.52, .05, 1.33), mat(ESC), n=22); [q.caixa((.06, .06, .95), (s * (L / 2 - .05), .36, 1.42), m, .02) for s in (-1, 1)]; toldo(q, L + .1, 2.1, .5, .62, ('#8a4a2a', '#fff1dc'), .4); return [q.ob()]
