# O que o Pseudo e o lobisomem têm em comum no método novo: ossos dos dedos, madeixas de pelo como camada de uma peça (com a ponta de outra cor, em corte limpo) e gravação com o nome das peças (para muda-lobisomem.py)
import importlib,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ZB=importlib.import_module("zebob2-esculpe")
from importlib import import_module
def prepara(L2,novos,muda={}): # L2: o script antigo da personagem, de onde vêm os volumes e as madeixas
    E=sys.modules["esculpe"]; Q=L2.Q; E.OSSOS=[(n,q,muda.get(n,c)) for n,q,c in E.OSSOS]
    for l,s in (('D',-1),('E',1)): E.OSSOS+=[(n+l,q+l,(c[0]*s,c[1],c[2])) for n,q,c in novos]
    E.NO={n:i for i,(n,_,_) in enumerate(E.OSSOS)}
    for k in ('OSSOS','NO'): setattr(ZB,k,getattr(E,k))
    ZB.TROCA=[E.NO.get(n[:-1]+{'E':'D','D':'E'}.get(n[-1],n[-1]),i) for i,(n,_,_) in enumerate(E.OSSOS)]; Q.prepara(); Q.prende(); L2.NO_=E.NO
    return Q.MX
def dono(m): return ZB.OSSOS[int(np.argmax(m['pw']))][0]
def juntaMad(p,L,extra=False): # madeixas todas juntas, cada uma só onde está
    d=np.full(p.shape[:-1],40.); i_=np.full(p.shape[:-1],-1); s_=np.zeros(p.shape[:-1]); x_=np.zeros(p.shape[:-1])
    for i,m in enumerate(L):
        c=m['a']+m['u']*m['l']*.45; R=m['l']*.62+m['w']; r=ZB.ln(p-c)-R; k=r<2.5
        if k.any():
            import pele as Q
            e,s,x=Q.dMad(m,p[k]); a=d[k]; u=e<a; a=np.where(u,e,a); d[k]=a; b=i_[k]; b[u]=i; i_[k]=b; b=s_[k]; b[u]=s[u]; s_[k]=b; b=x_[k]; b[u]=x[u]; x_[k]=b
        d=np.where(k,d,np.minimum(d,np.maximum(r,2.5)))
    return (d,i_,s_,x_) if extra else d
def corM(L,qual,base): # cor da raiz (c0) ou da ponta (c1) da madeixa mais próxima
    C=np.array([m[qual] for m in L]); MM=np.array([m['m'] for m in L])
    def f(p):
        d,i,s,x=juntaMad(p,L,True); c=C[np.maximum(i,0)]; c=np.where((i<0)[:,None],base(p),c)
        if qual=='c0': k=ZB.ss(.05,.5,s)[:,None]*.8; C1=np.array([m['c1'] for m in L])[np.maximum(i,0)]; g=(ZB.ss(-.10,.09,s-MM[np.maximum(i,0)]-.10*(1-np.minimum(x,1.4)*1.5))*(i>=0))[:,None]; return (1-g)* (base(p)*(1-k)+c*k)*(1-.14*ZB.ss(.35,0,s)*(i>=0))[:,None]+g*C1 # a raiz tem a cor de onde nasce e a ponta é clara
        return c+(255-c)*(ZB.ss(.7,1.,s)*.25)[:,None]
    return f
def pontas(L,rec=.0): # camada só de pintura: a ponta clara de cada madeixa, com o recorte em V
    M=np.array([m['m'] for m in L]); LL=np.array([m['l'] for m in L])
    def f(p):
        d,i,s,x=juntaMad(p,L,True); k=np.maximum(i,0); e=(M[k]+rec+.13*(1-np.minimum(x,1.4)*1.5)-s)*LL[k]*.6; return np.where(i<0,9.,np.maximum(e,d-.35))
    return f
def pesoM(L,base,raio=1.): # cada madeixa segue o osso de onde nasce
    PW=np.array([m['pw'] for m in L])
    def f(p):
        d,i,s,x=juntaMad(p,L,True); w=base(p); k=(i>=0)*ZB.ss(raio,.2,d)*ZB.ss(.0,.35,s); return w*(1-k)[:,None]+PW[np.maximum(i,0)]*k[:,None]
    return f
def menos(f,*outros): return lambda p:np.maximum.reduce([f(p)]+[-o(p) for o in outros]) # duas pinturas lado a lado
def so(f,*outros): return lambda p:np.maximum.reduce([f(p)]+[.3-o(p) for o in outros]) # pinta só fora das outras peças
def grava(sai,alvo,const,cap,quem,maos,mais={}):
    ZB.grava(sai,alvo,const,cap,quem,maos,mais)
