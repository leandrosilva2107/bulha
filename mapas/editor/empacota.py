# Junta as peças de pagina/pecas em poucos ficheiros .json, em publicar/, que é o que se publica no artefacto.
import numpy as np, meshoptimizer as mo, ctypes as ct
from meshoptimizer._loader import lib
import json, os, struct, base64, shutil, unicodedata, re
A = os.path.dirname(os.path.abspath(__file__)); O, D = A + '/pagina/pecas/', A + '/publicar/'
os.makedirs(D + 'pecas', exist_ok=True); [os.remove(D + 'pecas/' + f) for f in os.listdir(D + 'pecas')]
b = lambda f: base64.b64encode(open(O + f, 'rb').read()).decode(); lim = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def contorno(v):  # contorno convexo visto de cima, para as peças não se atravessarem
    n = v['nv']; p = sorted(set(struct.iter_unpack('<hh2x', open(O + v['f'], 'rb').read(n * 6)))); vira = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); r = []
    for L in (p, p[::-1]):
        q = []
        for x in L:
            while len(q) > 1 and vira(q[-2], q[-1], x) <= 0: q.pop()
            q.append(x)
        r += q[:-1]
    while len(r) > 14:  # tira os cantos que quase não contam
        i = min(range(len(r)), key=lambda i: vira(r[i - 1], r[i], r[(i + 1) % len(r)])); r.pop(i)
    return [[x / 1000, y / 1000] for x, y in r]
L = json.load(open(O + 'indice.json')); pac, minis = {}, {}
for q in L:
    for v in q['v']: v['hu'] = contorno(v)
json.dump(L, open(O + 'indice.json', 'w'), ensure_ascii=False)
L = [q for q in L if q['seccao'] != 'Só do jogo']  # restos de peças partidas: só o jogo os usa
# Malhas aliviadas como em mapas/alivia.py (não se nota): o supermercado inteiro tem 300 peças. Os originais em pagina/pecas ficam iguais.
F = lib.meshopt_simplifyWithAttributes; Z_, V_ = ct.c_size_t, ct.c_void_p; F.argtypes = [V_, V_, Z_, V_, Z_, Z_, V_, Z_, V_, Z_, V_, Z_, ct.c_float, ct.c_uint, V_]; F.restype = Z_
def simples(ix, P, A, erro=.0125):
    if len(ix) < 60 or not erro: return ix.astype(np.uint32)
    I, P, A, w = np.ascontiguousarray(ix, np.uint32), np.ascontiguousarray(P, np.float32), np.ascontiguousarray(A, np.float32), np.array([.006] * 3 + [.13] * 3, np.float32); o = np.zeros(len(I), np.uint32); p = lambda a: a.ctypes.data
    return o[:F(p(o), p(I), len(I), p(P), len(P), 12, p(A), 24, p(w), 6, None, int(len(I) * .12) // 3 * 3, erro, mo.SIMPLIFY_ERROR_ABSOLUTE, None)].copy()
def leve(v, erro=.0125):
    d = open(O + v['f'], 'rb').read(); n = v['nv']; o = n * 6 + (2 if n % 2 else 0); P = np.frombuffer(d, '<i2', n * 3).reshape(-1, 3); N = np.frombuffer(d, 'i1', n * 4, o).reshape(-1, 4); C = np.frombuffer(d, 'u1', n * 4, o + n * 4).reshape(-1, 4); I = np.frombuffer(d, '<u4', v['op'] + v['vd'], o + n * 8)
    A = np.c_[N[:, :3] / 127., C[:, :3] / 255.]; a, c = simples(I[:v['op']], P / 1000., A, erro), simples(I[v['op']:], P / 1000., A, erro); usa, T = np.unique(np.concatenate([a, c]), return_inverse=True); m = len(usa); v.update(nv=m, op=len(a), vd=len(c))
    return base64.b64encode(P[usa].astype('<i2').tobytes() + (b'\0\0' if m % 2 else b'') + N[usa].tobytes() + C[usa].tobytes() + T.ravel().astype('<u4').tobytes()).decode()
for q in L:
    minis[q['id']] = 'data:image/webp;base64,' + b(q['mini'])
    for i, v in enumerate(q['v']): v['k'] = f"{q['id']}-{i // 4}" if len(q['v']) > 8 else lim(q['seccao']); pac.setdefault(v['k'], {})[v['f']] = leve(v, 0 if q['seccao'] == 'Nova' else .0125)  # na Nova há desenhos finos (ecrãs, bolas) que se estragavam
json.dump(L, open(D + 'pecas/indice.json', 'w'), ensure_ascii=False); json.dump(minis, open(D + 'pecas/minis.json', 'w'))
for k, v in pac.items(): json.dump(v, open(D + f'pecas/{k}.json', 'w'))
for f in ('index.html', 'editor.js', 'colide.js', 'importa.js', 'modelos.json', 'three.min.js', 'modelo-supermercado.json'): shutil.copyfile(A + '/pagina/' + f, D + f)
os.makedirs(D + 'modelos', exist_ok=True); [shutil.copyfile(A + '/pagina/modelos/' + f, D + 'modelos/' + f) for f in os.listdir(A + '/pagina/modelos')]
