# Peças polidas do supermercado, em Blender. 1 unidade = 100 do jogo. As personagens têm 1,2 de altura:
# o que tapa tem 1,6 ou mais; o que se parte tem 1,25 ou mais. Nada fica pelo meio.
import bpy, bmesh, math, random, json
from mathutils import Matrix, Vector
pi = math.pi
MATS = {}
def hexa(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
def mat(cor, rug=.45, brilho=0, tipo=None):
    k = (cor, rug, brilho, tipo)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(cor); MATS[k] = m
    try: m.use_nodes = True
    except Exception: pass
    n, l = m.node_tree.nodes, m.node_tree.links; b = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); c = hexa(cor)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rug
    if brilho: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = brilho
    if tipo == 'vidro': b.inputs['Alpha'].default_value = .1; b.inputs['Roughness'].default_value = .05; return m
    if tipo == 'madeira' or tipo == 'cartao':
        t = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 9, 9) if tipo == 'madeira' else (3, 3, 3); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 3
        r = n.new('ShaderNodeValToRGB'); f = .72 if tipo == 'madeira' else .92; r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (c[0]*f, c[1]*f*.95, c[2]*f*.9, 1); r.color_ramp.elements[1].color = c
        l.new(t.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], nz.inputs[0]); l.new(nz.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    if tipo == 'folha': b.inputs['Subsurface Weight'].default_value = .15
    return m
class P:  # uma peça: junta formas boleadas numa só malha
    def __init__(s): s.bm = bmesh.new(); s.ms = []
    def _j(s, b, m, T):
        if m not in s.ms: s.ms.append(m)
        i = s.ms.index(m)
        for f in b.faces: f.material_index = i; f.smooth = True
        b.transform(T); me = bpy.data.meshes.new('t'); b.to_mesh(me); b.free(); s.bm.from_mesh(me); bpy.data.meshes.remove(me); return s
    @staticmethod
    def T(p, r=(0, 0, 0)): return Matrix.Translation(p) @ (Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X'))
    def caixa(s, d, p, m, r=.04, rot=(0, 0, 0), afina=1, seg=3):
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
        for v in b.verts:
            k = afina if v.co.z > 0 else 1; v.co = Vector((v.co.x * d[0] * k, v.co.y * d[1] * k, v.co.z * d[2]))
        r = min(r, min(d) * .45)
        if r > 0: bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=seg, profile=.5, affect='EDGES')
        return s._j(b, m, s.T(p, rot))
    def torno(s, pts, p, m, rot=(0, 0, 0), n=24, esc=(1, 1, 1)):  # perfil (raio, altura) a rodar
        b = bmesh.new(); an = []
        for r, z in pts: an.append([b.verts.new((r * math.cos(a) * esc[0], r * math.sin(a) * esc[1], z * esc[2])) for a in [i / n * 2 * pi for i in range(n)]] if r > 1e-4 else [b.verts.new((0, 0, z * esc[2]))])
        for A, B in zip(an, an[1:]):
            for i in range(n):
                j = (i + 1) % n; q = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]; u = []
                for v in q:
                    if v not in u: u.append(v)
                if len(u) > 2: b.faces.new(u)
        for A, inv in ((an[0], 1), (an[-1], 0)):
            if len(A) > 1 and pts[0] != pts[-1]: b.faces.new(A[::-1] if inv else A)  # perfil fechado (argola) não leva tampas
        return s._j(b, m, s.T(p, rot))
    def cil(s, r, h, p, m, rot=(0, 0, 0), b=.02, n=24, r2=None):
        r2 = r if r2 is None else r2; b = min(b, r * .4, h * .4); q = [(r - b, 0), (r - b * .3, b * .3), (r, b), (r2, h - b), (r2 - b * .3, h - b * .3), (r2 - b, h)]
        return s.torno([(0, 0)] + q + [(0, h)], p, m, rot, n)
    def bola(s, r, p, m, esc=(1, 1, 1), rot=(0, 0, 0), n=20):
        k = n // 2; return s.torno([(math.sin(i / k * pi) * r, -math.cos(i / k * pi) * r) for i in range(k + 1)], p, m, rot, n, esc)
    def tubo(s, pts, r, m, fecha=False, n=8, raio=None):
        pts = [Vector(q) for q in pts]; N = len(pts); b = bmesh.new(); an = []; up = Vector((0, 0, 1))
        for i, q in enumerate(pts):
            t = ((pts[(i + 1) % N] if fecha or i < N - 1 else q) - (pts[i - 1] if fecha or i > 0 else q)).normalized(); u = t.cross(up); u = u.normalized() if u.length > .05 else Vector((1, 0, 0)); w = t.cross(u).normalized(); R = r * (raio(i / (N - 1)) if raio else 1)
            an.append([b.verts.new(q + (u * math.cos(a) + w * math.sin(a)) * R) for a in [j / n * 2 * pi for j in range(n)]])
        for i in range(N if fecha else N - 1):
            for j in range(n): b.faces.new([an[i][j], an[i][(j + 1) % n], an[(i + 1) % N][(j + 1) % n], an[(i + 1) % N][j]])
        if not fecha: b.faces.new(an[0][::-1]); b.faces.new(an[-1])
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); return s._j(b, m, Matrix())
    def grelha(s, f, nu, nv, m, esp=0):  # superfície f(u,v)
        b = bmesh.new(); V = [[b.verts.new(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
        for i in range(nu):
            for j in range(nv): b.faces.new([V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]])
        if esp: bmesh.ops.solidify(b, geom=b.faces[:], thickness=esp)
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); return s._j(b, m, Matrix())
    def ob(s, nome='p', pesa=True):
        me = bpy.data.meshes.new(nome); s.bm.to_mesh(me); s.bm.free()
        for m in s.ms: me.materials.append(m)
        o = bpy.data.objects.new(nome, me)
        if pesa: q = o.modifiers.new('w', 'WEIGHTED_NORMAL'); q.keep_sharp = False; q.weight = 80
        return o
ROOT = None
COL = {}
def col(nome, f):  # peça repetida: modela-se uma vez e usa-se muitas
    if nome not in COL:
        c = bpy.data.collections.new(nome); COL[nome] = c
        for o in f(): c.objects.link(o)
    return COL[nome]
def usa(c, p, r=0, e=1, em=None, rot=None):
    o = bpy.data.objects.new(c.name, None); o.instance_type = 'COLLECTION'; o.instance_collection = c; o.location = p; o.rotation_euler = rot or (0, 0, r); o.scale = (e, e, e) if not isinstance(e, tuple) else e; (em or bpy.context.scene.collection.objects).link(o); return o
def copia(o, p, r=0, e=1, rot=None):
    n = o.copy(); n.location = p; n.rotation_euler = rot or (0, 0, r); n.scale = e if isinstance(e, tuple) else (e, e, e); return n

# ---- cores ----
ROXO, ROXO2, ROXO3 = '#7a63c9', '#9b86e0', '#5a46a3'
CREME, LARANJA, VERM, AZUL, VERDE, AMAR = '#f7e6cc', '#f58a2c', '#e23b34', '#2f7de0', '#4fae3d', '#ffc629'
MAD, MAD2, CART = '#c98546', '#a5642f', '#d6a066'
metal = lambda: mat('#c9d0dc', .28); madeira = lambda c=MAD: mat(c, .6, 0, 'madeira')

# ---- produtos ----
PR = {}
def produtos():
    def add(n, o): PR.setdefault(n, []).append(o)
    for c, d in (('#e8433a', '#fff3d9'), ('#2f86e5', '#ffffff'), ('#ffb21f', '#7a3517'), ('#58b84a', '#fff6c9'), ('#9156d6', '#ffe169')):  # caixas de cereais, com rótulo e tigela
        q = P(); q.caixa((.27, .13, .4), (0, 0, .2), mat(c), .018); q.caixa((.2, .136, .13), (0, 0, .29), mat(d), .02); q.torno([(0, 0), (.05, .005), (.085, .05), (.088, .06), (0, .06)], (0, -.06, .09), mat(d), n=16, esc=(1, .5, 1)); q.caixa((.24, .1, .012), (0, 0, .402), mat(d), .004); add('caixa', q.ob())
    for c, d in (('#ffffff', '#2f86e5'), ('#ffffff', '#ef5d8a'), ('#fff1d6', '#f58a2c')):  # pacotes de leite e sumo
        q = P(); q.caixa((.16, .16, .27), (0, 0, .135), mat(c), .015); q.caixa((.165, .165, .11), (0, 0, .1), mat(d), .012); b = bmesh.new(); v = [b.verts.new(w) for w in ((-.078, -.078, 0), (.078, -.078, 0), (.078, .078, 0), (-.078, .078, 0), (-.078, 0, .09), (.078, 0, .09))]
        for f in ((0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)): b.faces.new([v[i] for i in f])
        q._j(b, mat(c), Matrix.Translation((0, 0, .265))); q.caixa((.16, .02, .05), (0, 0, .37), mat(c), .006); q.cil(.028, .03, (0, -.045, .31), mat(d), (.9, 0, 0), .006, 12); add('leite', q.ob())
    for c, t, rt in (('#3aa35a', '#e23b34', '#fff3d9'), ('#e2622a', '#ffffff', '#ffe169'), ('#5b2a1c', '#e23b34', '#e23b34'), ('#7fd0f2', '#2f6fd0', '#ffffff'), ('#f2c62f', '#3c8f3f', '#3c8f3f')):  # garrafas
        q = P(); q.torno([(0, 0), (.065, 0), (.078, .015), (.078, .1), (.072, .13), (.078, .16), (.078, .22), (.06, .28), (.032, .32), (.028, .36), (0, .36)], (0, 0, 0), mat(c, .15), n=18); q.cil(.08, .1, (0, 0, .1), mat(rt), n=18, b=.004); q.cil(.034, .04, (0, 0, .35), mat(t), n=14, b=.008); add('garrafa', q.ob())
    for c, d in (('#e8433a', '#fff3d9'), ('#4fae3d', '#fff3d9'), ('#2f86e5', '#ffd54a'), ('#f58a2c', '#ffffff')):  # latas
        q = P(); q.cil(.085, .22, (0, 0, .005), mat(c, .35), n=20, b=.006); q.cil(.087, .08, (0, 0, .07), mat(d), n=20, b=.004); q.cil(.082, .012, (0, 0, .22), metal(), n=20, b=.004); q.cil(.066, .006, (0, 0, .229), mat('#9aa3b2', .3), n=18, b=.002); add('lata', q.ob())
    for c, d in (('#c2352e', '#fff3d9'), ('#e9a02a', '#ffffff'), ('#7b3f98', '#ffffff')):  # frascos de compota
        q = P(); q.torno([(0, 0), (.08, 0), (.095, .02), (.095, .14), (.075, .18), (.07, .19), (0, .19)], (0, 0, 0), mat(c, .12), n=18); q.cil(.097, .07, (0, 0, .045), mat(d), n=18, b=.005); q.cil(.08, .045, (0, 0, .185), mat(AMAR, .35), n=18, b=.01); add('frasco', q.ob())
    for c, d in (('#ffb21f', '#e23b34'), ('#e23b34', '#ffe169'), ('#3ba7dd', '#ffffff'), ('#6cbf3f', '#ffffff')):  # sacos de batatas fritas, almofadados
        q = P(); W, H = .27, .37
        for s in (-1, 1): q.grelha(lambda u, v: Vector(((u - .5) * W * (1 - .1 * math.sin(v * pi)), s * .085 * (math.sin(u * pi) * math.sin(v * pi)) ** .55, v * H)), 12, 14, mat(c, .22))
        q.bola(.075, (0, -.062, .2), mat(d, .3), (1.15, .45, 1)); q.caixa((W, .012, .03), (0, 0, H - .01), mat(d), .004); add('saco', q.ob(pesa=False))
    for c, t in (('#f4f4fb', '#2f6fd0'), ('#ff8fb8', '#ffffff'), ('#5fc7c0', '#ff8a2c')):  # detergentes
        q = P(); q.torno([(0, 0), (.09, 0), (.1, .02), (.1, .2), (.07, .28), (.04, .31), (0, .31)], (0, 0, 0), mat(c, .3), n=18, esc=(1, .62, 1)); q.bola(.06, (0, -.05, .14), mat(t), (1, .3, 1.1)); q.cil(.04, .06, (0, 0, .3), mat(t), n=14, b=.01); add('deterg', q.ob())
def fruta():
    def macas(c, esc=1):
        q = P(); q.torno([(0, .035), (.03, .012), (.06, .008), (.1, .05), (.118, .11), (.105, .165), (.06, .195), (.025, .185), (0, .165)], (0, 0, 0), mat(c, .25), n=18); q.tubo([(0, 0, .165), (.006, 0, .2), (.02, 0, .235)], .008, mat(MAD2), n=6); q.bola(.035, (.045, 0, .22), mat(VERDE), (1.2, .55, .18), (0, -.3, .4), 10); return q.ob()
    PR['maca'] = [macas('#df2f32')]; PR['macav'] = [macas('#8fcb3a')]
    q = P(); q.bola(.11, (0, 0, .11), mat('#ff9122', .5), (1, 1, .94)); q.cil(.014, .01, (0, 0, .208), mat('#5c8a2c'), n=8, b=.003); PR['laranja'] = [q.ob()]
    q = P(); q.torno([(0, .01), (.05, 0), (.1, .03), (.12, .075), (.1, .12), (.045, .138), (0, .128)], (0, 0, 0), mat('#ea3b2e', .2), n=18)
    for i in range(5): a = i * 2 * pi / 5; q.bola(.032, (.03 * math.cos(a), .03 * math.sin(a), .137), mat('#3f8f35'), (1.3, .4, .18), (0, 0, a), 8)
    PR['tomate'] = [q.ob()]
    q = P()  # alface de folhas
    for k, (R, n, z) in enumerate(((.15, 7, .05), (.12, 6, .09), (.07, 5, .13))):
        for i in range(n):
            a = i / n * 2 * pi + k * .5; c, s = math.cos(a), math.sin(a); g = lambda u, v, R=R, z=z, c=c, s=s: (lambda x, y, h: Vector((c * x - s * y, s * x + c * y, h)))(.02 + R * v, (u - .5) * .17 * math.sin(.35 + v * 2.3), z + .1 * v * v + .012 * math.sin(u * 16) * v)
            q.grelha(g, 9, 5, mat(('#5fb53a', '#7fcb49', '#b9e36c')[k], .5), .008)
    PR['alface'] = [q.ob(pesa=False)]
    q = P()  # cacho de bananas
    for i in range(5):
        a = (i - 2) * .3; q.tubo([(math.sin(a) * (.03 + .1 * t), -.16 * math.cos(t * 2.1 - 1) + .06, .05 + .19 * math.sin(t * 2.6 + .25)) for t in [j / 10 for j in range(11)]], .036, mat('#ffd034', .4), raio=lambda t: .4 + .65 * math.sin(min(1, t * 1.1 + .06) * pi) ** .5, n=10)
    q.cil(.028, .05, (0, -.03, .1), mat('#7a5a2a'), n=8); PR['banana'] = [q.ob()]
    q = P(); q.bola(.2, (0, 0, .18), mat('#3f9a45', .3), (1.2, 1, .95))
    for i in range(8): a = i / 8 * 2 * pi; q.tubo([(1.206 * .2 * math.cos(t), .201 * math.sin(t) * math.cos(a), .18 + .191 * math.sin(t) * math.sin(a)) for t in [.25 + j / 10 * 2.64 for j in range(11)]], .012, mat('#1f6a35', .3), n=6)
    PR['melancia'] = [q.ob()]
    q = P(); q.torno([(0, 0), (.012, .02), (.035, .16), (.045, .26), (.03, .29), (0, .285)], (0, 0, 0), mat('#ff7e22'), n=12)
    for i in range(5): a = i * 1.25; q.tubo([(0, 0, .28), (.02 * math.cos(a), .02 * math.sin(a), .34), (.05 * math.cos(a), .05 * math.sin(a), .4)], .011, mat('#58b043'), n=5)
    PR['cenoura'] = [q.ob()]
def paes():
    c = mat('#dd9443', .55); cl = mat('#f5cf8c', .6)
    q = P(); q.bola(.1, (0, 0, .07), c, (2.7, .75, .72), n=24)
    for i in range(4): q.bola(.03, (-.16 + i * .105, 0, .135), cl, (.55, 1.7, .4), (0, 0, .5), 10)
    PR['baguete'] = [q.ob()]
    q = P(); q.bola(.15, (0, 0, .085), c, (1, 1, .66), n=24)
    for r in (0, pi / 2): q.tubo([(math.cos(r) * t * .11, math.sin(r) * t * .11, .19 - .055 * t * t) for t in (-1, -.5, 0, .5, 1)], .014, cl, n=6)
    PR['broa'] = [q.ob()]
    q = P()
    for i in range(7): t = (i - 3) / 3; a = t * 1.25; q.bola(.068, (math.sin(a) * .15, .1 - math.cos(a) * .13, .065), mat(('#e5a04c', '#d08537')[i % 2], .5), (.72, 1.15 * (1 - .45 * t * t), 1.05 * (1 - .4 * t * t)), (0, 0, a), 14)
    PR['croissant'] = [q.ob()]
    q = P(); q.torno([(.055, 0), (.13, .005), (.155, .045), (.13, .085), (.075, .09), (.045, .05), (.055, 0)], (0, 0, 0), c, n=24); q.torno([(.07, .083), (.13, .072), (.145, .055), (.14, .078), (.105, .1), (.06, .09), (.07, .083)], (0, 0, 0), mat('#ff86ae', .25), n=24); PR['donut'] = [q.ob()]

# ---- mobiliário ----
def prateleira(L, cor, sem, topo=('caixa', 'saco', 'garrafa', 'leite')):  # estante de supermercado: base funda, prateleiras a recuar, 1,75 de alto
    rg = random.Random(sem); q = P(); H = 1.72; c, br, esc = mat(cor, .4), mat('#f6f1ea', .45), mat('#e9e2f2', .5); D = (1.16, 1.02, .9, .78); Z = (.14, .56, .98, 1.4)
    q.caixa((L, 1.16, .14), (0, 0, .07), mat('#4a4266'), .03); q.caixa((L - .1, .07, H - .1), (0, 0, H / 2), esc, .02)
    for d, z in zip(D, Z):
        q.caixa((L - .1, d, .045), (0, 0, z), br, .015)
        for s in (-1, 1): q.caixa((L - .12, .035, .085), (0, s * d / 2, z - .005), c, .015); [q.caixa((.13, .012, .055), (-L / 2 + .32 + i * .52, s * (d / 2 + .018), z - .005), mat('#ffffff'), .006) for i in range(int((L - .3) / .52) + 1)]
    for s in (-1, 1):
        b = bmesh.new(); pts = [(-.6, 0), (.6, 0), (.6, .3), (.44, 1.5)]; pts += [(.44 - .16 * (1 - math.cos(t * pi / 2)), 1.5 + .3 * math.sin(t * pi / 2)) for t in (.33, .66, 1)]; pts += [(-y, z) for y, z in pts[:3:-1]] + [(-.44, 1.5), (-.6, .3)]
        A = [b.verts.new((-.04, y, z)) for y, z in pts]; B = [b.verts.new((.04, y, z)) for y, z in pts]; b.faces.new(A); b.faces.new(B[::-1]); [b.faces.new([A[i], B[i], B[(i + 1) % len(A)], A[(i + 1) % len(A)]]) for i in range(len(A))]; bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); bmesh.ops.bevel(b, geom=b.edges[:], offset=.022, segments=3, profile=.5, affect='EDGES'); q._j(b, c, Matrix.Translation((s * (L / 2 - .02), 0, 0)))
        q.caixa((.02, .5, .5), (s * (L / 2 + .028), 0, 1.0), br, .06); q.bola(.13, (s * (L / 2 + .045), 0, 1.0), c, (.12, 1, 1))
    os = [q.ob()]
    for k, z in enumerate(Z):
        for s in (-1, 1):
            x = -L / 2 + .16
            while x < L / 2 - .28:
                t = rg.choice(topo if k == 3 else ('caixa', 'garrafa', 'lata', 'frasco', 'leite', 'deterg', 'saco') if k else ('caixa', 'deterg', 'leite', 'garrafa')); v = rg.randrange(len(PR[t])); w = {'caixa': .3, 'saco': .3, 'garrafa': .18, 'lata': .19, 'frasco': .21, 'leite': .19, 'deterg': .22}[t]; n = rg.choice((2, 3, 3))
                for i in range(n):
                    if x + w / 2 > L / 2 - .1: break
                    if rg.random() > .05: os.append(copia(PR[t][v], (x + w / 2, s * (D[k] / 2 - .15), z + .025), (0 if s < 0 else pi) + rg.uniform(-.05, .05), .93 if k < 3 else 1.05))
                    if t in ('lata', 'frasco') and k < 3 and rg.random() < .5: pass
                    x += w
                x += .035
    return os
def vaso(o, r, p, c='#e07a45'): o.torno([(0, 0), (r * .72, 0), (r * .78, .03), (r * .95, r * 1.25), (r * 1.08, r * 1.27), (r * 1.1, r * 1.45), (r * 1.02, r * 1.5), (r * .92, r * 1.44), (r * .9, r * 1.35), (0, r * 1.35)], p, mat(c, .6), n=28)
def folha(q, base, a, inc, L, w, m, curva=.5):  # folha dobrada ao meio e a cair na ponta
    ca, sa = math.cos(a), math.sin(a)
    def f(u, v):
        t = u; s = (v - .5) * 2; an = inc - curva * t * t; x = L * t * math.cos(an); z = L * t * math.sin(an); wd = w * math.sin(min(1, t * .95 + .05) * pi) ** .75; y = s * wd; z += abs(s) * wd * .32; return Vector((base[0] + ca * x - sa * y, base[1] + sa * x + ca * y, base[2] + z))
    q.grelha(f, 7, 4, m, .008)
def arbusto(sem, h=1.5, vs=True, larg=.55):  # planta em vaso onde cabe uma personagem
    rg = random.Random(sem); q = P(); z0 = 0
    if vs: vaso(q, .34, (0, 0, 0)); q.cil(.3, .03, (0, 0, .46), mat('#5b3826', .9)); z0 = .42
    ms = [mat(c, .5, 0, 'folha') for c in ('#2f8f3c', '#46a93f', '#6cc24a', '#93d85c')]; R = (h - z0) / 2; N = 170
    q.bola(R * .78, (0, 0, z0 + R), mat('#1f6b33', .8), (larg / R, larg / R, .98))
    for i in range(N):
        y = 1 - 2 * (i + .5) / N; r = math.sqrt(1 - y * y); a = i * 2.39996; k = rg.uniform(.7, .86); b = (r * math.cos(a) * larg * k, r * math.sin(a) * larg * k, z0 + R + y * R * k)
        if b[2] < z0 + .03: continue
        folha(q, b, a + rg.uniform(-.4, .4), .35 + y * .95 + rg.uniform(-.2, .2), rg.uniform(.24, .34), rg.uniform(.075, .1), ms[min(3, max(0, int((y + 1) * 1.7 + rg.uniform(-.5, .7))))], .9)
    return [q.ob(pesa=False)]
def planta(sem, h=1.3):  # planta de folhas grandes
    rg = random.Random(sem); q = P(); vaso(q, .27, (0, 0, 0), '#8a6fd6'); q.cil(.24, .02, (0, 0, .37), mat('#5b3826', .9))
    for i in range(16): folha(q, (0, 0, .38), i * 2.4, 1.5 - .055 * i, h * rg.uniform(.6, .78) * (1 - i * .012), .12, mat(('#2f9a45', '#4bb648', '#74c94f')[i % 3], .45, 0, 'folha'), .75)
    return [q.ob(pesa=False)]
def caixote(s=1.0, h=1.28):  # caixote de madeira de tábuas: parte-se
    q = P(); m, n = madeira(MAD), madeira('#dba25e'); q.caixa((s * .86, s * .86, h * .94), (0, 0, h / 2), madeira(MAD2), .02)
    for e in range(4):
        r = e * pi / 2; c, z = math.cos(r), math.sin(r); R = lambda x, y: (c * x - z * y, z * x + c * y)
        for i in range(4): x, y = R(0, -s * .45); q.caixa((s * .9, .05, h * .205), (x, y, h * (.14 + i * .24)), (m, n)[i % 2], .02, (0, 0, r))
        for k in (-1, 1): x, y = R(k * s * .42, -s * .485); q.caixa((s * .13, .06, h), (x, y, h / 2), n, .022, (0, 0, r)); q.bola(.022, (x + R(0, -.035)[0], y + R(0, -.035)[1], h * .1), metal(), n=8); q.bola(.022, (x + R(0, -.035)[0], y + R(0, -.035)[1], h * .9), metal(), n=8)
        x, y = R(0, -s * .478); q.caixa((s * .98, .045, s * .11), (x, y, h / 2), n, .018, (0, -math.atan2(h * .72, s * .72), r))
    for i in range(4): q.caixa((s * .235, s * .98, .055), (-s * .37 + i * s * .247, 0, h), (n, m)[i % 2], .02)
    return [q.ob()]
def caixacartao(q, d, p, r, aberta=False):
    c, s = math.cos(r), math.sin(r); L = lambda x, y, z: (p[0] + c * x - s * y, p[1] + s * x + c * y, p[2] + z); m = mat(CART, .8, 0, 'cartao'); fita = mat('#f0d29b', .35); q.caixa(d, L(0, 0, d[2] / 2), m, .022, (0, 0, r))
    q.caixa((d[0] * .16, d[1] + .012, .012), L(0, 0, d[2]), fita, .004, (0, 0, r))
    for e in (-1, 1): q.caixa((d[0] * .16, .012, d[2] * .28), L(0, e * d[1] / 2, d[2] * .87), fita, .004, (0, 0, r)); q.caixa((.17, .012, .055), L(d[0] * .24, e * d[1] / 2, d[2] * .62), mat('#7d5230', .8), .02, (0, 0, r))
    q.caixa((d[0] * .3, .012, d[2] * .22), L(-d[0] * .22, -d[1] / 2, d[2] * .28), mat('#fbf5ea'), .01, (0, 0, r))
def montecaixas(sem):  # monte de caixas de cartão, 1,3 a 1,9
    rg = random.Random(sem); q = P()
    for d, p, r in (((.95, .8, .72), (-.45, 0, 0), .06), ((.85, .85, .66), (.5, .1, 0), -.12), ((.8, .72, .62), (-.42, .02, .72), -.1), ((.78, .7, .64), (.46, .08, .66), .16), ((.62, .55, .5), (0, .03, 1.33), .3)): caixacartao(q, d, p, r + rg.uniform(-.06, .06))
    return [q.ob()]
def caixas2(sem):  # duas caixas empilhadas: parte-se
    rg = random.Random(sem); q = P(); caixacartao(q, (.95, .85, .7), (0, 0, 0), rg.uniform(-.1, .1)); caixacartao(q, (.8, .7, .6), (.02, .02, .7), rg.uniform(-.3, .3)); return [q.ob()]
def piramide():  # latas empilhadas numa palete: parte-se
    q = P(); m = madeira('#dba25e'); [q.caixa((.2, 1.1, .05), (-.44 + i * .22, 0, .13), m, .015) for i in range(5)]; [q.caixa((1.08, .12, .1), (0, y, .05), madeira(MAD), .015) for y in (-.45, 0, .45)]; os = [q.ob()]
    for k in range(5):
        n = 5 - k
        for i in range(n):
            for j in range(n):
                if 0 < i < n - 1 and 0 < j < n - 1 and k < 3: continue
                os.append(copia(PR['lata'][(k % 2) * 2], ((i - (n - 1) / 2) * .2, (j - (n - 1) / 2) * .2, .155 + k * .235), 0, 1.02))
    return os
def frigos(n=3, cor=AZUL):  # frigoríficos de portas de vidro
    L = n * .92 + .1; q = P(); c = mat(cor, .35); q.caixa((L, .16, 2.0), (0, .33, 1), c, .04); q.caixa((L, .85, .2), (0, 0, .1), c, .04); q.caixa((L, .92, .32), (0, -.03, 1.98), c, .07); q.caixa((L - .3, .02, .16), (0, -.5, 1.98), mat('#dff6ff', .4, .9), .05)
    for i in range(n + 1): q.caixa((.08, .8, 1.8), (-L / 2 + .05 + i * .92, 0, 1), c, .03)
    q.caixa((L - .1, .03, 1.7), (0, .23, 1.05), mat('#e8fbff', .5, .55), .01); os = []; v = P()
    for i in range(n):
        x = -L / 2 + .51 + i * .92; v.caixa((.8, .02, 1.6), (x, -.38, 1.02), mat('#bfeeff', .05, 0, 'vidro'), .008)
        for a, b in (((.05, .05, 1.64), (-.4, 1.02)), ((.05, .05, 1.64), (.4, 1.02)), ((.84, .05, .05), (0, .22)), ((.84, .05, .05), (0, 1.82))): q.caixa(a, (x + b[0], -.39, b[1]), mat('#f2f6fb', .3), .015)
        q.caixa((.04, .05, .5), (x + .33, -.45, 1.05), metal(), .018)
        for k in range(4):
            z = .26 + k * .4; q.caixa((.82, .5, .025), (x, 0, z), mat('#f2f6fb'), .008)
            for j in range(4): t = ('leite', 'garrafa', 'frasco', 'garrafa')[(k + i) % 4]; os.append(copia(PR[t][(i + k) % len(PR[t])], (x - .29 + j * .19, -.12, z + .015), 0, .9))
    return [q.ob(), v.ob()] + os
def toldo(q, L, z, y, prof, cores, inc=.45, vira=1):  # toldo de pano às riscas com a borda ondulada
    n = max(4, round(L / .3)); w = L / n
    for i in range(n):
        x0 = -L / 2 + i * w; m = mat(cores[i % 2], .7)
        def f(u, v): d = v * prof; return Vector((x0 + u * w, y - vira * d, z - d * inc - .06 * math.sin(v * pi) + .018 * math.sin(u * pi)))
        q.grelha(f, 5, 8, m, .025); q.grelha(lambda u, v: Vector((x0 + u * w, y - vira * (prof + .012), z - prof * inc - v * (.09 + .085 * max(0, math.sin(u * pi)) ** .7))), 8, 3, m)
def banca(sem, L=2.6, itens=('tomate', 'alface', 'laranja', 'macav'), cores=(VERDE, '#fff6e6')):  # banca de mercado com toldo
    rg = random.Random(sem); q = P(); m, n = madeira(MAD), madeira('#dba25e'); q.caixa((L, 1.0, .5), (0, .05, .25), madeira(MAD2), .03); os = []
    for i in range(int(L / .3)): q.caixa((L / int(L / .3) - .02, .04, .46), (-L / 2 + (i + .5) * L / int(L / .3), -.47, .25), (m, n)[i % 2], .015)
    for x in (-1, 1):
        q.cil(.055, 2.2, (x * (L / 2 - .04), .5, 0), n, n=12)
    k = len(itens); w = (L - .12) / k; inc = .5
    for r in range(2):
        for i in range(k):
            x = -L / 2 + .06 + (i + .5) * w; y0, z0 = (-.24, .62) if r == 0 else (.24, .92); T = lambda a, b, h: (x + a, y0 + b * math.cos(inc) - h * math.sin(inc), z0 + b * math.sin(inc) + h * math.cos(inc)); D = .5
            q.caixa((w - .04, D, .04), T(0, 0, 0), n, .012, (inc, 0, 0)); [q.caixa((w - .03, .035, .16), T(0, e * D / 2, .06), n, .012, (inc, 0, 0)) for e in (-1, 1)]; [q.caixa((.035, D, .16), T(e * (w / 2 - .02), 0, .06), m, .012, (inc, 0, 0)) for e in (-1, 1)]
            t = itens[(i + r) % k]; g = {'alface': .27, 'melancia': .4, 'banana': .24, 'cenoura': .1}.get(t, .19); nx, ny = max(1, int((w - .08) / g)), max(1, int((D - .06) / (g if t != 'cenoura' else .3)))
            for a in range(nx):
                for b in range(ny):
                    o = copia(PR[t][0], T((a - (nx - 1) / 2) * g, (b - (ny - 1) / 2) * g, .03 + rg.uniform(0, .03)), 0, .9, (inc + rg.uniform(-.2, .2) - (1.3 if t == 'cenoura' else 0), rg.uniform(-.2, .2), rg.uniform(0, 6) if t != 'cenoura' else 0)); os.append(o)
    q.caixa((L, .5, .5), (0, .28, .62), m, .03); toldo(q, L + .16, 2.42, .66, .82, cores, .4); return [q.ob()] + os
def padaria(sem, L=2.6): return banca(sem, L, ('broa', 'croissant', 'donut'), (VERM, '#fff6e6'))
def expositorpao(L=3.2):  # móvel de parede com cestos de pão
    rg = random.Random(4); q = P(); m, n = madeira(MAD), madeira('#dba25e'); q.caixa((L, .12, 1.7), (0, .38, .85), m, .03); [q.caixa((.09, .82, 1.66), (x, 0, .83), n, .03) for x in (-L / 2 + .04, 0, L / 2 - .04)]; q.caixa((L + .08, .92, .08), (0, 0, 1.64), n, .035); os = []
    for k, z in enumerate((.12, .62, 1.12, 1.66)):
        q.caixa((L - .08, .8, .05), (0, 0, z), n, .015); t = ('baguete', 'donut', 'croissant', 'broa')[k]; g = .3 if t == 'baguete' else .34; N = int((L - .3) / g)
        for i in range(N):
            for y in (-.28, 0, .27)[0 if k == 3 else 0:3 if k == 3 else 2]: os.append(copia(PR[t][0], (-(N - 1) / 2 * g + i * g, y, z + .03), pi / 2 if t == 'baguete' else rg.uniform(-.4, .4), .95))
    return [q.ob()] + os
def forno():
    q = P(); t = mat('#c4553a', .7); q.torno([(0, 0), (1.0, 0), (1.04, .06), (1.04, .5), (1.1, .52), (1.1, .64), (1.0, .7), (.97, 1.05), (.78, 1.5), (.45, 1.78), (0, 1.88)], (0, 0, 0), t, n=40, esc=(1, .85, 1)); q.cil(.2, .9, (.25, .2, 1.5), t, n=20); q.cil(.27, .14, (.25, .2, 2.32), mat(CREME, .6), n=20, b=.04)
    for i in range(9): a = i / 8 * pi; q.caixa((.17, .2, .16), (math.cos(a) * .42, -.83, .78 + math.sin(a) * .42), mat((CREME, '#e8b98a')[i % 2], .7), .04, (0, -a, 0))
    q.bola(.37, (0, -.72, .84), mat('#2a1118', .9), (1, .4, 1)); q.bola(.25, (0, -.79, .72), mat('#ff8a1c', .5, 5), (1, .35, .7)); q.caixa((1.05, .34, .1), (0, -.92, .66), mat(CREME, .6), .04); return [q.ob()]
def peixaria(L=3.4):  # balcão de peixe com gelo, vidro e cobertura
    rg = random.Random(2); q = P(); a = mat('#3f8fe0', .35); w = mat('#f4f8fc', .35); q.caixa((L, 1.1, .7), (0, 0, .35), a, .06); q.caixa((L + .06, 1.16, .1), (0, 0, .72), w, .04); q.caixa((L - .1, .03, .12), (0, -.565, .4), w, .03)
    q.grelha(lambda u, v: Vector(((u - .5) * (L - .08), -.5 + v, .79 + v * .17 + .022 * math.sin(u * 71 + v * 9) * math.sin(v * 23 + u * 31))), 70, 20, mat('#e2f4fd', .3))
    for i in range(420): v = rg.random(); d = rg.uniform(.05, .1); q.caixa((d, d * rg.uniform(.6, 1), d * .7), (rg.uniform(-.485, .485) * L, -.47 + v * .94, .8 + v * .16), mat(('#f4fcff', '#d5effc', '#bfe4f8')[i % 3], .12), .012, (rg.uniform(-.7, .7), rg.uniform(-.7, .7), rg.uniform(0, 3)), seg=2)
    for i in range(int(L / .5)):
        for j in range(2):
            c = ('#ff8a62', '#5fa8e6', '#e9718f', '#59b9ad')[(i * 2 + j) % 4]; x, y, z = -L / 2 + .34 + i * .5, -.2 + j * .42, .93 + j * .08; r = .5 + rg.uniform(-.2, .2); R = Matrix.Rotation(r, 3, 'Z'); V = lambda *p: tuple(Vector((x, y, z)) + R @ Vector(p) * 1.4); m = mat(c, .25)
            q.torno([(0, -.2), (.035, -.185), (.075, -.1), (.085, -.02), (.06, .08), (.022, .16), (0, .17)], (x, y, z), m, (pi / 2, 0, r + pi / 2), 18, (.8, 1.35, 1.4)); q.bola(.1, V(-.2, 0, 0), m, (.35, 1, .25), (0, 0, r), 10); q.bola(.017, V(.13, 0, .035), mat('#ffffff'), n=8); q.bola(.009, V(.133, 0, .048), mat('#1a1022'), n=6)
    for x in (-1, 1): q.tubo([(x * (L / 2 - .03), .5, .72), (x * (L / 2 - .03), .5, 1.6), (x * (L / 2 - .03), .42, 1.72), (x * (L / 2 - .03), .1, 1.78)], .035, w, n=10)
    q.caixa((L + .06, .62, .09), (0, .26, 1.8), a, .04, (-.12, 0, 0)); g = P(); g.grelha(lambda u, v: Vector(((u - .5) * (L - .1), -.52 + .42 * (1 - math.cos(v * pi / 2)), .78 + .8 * math.sin(v * pi / 2))), 2, 10, mat('#bfeeff', .05, 0, 'vidro'), .015); return [q.ob(), g.ob(pesa=False)]
def quiosque(cor=VERM):  # caixa automática, 1,65 de alto
    q = P(); c, w, d = mat(cor, .35), mat('#f3f0fa', .4), mat('#3a3358', .4); q.caixa((.62, .6, .92), (0, 0, .46), w, .06); q.caixa((.64, .62, .12), (0, 0, .07), d, .04); q.caixa((.98, .62, .1), (.4, 0, .9), d, .04); q.caixa((.42, .56, .82), (.66, 0, .44), c, .06); q.caixa((.34, .03, .36), (.66, -.285, .48), d, .03)
    q.caixa((.66, .2, .72), (0, .18, 1.28), c, .07, (-.12, 0, 0)); q.caixa((.52, .03, .42), (0, .075, 1.34), mat('#7fe0ff', .2, 1.4), .025, (-.12, 0, 0)); q.caixa((.3, .03, .05), (0, .056, 1.42), mat('#ffffff', .3, 1.5), .012, (-.12, 0, 0)); q.caixa((.2, .03, .08), (0, .045, 1.24), mat('#6ddc5a', .3, 1.2), .015, (-.12, 0, 0)); q.caixa((.18, .1, .14), (.2, -.27, .62), d, .02); q.caixa((.22, .02, .02), (-.12, -.3, .66), d, .006)
    q.cil(.025, .55, (.25, .22, 1.55), metal(), n=10); q.bola(.075, (.25, .22, 2.12), mat('#6ddc5a', .3, 2.5), n=14)
    for x, y in ((.56, .1), (.8, -.05)): q.caixa((.2, .16, .3), (x, y, 1.08), mat(('#fff3d9', '#8fcb3a')[x > .7], .6), .03, (0, 0, .2), .9)
    return [q.ob()]
def maquina(cor=VERM):  # máquina de bebidas
    q = P(); c = mat(cor, .3); q.caixa((1.0, .8, 1.95), (0, 0, .975), c, .08); q.caixa((.62, .04, 1.3), (-.13, -.4, 1.12), mat('#2b2447', .3), .03); q.caixa((.56, .02, 1.22), (-.13, -.41, 1.12), mat('#d9f5ff', .3, .9), .02); q.caixa((.17, .04, .55), (.35, -.4, 1.2), mat('#2b2447', .3), .025); q.caixa((.11, .02, .12), (.35, -.425, 1.36), mat('#7fe0ff', .2, 1.5), .01); q.caixa((.56, .05, .2), (-.13, -.4, .27), mat('#2b2447', .4), .03); os = []
    for k in range(4):
        q.caixa((.56, .1, .02), (-.13, -.42, .56 + k * .3), metal(), .006)
        for i in range(4): os.append(copia(PR[('lata', 'garrafa')[k % 2]][(i + k) % 4], (-.34 + i * .14, -.43, .57 + k * .3), 0, .72))
    return [q.ob()] + os
def tenda(cor=VERM):  # tenda de campismo em exposição: esconderijo
    q = P(); R = 1.02; H = 1.72
    def f(u, v): a = u * 2 * pi - pi / 2 + .42 + 0; a = -pi / 2 + .44 + u * (2 * pi - .88); s = v; r = R * math.cos(s * pi / 2) ** .62; k = 1 + .06 * abs(math.cos(a * 2)) ; return Vector((r * math.cos(a) * k * 1.08, r * math.sin(a) * k, H * math.sin(s * pi / 2) ** .9))
    q.grelha(f, 48, 16, mat(cor, .75), .03); q.grelha(lambda u, v: Vector((lambda a, r: (r * math.cos(a) * 1.09 * 1.1, r * math.sin(a) * 1.1, H * math.sin((.55 + v * .45) * pi / 2) ** .9 + .05))(u * 2 * pi, R * math.cos((.55 + v * .45) * pi / 2) ** .62)), 48, 8, mat('#fff1d9', .75), .03)
    for s in (-1, 1): q.tubo([(s * R * math.cos(t * pi / 2) ** .62 * .74, s * 0 - R * math.cos(t * pi / 2) ** .62 * .74, H * math.sin(t * pi / 2) ** .9 + .03) for t in [i / 14 for i in range(15)]], .028, mat('#fff1d9', .5), n=8); q.tubo([(s * R * math.cos(t * pi / 2) ** .62 * .76, R * math.cos(t * pi / 2) ** .62 * .74, H * math.sin(t * pi / 2) ** .9 + .03) for t in [i / 14 for i in range(15)]], .028, mat('#fff1d9', .5), n=8); q.bola(.13, (s * .47, -.93, .5), mat(cor, .75), (1, .7, 3.4), (0, s * .12, 0), 16)
    q.bola(.9, (0, 0, .6), mat('#3a1626', .9), (.95, .9, .62)); q.caixa((1.0, .5, .05), (0, -.95, .025), mat('#ffcf5a', .8), .02); return [q.ob(pesa=False)]
def roupa(sem):  # charriot redondo cheio de roupa: esconderijo
    q = P(); q.cil(.045, 1.72, (0, 0, 0), metal(), n=12); q.cil(.5, .06, (0, 0, 0), mat('#4a4266'), n=28); R = .62; q.tubo([(R * math.cos(a), R * math.sin(a), 1.62) for a in [i / 32 * 2 * pi for i in range(32)]], .026, metal(), True); [q.tubo([(0, 0, 1.62), (R * math.cos(a), R * math.sin(a), 1.62)], .02, metal()) for a in (0, 1.57, 3.14, 4.71)]; q.bola(.08, (0, 0, 1.74), mat(AMAR), n=14); cs = ['#e8433a', '#ffc629', '#2f9fe0', '#fff1dc', '#6cbf3f', '#ef6fa0', '#8b5fd8']
    for i in range(22):
        a = i / 22 * 2 * pi; ca, sa = math.cos(a), math.sin(a); m = mat(cs[(i // 2 + sem) % 7], .85); T = lambda x, y, z: Vector((ca * x - sa * y, sa * x + ca * y, z))
        for lado in (-1, 1): q.grelha(lambda u, v: T(R + (u - .5) * (.46 + .1 * v) * (1 if v > .12 else .35 + v * 5.4), lado * .055 * math.sin(u * pi) ** .5 * (.5 + v * .5) + .012 * math.sin(u * 14) * v, 1.55 - v * 1.05), 10, 10, m)
        q.tubo([tuple(T(R, 0, 1.53)), tuple(T(R, 0, 1.6)), tuple(T(R, .03, 1.655))], .01, metal(), n=5)
    return [q.ob(pesa=False)]
def carrinho():
    q = P(); m = mat('#d5dbe6', .25); v = mat(VERM, .35); F = lambda t, z: (-.42 + t * .84, (z - .4) * .12 + .22 + (0 if t < .5 else -.03))
    def anel(z, e): return [(-.42 - e, -.25 - e * .4, z), (.42 + e * .4, -.21 - e * .4, z), (.42 + e * .4, .21 + e * .4, z), (-.42 - e, .25 + e * .4, z)]
    for z, e, r in ((.95, .06, .02), (.8, .045, .009), (.65, .03, .009), (.5, .015, .016)): q.tubo(sum([[tuple(Vector(a).lerp(Vector(b), t)) for t in (.06, .5, .94)] for a, b in zip(anel(z, e), anel(z, e)[1:] + anel(z, e)[:1])], []), r, m, True, 6)
    A, B = anel(.95, .06), anel(.5, .015)
    for i in range(4):
        n = 9 if i % 2 == 0 else 5
        for k in range(n + 1): t = k / n; q.tubo([tuple(Vector(A[i]).lerp(Vector(A[(i + 1) % 4]), t)), tuple(Vector(B[i]).lerp(Vector(B[(i + 1) % 4]), t))], .007, m, n=5)
    for y in (-.2, -.1, 0, .1, .2): q.tubo([(-.43, y, .5), (.42, y, .5)], .008, m, n=5)
    for s in (-1, 1): q.tubo([(-.48, s * .25, .95), (-.62, s * .25, 1.08)], .018, m); q.tubo([(-.4, s * .23, .5), (-.42, s * .24, .16), (.4, s * .19, .14)], .02, m); q.tubo([(.38, s * .19, .5), (.4, s * .19, .16)], .016, m)
    q.tubo([(-.62, -.27, 1.08), (-.62, .27, 1.08)], .034, v, n=12); q.caixa((.03, .3, .16), (.47, 0, .74), v, .02)
    for x, y in ((-.4, .23), (-.4, -.23), (.39, .19), (.39, -.19)): q.cil(.075, .045, (x, y + .0225, .078), mat('#33294d', .5), (pi / 2, 0, 0), n=16); q.cil(.035, .05, (x, y + .025, .078), m, (pi / 2, 0, 0), n=10)
    return [q.ob()] + [copia(PR[t][k], p, r, 1) for t, k, p, r in (('caixa', 0, (.2, .05, .52), .4), ('leite', 0, (-.05, -.1, .52), .1), ('saco', 2, (-.2, .08, .52), 1), ('garrafa', 0, (.05, .12, .52), 0))]
def arca():  # caixa surpresa: abre-se
    q = P(); a, d = mat('#ffbe1f', .3), mat('#e08a12', .35); q.caixa((1.0, .72, .82), (0, 0, .43), a, .08); [q.caixa((.13, .78, .86), (x, 0, .44), d, .04) for x in (-.36, .36)]; q.caixa((1.06, .78, .1), (0, 0, .86), mat('#fff0a8', .3, 6), .03); q.caixa((1.06, .78, .34), (0, .03, 1.09), a, .13, (-.12, 0, 0)); [q.caixa((.13, .82, .37), (x, .03, 1.09), d, .13, (-.12, 0, 0)) for x in (-.36, .36)]; q.caixa((.22, .1, .26), (0, -.38, .86), mat('#fff6d8', .3), .05); q.bola(.045, (0, -.44, .87), mat('#7a4310'), (1, .4, 1), n=12); return [q.ob()]
def ilha():  # canteiro redondo com a fruta gigante
    q = P(); q.torno([(0, 0), (1.75, 0), (1.8, .04), (1.8, .42), (1.76, .5), (1.6, .5), (1.56, .44), (0, .44)], (0, 0, 0), mat('#b9a6ec', .5), n=56); q.cil(1.57, .03, (0, 0, .42), mat('#5b3826', .9), n=48); q.torno([(0, .4), (.85, .4), (.88, .5), (.76, 1.0), (.9, 1.1), (.9, 1.2), (.8, 1.24), (0, 1.24)], (0, 0, 0), mat('#f3dfc3', .5), n=40)
    q.torno([(0, 1.24), (.3, 1.24), (.7, 1.42), (.88, 1.72), (.93, 1.74), (.95, 1.8), (.88, 1.83), (.82, 1.78), (0, 1.6)], (0, 0, 0), madeira('#c98a4b'), n=40)
    q.bola(.52, (-.32, -.22, 2.05), mat('#ff9122', .4), n=32); q.torno([(0, .1), (.12, .03), (.27, .02), (.45, .22), (.53, .5), (.47, .74), (.27, .88), (.11, .83), (0, .74)], (.42, -.18, 1.66), mat('#dc2c30', .2), n=32); q.tubo([(.42, -.18, 2.4), (.44, -.18, 2.56), (.52, -.18, 2.72)], .035, mat(MAD2), n=8); q.torno([(0, 0), (.3, .02), (.44, .24), (.4, .5), (.22, .74), (.17, .96), (.1, 1.06), (0, 1.08)], (.02, .36, 1.7), mat('#b7d23f', .35), n=28); q.tubo([(.02, .36, 2.75), (.05, .36, 2.92)], .03, mat(MAD2), n=8); folha(q, (.45, -.18, 2.52), .3, .5, .5, .15, mat('#3f9f3d'), .8); folha(q, (-.32, -.22, 2.54), 2.6, .5, .5, .16, mat('#3f9f3d'), .8); rg = random.Random(1)
    for i in range(110): a = i * 2.4; r = rg.uniform(1.02, 1.5); folha(q, (r * math.cos(a), r * math.sin(a), .44), rg.uniform(0, 6), rg.uniform(.7, 1.3), rg.uniform(.3, .48), .075, mat(('#3a9a3f', '#5cb947', '#7ccd55')[i % 3], .5, 0, 'folha'), .8)
    os = [q.ob()]; tufo = arbusto(9, 1.0, False, .4)[0]
    for i in range(10): a = i * .6283 + .3; os.append(copia(tufo, (1.24 * math.cos(a), 1.24 * math.sin(a), .4), i, (1, 1, .95))); f = P(); [f.bola(.07, (1.24 * math.cos(a) + .36 * math.cos(b), 1.24 * math.sin(a) + .36 * math.sin(b), .95 + .12 * math.sin(k * 2.1)), mat(('#ff7fae', '#fff1f5', '#ffd34a')[(i + k) % 3], .5), (1, 1, .8), n=10) for k, b in enumerate((a - .9, a, a + .9))]; os.append(f.ob())
    return os
def placa(tipo, cor):  # tabuleta grande de parede com um símbolo em relevo
    q = P(); q.caixa((2.3, .22, 1.35), (0, 0, .67), mat(cor, .45), .2, seg=6); q.caixa((2.02, .1, 1.08), (0, -.1, .67), mat('#9fd4ff' if tipo == 'leite' else '#fff3dc', .5), .16, seg=6); y = -.2
    if tipo == 'tomate':
        q.torno([(0, .02), (.2, 0), (.4, .13), (.46, .32), (.4, .5), (.2, .58), (0, .54)], (0, y, .38), mat('#e23b34', .25), n=28, esc=(1, .4, 1)); [folha(q, (0, y - .05, .9), a, 0, .26, .07, mat(VERDE), .5) for a in (0, .8, 2.3, 3.14, -.8, -2.3)]
    elif tipo == 'pao': q.bola(.2, (0, y, .67), mat('#dd9443', .5), (3.1, .7, 1.45), n=32); [q.bola(.05, (-.32 + i * .21, y - .125, .68), mat('#f8d79b'), (.6, .5, 3.6), (0, .4, 0), 12) for i in range(4)]
    elif tipo == 'peixe': m = mat('#3f8fe0', .3); q.bola(.24, (-.08, y, .67), m, (2.1, .5, 1.1), n=28); q.torno([(0, 0), (.3, .34), (.24, .4), (0, .32)], (.38, y, .67), m, (0, pi / 2, 0), 20, (1, .3, 1)); q.bola(.045, (-.36, y - .1, .74), mat('#ffffff'), n=12); q.bola(.024, (-.37, y - .14, .74), mat('#1a1022'), n=8)
    elif tipo == 'leite': m = mat('#ffffff', .4); q.caixa((.46, .2, .6), (0, y, .55), m, .03); q.caixa((.47, .21, .24), (0, y, .47), mat('#3f8fe0'), .02); q.caixa((.42, .16, .16), (0, y, .9), m, .05, afina=.55); q.caixa((.3, .06, .1), (0, y, 1.02), m, .02)
    return [q.ob()]
def porta(L=2.6, cor=ROXO2):  # portas de vidro automáticas
    q = P(); c, w = mat(cor, .45), mat('#f4f1fb', .35); [q.caixa((.42, .6, 2.05), (x * (L / 2 + .2), 0, 1.02), c, .12, seg=5) for x in (-1, 1)]; q.caixa((L + .95, .66, .42), (0, 0, 2.08), mat(VERM, .4), .14, seg=5); g = P()
    for s in (-1, 1): x = s * L * .36; g.caixa((L * .28, .04, 1.7), (x, 0, .9), mat('#bfeeff', .05, 0, 'vidro'), .01); [q.caixa(a, (x + b, 0, z), w, .02) for a, b, z in (((.06, .09, 1.8), -L * .14, .9), ((.06, .09, 1.8), L * .14, .9), ((L * .28, .09, .08), 0, .05), ((L * .28, .09, .08), 0, 1.78))]
    return [q.ob(), g.ob()]
def boneco(k, cor=None):
    d = json.load(open(__file__.replace('pecas.py', f'bonecos/{k}.json'))); V, C = d['P'], d['C']; n = len(V) // 3; me = bpy.data.meshes.new(k); me.from_pydata([(V[i*3] / 100, -V[i*3+2] / 100, V[i*3+1] / 100) for i in range(n)], [], [(i, i + 1, i + 2) for i in range(0, n, 3)]); a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [x for i in range(n) for x in (C[i*3], C[i*3+1], C[i*3+2], 1)])
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=.0008); b.to_mesh(me); b.free(); me.shade_smooth(); m = bpy.data.materials.new(k); 
    try: m.use_nodes = True
    except Exception: pass
    s = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); s.inputs['Roughness'].default_value = .55; t = m.node_tree.nodes.new('ShaderNodeVertexColor'); t.layer_name = 'c'; m.node_tree.links.new(t.outputs[0], s.inputs['Base Color']); me.materials.append(m); return [bpy.data.objects.new(k, me)]
def cena(nome, w, h, am=40):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; sc.cycles.device = 'CPU'; sc.cycles.samples = am; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 2; sc.cycles.transparent_max_bounces = 6; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.cycles.adaptive_threshold = .04; r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 93; r.filepath = nome; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
def luz(fundo='#cfc4f5', f=.75, sol=3.4):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w
    try: w.use_nodes = True
    except Exception: pass
    b = w.node_tree.nodes['Background']; b.inputs[0].default_value = hexa(fundo); b.inputs[1].default_value = f; l = bpy.data.lights.new('sol', 'SUN'); l.energy = sol; l.angle = .09; l.color = (1, .9, .74); o = bpy.data.objects.new('sol', l); o.rotation_euler = (math.radians(38), math.radians(-30), math.radians(8)); bpy.context.scene.collection.objects.link(o)
def camara(alvo, D, fov, inc=.98):
    c = bpy.data.cameras.new('c'); c.angle = fov; c.clip_end = 300; o = bpy.data.objects.new('c', c); o.location = (alvo[0], alvo[1] - math.cos(inc) * D, math.sin(inc) * D); o.rotation_euler = (pi / 2 - inc, 0, 0); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if bpy.context.scene.world is None: bpy.context.scene.world = bpy.data.worlds.new('w0')
