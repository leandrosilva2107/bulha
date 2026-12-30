# Grava no repositório o que mudou na pasta de trabalho do projeto (/mnt/project-files). Só serve às conversas do projeto no Claude;
# quem trabalha diretamente no repositório usa git normalmente.
#   python3 ferramentas/grava.py --ver                          mostra o que mudou, sem gravar
#   python3 ferramentas/grava.py "O que mudou e porquê" [caminhos]   grava e envia (sem caminhos: tudo o que mudou)
#   python3 ferramentas/grava.py --traz [caminhos]               leva para a pasta o que foi mudado só no repositório
import os,sys,json,hashlib,subprocess,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; S=os.environ.get('BULHA_PASTA','/mnt/project-files')+'/'; REG=R+'ferramentas/pasta.json'
FORA=re.compile(r'__pycache__|\.pyc$|^jogo/ideias/|^mapas/editor/publicar/|^jogo/animacoes/[^/]+/[^/]*\.html$')
def fica(p): return not FORA.search(p) and (not p.startswith('jogo/imagens/') or 'jorge' in p or p.startswith(('jogo/imagens/estilo/','jogo/imagens/retratos/')))
# os caminhos da pasta do projeto passam a relativos no repositório, para correr em qualquer computador
MARCA={'.js':"const RAIZ=require('path').resolve(__dirname,'%s')+'/';\n",'.py':"import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'%s'))+'/'\n"}; PW="'/opt/node22/lib/node_modules/playwright'"
def poe(p,b):
    e=os.path.splitext(p)[1]
    if e not in MARCA or not p.startswith('mapas/') and '/ferramentas/' not in p: return b
    t=b.decode().replace(PW,"'playwright'"); n=re.sub(r"(['`])/mnt/project-files/",r"RAIZ+\1",t)
    return ((MARCA[e]%os.path.relpath('.',os.path.dirname(p)) if n!=t else '')+n).encode()
def tira(p,b):
    e=os.path.splitext(p)[1]
    if e not in MARCA or not p.startswith('mapas/') and '/ferramentas/' not in p: return b
    t=b.decode().replace("'playwright'",PW); m=MARCA[e]%os.path.relpath('.',os.path.dirname(p))
    return (re.sub(r"RAIZ\+(['`])",r"\1/mnt/project-files/",t[len(m):]) if t.startswith(m) else t).encode()
h=lambda b:hashlib.sha1(b).hexdigest()
le=lambda f:open(f,'rb').read()
def escreve(f,b): os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'wb').write(b)
def git(*a): return subprocess.run(['git','-C',R,*a],check=True,capture_output=True,text=True).stdout
def pasta():
    o={}
    for raiz in ('jogo','mapas'):
        for r,ds,fs in os.walk(S+raiz):
            q=os.path.relpath(r,S)+'/'; ds[:]=[d for d in ds if not FORA.search(q+d+'/')]
            for f in fs:
                if fica(q+f): s=os.stat(S+q+f); o[q+f]=[s.st_size,s.st_mtime_ns//10**6]
    return o
def main(a):
    if '--ver' not in a: git('pull','-q','--rebase','--autostash','origin','main')
    reg=json.load(open(REG)); P=pasta(); novo=[];so_repo=[];choque=[]
    for p in sorted(set(P)|set(reg)):
        g=reg.get(p); q=R+p; repo=h(le(q)) if os.path.exists(q) else None; mudou_repo=repo!=(g and g['repo'])
        if p in P and g and P[p]==g['pasta']: mudou=False
        elif p in P: b=poe(p,le(S+p)); mudou=h(b)!=(g and g['repo']); mudou=mudou and h(b)!=repo
        else: mudou=g is not None and repo is not None
        if mudou and mudou_repo: choque.append(p)
        elif mudou: novo.append(p)
        elif mudou_repo and not(p in P and h(poe(p,le(S+p)))==repo): so_repo.append(p)
    for t,l in (('Mudou na pasta',novo),('Mudou só no repositório (usar --traz)',so_repo),('MUDOU NOS DOIS, juntar à mão',choque)):
        if l: print(t+':',*l,sep='\n  ')
    if '--ver' in a: return
    traz='--traz' in a; a=[x for x in a if x!='--traz']; msg=None if traz else a.pop(0); dentro=lambda p:not a or any(p==x.rstrip('/') or p.startswith(x.rstrip('/')+'/') for x in a)
    lista=[p for p in (so_repo if traz else novo) if dentro(p)]
    if not traz and any(dentro(p) for p in choque): sys.exit('Parei: há ficheiros mudados dos dois lados.')
    for p in lista:
        if traz:
            if os.path.exists(R+p): escreve(S+p,tira(p,le(R+p)))
            else: print('apagado no repositório, fica na pasta:',p); continue
        elif p in P: escreve(R+p,poe(p,le(S+p)))
        else: os.remove(R+p); reg.pop(p); continue
        s=os.stat(S+p); reg[p]={'pasta':[s.st_size,s.st_mtime_ns//10**6],'repo':h(le(R+p))}
    json.dump(reg,open(REG,'w'),ensure_ascii=False,indent=0,sort_keys=True)
    git('add','-A','--','ferramentas/pasta.json','docs','AGENTS.md','README.md',*([] if traz else lista))
    if not git('diff','--cached','--name-only').strip(): print('Nada para gravar.'); return
    git('commit','-q','-m',msg or 'Leva para a pasta do projeto o que mudou no repositório'); git('pull','-q','--rebase','--autostash','origin','main'); git('push','-q','origin','HEAD:main'); print('Gravado:',git('log','-1','--format=%h %s').strip())
if __name__=='__main__': main(sys.argv[1:] or ['--ver'])
