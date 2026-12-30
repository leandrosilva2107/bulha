# Faz a pasta do jogo para o PC: abre com dois cliques em Jogar.html, sem internet nem servidor. python3 pasta-pc.py <destino>
import os,re,shutil,sys,urllib.request,json,hashlib
J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../jogo/');D=sys.argv[1]+'/Bulha';F=D+'/ficheiros/'
os.makedirs(F+'letras',exist_ok=True);h=open(J+'index.html').read()
u=re.search(r'<link href="(https://fonts\.googleapis[^"]+)" rel="stylesheet">',h);css=urllib.request.urlopen(urllib.request.Request(u[1].replace('&amp;','&'),headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'})).read().decode()
css=''.join(b for n,b in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})',css,re.S) if n in('latin','latin-ext'))
for l in set(re.findall(r'url\((https:[^)]+)\)',css)):
    n=hashlib.md5(l.encode()).hexdigest()[:10]+'.woff2';open(F+'letras/'+n,'wb').write(urllib.request.urlopen(l).read());css=css.replace(l,n)
open(F+'letras/letras.css','w').write(css)
h=h.replace(u[0],'<link href="letras/letras.css" rel="stylesheet">')
h=re.sub(r'<link[^>]+(preconnect)[^>]*>','',h)
js=re.findall(r'<script src="([^"]+)"',h)
for n in js+[n for n in os.listdir(J) if n.endswith(('.png','.jpg'))]: shutil.copyfile(J+n,F+n)
for n in os.listdir(J):
    if n.startswith('zona-') and n.endswith('.json'):
        open(F+n[:-2],'w').write('(window.ZONA_LOCAL??={})[%r]='%n[5:-5]+open(J+n).read()+';'); h=h.replace('<script src="zona.js">',f'<script src="{n[:-2]}"></script><script src="zona.js">')
z=open(F+'zona.js').read();a="fetch(`zona-${id}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })";assert z.count(a)==1
open(F+'zona.js','w').write(z.replace(a,"Promise.resolve(window.ZONA_LOCAL[id])"))
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="ficheiros/">',1)
open(D+'/Jogar.html','w').write(h)
open(D+'/LEIA-ME.txt','w',encoding='utf-8-sig',newline='\r\n').write(open(J+'../mapas/pasta-pc-leia-me.txt').read())
