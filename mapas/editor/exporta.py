# Exporta as peças para o editor de mapas (malha leve com a sombra gravada nas cores, mais miniatura).
# Uso: python exporta.py [id ...]   sem ids exporta tudo. Precisa de bpy==5.2.6 (Python 3.13), numpy e pillow.
# --classes não modela nada: só atualiza nome, secção e classe no índice.
# As peças vêm de polido/catalogo.py (CATALOGO); as antigas que lá não estejam vêm de BASE, abaixo.
# Cada ficheiro pecas/<id>-<n>.bin: Int16 xyz em milésimos, Int8 normal xyz0, Uint8 rgba sRGB, índices Uint32 (primeiro opacos, depois vidro).
import sys, os, json, math, random, struct
AQUI = os.path.dirname(os.path.abspath(__file__)); POL = os.path.join(AQUI, '..', 'supermercado', 'polido'); sys.path.insert(0, POL)
SAIDA = os.environ.get('SAIDA', os.path.join(AQUI, 'pagina', 'pecas'))
import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import pecas
from pecas import *
from PIL import Image
P0 = pecas.P
TETO = 7000  # triângulos por peça

class Leve(P0):  # as mesmas peças com menos polígonos
    def caixa(s, d, p, m, r=.04, rot=(0, 0, 0), afina=1, seg=3):
        s.k = getattr(s, 'k', 0) + 1; d = tuple(x - .0015 * (s.k % 5) if x > .03 else x for x in d); r = min(r, min(d) * .45)  # evita faces coladas no mesmo plano
        if r >= .035 and max(d) > .3: return super().caixa(d, p, m, r, rot, afina, 2 if r > .07 else 1)
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
        for v in b.verts:
            k = afina if v.co.z > 0 else 1; v.co = Vector((v.co.x * d[0] * k, v.co.y * d[1] * k, v.co.z * d[2]))
        i0 = len(s.bm.faces); s._j(b, m, s.T(p, rot)); s.bm.faces.ensure_lookup_table()
        for f in s.bm.faces[i0:]: f.smooth = False
        return s
    def torno(s, pts, p, m, rot=(0, 0, 0), n=24, esc=(1, 1, 1)):
        R = max(q[0] for q in pts) * max(esc[0], esc[1]); n = min(n, 6 if R < .05 else 8 if R < .14 else 12 if R < .4 else 18 if R < .8 else 28)
        if R < .14 and len(pts) > 5:  # pontos quase em linha não fazem falta
            q = [pts[0]]
            for i in range(1, len(pts) - 1):
                a, b, c = q[-1], pts[i], pts[i + 1]; L = math.hypot(c[0] - a[0], c[1] - a[1]) or 1
                if abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / L > R * .07: q.append(b)
            pts = q + [pts[-1]]
        return super().torno(pts, p, m, rot, n, esc)
    def bola(s, r, p, m, esc=(1, 1, 1), rot=(0, 0, 0), n=20):
        R = r * max(esc); return super().bola(r, p, m, esc, rot, min(n, 6 if R < .06 else 8 if R < .16 else 12 if R < .4 else 18))
    def tubo(s, pts, r, m, fecha=False, n=8, raio=None):
        if len(pts) > 14 and not fecha: pts = list(pts)[::2] + ([list(pts)[-1]] if len(pts) % 2 == 0 else [])
        return super().tubo(pts, r, m, fecha, 4 if r < .015 else 5 if r < .05 else 8, raio)
    def grelha(s, f, nu, nv, m, esp=0):
        k = lambda x: x if x < 3 else max(2, round(x * (.42 if x > 6 else .55)))
        return super().grelha(f, k(nu), k(nv), m, esp if esp > .012 else 0)
pecas.P = Leve

COR = {'lar': LARANJA, 'az': AZUL, 'ro': ROXO, 've': VERM, 'vd': VERDE, 'tq': '#2aa3b8'}
def V(tams, cores, f): return [dict(tam=str(t).replace('.', ',') + ' m' if t else '', cor=c or '', faz=(lambda t=t, c=c: f(t, c))) for c in cores for t in tams]
def e(id, nome, seccao, classe, faz=None, variantes=None): return dict(id=id, nome=nome, seccao=seccao, classe=classe, faz=faz, variantes=variantes)
BASE = [
    e('prateleira', 'Prateleira', 'Prateleiras', 'tapa', variantes=V((1.6, 2.6, 3.4, 5), (LARANJA, AZUL, ROXO, VERM, VERDE, '#2aa3b8'), lambda t, c: prateleira(t, c, int(t * 10)))),
    e('banca-legumes', 'Banca de legumes', 'Fruta', 'tapa', variantes=V((2, 2.6, 3.4), (VERDE,), lambda t, c: banca(1, t, cores=(c, '#fff6e6')))),
    e('banca-fruta', 'Banca de fruta', 'Fruta', 'tapa', variantes=V((2.4, 3.2), (LARANJA,), lambda t, c: banca(2, t, ('melancia', 'banana', 'maca'), (c, '#fff6e6')))),
    e('banca-cenouras', 'Banca de cenouras', 'Fruta', 'tapa', lambda: banca(3, 2.0, ('cenoura', 'alface', 'tomate'), (VERDE, '#fff6e6'))),
    e('canteiro-fruta', 'Canteiro da fruta gigante', 'Fruta', 'tapa', lambda: ilha()),
    e('banca-pao', 'Banca do pão', 'Pão', 'tapa', variantes=V((2.4, 3), (VERM,), lambda t, c: padaria(3, t))),
    e('movel-pao', 'Móvel do pão', 'Pão', 'tapa', variantes=V((2.2, 3.4), (None,), lambda t, c: expositorpao(t))),
    e('forno', 'Forno de lenha', 'Pão', 'tapa', lambda: forno()),
    e('peixaria', 'Balcão do peixe', 'Peixe', 'tapa', variantes=V((2.4, 3.4, 4.6), (None,), lambda t, c: peixaria(t))),
    e('frigorifico', 'Frigoríficos', 'Frio', 'tapa', variantes=[dict(tam=f'{n} portas', cor=c, faz=(lambda n=n, c=c: frigos(n, c))) for c in (AZUL, '#2aa3b8') for n in (2, 3, 4)]),
    e('maquina', 'Máquina de bebidas', 'Frio', 'tapa', variantes=V((None,), (VERM, '#2aa3b8'), lambda t, c: maquina(c))),
    e('caixa-pagamento', 'Caixa de pagamento', 'Pagamento', 'tapa', variantes=V((None,), (VERM, AZUL), lambda t, c: quiosque(c))),
    dict(e('carrinho', 'Carrinho de compras', 'Pagamento', 'enfeite', lambda: carrinho()), escala=1.2),
    e('caixote', 'Caixote de madeira', 'Armazém', 'perde', lambda: caixote()),
    e('monte-caixas', 'Monte de caixas', 'Armazém', 'perde', lambda: montecaixas(0)),
    e('caixas-cartao', 'Duas caixas de cartão', 'Armazém', 'perde', lambda: caixas2(0)),
    e('piramide-latas', 'Pirâmide de latas', 'Prateleiras', 'perde', lambda: piramide()),
    e('tenda', 'Tenda', 'Esconder', 'esconde', variantes=V((None,), (VERM, AZUL), lambda t, c: tenda(c))),
    e('arbusto', 'Arbusto', 'Esconder', 'esconde', lambda: __import__('pecas7').arbusto_vaso()),
    e('roupa', 'Roupa pendurada', 'Roupa', 'esconde', lambda: __import__('pecas7').roupa_densa(0)),
    dict(e('arca', 'Arca para abrir', 'Abrir', 'procura', lambda: arca()), oculta=True),
    dict(e('planta', 'Planta', 'Enfeites', 'perde', lambda: planta(0, 1.45)), escala=1.2),
    e('porta', 'Porta de vidro', 'Paredes', 'porta', variantes=V((1.9, 2.6, 3.6), (None,), lambda t, c: porta(t))),
    e('tabuleta-tomate', 'Tabuleta da fruta', 'Enfeites', 'parede', lambda: placa('tomate', VERM)),
    e('tabuleta-pao', 'Tabuleta do pão', 'Enfeites', 'parede', lambda: placa('pao', LARANJA)),
    e('tabuleta-peixe', 'Tabuleta do peixe', 'Enfeites', 'parede', lambda: placa('peixe', '#3f8fe0')),
    e('tabuleta-leite', 'Tabuleta do leite', 'Enfeites', 'parede', lambda: placa('leite', AZUL)),
    e('boneco-obras', 'O das obras', 'Bonecos', 'boneco', lambda: boneco('obras')),
    e('boneco-lobo', 'O lobo', 'Bonecos', 'boneco', lambda: boneco('lobo')),
    e('boneco-arvore', 'A árvore', 'Bonecos', 'boneco', lambda: boneco('arvore')),
]
def lista():
    L = {q['id']: q for q in BASE}
    try:
        from catalogo import CATALOGO
        for m in list(sys.modules.values()):  # pecas2 e outras fazem 'from pecas import *'
            if getattr(m, 'P', None) is P0 and m is not sys.modules['__main__']: m.P = Leve
        for q in CATALOGO:
            if q['id'] in L and not q.get('variantes'): q = {**L[q['id']], **{k: v for k, v in q.items() if k not in ('faz', 'variantes')}}
            if q['id'] == 'cortina-tiras': q = {**q, 'classe': 'porta'}  # passagem: abre a parede onde encosta
            if q['id'] == 'molhado': q = {**q, 'classe': 'chao'}  # fica por baixo do resto
            L[q['id']] = q
    except ModuleNotFoundError as x:
        if x.name != 'catalogo': raise
    return L

srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
def junta(objs):  # tudo numa lista de triângulos com cor linear, normal por canto e marca de vidro
    dg = bpy.context.evaluated_depsgraph_get(); po, no, co, vi = [], [], [], []
    for o in objs:
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); nt = len(me.loop_triangles)
        if not nt: continue
        v = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        n = np.empty(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', n); n = n.reshape(-1, 3) @ np.linalg.inv(M[:3, :3]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        tv = np.empty(nt * 3, 'i'); me.loop_triangles.foreach_get('vertices', tv); tl = np.empty(nt * 3, 'i'); me.loop_triangles.foreach_get('loops', tl); tm = np.empty(nt, 'i'); me.loop_triangles.foreach_get('material_index', tm)
        cs, vs = [], []
        for m in me.materials:
            b = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); c = np.array(b.inputs['Base Color'].default_value[:3]); a = b.inputs['Alpha'].default_value; k = b.inputs['Emission Strength'].default_value
            if k: c = np.minimum(1, c * (1.25 if k < 2 else 1.5) + .04)
            if any(q.type == 'VALTORGB' for q in m.node_tree.nodes): c = c * .9
            cs.append(c); vs.append(a < .5)
        cor = np.array(cs)[np.repeat(tm, 3)]
        if 'c' in me.color_attributes: q = np.empty(len(me.vertices) * 4, 'f'); me.color_attributes['c'].data.foreach_get('color', q); cor = q.reshape(-1, 4)[tv, :3]
        po.append(v[tv]); no.append(n[tl]); co.append(cor); vi.append(np.array(vs)[tm]); ev.to_mesh_clear()
    return np.concatenate(po), np.concatenate(no), np.concatenate(co), np.concatenate(vi)
def ao(po, no, vi):  # sombra dos cantos, gravada na cor
    T = po.reshape(-1, 3, 3)[~vi]; f = [(0, 0, 0)]; pts = T.reshape(-1, 3); g = 6
    arv = BVHTree.FromPolygons([tuple(p) for p in pts] + [(-g, -g, 0), (g, -g, 0), (g, g, 0), (-g, g, 0)], [(i, i + 1, i + 2) for i in range(0, len(pts), 3)] + [(len(pts), len(pts) + 1, len(pts) + 2), (len(pts), len(pts) + 2, len(pts) + 3)])
    N = 20; dirs = [Vector((math.sqrt(1 - z * z) * math.cos(i * 2.39996), math.sqrt(1 - z * z) * math.sin(i * 2.39996), z)) for i in range(N) for z in [math.sqrt(1 - (i + .5) / N)]]; mem = {}; r = np.empty(len(po))
    cen = po.reshape(-1, 3, 3).mean(1).repeat(3, 0)
    for i, (p, n, c) in enumerate(zip(po, no, cen)):
        k = (tuple(np.round(p, 2)), tuple(np.round(n, 1)))
        if k not in mem:
            nn = Vector(n); q = Vector(p).lerp(Vector(c), .12) + nn * .012; R = nn.to_track_quat('Z', 'Y'); s = 0
            for d in dirs:
                h = arv.ray_cast(q, R @ d, .9)
                if h[0] is not None: s += 1 - .75 * h[3] / .9
            mem[k] = 1 - .72 * s / N
        r[i] = mem[k]
    return r
def grava(nome, objs, escala=1):
    sc = bpy.context.scene; [o.name in sc.collection.objects or sc.collection.objects.link(o) for o in objs]; bpy.context.view_layer.update()
    po, no, co, vi = junta(objs); n = len(vi)
    if n > TETO:  # ainda pesada: simplifica as malhas maiores
        k = TETO / n
        for o in objs:  # as tábuas direitas estragam-se ao simplificar
            if len(o.data.polygons) > 60 and sum(not f.use_smooth for f in o.data.polygons) < 12: q = o.modifiers.new('d', 'DECIMATE'); q.ratio = max(.12, k * .95); q.use_collapse_triangulate = True; o.modifiers.move(len(o.modifiers) - 1, 0)
        bpy.context.view_layer.update(); po, no, co, vi = junta(objs)
    s = ao(po, no, vi); po = po * escala; cor = np.clip(srgb(np.clip(co, 0, 1) * s[:, None]) * 255, 0, 255).round().astype('u1')
    if 'boneco' in nome: cor = np.clip(srgb(np.clip(co, 0, 1) * (.35 + .65 * s[:, None])) * 255, 0, 255).round().astype('u1')
    reg = np.zeros(len(po), dtype=[('p', '<i2', 3), ('z', '<i2'), ('n', 'i1', 4), ('c', 'u1', 4)]); reg['p'] = np.clip(po * 1000, -32767, 32767).round(); reg['n'][:, :3] = (no * 127).round(); reg['c'][:, :3] = cor // 3 * 3; reg['c'][:, 3] = 255
    u, inv = np.unique(reg, return_inverse=True); t = inv.reshape(-1, 3).astype('<u4'); bons = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2]); op, vd = t[bons & ~vi], t[bons & vi]
    with open(os.path.join(SAIDA, nome + '.bin'), 'wb') as f: f.write(u['p'].tobytes() + (b'\0\0' if len(u) % 2 else b'') + u['n'].tobytes() + u['c'].tobytes() + op.tobytes() + vd.tobytes())
    mn, mx = po.min(0), po.max(0); return dict(f=nome + '.bin', nv=len(u), op=int(op.size), vd=int(vd.size), cx=[round(float(x), 3) for x in (mn[0], mn[1], mx[0], mx[1])], h=round(float(mx[2]), 3))
def mini(nome, objs, inf):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = int(os.environ.get('MINI', 176)); sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = f'/tmp/mini/{nome}.png'; sc.view_settings.view_transform = 'Standard'
    luz(f=.8, sol=3.4); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; inc = .62; giro = -.45; x0, y0, x1, y1 = inf['cx']; al = Vector(((x0 + x1) / 2, (y0 + y1) / 2, inf['h'] / 2))
    d = Vector((math.sin(giro) * math.cos(inc), -math.cos(giro) * math.cos(inc), math.sin(inc))); o.location = al + d * 20; q = d.to_track_quat('Z', 'Y'); o.rotation_euler = q.to_euler(); R = q.inverted(); xs, ys = [], []
    for x in (x0, x1):
        for y in (y0, y1):
            for z in (0, inf['h']): w = R @ (Vector((x, y, z)) - al); xs.append(abs(w.x)); ys.append(abs(w.y))
    c.ortho_scale = 2 * max(max(xs), max(ys)) * 1.02; bpy.ops.render.render(write_still=True); Image.open(r.filepath).save(os.path.join(SAIDA, nome + '.webp'), quality=82)
if __name__ == '__main__':
    os.makedirs('/tmp/mini', exist_ok=True); os.makedirs(SAIDA, exist_ok=True); so = sys.argv[1:]; IX = os.path.join(SAIDA, 'indice.json'); ant = {q['id']: q for q in json.load(open(IX))} if os.path.exists(IX) else {}; L = lista(); novo = []
    if so == ['--classes']:
        for q in ant.values(): q.update({k: L[q['id']][k] for k in ('nome', 'seccao', 'classe')} if q['id'] in L else {})
        json.dump(list(ant.values()), open(IX, 'w'), ensure_ascii=False, indent=0); sys.exit()
    for id, q in L.items():
        if (so and id not in so):
            if id in ant: novo.append(ant[id])
            continue
        try:
            vs = []
            for i, v in enumerate(q.get('variantes') or [dict(tam='', cor='', faz=q['faz'])]):
                pecas.MATS.clear(); pecas.PR.clear(); pecas.COL.clear(); limpa(); produtos(); fruta(); paes(); objs = v['faz'](); nome = f'{id}-{i}'; inf = grava(nome, objs, q.get('escala', 1))
                if i == 0: [setattr(o, 'location', o.location * q.get('escala', 1)) or setattr(o, 'scale', o.scale * q.get('escala', 1)) for o in objs]; mini(nome, objs, inf)
                vs.append(dict(inf, tam=v.get('tam', ''), cor=v.get('cor', '')))
            novo.append(dict(id=id, nome=q['nome'], seccao=q['seccao'], classe=q['classe'], mini=f'{id}-0.webp', v=vs, **({'oculta': True} if q.get('oculta') else {}))); print(id, [(x['op'] // 3, x['h']) for x in vs], flush=True)
        except Exception as x:
            import traceback; traceback.print_exc(); print('FALHOU', id, flush=True)
            if id in ant: novo.append(ant[id])
    json.dump(novo, open(IX, 'w'), ensure_ascii=False, indent=0)
