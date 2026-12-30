# Cria o texto e a planta que o Jorge envia a outra IA para ela continuar um mapa. Uso: python para-chatgpt.py mapa.json pasta-de-saida
import json, math, os, re, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); M = json.load(open(sys.argv[1])); S = sys.argv[2]
if isinstance(M.get('json'), str): M = json.loads(M['json'])
IND = json.load(open(A + '/pagina/pecas/indice.json')); D = {q['id']: q for q in IND}; ed = open(A + '/pagina/editor.js').read()
tipos = lambda n: re.findall(r"^ *'?([a-z]*)'?: \{ nome: '([^']*)', cor: '([^']*)'", ed.split(f'const {n} = {{')[1].split('\n};')[0], re.M)
n1 = lambda x: f'{x:.1f}'.rstrip('0').rstrip('.'); n2 = lambda x: f'{x:.2f}'.rstrip('0').rstrip('.').replace('-0', '0') if abs(x) < .005 else f'{x:.2f}'.rstrip('0').rstrip('.')
CL = {'tapa': 'tapa', 'perde': 'tapa', 'aos-poucos': 'parte-se aos poucos', 'parte': 'parte-se', 'mexe': 'tapa e empurra-se', 'esconde': 'ESCONDERIJO', 'enfeite': 'enfeite', 'porta': 'porta', 'parede': 'tabuleta', 'chao': 'no chão'}
tab, sec = [], {}
for q in IND:
    if q['classe'] in ('procura', 'boneco'): continue
    g = {}
    for i, v in enumerate(q['v']): g.setdefault((n1(v['cx'][2] - v['cx'][0]), n1(v['cx'][3] - v['cx'][1])), []).append(i)
    med = f'{list(g)[0][0]} x {list(g)[0][1]}' if len(g) == 1 else '; '.join(f"v {', '.join(map(str, i)) if i[-1] - i[0] >= len(i) or len(i) < 3 else f'{i[0]}-{i[-1]}'}: {a} x {b}" for (a, b), i in g.items())
    if len(g) == 1 and len(q['v']) > 1: med += f" (v 0-{len(q['v']) - 1}, só muda a cor)"
    sec.setdefault(q['seccao'], []).append(f"{q['id']} | {q['nome']} | {med} | {CL[q['classe']]}")
for k, L in sec.items(): tab += [f'### {k}', *L, '']
pc = '\n'.join(f"{o['p']} | {o.get('v', 0)} | {n2(o['x'])} | {n2(o['y'])} | {round(math.degrees(o.get('r', 0))) % 360} | {n2(o.get('e', 1))}" for o in M['pecas'] if D[o['p']]['classe'] != 'boneco')
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
ZON = {'ROUPA': (23, -3, 40, 20.5), 'VINHOS': (29, 27, 46, 47)}  # zonas do Jorge que servem de exemplo
em = lambda z, x, y: z[0] <= x <= z[2] and z[1] <= y <= z[3]
pcz = {k: '\n'.join(l for l, o in zip(pc.split('\n'), [o for o in M['pecas'] if D[o['p']]['classe'] != 'boneco']) if em(z, o['x'], o['y'])) for k, z in ZON.items()}
ch = '\n'.join(js({k: v for k, v in c.items() if v not in (None, '', 0)}) for c in M['chaos']); mu = '\n'.join(js({k: v for k, v in c.items() if v not in (None, '', 0)}) for c in M['muros'])
lt = lambda L: ', '.join(f'"{a}" ({b.lower()})' for a, b, _ in L)
T = open(A + '/para-chatgpt.modelo.md').read()
for k, v in dict(ID=M['id'], NOME=M['nome'], NP=str(len(M['pecas'])), ROUPA=pcz['ROUPA'], VINHOS=pcz['VINHOS'], TABELA='\n'.join(tab).strip(), TCHAO=lt(tipos('CHAOS')), TMURO=lt(tipos('MUROS'))).items(): T = T.replace('{{' + k + '}}', v)
assert '{{' not in T; open(S + '/mapa-para-o-chatgpt.md', 'w').write(T); print(len(T.encode()), 'bytes')
# planta vista de cima, com quadrícula
from PIL import Image, ImageDraw, ImageFont
J = "const C=require('%s/pagina/colide.js'),f=require('fs'),I=Object.fromEntries(JSON.parse(f.readFileSync('%s/pagina/pecas/indice.json')).map(q=>[q.id,q])),m=JSON.parse(f.readFileSync(0));console.log(JSON.stringify({c:m.chaos.map(o=>C.filete(o.pts,o.red?1:0,true)),w:C.muros(m).flatMap(w=>C.trocos(I,m,w).map(t=>t.fecha?[...t.pts,t.pts[0]]:t.pts)),p:m.pecas.map(o=>C.contorno(I,o))}))" % (A, A)
G = json.loads(subprocess.run(['node', '-e', J], input=js(M), capture_output=True, text=True, check=True).stdout)
P = [p for c in G['c'] for p in c]; x0, x1 = math.floor(min(p[0] for p in P) / 5) * 5 - 5, math.ceil(max(p[0] for p in P) / 5) * 5 + 5; y0, y1 = math.floor(min(p[1] for p in P) / 5) * 5 - 5, math.ceil(max(p[1] for p in P) / 5) * 5 + 5
E = 18; W = lambda p: ((p[0] - x0) * E + 60, (y1 - p[1]) * E + 20); im = Image.new('RGB', (int((x1 - x0) * E) + 80, int((y1 - y0) * E) + 70), '#ffffff'); d = ImageDraw.Draw(im)
fp = next(q for q in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf') if os.path.exists(q)); F, f2 = ImageFont.truetype(fp, 20), ImageFont.truetype(fp, 12)
for c, o in zip(G['c'], M['chaos']): d.polygon([W(p) for p in c], fill=o['cor'], outline='#8a8296')
for x in range(x0, x1 + 1, 5): d.line([W((x, y0)), W((x, y1))], fill='#00000055' if 0 else ('#9a94a8' if x % 10 == 0 else '#dcd8e4')); x % 10 == 0 and d.text((W((x, y0))[0], W((x, y0))[1] + 8), f'x {x}', F and '#2b1233', F, anchor='ma')
for y in range(y0, y1 + 1, 5): d.line([W((x0, y)), W((x1, y))], fill='#9a94a8' if y % 10 == 0 else '#dcd8e4'); y % 10 == 0 and d.text((54, W((0, y))[1]), f'y {y}', '#2b1233', F, anchor='rm')
for w in G['w']: d.line([W(p) for p in w], fill='#4a35a0', width=9, joint='curve')
K = {'esconde': '#2f9e44', 'porta': '#e23b34', 'parede': '#e23b34', 'enfeite': '#8a8296'}
for p, o in zip(G['p'], M['pecas']):
    c = D[o['p']]['classe']
    if c != 'boneco': d.polygon([W(q) for q in p], fill=K.get(c, '#f08c00'), outline='#2b1233')
for p, o in zip(G['p'], M['pecas']):
    if D[o['p']]['classe'] == 'boneco': continue
    q = W((o['x'], o['y'])); d.text(q, o['p'], '#111111', f2, anchor='mm', stroke_width=2, stroke_fill='#ffffff')
R = []
for t, z in (('Roupa', (21, -5, 42, 22)), ('Vinhos, queijos e café', (27, 25, 47, 48))):
    a, b = W((z[0], z[3])), W((z[2], z[1])); q = im.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1]))); q = q.resize((q.width * 2, q.height * 2), Image.LANCZOS); R.append((t, q))
o = Image.new('RGB', (sum(q.width for _, q in R) + 60, max(q.height for _, q in R) + 70), '#ffffff'); d = ImageDraw.Draw(o); x = 20
for t, q in R: d.text((x, 14), t, '#2b1233', ImageFont.truetype(fp, 30)); o.paste(q, (x, 60)); x += q.width + 20
o.save(S + '/exemplo-roupa-e-vinhos.png'); print(o.size)
