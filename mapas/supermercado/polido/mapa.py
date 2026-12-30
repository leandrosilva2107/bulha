import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
from mathutils.geometry import tessellate_polygon
X = lambda a, b: ((a - 40) / 47, -(b - 90) / 37)
def filete(pts, R, fecha):  # cantos redondos
    out = []; n = len(pts); pts = [Vector(p) for p in pts]
    for i, p in enumerate(pts):
        if not fecha and i in (0, n - 1): out.append(p); continue
        a, b = pts[i - 1] - p, pts[(i + 1) % n] - p; r = min(R, a.length * .45, b.length * .45); A, B = p + a.normalized() * r, p + b.normalized() * r; k = 9
        for j in range(k + 1): t = j / k; out.append(A * (1 - t) ** 2 + p * 2 * t * (1 - t) + B * t * t)
    return out
def muro(pts, h, fecha=False, R=1.0, c=(ROXO, ROXO2, ROXO3), base=0, e=.2):  # parede contínua com rodapé e remate boleado
    pts = filete(pts, R, fecha); n = len(pts); N = []
    for i in range(n):
        a = pts[i - 1] if fecha or i else pts[i]; b = pts[(i + 1) % n] if fecha or i < n - 1 else pts[i]; t = (b - a).normalized(); N.append(Vector((-t.y, t.x)))
    q = P(); perf = [([(-e, base), (-e, h - .16), (e, h - .16), (e, base)], c[0]), ([(-e - .05, base), (-e - .05, .2), (-e - .01, .25), (e + .01, .25), (e + .05, .2), (e + .05, base)], c[2]), ([(-e - .03, h - .2), (-e - .08, h - .15), (-e - .08, h - .05), (-e - .03, h), (e + .03, h), (e + .08, h - .05), (e + .08, h - .15), (e + .03, h - .2)], c[1])]
    for pf, cor in perf:
        b = bmesh.new(); an = [[b.verts.new((p.x + m.x * o, p.y + m.y * o, z)) for o, z in pf] for p, m in zip(pts, N)]; k = len(pf)
        for i in range(n if fecha else n - 1):
            for j in range(k): b.faces.new([an[i][j], an[(i + 1) % n][j], an[(i + 1) % n][(j + 1) % k], an[i][(j + 1) % k]])
        if not fecha: b.faces.new(an[0]); b.faces.new(an[-1][::-1])
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); q._j(b, mat(cor, .5), Matrix())
    if not fecha:
        for p in (pts[0], pts[-1]): q.caixa((.62, .62, h + .06), (p.x, p.y, (h + .06) / 2), mat(c[0], .5), .12, seg=5); q.caixa((.74, .74, .2), (p.x, p.y, h + .02), mat(c[1], .5), .08, seg=4)
    o = q.ob(); bpy.context.scene.collection.objects.link(o)
def mosaico(c1, c2, junta, t):
    m = bpy.data.materials.new('chao')
    try: m.use_nodes = True
    except Exception: pass
    n, l = m.node_tree.nodes, m.node_tree.links; b = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); g = n.new('ShaderNodeNewGeometry'); k = n.new('ShaderNodeTexBrick'); k.offset = 0; k.inputs['Scale'].default_value = 1; k.inputs['Brick Width'].default_value = t; k.inputs['Row Height'].default_value = t; k.inputs['Mortar Size'].default_value = .018; k.inputs['Mortar Smooth'].default_value = .4; k.inputs['Color1'].default_value = hexa(c1); k.inputs['Color2'].default_value = hexa(c2); k.inputs['Mortar'].default_value = hexa(junta)
    l.new(g.outputs['Position'], k.inputs[0]); l.new(k.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .38; return m
def piso(pts, m, z=0, R=1.0, fx=None):
    pts = filete([X(*p) for p in pts], R, True); me = bpy.data.meshes.new('piso'); v = [(p.x, p.y, z) for p in pts]; tr = tessellate_polygon([[Vector(q) for q in v]]); me.from_pydata(v, [], [t[::-1] if (Vector(v[t[1]]) - Vector(v[t[0]])).cross(Vector(v[t[2]]) - Vector(v[t[0]])).z < 0 else t for t in tr]); me.materials.append(m); o = bpy.data.objects.new('piso', me); bpy.context.scene.collection.objects.link(o)
    if fx: q = P(); q.tubo([(p.x, p.y, z + .004) for p in pts], .05, mat(fx, .5), True, 6); f = q.ob(); f.scale = (1, 1, .3); f.location.z = (z + .004) * .7; bpy.context.scene.collection.objects.link(f)
def monta():
    limpa(); produtos(); fruta(); paes(); luz(f=.62, sol=3.7)
    E = [(740, 815), (690, 820), (560, 810), (380, 790), (355, 835), (120, 820), (110, 690), (45, 620), (30, 500), (110, 450), (100, 330), (40, 290), (45, 190), (180, 175), (250, 95), (430, 80), (660, 90), (690, 160), (840, 160), (870, 85), (1120, 90), (1150, 80), (1540, 90), (1560, 150), (1640, 180), (1630, 280), (1590, 310), (1645, 400), (1640, 510), (1600, 560)]
    D = [(1600, 680), (1590, 740), (1500, 800), (1350, 845), (1130, 845), (1090, 800), (1000, 815)]
    muro([X(*p) for p in E], 1.75, base=-.5); muro([X(*p) for p in D], 1.75, base=-.5)
    piso(E + D, mosaico('#f6dcc0', '#f0cfae', '#dcb491', .72))
    piso([(120, 180), (250, 100), (470, 85), (490, 200), (420, 270), (190, 285), (60, 270)], mosaico('#dff0b2', '#d1e8a0', '#b5d183', .6), .004, 1, '#6cbf3f')
    piso([(255, 270), (560, 275), (600, 370), (400, 395), (270, 350)], mosaico('#c4e6fa', '#b3dcf6', '#93c6ea', .5), .006, 1, '#3f8fe0')
    piso([(1165, 90), (1540, 95), (1560, 150), (1635, 185), (1625, 275), (1450, 285), (1220, 285)], mosaico('#ffe0a3', '#fbd38a', '#e6b566', .6), .004, 1, '#f58a2c')
    piso([(40, 520), (260, 500), (330, 590), (530, 630), (530, 805), (380, 790), (350, 830), (120, 820), (110, 690), (45, 620)], mosaico('#cfc6ea', '#c3b9e3', '#a99dd2', .9), .004, .8, '#ffc629')
    piso([(1230, 640), (1500, 600), (1585, 660), (1580, 740), (1340, 835), (1200, 760)], mosaico('#e3d6fa', '#d8c9f5', '#bfaee6', .6), .004, 1, '#8b6fe0')
    piso([(985, 480), (1230, 520), (1240, 640), (1010, 640)], mosaico('#ffd3e2', '#fbc4d7', '#eaa5bf', .6), .004, 1, '#ef6fa0')
    # paredes de dentro
    muro([X(*p) for p in ((45, 505), (240, 490), (325, 580), (470, 615))], 1.75, R=.9); muro([X(*p) for p in ((535, 690), (535, 805))], 1.75)
    muro([X(*p) for p in ((262, 262), (262, 370), (330, 415))], 1.75, R=.6); muro([X(*p) for p in ((1310, 292), (1440, 292), (1470, 262), (1630, 285))], 1.75, R=.6); muro([X(*p) for p in ((1430, 420), (1440, 500), (1500, 520))], 1.75, R=.6)
    c = lambda n, f, a, b, r=0, e=1, z=0: usa(col(n, f), (*X(a, b), z), r, e)
    # frutas
    c('b1', lambda: banca(1, 3.4), 345, 135); c('b2', lambda: banca(2, 2.4, ('melancia', 'banana', 'maca'), (LARANJA, '#fff6e6')), 175, 220, .35); c('b3', lambda: banca(3, 2.0, ('cenoura', 'alface', 'tomate'), (VERDE, '#fff6e6')), 440, 195, -.5); c('pt', lambda: placa('tomate', VERM), 340, 76, 0, 1.1, 1.75)
    # frios e pão
    c('f3', lambda: frigos(3), 765, 183); c('f4', lambda: frigos(4, '#2aa3b8'), 975, 112); c('pl', lambda: placa('leite', AZUL), 765, 150, 0, 1, 1.75)
    c('ex', lambda: expositorpao(3.4), 1330, 118); c('fo', forno, 1505, 128, 0, 1.0); c('pa', lambda: padaria(3), 1290, 210, .12); c('pp', lambda: placa('pao', LARANJA), 1330, 74, 0, 1.1, 1.75); c('ex2', lambda: expositorpao(2.2), 1560, 225, -.5)
    # peixe
    c('px', peixaria, 440, 305, -.12); pass
    # prateleiras, cada uma com o seu tamanho e direção
    for i, (a, b, r, L, k) in enumerate(((580, 205, -.22, 3, LARANJA), (745, 270, .62, 3.2, AZUL), (900, 215, .05, 2.2, ROXO), (1075, 245, -.38, 3.4, VERM), (610, 500, .12, 3.2, ROXO), (815, 560, -.36, 3.2, VERM), (1180, 445, -.85, 3.2, AZUL), (890, 690, .1, 2.6, LARANJA), (690, 690, -.18, 2.6, '#2aa3b8'), (1225, 335, .3, 2.4, VERDE), (400, 480, -.75, 2.6, VERDE), (1080, 745, -.15, 2.6, ROXO))): c(f's{i}', lambda i=i, L=L, k=k: prateleira(L, k, i), a, b, r)
    c('il', ilha, 880, 400)
    # roupa, tendas e plantas: esconderijos
    for i, (a, b) in enumerate(((1060, 540), (1165, 590), (1050, 625))): c(f'r{i}', lambda i=i: roupa(i * 2), a, b, i)
    c('tv', tenda, 590, 125); c('ta', lambda: tenda(AZUL), 1510, 370, -.25); c('tv', tenda, 430, 690, .3)
    for i, (a, b, e) in enumerate(((470, 420, 1.12), (515, 425, 1.2), (560, 420, 1.1), (1180, 255, 1.12), (1222, 268, 1.2), (655, 380, 1.1), (900, 540, 1.1), (1330, 480, 1.15), (1370, 490, 1.1), (1010, 325, 1.05))): c(f'a{i % 3}', lambda i=i: arbusto(i, 1.55), a, b, i, e)
    for i, (a, b) in enumerate(((75, 215), (125, 470), (1605, 215), (1605, 420), (1575, 700), (500, 770), (480, 90))): c(f'p{i % 2}', lambda i=i: planta(i), a, b, i, 1.1)
    # partem-se
    for i, (a, b, r) in enumerate(((250, 145, .1), (690, 240, .3), (440, 560, -.2), (1405, 470, .1), (980, 150, 0), (300, 700, .2), (260, 725, -.1), (1300, 560, .3), (690, 610, .1), (1150, 170, .2))): c('cx', caixote, a, b, r)
    for i, (a, b, r) in enumerate(((150, 340, .1), (85, 565, .3), (1200, 118, 0))): c(f'm{i % 2}', lambda i=i: montecaixas(i), a, b, r)
    for i, (a, b, r) in enumerate(((165, 400, 0), (180, 590, .2), (1570, 465, .3), (1420, 775, .2), (650, 745, -.2), (200, 380, .4))): c(f'd{i % 2}', lambda i=i: caixas2(i), a, b, r)
    for a, b, r in ((740, 430, .3), (1030, 440, .1), (1190, 770, .2), (560, 610, .5)): c('py', piramide, a, b, r)
    # procurar
    for a, b, r in ((495, 130, .1), (690, 175 + 30, -.1), (215, 440, .2), (340, 655, 0), (590, 745, -.2), (1400, 190, .2), (1490, 238, -.3), (1480, 460, .2), (190, 740, .1), (1300, 775, -.2), (325, 350, .3), (960, 590, .2)): c('ar', arca, a, b, r)
    # caixas de pagamento, máquinas, carrinhos, entradas
    for i in range(5): c(f'q{i % 2}', lambda i=i: quiosque((VERM, AZUL)[i % 2]), 1262 + i * 55, 722 - i * 22, .32)
    c('mv', maquina, 1510, 735, .5); c('ma', lambda: maquina('#2aa3b8'), 1130, 118)
    for a, b, r in ((385, 395, .4), (1040, 140, .8), (1010, 270, -.3), (770, 630, 2.2), (1240, 700, 1.2), (930, 770, .2), (655, 320, -.7)): c('ca', carrinho, a, b, r, 1.2)
    c('po', lambda: porta(3.6), 870, 815); usa(col('po2', lambda: porta(1.9)), (*X(1600, 620), 0), pi / 2); q = P(); q.caixa((5.8, 2.6, .5), (*X(870, 870), -.26), mat('#b9a6ec', .6), .15); q.caixa((3.3, 2.9, .05), (*X(870, 850), .012), mat('#c9202c', .85), .03); q.caixa((2.9, 2.5, .05), (*X(870, 850), .02), mat('#e23b34', .9), .03); q.caixa((2.4, 3.4, .5), (X(1600, 620)[0] + 1.1, X(1600, 620)[1], -.26), mat('#b9a6ec', .6), .15)
    for i in range(3): [q.caixa((.75, .2, .012), (X(870, 0)[0] + s * .24, X(0, 765 - i * 17)[1], .012), mat('#ffffff', .6), .004, (0, 0, -s * .75)) for s in (-1, 1)]
    q.caixa((200, 200, .1), (17, -10, -.56), mat('#1d1438', .9), 0); bpy.context.scene.collection.objects.link(q.ob())
    for a in (800, 940): c('p0', lambda: planta(0), a, 868, 1, 1.1, 0)
    for k, a, b, r in (('obras', 940, 505, .2), ('lobo', 1010, 380, -.9), ('arvore', 640, 575, .5), ('lobo', 290, 230, .6), ('obras', 1370, 380, -.5), ('arvore', 1330, 645, 0), ('lobo', 250, 600, .3), ('obras', 160, 640, .5), ('arvore', 1170, 200 - 5, .2), ('lobo', 815, 745, 0)): c(k, lambda k=k: boneco(k), a, b, r)
if __name__ == '__main__':
    v, saida = sys.argv[1], sys.argv[2]; monta(); A = int(sys.argv[3]) if len(sys.argv) > 3 else 24; e = float(sys.argv[4]) if len(sys.argv) > 4 else 1
    V = {'geral': (1920, 1080, (17.1, -10.75), 61, 34.5), 'perto1': (1688, 780, X(900, 420), 11.83, 60.2), 'perto2': (1688, 780, X(1400, 200), 11.83, 60.2), 'perto3': (1688, 780, X(400, 240), 11.83, 60.2)}[v]
    cena(saida, int(V[0] * e), int(V[1] * e), A); camara(V[2], V[3], math.radians(V[4])); bpy.ops.render.render(write_still=True)
