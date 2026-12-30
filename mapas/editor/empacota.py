# Junta as peças de pagina/pecas em poucos ficheiros .json, em publicar/, que é o que se publica no artefacto.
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
for q in L:
    minis[q['id']] = 'data:image/webp;base64,' + b(q['mini'])
    for i, v in enumerate(q['v']): v['k'] = f"{q['id']}-{i // 4}" if len(q['v']) > 8 else lim(q['seccao']); pac.setdefault(v['k'], {})[v['f']] = b(v['f'])
json.dump(L, open(D + 'pecas/indice.json', 'w'), ensure_ascii=False); json.dump(minis, open(D + 'pecas/minis.json', 'w'))
for k, v in pac.items(): json.dump(v, open(D + f'pecas/{k}.json', 'w'))
for f in ('index.html', 'editor.js', 'colide.js', 'importa.js', 'modelos.json', 'three.min.js', 'modelo-supermercado.json'): shutil.copyfile(A + '/pagina/' + f, D + f)
os.makedirs(D + 'modelos', exist_ok=True); [shutil.copyfile(A + '/pagina/modelos/' + f, D + 'modelos/' + f) for f in os.listdir(A + '/pagina/modelos')]
