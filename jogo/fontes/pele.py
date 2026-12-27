# Motor das esculturas contínuas: junta volumes (músculos, roupa) num corpo só, faz crescer madeixas de pelo e reparte os pesos dos ossos pela vizinhança. Usado por lobisomem2-esculpe.py e lobo2-esculpe.py
import sys,os
from esculpe import *
E=sys.modules["esculpe"]
VOL=[];CX={};EXTRA=dict(fura=None,pinta=None,longe=(),lim=((-92,-1.5,-60),(92,125,34)),fino=None,capa=(),folga=None,forro='#2b2436',peso=None) # quem esculpe preenche isto
CAM=[None] # camada a esculpir: None = tudo junto; 'pele' ou 'roupa' quando a roupa é uma peça à parte, com corte e folga (EXTRA capa e folga)
COR=('#35607e','#8fb9cf')
def tile(s,p): return np.tile(hx(s),(len(p),1))
def cad(p,P,k=1.5):
    d=cone(p,P[0][:3],P[1][:3],P[0][3],P[1][3])
    for a,b in zip(P[1:],P[2:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),k)
    return d
def prepara(): # chamar depois de escolher os ossos
    global NO,NB,TROCA; NO=E.NO; NB=len(E.OSSOS); TROCA=A([NO.get(n[:-1]+{'E':'D','D':'E'}.get(n[-1],n[-1]),i) for i,(n,_,_) in enumerate(E.OSSOS)])
w1=lambda n:(lambda p:W(p,**{n:1}))
def tubo(p,a,b,ra,rb,sy=1.): # focinho: tubo mais largo do que alto
    q=p.copy(); m=(a[1]+b[1])/2; q[...,1]=m+(q[...,1]-m)*sy; f=lambda c:(c[0],m+(c[1]-m)*sy,c[2]); return cone(q,f(a),f(b),ra,rb)/max(1,sy**.5)
# ---------- madeixas ----------
MX=[] # base, direção, normal (para fora), comprimento, largura, grossura, curva, cor da raiz, cor da ponta, onde muda
rng=np.random.default_rng(7)
def un(v): v=A(v,float); return v/(np.linalg.norm(v)+1e-9)
def mad(a,u,n,l,w,g=None,c=0.,c0=COR[0],c1=COR[1],m=.58,osso=None):
    u=un(u); n=A(n,float); n=un(n-u*(n@u)); MX.append(dict(a=A(a,float),u=u,n=n,v=np.cross(u,n),l=l,w=w,g=g or w*.5,c=c,c0=hx(c0),c1=hx(c1),m=m,osso=osso))
def anel(cx,cy,cz,rx,rz,angs,desce,abre_,l,w,**k): # fiada à volta de um eixo vertical; ângulo 0 = frente
    for i,a in enumerate(angs):
        j=rng.uniform(-1,1); s,c=np.sin(a),np.cos(a); n=un((s*rz,0,c*rx)); L=l(a) if callable(l) else l; ww=w(a) if callable(w) else w; mad((cx+s*rx,cy,cz+c*rz),n*abre_+A((s*.0+j*.06,-desce,0)),n+A((0,.5,0)),L*(1+.12*j),ww*(1+.08*j),c=L*.10,**k)
def largura(s): return np.minimum(1,.62+1.5*s)*np.maximum(0,1-s**1.9)**.85+.05
def dMad(m,p): # distância aproximada a uma madeixa: folha com aresta ao meio
    q=p-m['a']; u=q@m['u']/m['l']; s=np.clip(u,0,1); e=np.maximum(np.maximum(-u-.12,u-1),0)*m['l']; f=largura(s); w=m['w']*f; g=m['g']*f; x=np.abs(q@m['v'])/w; y=np.abs(q@m['n']-m['c']*s*s)/g; k=(x**1.55+y**1.55)**(1/1.55); d=(k-1)*np.minimum(w,g); return np.where(e>0,np.sqrt(np.maximum(d,0)**2+e*e),d),s,x
def pesosOsso(p,i): # pesos do volume i, dos dois lados
    f,pw,c,k,s=VOL[i]
    if not s: return pw(p)
    w=pw(ab(p)); e=X(p)<0; w[e]=w[e][:,TROCA]; return w
def bloco(p,extra=None,margem=5.):
    """distância ao corpo num punhado de pontos vizinhos; com extra=True devolve também pesos e cor"""
    lo,hi=p.min(0),p.max(0); q=ab(p); ql,qh=q.min(0),q.max(0); d=np.full(len(p),30.); R=[]
    cam=CAM[0]
    for i,(f,pw,c,k,s) in enumerate(VOL):
        if cam and (f.__name__ in EXTRA['capa'])!=(cam=='roupa'): continue
        b=A(CX[f.__name__],float); a_,b_=(ql,qh) if s else (lo,hi)
        if (a_>b[3:]+margem).any() or (b_<b[:3]-margem).any(): continue
        e=f(q if s else p); d=smin(d,e,k) if k else np.minimum(d,e)
        if extra: R.append((e,('v',i),None,None))
    if EXTRA['fura']: d=EXTRA['fura'](p,d,lo,hi)
    for m in (MX if cam!='pele' else ()):
        if (lo>m['hi']+margem).any() or (hi<m['lo']-margem).any(): continue
        e,s,x=dMad(m,p); d=smin(d,e,.7)
        if extra: R.append((e,('m',m),s,x))
    if cam=='roupa': # a roupa abre-se à volta do corpo, com uma folga nas bainhas
        dp=dPele(p); d=smax(d,EXTRA['folga'](p)-dp,.35)
    if not extra: return d
    if not R: return d,np.tile(W(p[:1],peito=1),(len(p),1)),np.tile(hx(COR[0]),(len(p),1))
    wt=np.zeros((len(p),NB));co=np.zeros((len(p),3));st=np.zeros(len(p)); mi=np.min([r[0] for r in R],0)
    for e,(t,o),s,x in R:
        a=np.exp(-(e-mi)/1.5); b=np.exp(-(e-mi)/.22)
        if t=='v': w=pesosOsso(p,o); c=VOL[o][2](q if VOL[o][4] else p)
        else: w=np.tile(o['pw'],(len(p),1)); g=ss(-.07,.07,s-o['m']-.13*(1-np.minimum(x,1.4)*1.5)*1); c=o['c0']*(1-.22*ss(.25,0,s))[:,None]*(1-g[:,None])+o['c1']*g[:,None]
        wt+=w*a[:,None]; co+=c*b[:,None]; st+=b
    co=co/st[:,None]
    if EXTRA['pinta']: co=EXTRA['pinta'](p,co,lo,hi)
    if cam=='roupa': k=ss(.45,.1,dp-np.maximum(EXTRA['folga'](p),0))[:,None]*(EXTRA['folga'](p)>0)[:,None]; co=co*(1-k)+hx(EXTRA['forro'])*k # forro
    wt=wt/wt.sum(1,keepdims=True)
    if EXTRA['peso'] and cam!='roupa': wt=EXTRA['peso'](p,wt)
    return d,wt,co
def dPele(p):
    a=CAM[0]; CAM[0]='pele'
    try: return bloco(p)
    finally: CAM[0]=a
def dPeleB(p):
    a=CAM[0]; CAM[0]='pele'
    try: return porBlocos(p)
    finally: CAM[0]=a
def dRoupa(p):
    a=CAM[0]; CAM[0]='roupa'
    try: return porBlocos(p)
    finally: CAM[0]=a
def porBlocos(p,extra=None,t=9.):
    p=np.asarray(p,float); s=p.shape[:-1]; p=p.reshape(-1,3); k=np.floor(p/t).astype(int); _,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.ravel(); o=np.argsort(inv,kind='stable'); c=np.flatnonzero(np.diff(inv[o]))+1; d=np.zeros(len(p)); w=np.zeros((len(p),NB)) if extra else None; co=np.zeros((len(p),3)) if extra else None
    for ix in np.split(o,c):
        if extra: d[ix],w[ix],co[ix]=bloco(p[ix],True)
        else: d[ix]=bloco(p[ix])
    return (d,w,co) if extra else d.reshape(s)
corpo=lambda p:porBlocos(p)
def prende(): # cada madeixa segue os ossos de onde nasce
    for m in MX:
        P=A([m['a'],m['a']+m['u']*m['l']+m['n']*m['c']]); m['lo']=P.min(0)-m['w']-.5; m['hi']=P.max(0)+m['w']+.5
        if m['osso']: m['pw']=W(m['a'][None],**{m['osso']:1})[0]; continue
        p=m['a'][None]; D=[]; q=ab(p)
        for i,(f,pw,c,k,s) in enumerate(VOL):
            if f.__name__ not in EXTRA['longe']: D.append((f(q if s else p)[0],i))
        D.sort(); m['pw']=pesosOsso(p,D[0][1])[0]
def fatia(a): # um pedaço da grelha
    o,n,h=a; g=np.stack(np.meshgrid(*[o[k]+np.arange(n)*h for k in range(3)],indexing='ij'),-1).reshape(-1,3); c=g.mean(0); r=n*h*.87
    d=bloco(c[None],margem=r+3)[0]
    if d>r+2.: return None
    return bloco(g).reshape(n,n,n).astype(np.float32)
def esculpe(h=.5,n=16,faces=27000,cam=None):
    CAM[0]=cam
    try: return esculpe_(h,n,faces)
    finally: CAM[0]=None
def esculpe_(h,n,faces):
    lo,hi=map(A,EXTRA['lim']); nb=np.ceil((hi-lo)/(h*n)).astype(int); G=np.full(nb*n,3.,np.float32); I=[(i,j,k) for i in range(nb[0]) for j in range(nb[1]) for k in range(nb[2])]
    with ProcessPoolExecutor(4) as ex:
        for (i,j,k),b in zip(I,ex.map(fatia,[(lo+A(t)*n*h,n,h) for t in I],chunksize=64)):
            if b is not None: G[i*n:i*n+n,j*n:j*n+n,k*n:k*n+n]=b
    v,t,_,_=marching_cubes(G,0,spacing=(h,)*3); v=v+lo; import pymeshlab as ml
    if CAM[0]: # o que fica escondido por baixo da outra camada não faz falta
        e=dRoupa(v) if CAM[0]=='pele' else dPeleB(v); k=(e>(-1.5 if CAM[0]=='pele' else -.9)); t=t[k[t].any(1)]; u,t=np.unique(t,return_inverse=True); v=v[u]; t=t.reshape(-1,3)
    # fica só a peça grande (sem bocados soltos)
    q=np.ones(len(v))+EXTRA['fino'](v) # mais detalhe na cara e nas mãos
    m=ml.MeshSet(); m.add_mesh(ml.Mesh(v.astype(float),t.astype(np.int32),v_scalar_array=q)); m.meshing_remove_connected_component_by_face_number(mincomponentsize=2000)
    m.meshing_decimation_quadric_edge_collapse(targetfacenum=faces,qualitythr=.35,preservenormal=True,qualityweight=True,optimalplacement=True); c=m.current_mesh(); v,t=c.vertex_matrix(),c.face_matrix()
    ok=np.isfinite(v).all(1)&(v>A(EXTRA['lim'][0])-1).all(1)&(v<A(EXTRA['lim'][1])+1).all(1); t=t[ok[t].all(1)]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]; u,t=np.unique(t,return_inverse=True); v=v[u]; t=t.reshape(-1,3); print('fora',(~ok).sum())
    e=.25; f=corpo; gr=lambda v:np.stack([f(v+A(o)*e)-f(v-A(o)*e) for o in np.eye(3)],-1)/(2*e); g=gr(v); s=f(v)[:,None]*g/((g*g).sum(1,keepdims=True)+1e-6); s=np.clip(s,-.25,.25); mau=~np.isfinite(s).all(1); s[mau]=0; g[~np.isfinite(g).all(1)]=(0,1,0); v=v-s; print('sem direção',mau.sum())
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); 
    if (fn*g[t].sum(1)).sum()<0: t=t[:,::-1]; fn=-fn
    vn=np.zeros_like(v); [np.add.at(vn,t[:,k],fn) for k in range(3)]; vn/=ln(vn)[:,None]+1e-9; g=gr(v); g/=ln(g)[:,None]+1e-9; bad=(g*vn).sum(1)<.35; bad|=~np.isfinite(g).all(1); g[bad]=vn[bad]; g=g*.65+vn*.35; g/=ln(g)[:,None]
    _,w,co=porBlocos(v,True); print('corpo',len(v),len(t)); return v,g,t,co,w
def reduz(v,t,n):
    import pymeshlab as ml
    m=ml.MeshSet(); m.add_mesh(ml.Mesh(v.astype(float),t.astype(np.int32))); m.meshing_merge_close_vertices(threshold=ml.PureValue(.02)); m.meshing_remove_duplicate_faces(); m.meshing_remove_null_faces()
    m.meshing_decimation_quadric_edge_collapse(targetfacenum=int(n),qualitythr=.4,preservenormal=True,optimalplacement=True); c=m.current_mesh(); return c.vertex_matrix(),c.face_matrix()
def grava(fich,const,quem,mais,capn,faces=27000,h=.5):
    E.reduz=reduz
    K=E.PARTES # as peças primeiro: em processos novos, antes de o pymeshlab ser usado neste
    with ProcessPoolExecutor(4) as ex: R=dict(ex.map(E.faz,list(K)))
    K['corpo']=pt(corpo,COR[0],'peito',10); CC=[esculpe(h,16,faces)] if not EXTRA['capa'] else [esculpe(h,16,int(faces*.27),'pele'),esculpe(h,16,int(faces*.73),'roupa')]
    R['corpo']=[(C[0],C[1],C[2],C[3],C[4],0,1) for C in CC]; ordem=list(capn)+[k for k in K if k not in capn]
    L=[(k,x) for k in ordem for x in R[k]]
    with ProcessPoolExecutor(4) as ex:
        ao=[]
        for _,x in L: ao.append([ex.submit(E.sombra,(a,b)) for a,b in zip(np.array_split(x[0],max(1,len(x[0])//1500)),np.array_split(x[1],max(1,len(x[0])//1500)))])
        ao=[np.concatenate([f.result() for f in a]) for a in ao]
    V=[];N=[];T=[];Co=[];I=[];Wt=[];n0=0
    for (nm,(v,n,t,c,w,g,l)),o in zip(L,ao):
        if nm in E.SEMAO: o=o*0
        o=np.nan_to_num(o)
        n=np.nan_to_num(n);c=np.nan_to_num(c);w=np.nan_to_num(w)+1e-9;v=np.nan_to_num(v);V.append(v);N.append(np.c_[n*127,np.full(len(v),l*100)]);T.append(t+n0);n0+=len(v); ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=ww.sum(1,keepdims=True); q=np.round(ww*255); q[:,0]+=255-q.sum(1); I.append(ix);Wt.append(q); Co.append(np.c_[c,np.full(len(v),g*255),(1-np.clip(o,0,1))*255])
    if os.environ.get('PARTES'): np.savez(fich+'.npz',v=np.concatenate(V),n=np.concatenate(N)[:,:3]/127.,part=np.concatenate([np.full(len(x[0]),k) for k,x in L]))
    V=np.concatenate(V);Cc=np.concatenate(Co); assert len(V)<65536; b=lambda a,t:base64.b64encode(np.ascontiguousarray(np.concatenate(a) if isinstance(a,list) else a).round().astype(t).tobytes()).decode(); cap=[0,sum(len(x[0]) for k,x in L if k in capn)]
    D=dict(ossos=[[n,-1 if q is None else NO[q],*map(float,c)] for n,q,c in E.OSSOS],cap=cap,**mais,p=b(V*200,'<i2'),n=b(N,'i1'),c=b(np.clip(Cc[:,:4],0,255),'u1'),o=b(Cc[:,4],'u1'),j=b(I,'u1'),w=b(Wt,'u1'),i=b(T,'<u2'))
    open(fich,'w').write('// Escultura 3D '+quem+'\nconst '+const+' = '+json.dumps(D)+';\n'); print('verts',len(V),'tris',sum(len(t) for t in T),{k:sum(len(x[2]) for x in R[k]) for k in ordem})
