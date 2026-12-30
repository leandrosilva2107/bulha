# Faz o editor num só ficheiro, que se abre com dois cliques e sem internet. python3 para-o-pc.py mapas.jsonl destino.html
# mapas.jsonl: a coleção `mapas` do artefacto (db_list com as_file), para levar os mapas que o Jorge já tem. Correr empacota.py antes.
import os,re,sys,json,base64,urllib.request
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'publicar/'); le=lambda f:open(P+f,encoding='utf-8').read(); h=le('index.html'); UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'}
abre=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read()
u=re.search(r'<link href="(https://fonts\.googleapis[^"]+)" rel="stylesheet">',h); css=''.join(b for n,b in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})',abre(u[1].replace('&amp;','&')).decode(),re.S) if n in('latin','latin-ext'))
for l in set(re.findall(r'url\((https:[^)]+)\)',css)): css=css.replace(l,'data:font/woff2;base64,'+base64.b64encode(abre(l)).decode())
h=h.replace(u[0],'<style>'+css+'</style>').replace('<title>Editor de mapas</title>','<title>Editor de mapas (PC)</title>')
def troca(s,a,b): assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
e=le('editor.js').replace('neste telemóvel','neste computador').replace('fetch(','lePC(')
e=troca(e,"let loja = { mapas: {}, atual: null }","let loja = MAPAS_PC")
e=troca(e,"dica('Aqui está o supermercado","0 && dica('Aqui está o supermercado")
e=troca(e,"h('button', { className: 'grd', txt: 'Copiar o mapa'","h('button', { className: 'grd', id: 'guardaPC', txt: 'Guardar num ficheiro', on: () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(mapa)], { type: 'application/json' })), download: mapa.nome.replace(/[\\\\/:*?\"<>|]/g, ' ') + '.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); fechaMenu(); dica('Guardado na pasta das transferências.'); } }), h('button', { className: 'grd', id: 'abrePC', txt: 'Abrir um ficheiro', on: () => { const f = h('input', { type: 'file', accept: '.json' }); f.addEventListener('change', async () => { try { const m = JSON.parse(await f.files[0].text()); if (!valido(m)) throw 0; cria(nomeLivre(m.nome || 'Mapa'), copia3(m)); } catch (e) { dica('Esse ficheiro não é um mapa do editor.'); } }); f.click(); } }), h('button', { className: 'grd', txt: 'Copiar o mapa'")
D={}
for r,_,fs in os.walk(P):
    for f in fs:
        n=os.path.relpath(os.path.join(r,f),P).replace(os.sep,'/')
        if n.endswith('.json') and not n.startswith('modelos/opcao'): D[n]=json.loads(le(n))
M={}
for l in open(sys.argv[1],encoding='utf-8'):
    m=json.loads(json.loads(l)['data']['json']); M[m['id']]=m
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
pre='const FICH_PC='+js(D)+';\nconst MAPAS_PC={mapas:'+js(M)+",atual:'supermercado-do-jogo'};\nconst lePC=async f=>({ok:f in FICH_PC,status:404,json:async()=>structuredClone(FICH_PC[f])});\n"
for n,c in (('three.min.js',le('three.min.js')),('colide.js',le('colide.js')),('importa.js',le('importa.js')),('editor.js',pre+e)): h=troca(h,f'<script src="{n}"></script>','<script>\n'+(c if n=='editor.js' else c.replace('</script','<\\/script'))+'\n</script>')
open(sys.argv[2],'w',encoding='utf-8').write(h); print(len(h)/1e6,'MB',[(m['nome'],m['m'],len(m['pecas'])) for m in M.values()])
