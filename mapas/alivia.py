# Alivia o jogo sem mudar o que se vê. Correr sempre que se voltar a gerar zona-*.json (mapas/passa-ao-jogo.js) ou uma escultura (fontes/*.py).
# python3 alivia.py pasta-do-jogo  (precisa de: pip install meshoptimizer numpy)
# Mapa: tira triângulos que não se notam à distância da câmara, junta uma malha ainda mais simples só para a sombra e guarda os índices em 16 bits.
# Personagens: junta duas listas de triângulos sobre os mesmos pontos: g (durante a partida) e s (sombra). Os menus usam a malha completa.
import sys,json,base64,numpy as np,meshoptimizer as mo
D=sys.argv[1].rstrip('/')+'/'
import ctypes as ct; from meshoptimizer._loader import lib
F=lib.meshopt_simplifyWithAttributes; Z_=ct.c_size_t; V_=ct.c_void_p; F.argtypes=[V_,V_,Z_,V_,Z_,Z_,V_,Z_,V_,Z_,V_,Z_,ct.c_float,ct.c_uint,V_]; F.restype=Z_ # o invólucro em Python engana-se nos argumentos
def simples(ix,P,A,w,erro,minimo):
    if len(ix)<60: return ix.astype(np.uint32)
    o=np.zeros(len(ix),np.uint32); I=np.ascontiguousarray(ix,np.uint32); P=np.ascontiguousarray(P,np.float32); A=np.ascontiguousarray(A,np.float32); w=np.array(w,np.float32); p=lambda a:a.ctypes.data
    n=F(p(o),p(I),len(I),p(P),len(P),12,p(A),A.shape[1]*4,p(w),len(w),None,int(len(I)*minimo)//3*3,erro,mo.SIMPLIFY_ERROR_ABSOLUTE,None); return o[:n].copy()
def sombra(ix,P,erro):
    if len(ix)<60: return ix.astype(np.uint32)
    o=np.zeros(len(ix),np.uint32); n=mo.simplify(o,ix.astype(np.uint32),P.astype(np.float32),target_index_count=int(len(ix)*.04)//3*3,target_error=erro,options=mo.SIMPLIFY_ERROR_ABSOLUTE); return o[:n].copy()
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def mapa(f):
    Z=json.load(open(f)); a=[0,0,0]; t=[0,0]
    for k,v in Z['var'].items():
        if 'so' in v: continue
        b=base64.b64decode(Z['bin'][k]); n=v['nv']; o=n*6+(2 if n%2 else 0); P=np.frombuffer(b,'<i2',n*3).reshape(-1,3); N=np.frombuffer(b,'i1',n*4,o).reshape(-1,4); C=np.frombuffer(b,'u1',n*4,o+n*4).reshape(-1,4); I=np.frombuffer(b,'<u4',v['op']+v['vd'],o+n*8)
        p=P/1000.; A=np.c_[N[:,:3]/127.,C[:,:3]/255.]; w=[.006]*3+[.13]*3
        op=simples(I[:v['op']],p,A,w,.0125,.12); vd=simples(I[v['op']:],p,A,w,.0125,.12); _,j=np.unique(I[:v['op']],return_index=True)
        # sombra: pontos na mesma posição contam como um só, para a malha poder fechar
        u,inv=np.unique(P,axis=0,return_inverse=True); inv=inv.ravel(); rep=np.zeros(len(u),np.int64); usados=np.unique(op); rep[:]=-1; rep[inv[usados]]=usados
        J=inv[op].reshape(-1,3); J=J[(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2])].ravel(); so=rep[sombra(J,u/1000.,.055)].astype(np.uint32)
        T=np.concatenate([op,vd,so]); usa,nv=np.unique(T,return_inverse=True); T=nv.ravel().astype('<u2'); m=len(usa); assert m<65536
        Z['bin'][k]=b64(P[usa].astype('<i2'))if False else base64.b64encode(P[usa].astype('<i2').tobytes()+(b'\0\0' if m%2 else b'')+N[usa].tobytes()+C[usa].tobytes()+T.tobytes()).decode()
        a[0]+=len(I)//3; a[1]+=(len(op)+len(vd))//3; a[2]+=len(so)//3; t[0]+=n; t[1]+=m; Z['var'][k]=dict(nv=m,op=len(op),vd=len(vd),so=len(so))
    json.dump(Z,open(f,'w'),ensure_ascii=False,separators=(',',':')); print(f.split('/')[-1],'triângulos',a[0],'->',a[1],'sombra',a[2],'pontos',t)
def boneco(f):
    s=open(f).read(); i=s.index('{'); j=s.rindex('}')+1; E=json.loads(s[i:j]); g=lambda k,t:np.frombuffer(base64.b64decode(E[k]),t); P=g('p','<i2').reshape(-1,3)/200.; N=g('n','i1').reshape(-1,4); C=g('c','u1').reshape(-1,4); W=g('w','u1').reshape(-1,4); Jn=g('j','u1').reshape(-1,4); I=g('i','<u2')
    no=len(E['ossos']); B=np.zeros((len(P),no)); [np.add.at(B,(np.arange(len(P)),Jn[:,k]),W[:,k]/255.) for k in range(4)]; O=np.array([o[2:5] for o in E['ossos']]); cen=B@O # muda com os ossos: quem dobra não se junta com quem não dobra
    A=np.c_[N[:,:3]/127.,C[:,:3]/255.,cen/50.]; fx=E.get('fixo',0); I0=I[:len(I)-fx]; L=np.concatenate([simples(I0,P,A,[.35]*3+[1.8]*3+[1.2]*3,.95,.25),I[len(I)-fx:].astype(np.uint32)]); S=sombra(I,P,2.2); E['g']=b64(L.astype('<u2')); E['s']=b64(S.astype('<u2')); open(f,'w').write(s[:i]+json.dumps(E)+s[j:]); print(f.split('/')[-1],len(I)//3,'->',len(L)//3,'sombra',len(S)//3)
mapa(D+'zona-mercado.json')
for k in ('obras','lobo','lobis','arvore','sombra'): boneco(D+k+'.js')
