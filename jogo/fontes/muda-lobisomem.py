# Transição do lobisomem para o Pseudo: para cada ponto de um modelo, o sítio e a cor que lhe correspondem no outro. Gera muda.js. Uso: PARTES=1 ao gerar lobis.js e lobo.js; depois python3 muda-lobisomem.py lobis.js lobo.js muda.js
import sys,json,base64,numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
def le(f):
    s=open(f).read(); E=json.loads(s[s.index('{'):s.rindex('}')+1]); g=lambda k,t:np.frombuffer(base64.b64decode(E[k]),t); D=dict(v=g('p','<i2').reshape(-1,3)/200.,n=g('n','i1').reshape(-1,4)[:,:3]/127.,c=g('c','u1').reshape(-1,4)[:,:3].astype(float),i=g('i','<u2').reshape(-1,3).astype(int),nomes=[o[0] for o in E['ossos']],o=np.array([o[2:5] for o in E['ossos']],float),ab=E.get('aberta',0))
    J=g('j','u1').reshape(-1,4); W=g('w','u1').reshape(-1,4)/255.; B=np.zeros((len(J),len(D['o']))); [np.add.at(B,(np.arange(len(J)),J[:,k]),W[:,k]) for k in range(4)]; D['w']=B; D['part']=np.load(f+'.npz')['part']; assert len(D['part'])==len(J); return D
F,G=le(sys.argv[1]),le(sys.argv[2]); G['w'][:]=G['w']; ordem=[G['nomes'].index(n) for n in F['nomes']]; G['w']=G['w'][:,ordem]; G['o']=G['o'][ordem]; ib=F['nomes'].index('boca')
def roda(v,a): c,s=np.cos(a),np.sin(a); return np.c_[v[:,0],v[:,1]*c-v[:,2]*s,v[:,1]*s+v[:,2]*c]
bo=F['o'][ib]; wb=F['w'][:,ib:ib+1]; F['f']=F['v']*(1-wb)+(roda(F['v']-bo,-F['ab'])+bo)*wb; G['f']=G['v'] # com a boca fechada
G['w'][:,F['nomes'].index('cabeca')]+=G['w'][:,ib]; G['w'][:,ib]=0; wF=F['w'].copy(); wF[:,F['nomes'].index('cabeca')]+=wF[:,ib]; wF[:,ib]=0
F['g']=F['f']+wF@(G['o']-F['o']); G['g']=G['f']; dG=G['w']@(F['o']-G['o']) # tudo nas medidas do Pseudo
def cat(p,D):
    if p[:6]=='garraP': return 'gp'
    if p[:5]=='garra': return 'gm'+('p' if p==('garra3' if D is F else 'garra4') else '')
    if p in('calcas','cos','perneira','bolas','bolasp','laco'): return 'calcas' if p!='laco' else 'laco'
    return {'orelhaEs':'oe','orelhaDi':'od','olho':'olho','iris':'olho','pupila':'olho','brilho':'olho','palp':'palp','sobr':'sobr','nariz':'nariz'}.get(p,'corpo' if p=='corpo' else 'solto')
for D in (F,G): D['cat']=np.array([cat(p,D) for p in D['part']])
def liga(A,B):
    alvo=np.zeros_like(A['g']); cor=np.zeros_like(A['c']); wA=wF if A is F else A['w']; wB=wF if B is F else B['w']
    for k in set(A['cat']):
        for L in (-1,1):
            a=np.where((A['cat']==k)&((A['g'][:,0]>=0)==(L>0)))[0]; kk='corpo' if k=='solto' or not (B['cat']==k).any() else k; b=np.where((B['cat']==kk)&(((B['g'][:,0]>=0)==(L>0))|(kk=='corpo')))[0]
            if not len(a) or not len(b): continue
            pa,pb=A['g'][a],B['g'][b]
            if kk!='corpo' and k[:1]!='g': f=lambda q:(q-q.min(0))/(np.ptp(q,0)+1e-6)*20; pa,pb=f(pa),f(pb)
            e=22. if kk in('corpo','gm','gp') else 0; X=lambda q,n,w:np.c_[q,n*(5 if kk!='corpo' or k!='solto' else 0),w*e]; _,j=cKDTree(X(pb,B['n'][b],wB[b])).query(X(pa,A['n'][a],wA[a])); alvo[a]=B['g'][b][j]; cor[a]=B['c'][b][j]
    for L in (-1,1): # os olhos encolhem para dentro das pálpebras fechadas, para não as furarem
        o=(A['cat']=='olho')&((A['g'][:,0]>=0)==(L>0)); c=[(D['g'][(D['cat']=='palp')&((D['g'][:,0]>=0)==(L>0))]).mean(0) for D in (A,B)]; alvo[o]=c[1]+(A['g'][o]-c[0])*.35-(0,0,1); cor[o]=A['c'][o]
    d=alvo-A['g']; n=len(d); _,q=np.unique(np.round(A['v']*200).astype(int),axis=0,return_inverse=True); q=q.ravel(); m=q.max()+1; t=q[A['i']]; I=np.r_[t[:,0],t[:,1],t[:,2]]; J=np.r_[t[:,1],t[:,2],t[:,0]]; M=coo_matrix((np.ones(2*len(I)),(np.r_[I,J],np.r_[J,I])),(m,m)).tocsr(); M.data[:]=1; gr=np.maximum(np.asarray(M.sum(1)).ravel(),1)[:,None]
    N=np.bincount(q,minlength=m)[:,None]; md=lambda z:np.stack([np.bincount(q,z[:,k],m) for k in range(3)],1)/N; D,C=md(d),md(cor)
    for _ in range(10): D=D*.35+.65*(M@D)/gr
    for _ in range(3): C=C*.5+.5*(M@C)/gr
    return D[q],C[q]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fase(p,w): # a onda: rabo e pés, pernas, tronco, braços até às garras e, por fim, a cara
    n=F['nomes']; s=lambda *k:w[:,[n.index(x) for x in k]].sum(1); br=s(*[x+l for l in 'DE' for x in('braco','ante','mao','dedos')]); ra=s('rabo1','rabo2','rabo3'); ca=s(*[x for x in n if x in('cabeca','boca') or x[:-1] in('orelha','sob','palp')]); x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]
    f=.02+.30*np.clip(y/48,0,1)+.2*np.clip((y-48)/24,0,1); f=f*(1-br)+br*(.46+.26*np.clip((x-14)/62,0,1)); f=f*(1-ra)+ra*(.26-.26*np.clip(-z/42,0,1)); return f*(1-ca)+ca*(.58+.42*np.clip((z*.75-(y-92)*.25+24)/46,0,1))
dF,cF=liga(F,G); dG_,cG=liga(G,F); fF=fase(F['g']+dF,wF); fG=fase(G['g'],G['w'])
dF=dF*(1-wb)+roda(dF,F['ab'])*wb # a peça do queixo está esculpida aberta
b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).round().astype(t).tobytes()).decode()
open(sys.argv[3],'w').write('// Lobisomem e Pseudo, ponto a ponto: d = quanto anda cada ponto para chegar ao outro modelo, c = cor no outro e a vez dele na onda (gerada por fontes/muda-lobisomem.py)\nconst MUDA = '+json.dumps({k:dict(d=b(np.clip(d*6,-127,127),'i1'),c=b(np.c_[np.clip(c,0,255),np.clip(f,0,1)*255],'u1')) for k,d,c,f in(('lobis',dF,cF,fF),('lobo',dG_,cG,fG))})+';\n')
print('anda',np.percentile(np.linalg.norm(dF,axis=1),[50,90,99,100]).round(1),np.percentile(np.linalg.norm(dG_,axis=1),[50,90,99,100]).round(1))
