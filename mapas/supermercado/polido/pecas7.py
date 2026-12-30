# Esconderijos densos (25/12/2026, pedido do Jorge): quem lá entra fica mesmo dentro da roupa, da carne ou das redes; e o que fica quando se parte uma tenda, uma caixa ou uma cortina.
from pecas import *
from pecas2 import *
from pecas3 import *
QUENTES = ['#d8473c', '#efb02e', '#2f86c9', '#f3e3c8', '#5f9f45', '#d9678f', '#7a57c2', '#e07f2e']
def casaco(q, x, y, z, c, H=1.62, r=0, g=.2, w=.44, tipo=0):  # roupa cheia num cabide, vista de lado; z é a altura dos ombros
    m = mat(c, .9); T = lambda a, b, h: V3((x + math.cos(r) * a - math.sin(r) * b, y + math.sin(r) * a + math.cos(r) * b, z - H + h))
    P_ = [(0, 0), (.98, 0), (1.02, .06), (.94, H * .35), (.86, H * .62), (.9, H * .8), (.74, H * .92), (.36, H * .985), (0, H)] if tipo != 2 else [(0, 0), (1.12, 0), (1.12, .05), (.86, H * .45), (.62, H * .66), (.74, H * .84), (.6, H * .94), (.3, H * .99), (0, H)]
    q.torno(P_, tuple(T(0, 0, 0)), m, (0, 0, r), 14, (g, w, 1))
    if tipo < 2:
        for s in (-1, 1): q.tubo([tuple(T(0, s * w * .74, H * .86)), tuple(T(.02, s * w * 1.02, H * .68)), tuple(T(.09, s * w * 1.09, H * (.42 if tipo == 0 else .55)))], .085, m, n=8)
    if tipo == 0: q.torno([(.5, -.05), (.62, 0), (.5, .06), (.36, .03), (.5, -.05)], tuple(T(0, 0, H * .95)), mat('#fff1dc', .95), (0, 0, r), 12, (.36, .42, 1))
    q.tubo([tuple(T(0, 0, H - .02)), tuple(T(0, 0, H + .06)), tuple(T(0, .04, H + .1)), tuple(T(0, 0, H + .13))], .014, metal(), n=5)
def armacao(q, L, y, z):
    for s in (-1, 1): q.caixa((.13, 1.5, .09), (s * L / 2, 0, .05), mat(ESC), .035); q.cil(.045, z - .04, (s * L / 2, 0, .04), inox(), n=12); q.tubo([(s * L / 2, -y, z), (s * L / 2, y, z)], .035, inox(), n=8)
    for s in (-1, 1): q.tubo([(-L / 2, s * y, z), (L / 2, s * y, z)], .035, inox(), n=8)
def varao_denso(sem=0, L=2.55):  # duas filas de casacos de inverno até ao chão
    rg = random.Random(sem); q = P(); y = .37; armacao(q, L, y, 1.92); n = 7
    for k, s in enumerate((-1, 1)):
        for i in range(n): casaco(q, -L / 2 + .27 + i * (L - .54) / (n - 1), s * y, 1.79, QUENTES[((i + k) // 2 * 3 + sem + k * 2) % 8], 1.68, rg.uniform(-.1, .1), .21, .42)
    return [q.ob()]
def varao2_denso(sem=1, L=2.5):  # dois andares: camisolas em cima, saias e vestidos em baixo
    rg = random.Random(sem); q = P(); y = .37; armacao(q, L, y, 1.86); n = 7
    for s in (-1, 1): q.tubo([(-L / 2, s * y, .96), (L / 2, s * y, .96)], .03, inox(), n=8)
    for k, s in enumerate((-1, 1)):
        for i in range(n):
            x = -L / 2 + .27 + i * (L - .54) / (n - 1); casaco(q, x, s * y, 1.73, QUENTES[(i // 2 * 3 + sem + k) % 8], .82, rg.uniform(-.1, .1), .2, .4, 1); casaco(q, x, s * y, .88, QUENTES[(i // 2 * 5 + 3 + k) % 8], .8, rg.uniform(-.1, .1), .2, .4, 2)
    q.caixa((L - .3, .66, .06), (0, 0, 1.9), mat('#fff1dc', .5), .03); [caixa_sapato(q, -.75 + i * .5, 0, 1.92, i) for i in range(4)]; return [q.ob()]
def roupa_densa(sem=0):  # charriot redondo a abarrotar
    q = P(); q.cil(.8, .07, (0, 0, 0), mat('#4a4266'), n=28); q.cil(.05, 1.8, (0, 0, 0), metal(), n=10); R = .72; q.tubo([(R * math.cos(a), R * math.sin(a), 1.8) for a in [i / 24 * 2 * pi for i in range(24)]], .035, inox(), True); n = 14
    for i in range(n): a = i / n * 2 * pi; casaco(q, R * math.cos(a), R * math.sin(a), 1.68, QUENTES[(i // 2 * 3 + sem) % 8], 1.5, a + pi / 2, .2, .42)
    q.cil(.52, .1, (0, 0, 1.72), mat('#fff1dc', .6), n=24); [dobrada(q, .2 * math.cos(a), .2 * math.sin(a), 1.82, i, 2, .3) for i, a in enumerate((.4, 2.5, 4.6))]; return [q.ob()]
def carne_densa():  # duas filas desencontradas de peças grandes
    L = 2.46; q = P(); m = inox(); y = .36
    for s in (-1, 1): q.cil(.055, 2.0, (s * L / 2, 0, 0), m, n=12); q.caixa((.15, 1.4, .09), (s * L / 2, 0, .045), mat(ESC), .03); q.tubo([(s * L / 2, -y, 2.0), (s * L / 2, y, 2.0)], .045, m, n=8); q.tubo([(-L / 2 - .05, s * y, 2.0), (L / 2 + .05, s * y, 2.0)], .045, m, n=8)
    for k, s in enumerate((-1, 1)):
        for i in range(6 - k):
            x = -L / 2 + (.26 if k == 0 else .455) + i * .388; q.tubo([(x, s * y, 2.03), (x + .05, s * y, 1.93), (x, s * y, 1.84)], .018, m, n=5)
            q.torno([(0, 0), (.13, .03), (.25, .2), (.29, .5), (.27, .9), (.2, 1.3), (.12, 1.55), (0, 1.6)], (x, s * y, .24), mat(('#c9493a', '#d9614c', '#b93f35')[(i + k) % 3], .45), (0, 0, .3), 14, (.86, 1.25, 1))
            for j in range(5): h = .3 + j * .24; r = (.275, .285, .27, .235, .19)[j]; q.tubo([(x + r * .9 * math.cos(a), s * y + r * 1.29 * math.sin(a), .24 + h) for a in [(-pi / 2 if s < 0 else pi / 2) - 1.2 + t * .4 for t in range(7)]], .02, mat('#fbdcc6', .5), n=4)
    return [q.ob()]
def redes_densas():  # redes postas a secar por cima de um varal: um monte grosso onde se entra
    L = 2.6; q = P(); m = madeira('#a9713f')
    for s in (-1, 1):
        for k in (-1, 1): q.tubo([(s * L / 2, k * .72, 0), (s * L / 2, -k * .06, 2.06)], .06, m, n=8)
    q.tubo([(-L / 2 - .16, 0, 1.96), (L / 2 + .16, 0, 1.96)], .065, m, n=8)
    def z(u, t, d=0): s = abs(t); f = math.sin(u * 17 + (0 if t > 0 else 1.6)) * .07 * (.2 + s); return V3(((u - .5) * (L - .16), math.copysign(.12 * min(1, s * 8) + .66 * s ** .6 + f + d, t), 2.0 + d - 1.9 * s ** 1.5 - .06 * s * math.sin(u * 15)))
    for lado, cor in ((-1, '#2f9a8c'), (1, '#2b7fb8')):
        q.grelha(lambda u, v: z(u, lado * max(v, .001)), 44, 16, mat(cor, .85), .03)
        for i in range(-5, 12):
            for s in (1, -1):
                pts = [(i / 11 + s * t * .5 + (0 if s > 0 else .02), t) for t in (.03, .2, .4, .6, .8, 1)]; pts = [tuple(z(u, lado * v, .035)) for u, v in pts if 0 <= u <= 1]
                if len(pts) > 2: q.tubo(pts, .015, mat('#bfeee2' if lado < 0 else '#bfe0f5', .7), n=4)
        for i in range(8): p = z((i + .5) / 8, lado); q.bola(.1, (p.x, p.y, .1), mat(('#ff8a1f', '#fff3dc')[i % 2], .4), (1, 1, .85), n=12)
    for x, c in ((-.95, VERM), (-.45, '#ffc531'), (.8, VERM)): p = z(x / (L - .16) + .5, -.42, .15); q.bola(.19, tuple(p), mat(c, .3), n=16); q.cil(.193, .05, (p.x, p.y, p.z - .025), mat('#fff6ea', .4), n=16)
    return [q.ob()]
# ---- o que fica depois de um golpe ----
def tenda_caida(cor=VERM):  # pano no chão, com as varas à vista
    q = P(); rg = random.Random(3)
    def f(u, v): a = u * 2 * pi; r = 1.12 * v * (1 + .1 * math.sin(a * 5) + .06 * math.sin(a * 3 + 1)); return V3((r * math.cos(a) * 1.05, r * math.sin(a), .03 + (.17 * (1 - v) ** .7 + .05 * abs(math.sin(a * 4 + v * 7))) * (1 if v < .97 else 0)))
    q.grelha(f, 48, 14, mat(cor, .85)); q.grelha(lambda u, v: f(u, v * .55) + V3((.12, -.08, .035)), 40, 8, mat('#fff1d9', .85))
    for a, l in ((.5, 1.0), (2.2, 1.1), (4.1, .95)): q.tubo([(-l * math.cos(a), -l * math.sin(a), .2), (0, 0, .3), (l * math.cos(a), l * math.sin(a), .16)], .028, mat('#ffcf5a', .4), n=6)
    return [q.ob(pesa=False)]
def caixa_espalmada():  # a caixa de cartão desmontada, espalmada no chão
    q = P(); m, n = mat('#cf9a5f', .85), mat('#b9834b', .85)
    for i, (x, y, a, b, r) in enumerate(((0, .1, 1.15, 1.5, .1), (.75, -.35, .8, 1.2, -.5), (-.7, -.2, .75, 1.3, .55), (.1, -.75, 1.1, .55, .2), (-.2, .85, 1.0, .45, -.25))): q.caixa((a, b, .04), (x, y, .04 + i * .022), (m, n)[i % 2], .012, ((-1) ** i * .03, (i % 3 - 1) * .04, r))
    [q.caixa((.06, .3, .012), (x, .1, .075), mat(VERM, .6), .004, (0, 0, .1)) for x in (-.2, .2)]; return [q.ob()]
def provadores_base(n=2):  # as cabines sem cortinas
    q = P(); W = 1.15; L = n * W; m = madeira('#dba25e'); q.caixa((L + .1, .1, 2.0), (0, .52, 1.0), m, .04); q.caixa((L + .1, 1.1, .05), (0, 0, .025), mat('#c9a5e8', .9), .02); q.caixa((L + .16, .12, .16), (0, -.52, 1.98), mat(AMAR, .4), .05); q.tubo([(-L / 2, -.42, 1.86), (L / 2, -.42, 1.86)], .022, inox())
    for i in range(n + 1): q.caixa((.1, 1.12, 2.0), (-L / 2 + i * W, 0, 1.0), m, .04)
    for i in range(n): x0 = -L / 2 + i * W + .08; q.caixa((.6, .02, 1.2), (x0 + W / 2 - .08, .46, 1.0), mat('#cfeaf7', .05), .02)
    return [q.ob(pesa=False)]
def provador_cortina(k=0):  # uma cortina fechada, no sítio dela na cabine da esquerda (0) ou da direita (1)
    q = P(); W = 1.15; x0 = -W + k * W + .08; q.grelha(lambda u, v: V3((x0 + u * (W - .16), -.44 + .06 * math.sin(u * 40) * (.5 + .5 * v), 1.85 - v * 1.76)), 60, 6, mat(('#e8433a', '#8b5fd8')[k], .85), .02); q.caixa((W - .1, .9, .03), (x0 + W / 2 - .08, 0, 1.9), mat(('#c9352d', '#7048bd')[k], .9), .01); return [q.ob(pesa=False)]
def cortina_caida(k=0):  # a cortina no chão
    q = P(); x0 = -.575 + k * 1.15; q.grelha(lambda u, v: V3((x0 + (u - .5) * .95, -.72 + (v - .5) * .5 + .05 * math.sin(u * 13), .03 + .11 * abs(math.sin(u * 9)) * math.sin(v * pi) + .02)), 40, 8, mat(('#e8433a', '#8b5fd8')[k], .85), .02); return [q.ob(pesa=False)]
def fotocabine_partes(cort):
    q = P()
    if cort: q.grelha(lambda u, v: V3((-.1 + u * .84, -.52 + .045 * math.sin(u * 34), 1.88 - v * 1.78)), 50, 6, mat('#ffc629', .85), .02); return [q.ob(pesa=False)]
    c = mat('#ff6f91', .4); w = mat('#fff1dc', .5); q.caixa((1.7, .1, 1.95), (0, .5, .97), c, .04); q.caixa((.1, 1.1, 1.95), (.8, 0, .97), c, .04); q.caixa((.72, 1.1, 1.95), (-.49, 0, .97), c, .07); q.caixa((1.74, 1.14, .14), (0, 0, 1.98), mat('#8b5fd8', .4), .06); q.caixa((1.7, 1.1, .06), (0, 0, .03), mat(ESC), .02); q.caixa((.4, .03, .5), (-.49, -.56, 1.35), w, .03)
    for k in range(3): q.caixa((.3, .02, .13), (-.49, -.58, 1.5 - k * .15), mat(('#8fd8ff', '#ffe07a', '#b5f0a0')[k], .4), .01)
    q.caixa((.2, .04, .1), (-.49, -.56, .85), mat(ESC), .02); q.torno([(0, 0), (.2, 0), (.22, .05), (.2, .1), (0, .11)], (.35, .05, .45), mat(ESC), n=22); q.cil(.04, .45, (.35, .05, .03), inox(), n=12); return [q.ob(pesa=False)]
def fotocortina_caida(): q = P(); q.grelha(lambda u, v: V3((-.1 + u * .84, -.98 + v * .45, .03 + .11 * abs(math.sin(u * 9)) * math.sin(v * pi) + .02)), 40, 8, mat('#ffc629', .85), .02); return [q.ob(pesa=False)]
# ---- esconderijos onde se salta para dentro, e o que fica quando se partem ----
def arbusto_vaso(cheio=1):  # arbusto num vaso largo, onde cabe uma personagem; vazio: só o vaso com ramos partidos e folhas no chão
    from pecas import arbusto as _a, folha, vaso
    rg = random.Random(4); q = P(); vaso(q, .47, (0, 0, 0)); q.cil(.42, .03, (0, 0, .62), mat('#5b3826', .9)); ms = [mat(c, .5, 0, 'folha') for c in ('#2f8f3c', '#46a93f', '#6cc24a', '#93d85c')]
    if cheio:
        z0, larg, h = .56, .74, 1.8; R = (h - z0) / 2; N = 190; q.bola(R * .8, (0, 0, z0 + R), mat('#1f6b33', .8), (larg / R, larg / R, .98))
        for i in range(N):
            y = 1 - 2 * (i + .5) / N; r = math.sqrt(1 - y * y); a = i * 2.39996; k = rg.uniform(.74, .9); b = (r * math.cos(a) * larg * k, r * math.sin(a) * larg * k, z0 + R + y * R * k)
            if b[2] > z0 + .03: folha(q, b, a + rg.uniform(-.4, .4), .35 + y * .95 + rg.uniform(-.2, .2), rg.uniform(.28, .38), rg.uniform(.085, .115), ms[min(3, max(0, int((y + 1) * 1.7 + rg.uniform(-.5, .7))))], .9)
        return [q.ob(pesa=False)]
    for i in range(6): a = i * 1.05 + .3; l = rg.uniform(.16, .38); q.tubo([(.1 * math.cos(a), .1 * math.sin(a), .62), (.2 * math.cos(a), .2 * math.sin(a), .64 + l * .6), (.3 * math.cos(a), .3 * math.sin(a), .64 + l)], .028, mat('#7a5230', .8), n=5)
    for i in range(7): a = i * .9; folha(q, (.24 * math.cos(a), .24 * math.sin(a), .7), a, .5, .3, .09, ms[i % 4], .9)
    for i in range(34): a = i * 2.4; r = .62 + .5 * rg.random(); folha(q, (r * math.cos(a), r * math.sin(a), .035), rg.uniform(0, 6.3), .05, rg.uniform(.24, .34), .09, ms[i % 4], .9)
    return [q.ob(pesa=False)]
def palote_partido():  # tábuas e abóboras espalhadas
    from pecas4 import abobora
    q = P(); m, n = madeira('#dba25e'), madeira('#c98546'); rg = random.Random(6)
    for i in range(11): a = i * 2.4; r = .3 + .75 * (i / 11); q.caixa((rg.uniform(.9, 1.5), .19, .06), (r * math.cos(a), r * math.sin(a), .04 + (i % 4) * .05), (m, n)[i % 2], .02, (rg.uniform(-.06, .06), rg.uniform(-.08, .08), rg.uniform(0, 3.1)))
    for i in range(9): a = i * .7 + .2; r = (.55, 1.05, .85)[i % 3]; abobora(q, r * math.cos(a), r * math.sin(a), .06, (.26, .2, .23)[i % 3], ('#f07f1f', '#ffb02e', '#e8662a')[i % 3], i)
    return [q.ob(pesa=False)]
def cesto_partido():  # a verga aberta e as baguetes no chão
    q = P(); v1, v2 = mat('#c98a45', .7), mat('#a9692d', .7); rg = random.Random(9); q.cil(.8, .05, (0, 0, .01), mat('#5a331a', .8), n=26)
    for i in range(9): a0 = i * .8; r = .85 + (i % 3) * .13; q.tubo([(r * math.cos(a0 + t * .16), r * math.sin(a0 + t * .16), .07 + (i % 3) * .05 + .1 * math.sin(t * .6)) for t in range(6)], .055, (v1, v2)[i % 2], n=6)
    for i in range(15): a = i * 2.4; r = .15 + .95 * (i / 15); t = rg.uniform(0, 3.1); c = mat(('#e6a452', '#dc9440', '#eab265')[i % 3], .5); x, y, z = r * math.cos(a), r * math.sin(a), .14 + (i % 3) * .07; q.bola(.13, (x, y, z), c, (3.6, 1, .9), (0, rg.uniform(-.1, .1), t), 12); [q.bola(.05, (x + k * math.cos(t), y + k * math.sin(t), z + .1), mat('#fbe3b4', .6), (.7, 1.5, .5), (0, 0, t + .5), 6) for k in (-.2, 0, .2)]
    return [q.ob()]
def cesto_fechado():  # cesto de baguetes sem abertura: entra-se por cima
    q = P(); v1, v2, esc = mat('#c98a45', .7), mat('#a9692d', .7), mat('#5a331a', .8); rg = random.Random(5)
    for i in range(9): z = .12 + i * .115; R = .84 + .16 * z; q.tubo([((R + (.03 if (i + j) % 2 else -.03)) * math.cos(a), (R + (.03 if (i + j) % 2 else -.03)) * math.sin(a), z) for j, a in enumerate(2 * pi * j / 28 for j in range(28))], .064, (v1, v2)[i % 2], True, n=7)
    q.tubo([(1.02 * math.sin(a), -1.02 * math.cos(a), 1.15) for a in (2 * pi * j / 30 for j in range(30))], .09, v2, True, 9); q.cil(.84, .07, (0, 0, .02), esc, n=26); q.cil(.8, .06, (0, 0, .95), mat('#8a5526', .9), n=26)
    for i in range(19):
        a = i * 2 * pi / 19 + .1; r = .78 if i % 2 else .6; h = rg.uniform(.92, 1.12); t = rg.uniform(.1, .22); x, y = r * math.sin(a), -r * math.cos(a); q.bola(.135, (x * 1.06, y * 1.06, 1.38), mat(('#e6a452', '#dc9440', '#eab265')[i % 3], .5), (1, 1, h * 3.7), (t * math.cos(a), t * math.sin(a), 0), 12)
        for k in (-.16, .02, .2): q.bola(.05, (x * 1.06 + (.115 + .1 * k) * math.sin(a), y * 1.06 - (.115 + .1 * k) * math.cos(a), 1.46 + k), mat('#fbe3b4', .6), (1.5, .8, .6), (0, .5, a), 6)
    return [q.ob()]

def contentor_base():  # contentor do lixo sem tampa: a tampa é outra peça, para abrir e fechar quando alguém salta
    q = P(); m = mat('#2f9a55', .45); q.caixa((1.35, .95, 1.15), (0, 0, .72), m, .1, afina=1.08, seg=4); [q.caixa((.07, .04, .8), (-.45 + i * .3, -.49, .72), mat('#26804a', .45), .02) for i in range(4)]; q.caixa((1.3, .85, .12), (0, 0, 1.31), mat('#12321f', .9), .02)
    [q.cil(.1, .07, (x, y + .035, .1), mat(ESC), (pi / 2, 0, 0), n=18) for x in (-.5, .5) for y in (-.35, .35)]; [q.caixa((.1, .3, .07), (s * .77, 0, 1.12), mat(ESC), .03) for s in (-1, 1)]
    q.caixa((.42, .03, .42), (0, -.515, .82), mat('#eafbe9', .5), .03); q.tubo([(.13 * math.cos(a), -.535, .82 + .13 * math.sin(a)) for a in (.5 + i * .5 for i in range(11))], .025, mat('#26804a', .5), n=6); return [q.ob()]
def contentor_tampa(): q = P(); q.caixa((1.5, 1.08, .14), (0, .06, 1.45), mat('#37b064', .4), .06, (-.12, 0, 0), seg=4); q.caixa((.4, .07, .06), (0, -.5, 1.42), mat(ESC), .02); return [q.ob()]
def saldos_partido():  # roupa espalhada e o cesto aberto
    q = P(); rg = random.Random(12); q.cil(.9, .05, (0, 0, .01), mat('#c98c2f', .7), n=28)
    for i in range(9): a = i * .7; r = 1.0 + (i % 3) * .1; q.caixa((.5, .06, .3), (r * math.cos(a), r * math.sin(a), .05 + (i % 3) * .04), mat(('#e8b04a', '#c98c2f')[i % 2], .7), .02, (pi / 2 + rg.uniform(-.2, .2), 0, a + pi / 2 + rg.uniform(-.5, .5)))
    for i in range(24): a = i * 2.4; r = 1.15 * math.sqrt((i + .5) / 24); q.bola(.33, (r * math.cos(a), r * math.sin(a), .1 + (1 - r / 1.2) * .28), mat(CORES[i % len(CORES)], .8), (1.15, .75, .3), (rg.uniform(-.3, .3), rg.uniform(-.3, .3), a), 9)
    return [q.ob()]
def covo_partido():  # ripas, a rede caída e a lagosta à solta
    q = P(); rg = random.Random(3); m = madeira('#b9773f'); q.grelha(lambda u, v: V3(((u - .5) * 1.7, (v - .5) * 1.3, .08 + .1 * math.sin(u * 9) * math.sin(v * 8))), 12, 10, mat('#2f8f86', .85), .02)
    for i in range(15): a = i * 2.4; r = .25 + .8 * i / 15; q.caixa((rg.uniform(.8, 1.4), .13, .055), (r * math.cos(a), r * .8 * math.sin(a), .14 + (i % 4) * .05), m, .02, (rg.uniform(-.08, .08), rg.uniform(-.08, .08), rg.uniform(0, 3.1)))
    c = mat('#e8452f', .3); z = .42; q.bola(.2, (.2, 0, z), c, (1.5, .9, .75), (0, 0, .2), 14); [q.bola(.13, (-.1 - i * .115, -.04, z), c, (.75, 1.35 - i * .13, .8), n=10) for i in range(5)]
    for s in (-1, 1): q.tubo([(.35, s * .14, z), (.55, s * .3, z), (.7, s * .24, z)], .04, c, n=6); q.bola(.12, (.8, s * .22, z), c, (1.35, .75, .6), (0, 0, -s * .4), 10); q.bola(.035, (.45, s * .07, z + .13), mat('#1f1730', .2), n=6)
    q.bola(.16, (-.7, -.7, .17), mat('#ffc531', .3), n=14); return [q.ob(pesa=False)]
def melancias_partido():  # cartão espalmado e melancias a rolar, uma delas aberta
    from pecas2 import PR
    q = P(); rg = random.Random(8); m = mat(CART, .8, 0, 'cartao')
    for i, a in enumerate((.3, 1.8, 3.4, 5.0)): q.caixa((1.2, .8, .05), (.62 * math.cos(a), .62 * math.sin(a), .04 + i * .03), m, .02, (0, rg.uniform(-.04, .04), a + pi / 2))
    x, y = .15, -.6
    for s in (-1, 1): q.bola(.27, (x + s * .24, y, .14), mat('#2f8f3c', .4), (1, 1, .55), (0, s * .25, 0), 16); q.cil(.24, .03, (x + s * .24 + s * .03, y, .27), mat('#ff5148', .4), (0, s * .25, 0), n=18); [q.bola(.022, (x + s * .27 + .12 * math.cos(k), y + .12 * math.sin(k), .3), mat('#2a1420', .4), n=5) for k in (0, 1.6, 3.1, 4.7)]
    os = [q.ob()]
    for i in range(7): a = i * .9 + .5; r = (.35, .85, .7)[i % 3]; os.append(copia(PR['melancia'][0], (r * math.cos(a), r * math.sin(a) + .1, .12), a, .95, (rg.uniform(-.5, .5), rg.uniform(-.5, .5), a)))
    return os
def bolas_partido():  # a gaiola caída e as bolas espalhadas
    q = P(); rg = random.Random(5); az = mat('#2f86e5', .4); q.caixa((1.1, 1.1, .07), (0, 0, .05), az, .04)
    for i in range(6): a = i * 1.05; r = .55; q.tubo([(r * math.cos(a) - .5 * math.sin(a), r * math.sin(a) + .5 * math.cos(a), .12), (r * math.cos(a) + .5 * math.sin(a), r * math.sin(a) - .5 * math.cos(a), .12)], .03, az if i % 2 else inox(), n=6)
    for i in range(14):
        a = i * 2.4; r = 1.05 * math.sqrt((i + .5) / 14); p = (r * math.cos(a), r * math.sin(a), .3 if r > .35 else .5); q.bola(.235, p, mat(CORES[(i * 3) % 8], .3), n=16); q.tubo([(p[0] + .238 * math.cos(t), p[1] + .238 * math.sin(t) * math.cos(a), p[2] + .238 * math.sin(t) * math.sin(a)) for t in (j / 18 * 2 * pi for j in range(18))], .012, mat('#ffffff', .4), True, 4)
    return [q.ob()]
