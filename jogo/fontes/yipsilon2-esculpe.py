# Escultura 3D do Yipsilon, refeita pelo método do Zé Bob (zebob2-esculpe.py): o corpo é uma só pele, dos ombros às pontas dos dedos e aos sapatos; por cima assentam o elmo, a capa de ombros e o lenço.
# Ossos, tamanhos e sítios da gema e dos olhos são os de sempre: os movimentos, o braço de borracha e a poça continuam a servir. O escudo é o mesmo de sombra-esculpe.py.
# Gerar: python3 yipsilon2-esculpe.py ../sombra.js 36000   (scikit-image, scipy, pymeshlab, libopengl0); depois correr só `boneco` de mapas/alivia.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ZB=importlib.import_module("zebob2-esculpe"); SO=importlib.import_module("sombra-esculpe"); BO=SO.E
DEDZ=((-8.8,0),(-.4,2.8),(7.8,.4))
ZB.junta_ossos(BO,[x for i,(z,l) in enumerate(DEDZ) for x in (('dedo%d'%(i+1),'dedos',(79.6,115.5,z*1.05)),('dedo%db'%(i+1),'dedo%d'%(i+1),(90,114.5,z*1.45)))]+[('polb','pol',(80,110.8,20.6)),('pon1','pe',(21,3,10))])
for k in ('OSSOS','NO'): setattr(ZB,k,getattr(BO,k))
globals().update({k:v for k,v in vars(ZB).items() if not k.startswith('__')})
TROCA=ZB.TROCA=[NO.get(n[:-1]+{'E':'D','D':'E'}.get(n[-1],n[-1]),i) for i,(n,_,_) in enumerate(OSSOS)]
from scipy.interpolate import PchipInterpolator
ZB.LIM=[(-108,109),(-2,168),(-46,50)]; ZB.ARE=(1.3,A([9,7,12]))
def perfil(xs,*Y_): # medidas que passam de umas para as outras sem quinas
    f=[PchipInterpolator(xs,y) for y in Y_]; return lambda y:[g(np.clip(y,xs[0],xs[-1])) for g in f]
CK,CO=.97,27.3
cab_=lambda f:(lambda p:f((p-A((0,CO,0)))/CK)*CK)      # o elmo desenha-se na escala dele
# ================= ELMO =================
PC=perfil([96,99,103,108,114,120,126,131,135,138],[2.6,4.8,7.6,10.6,13.,14.3,14.6,13.8,11.4,6.],[6.6,8.2,9.8,11.6,13.1,13.9,13.4,11.4,8.2,3.4],[1.5,3,5.6,8.8,12,13.8,13.6,11.4,8,3.2])
def cranio(p):
    q=ab(p); x,y,z=X(q),Y(p),Z(p); w,zf,zb=PC(y); zz=np.where(z>0,z/zf,z/zb); n=np.sqrt((np.abs(x/w)**2.5+np.abs(zz)**2.15)**(2/2.32)+1e-6)
    d=(n-1)*np.minimum(w,np.where(z>0,zf,zb))*.92; return smax(d,smax(y-137.4,97-y,1.),3.4)
OLHO=[(2.,115.9),(3.,119.4),(7.4,122.6),(12.7,126.2),(12.2,121.6),(8.,117.4)]
MASC_=[(-1,113.2),(2.2,113.6),(8.4,115.4),(14.4,119.8),(17,121.4),(17,110),(10.4,101.5),(5,94),(-1,93)]
NUCA=[(-1,103.4),(3,106.5),(8,113),(14.4,119.),(19,121.6),(19,94),(-1,94)]
def mascR(p): x,y,z=np.abs(X(p)),Y(p),Z(p); a=ss(-5,3,z); return poly(x,y,MASC_)*a+poly(x,y,NUCA)*(1-a)
def frestas(p): # seis fendas de elmo, abertas em leque, cada vez mais curtas
    x,y=np.abs(X(p)),Y(p); d=np.full(x.shape,99.)
    for x0,x1,a,b in ((1.5,1.75,99.4,109.4),(4.2,5.,101.,110.6),(6.9,8.3,103.6,111.6)):
        t=np.clip((y-a)/(b-a),0,1); d=np.minimum(d,np.sqrt((x-x0-(x1-x0)*t)**2+(y-a-(b-a)*t)**2)-.88)
    return np.maximum(d,2-Z(p))
def casco(p): # calote com arcadas carregadas sobre os olhos, crista ao meio e órbitas cavadas
    q=ab(p); x,y=X(q),Y(p); c=cranio(p); fr=np.where(Z(p)>0,0,30.)
    d=smin(c,corda(c-.3,cad2(x,y,[(0,117.4),(2.6,120.2),(7.6,124.2),(13.6,128.6)])+.2,1.25)+fr,2.2)
    d=smin(d,smax(corda(c+.5,x,1.0),np.maximum(121-y,y-133),4),3.4)
    o=poly(x,y,OLHO)-.9; return smax(d,-smax(smax(o,np.abs(c)-1.5,.5),-Z(p),.4),.6)
def cad2(x,y,P):
    d=np.full(x.shape,99.)
    for a,b in zip(P,P[1:]): a,b=A(a,float),A(b,float); e=b-a; t=np.clip(((x-a[0])*e[0]+(y-a[1])*e[1])/(e@e),0,1); d=np.minimum(d,np.sqrt((x-a[0]-e[0]*t)**2+(y-a[1]-e[1]*t)**2))
    return d
def viseira(p):
    x,y=np.abs(X(p)),Y(p); c=cranio(p); r=mascR(p); d=smax(c-1.5-1.1*ss(4.5,0,x)*ss(2,8,Z(p))*ss(116,108,y),r,.8); d=smin(d,smax(corda(c-1.4,r+.9,.75),r-.3,.3),.6)   # chapa com aresta ao meio e rebordo
    return smax(d,-smax(frestas(p),.2-c,.3),.45)
elmo=dict(orb=lambda p:np.maximum(np.maximum(cranio(p)+.3,poly(np.abs(X(p)),Y(p),OLHO)-1.6),-Z(p)),fundo=lambda p:np.maximum(np.maximum(np.maximum(cranio(p)-.9,frestas(p)-1.2),mascR(p)+.7),-Z(p)))   # só pintura: o fundo das órbitas e das fendas
def olho(p): return smax(cranio(p)+.35,np.maximum(poly(X(p),Y(p),OLHO)+.25,-Z(p)),.8)
def cOlho(p): x,y=X(p),Y(p); c=tile('#ff1526',p); c=mix(c,hx('#ff5a45'),np.exp(-((y-118.6-.55*(x-5.4))/1.25)**2)*np.exp(-((x-6)/3.4)**2)*.85); return mix(c,hx('#c4061c'),ss(-.9,.2,poly(x,y,OLHO)+.25)*.6)
# ================= CORPO: uma só pele =================
PT=perfil([73,77,81,85,90,95,101,108,114,119,123],[5,8.8,10.3,10.4,9.4,9.3,12.4,17.4,20.6,19.6,12],[4.4,7.2,8.2,8.2,7.7,8.2,10.4,13.2,13.9,11.6,8],[5,7.8,8.8,8.8,7.2,6.8,8.6,12.6,15,14,9.5])
def tronco(p):
    q=ab(p); x,y,z=X(q),Y(p),Z(p); w,zf,zb=PT(y); zz=np.where(z>0,z/zf,z/zb); d=(np.sqrt((x/w)**2+zz**2+1e-6)-1)*np.minimum(w,np.where(z>0,zf,zb))*.9; d=smax(d,smax(y-122,75-y,1.),5)
    d=smin(d,ell(q,(9.2,112.4,6.6),(9.2,6.8,7.6)),3.4); d=smin(d,ell(q,(10,113,-9),(8.8,9,7)),3.4); d=smin(d,ell(q,(5.,81.5,-3.2),(6.,7.4,6.)),4)
    d=smax(d,-cone(p,(0,116,-20.4),(0,90,-9.9),3.4,2.2),3)                                   # sulco das costas
    v=np.minimum(cad(p,[(0,103,12.4,.2),(0,97,9.8,.9),(0,87,9.,.2)],1),cad(q,[(1.6,103.4,13.6,.2),(8,103.6,12.8,.9),(14.6,107.4,8.6,.2)],1))
    v=np.minimum(v,cad(q,[(10.6,88.6,3.2,.2),(6.4,82.6,7.4,.8),(2.4,78.4,7.8,.2)],1)); d=smax(d,-v,2.6)                         # ventre, peito e virilhas
    return smin(d,cone(p,(0,114,-1),(0,131,-.5),7,5.6),4)
BR=[(15,115.8,0,6.4),(24,115.6,0,5.7),(33,115.5,0,4.9),(42,115.5,-.5,4.7),(50,115.5,0,5.3),(57,115.5,0,4.8),(64,115.5,0,5.4)]
def braco(q): d=cad(q,BR,3.4); d=smin(d,ell(q,(22,116,0),(8.6,6.9,7.8)),3.4); d=smin(d,ell(q,(31,115.6,1.9),(8.4,5.2,4.8)),3); d=smin(d,ell(q,(31.5,115.4,-2.2),(8.4,5,4.4)),3); return smin(d,ell(q,(49.5,115.8,.2),(9.4,6.2,6.6)),3.4)
DED=((-8.8,0,1.),(-.4,2.8,1.06),(7.8,.4,1.))
def mao(q): # palma cheia, nós dos dedos marcados, dedos em três partes que acabam em garra
    d=smin(cone(q,(61,115.6,0),(69,115.6,-.2),5.6,8.2),ell(q,(74,115.6,-.4),(9.8,7.8,11.6)),4.6)
    for z,l,g in DED: d=smin(d,cad(q,[(77,116.6,z*.92,4.7*g),(81.4,117.,z*1.16,4.9*g),(88+l*.6,116.2,z*1.4,4.*g),(92+l*.8,114.6,z*1.5,4.1*g),(98+l,109.6,z*1.56,2.9*g),(103.4+l,103.4,z*1.56,.55)],1.6),1.1)
    d=smin(d,cad(q,[(67.5,113.8,7,5.),(73,112.4,15.4,4.6),(79.4,111,20.4,4.2),(85.4,108.6,22,3.1),(91.6,104.4,21.4,.55)],1.8),2.6)
    v=np.minimum(cad(q,[(74,124.2,-4.6,.2),(80,122.6,-5.4,.9),(84,120,-6.2,.2)],1),cad(q,[(74,124.2,3.8,.2),(80,122.6,4.4,.9),(84,120,5.2,.2)],1)); return smax(d,-v,1.6)
PE_=lambda q:rot(q,(18,0,0),ry=.3)
def perna(q):
    d=cad(q,[(6.2,84,-.4,6.9),(8.,76,0,7.),(9.8,64,.6,6.),(11,53,1.4,5.2),(12.9,41,.2,6.3),(15.2,29,-.8,7.8),(16.4,22,-1.2,8.6)],5)
    for c,e in (((8.4,69,2.4),(6.4,13.5,6.4)),((8.2,70,-2.6),(6.2,12.5,6.6)),((11,53.8,3.6),(4.6,5.4,4.4)),((13.2,38.6,-3.8),(6.6,12.5,6.8))): d=smin(d,ell(q,c,e),4)
    return d
def sinoB(q,k): r=PE_(q); x,y,z=X(r),Y(r),Z(r); R=perfil_sino(y)[0]-k; return (np.sqrt((x/(R*.98))**2+((z+1)/(R*1.1))**2+1e-6)-1)*R*.95
def beira(q): r=PE_(q); return 6.2+8.4*ss(-5,13,Z(r))-3.6*np.exp(-((np.abs(X(r))-10.8)/3.)**2)-Y(r)   # mais curta à frente, em bicos aos lados e atrás
def sino(q): return smax(smax(sinoB(q,0),beira(q),1.4),Y(q)-33,4)      # a calça abre em sino por cima do sapato
def oco(q): b=beira(q); return np.maximum(sinoB(q,1.9),-b-5)
perfil_sino=perfil([0,6,12,20,28,36],[14.4,13.7,12.,9.4,6.6,4.4])
def sapato(q): r=PE_(q); d=smin(ell(r,(0,6.4,9.4),(12.4,9.,15.4)),ell(r,(0,7.6,-3),(11.4,10,10.6)),5); d=smin(d,cone(r,(0,10,-1),(0,20,-1.6),9.4,7.4),4); return smax(d,2.2-Y(q),1.4)
def biq(q): r=PE_(q); return smax(sapato(q)-.7,15.6+.02*X(r)**2-.12*Y(r)-Z(r),1.)
def sola(q): r=PE_(q); x,z=X(r),Z(r)-6.2; e=((np.abs(x)/(12.7+.7*ss(-4,12,z)))**2.4+(np.abs(z)/19.2)**2.4+1e-6)**(1/2.4); d=smax((e-1)*13,np.abs(Y(q)-2.3)-2.2,1.5); return smax(d,-corda((e-1)*13,Y(q)-3.2,.4),.5)
GEM=(0,109.5,13.6)
losango=lambda p,a,b:(np.abs(X(p))/a+np.abs(Y(p)-GEM[1])/b-1)*a*b/np.hypot(a,b)
def pele(p): # tudo o que é corpo, incluindo o engaste da gema
    q=ab(p); d=smin(tronco(p),braco(q),5); d=smin(d,smin(perna(q),sino(q),6),5); d=smax(d,-oco(q),.8); d=smin(d,mao(q),3.4); t=tronco(p); fr=np.where(Z(p)>2,0,30.)
    d=smin(d,corda(t-.3,losango(p,7.4,11.6),1.5)+fr,1.8); return smax(d,-(np.maximum(losango(p,6.2,10.2),np.abs(t)-2.4)+fr),.6)
def punhoR(q): x=X(q); a=np.arctan2(Z(q),Y(q)-115.5); return 47.4+2.9*np.abs(((a*3/np.pi+.5)%2)-1)*2-x         # beira em bicos, a meio do antebraço
def manga(p): q=ab(p); r=np.maximum(punhoR(q),X(q)-63.6); d=smax(np.minimum(braco(q),mao(q)+99)-.95*ss(65,56,X(q)),r,.9); return d
def garra(p):
    q=ab(p); d=np.full(p.shape[:-1],99.)
    for z,l,g in DED: d=np.minimum(d,((A((101.,106.,z*1.56))+A((l,0,0))-q)@A((.72,-.69,0)))) 
    d=np.where(Z(q)>14.6,np.minimum(99,(A((86.6,108.,21.8))-q)@A((.8,-.6,0))),d); return np.maximum(mao(q)-.02,d)
# ================= CAPA DE OMBROS =================
FRT=[(-1,126),(4.6,125),(10.4,117),(14.6,107.4),(15.4,101.6),(18.4,106.4),(21,103.6),(24,108.6),(30,112),(44,118),(44,136),(-1,136)]
FRD=[(-1,126),(4.6,125),(11,116),(15,105),(14.6,93.4),(17.6,99.6),(20.4,97.4),(21.6,105),(25,108.6),(30,112),(44,118),(44,136),(-1,136)] # lado direito dele: a ponta rasgada
TRS=[(-1,95.4),(2.4,101.4),(6.4,99.6),(9.6,105),(14.4,98.6),(17.4,106.4),(22.6,104),(26,110.4),(31,112),(44,118),(44,136),(-1,136)]
def gola(p):
    x,y,z=X(p),Y(p),Z(p)+.8; r=np.sqrt((x*.95)**2+z*z); a=np.arctan2(np.abs(x),z); t=np.clip(y-117,-3,16); R=10.6+.4*t+.016*t*np.abs(t); alto=123.2+9.2*np.exp(-((a-1.62)/.34)**2)+4.6*np.exp(-((a-np.pi)/.3)**2)-6*ss(1.05,.15,a)
    d=smax(np.abs(r-R)*.88-1.25,y-alto,1.3); return smax(d,113-y,1.2)
def capaB(p):
    q=ab(p); d=smin(tronco(p),ell(q,(20.5,116.4,-.4),(9.8,7.2,9.2)),5); y=Y(p); d=smin(d,cone(p,(0,112,-1),(0,122,-1),13.4,9.6),5)
    t=q-A((20,121.4,-.8)); b=cone(t*A((1,1.7,1)),(-4,0,0),(15.4,1.6,-.8),6.4,.5)*.7; return smin(d,b,5)          # ombros em bico
def capa(p):
    x,y,z=X(p),Y(p),Z(p); a=ss(-3.5,3.5,z); g=np.where(x<0,poly(-x,y,FRD),poly(x,y,FRT))*a+poly(np.abs(x),y,TRS)*(1-a); c=capaB(p)
    v=np.minimum(cad(ab(p),[(12,119,9.5,.2),(17,114,11.6,1.),(19.6,107,9.6,.2)],1),cad(ab(p),[(6,121,-12,.2),(9.4,113,-18,1.1),(11.6,104,-15.4,.2)],1))
    d=smax(c-1.75+1.05*np.exp(-(np.maximum(v+.9,0)/1.5)**2),g-.6,.9); d=smax(d,-(c-.1),.5); d=smax(d,-np.maximum(np.sqrt((x*.95)**2+(z+.8)**2)-11.6,119-y),1.2); return smax(smin(d,gola(p),2.6),g,.9)
# ================= LENÇO =================
FA=[(4,121,-10.2,3.6),(10,124.6,-13.4,3.5),(17,126.6,-15.4,3.9),(25,125.4,-18,4.5),(33,121.4,-19.6,4.9),(40,115.4,-21,4.6)]
FB=[(4,122,-11.6,2.8),(9.6,128.4,-15.6,3.),(16.6,132,-18.4,3.4),(24,132.2,-20.4,3.7),(31,129.6,-22,3.4)]
def curva_(P,n=16): P=A(P,float); s=np.r_[0,np.cumsum(ln(np.diff(P[:,:3],axis=0)))]; from scipy.interpolate import CubicSpline; return CubicSpline(s/s[-1],P)(np.linspace(0,1,n))
def tira(P,ponta): # fita chata, com espessura e uma onda ao comprido, acabada em duas pontas
    C=curva_(P); xs=C[:,0]; pz=PchipInterpolator(xs,C[:,2])
    def f(p):
        x,y=X(p),Y(p); d=np.full(x.shape,99.); u=np.zeros(x.shape)
        for i,(a,b) in enumerate(zip(C,C[1:])):
            e=(b-a)[:2]; t=((x-a[0])*e[0]+(y-a[1])*e[1])/(e@e); tc=np.clip(t,0 if i else -9,1); L=np.hypot(x-a[0]-e[0]*tc,y-a[1]-e[1]*tc)-(a[3]+(b[3]-a[3])*np.clip(tc,0,1)); d=np.minimum(d,L)
        e=(C[-1]-C[-3])[:2]; e/=np.hypot(*e); s=(x-C[-1][0])*e[0]+(y-C[-1][1])*e[1]; w=-(x-C[-1][0])*e[1]+(y-C[-1][1])*e[0]
        d=smax(d,np.maximum(s,(s+6.6-np.abs(w-.6)*1.7)*.5),.5)
        z=pz(np.clip(x,xs[0],xs[-1]))+.9*np.sin(w*.55); return smax(d*.92,np.abs(Z(p)-z)*.86-.95,.8)
    return f
no=lambda p:smin(ell(p,(4.6,121.6,-11.4),(4.4,4.2,3.6)),ell(p,(2.4,120.8,-11.8),(4.2,3.2,3.2)),1.5)
fitaA,fitaB=tira(FA,1),tira(FB,1)
lenco=lambda p:smin(smin(fitaA(p),no(p),1.4),fitaB(p),1.2)
# ================= PESOS =================
def wBr(q):
    x=X(q); s=ss(14,26,x)*np.maximum(ss(100,106,Y(q)),ss(34,40,x)); n=[21,31,42,52,63]; no_=['bracoE','bmE','anteE','amE','maoE']; w={}
    for i,b in enumerate(no_):
        h=np.ones(len(q)) if i==0 else ss(n[i-1],n[i],x)
        if i<4: h=h*(1-ss(n[i],n[i+1],x))
        w[b]=h*s
    m=w['maoE']; lz=np.interp(x,[66,74,80,95],[10.6,12.4,15.9,16.9]); o=ss(lz-1,lz+1.5,Z(q))*ss(66,73,x); d=ss(75,83,x)*(1-o); e=ss(86,93.5,x)
    w['maoE']=m*(1-o-d); w['polE']=m*o; w['dedosE']=m*d*(1-e); w['pontaE']=m*d*e; z=Z(q); S=np.stack([np.abs(z-c*np.interp(x,[77,81,88,98],[.92,1.16,1.4,1.56])) for c,_ in DEDZ],-1); S=np.exp(-(S-S.min(1,keepdims=True))/.8); S/=S.sum(1,keepdims=True); k=ss(77.5,81.5,x)
    f,g=w['dedosE'],w.pop('pontaE'); w['dedosE']=f*(1-k)
    for i in range(3): w['dedo%dE'%(i+1)]=f*k*S[:,i]; w['dedo%dbE'%(i+1)]=g*S[:,i]
    b=ss(77,83,x); w['polbE']=w['polE']*b; w['polE']=w['polE']*(1-b); return s,w
def pCor(q): # tronco, braços e pernas passam uns aos outros devagar
    y,x=Y(q),X(q); s,w=wBr(q); k=ss(89,74,y)*ss(-1.5,5.5,x+.35*(79-y).clip(0))*(1-s); c=ss(61,43,y); e=ss(24,12,y); t=ss(80,98,y); r=(1-s)*(1-k)
    return W(q,anca=r*(1-t)+1e-9,peito=r*t,coxaE=k*(1-c),canelaE=k*c*(1-e),peE=k*c*e,**w)
def pPes(q): y=Y(q); e=ss(24,12,y); b=ss(5.5,14.5,Z(PE_(q)))*e; return W(q,canelaE=1-e,peE=e*(1-b)+1e-9,pon1E=e*b)
def pFi(p): x=X(p); a=ss(12,20,x); b=ss(22,30,x); s=ss(5,10,x); return W(p,peito=1-s+1e-9,fita1=s*(1-a),fita2=s*a*(1-b),fita3=s*a*b)
# ================= PEÇAS =================
BASE,FUNDO,CLARO='#211829','#130c1a','#31253d'
def cPele(p):
    q=ab(p); y,x=Y(p),X(q); c=mix(tile(BASE,p),hx(FUNDO),ss(104,84,y)*.45*(x<30)); c=mix(c,hx(CLARO),ss(70,52,y)*ss(-2,5,Z(p))*.25); return mix(c,hx(FUNDO),ss(26,8,y)*.55)
def cManga(p): return mix(mix(tile('#2b2135',p),hx(CLARO),ss(56,48,X(ab(p)))*.5),hx(BASE),ss(56,65,X(ab(p))))
E_=lambda f:(lambda p:f((p-A((0,CO,0)))/CK))
def denso(p): # mais malha na cara
    y=(Y(p)-CO)/CK; z=Z(p); return np.where((z>3)&(y>97)&(y<129),2.6,.7)
PEC=ZB.PEC={
 'elmo':P([(cab_(casco),E_(lambda p:mix(tile('#201829',p),hx('#2e253a'),ss(120,134,Y(p))*.75)),0,.42),(cab_(viseira),E_(lambda p:mix(tile('#231b2c',p),hx('#32283f'),ss(103,117,Y(p))*.8)),.35,.5),
   (cab_(elmo['orb']),cor('#07040b'),0,0,1),(cab_(elmo['fundo']),cor('#06030a'),0,0,1)],um('cabeca'),8200,.36),
 'olho':P([(cab_(olho),E_(cOlho),0,.3)],um('olhoE'),520,.24,l=0,m=1,ao=0),
 'corpo':P([(pele,cPele,0,.14),(manga,cManga,.5,.34),(garra,cor('#43364f'),0,.6)],par(pCor),17500,.55),
 'pes':P([(lambda p:sapato(ab(p)),grad('#281d36','#120c19',16,3),0,.5),(lambda p:biq(ab(p)),grad('#2b2236','#17101f',14,4),.35,.6),(lambda p:sola(ab(p)),cor('#0f0a16'),.3,.15)],par(pPes),4600,.5),
 'capa':P([(capa,lambda p:mix(mix(tile('#231a2c',p),hx('#140d1b'),ss(108,96,Y(p))*.7),hx('#30263b'),ss(117,129,Y(p))*.75),0,.2)],um('peito'),7400,.42),
 'lenco':P([(lenco,lambda p:mix(tile('#221929',p),hx('#30263b'),ss(118,132,Y(p))*.6),0,.18)],pFi,2000,.45),
}
for n,h,q in (('escudo',.8,900),('escB',.7,560),('escV',.5,900),('escG',.45,260)): # o mesmo escudo
    s=BO.PARTES[n]; PEC[n]=P([(s['f'],s['cor'] if callable(s['cor']) else cor(s['cor']),0,.3)],um('escudo'),q,h,l=0,ao=0)
PEC['elmo']['q']=denso
ZB.FORA=('olho','escudo','escB','escV','escG')
# ================= FEITO À MÃO: gema lapidada, rachas e risco da testa =================
def gema():
    a,b=6.,9.8; c=A(GEM); aro=[(0,b),(a,0),(0,-b),(-a,0)]; V=[];N=[];T=[];C=[]
    def face(P_,s): 
        P_=A(P_,float); n=np.cross(P_[1]-P_[0],P_[2]-P_[0]); n/=np.linalg.norm(n); 
        if n[2]<0: P_=P_[::-1]; n=-n
        k=len(V); V.extend(P_+c); N.extend([n]*len(P_)); C.extend([hx(s)]*len(P_)); T.extend([(k,k+i,k+i+1) for i in range(1,len(P_)-1)])
    pt=lambda q,k,z:(q[0]*k,q[1]*k,z); cr=['#ff3a3c','#d90b1f','#ff6a5c','#ff2030']; bi=['#ff8a78','#b30618','#ffb3a0','#ff4a44']   # luz de cima e da esquerda dele
    ordem=[1,3,0,2] # faces: cima-dir, baixo-dir, baixo-esq, cima-esq
    tom={0:('#e8152a','#ff4a4a'),1:('#96031a','#c80f26'),2:('#bd0820','#e4222f'),3:('#fb2c34','#ff7d70')}
    for i in range(4):
        p,q=aro[i],aro[(i+1)%4]; f,g=tom[i]
        face([pt(p,1,-1.4),pt(q,1,-1.4),pt(q,.86,1.2),pt(p,.86,1.2)],g); face([pt(p,.86,1.2),pt(q,.86,1.2),pt(q,.3,4.1),pt(p,.3,4.1)],f)
    face([pt(q,.3,4.1) for q in aro],'#ff5550'); V,N,T,C=map(A,(V,N,T,C)); return 'gema',[(V,N.astype(float),T,C.astype(float),W(V,gema=1),np.full(len(V),.8),0,0)]
def fios(L,f,w,r,dz=.1): # traço fino assente na superfície, afiado nas pontas e com uma aresta ao meio
    V=[];N=[];T=[];C=[]
    for P_ in L:
        P_=A(P_,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(P_[:,:2],axis=0).T))]; t=np.linspace(0,s[-1],max(3,int(s[-1]/.7))); x,y,l=[np.interp(t,s,P_[:,i]) for i in range(3)]
        dx,dy=np.gradient(x),np.gradient(y); m=np.hypot(dx,dy); k=len(V)
        for i in range(len(t)):
            for j in (-1,0,1): V.append((x[i]-dy[i]/m[i]*l[i]*j,y[i]+dx[i]/m[i]*l[i]*j,dz+.12*(j==0))); C.append(hx('#f0283c') if j==0 else hx('#c40d28'))
        T+=[q for i in range(len(t)-1) for j in (0,1) for q in ((k+3*i+j,k+3*i+j+3,k+3*i+j+1),(k+3*i+j+1,k+3*i+j+3,k+3*i+j+4))]
    V,T=A(V),A(T); alto=V[:,2].copy(); a,b=np.zeros(len(V)),np.full(len(V),26.)
    for _ in range(26): m=(a+b)/2; q=np.c_[V[:,:2],m]; e=f(q)<0; a=np.where(e,m,a); b=np.where(e,b,m)
    V[:,2]=a; n=grade(f,V,.4); n/=ln(n)[:,None]; V=V+n*alto[:,None]; fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); 
    if fn[:,2].mean()<0: T=T[:,::-1]
    return [(V,n,T,A(C),r(V),np.full(len(V),.2),0,0)]
RACHA=[[(5.4,112,.62),(8.4,113.8,.5),(10.6,117.2,.0)],[(8.2,113.7,.42),(11.2,113.4,.0)],[(5.6,106.4,.6),(8.6,104.4,.45),(9.6,101.2,.0)],[(8.4,104.6,.38),(11.4,104.4,.0)],[(-5.4,112,.62),(-8.2,114,.5),(-11,115.6,.0)],[(-8,113.8,.42),(-9.4,117.4,.0)],[(-5.6,106.4,.6),(-8.2,104.2,.45),(-11.4,103.6,.0)],[(-8,104.4,.38),(-8.8,101,.0)],[(.2,98.8,.62),(-.8,95.6,.45),(.7,91.6,.0)]]
ry_=lambda y:y*CK+CO
RISCA=[[(0,ry_(131.4),.0),(.35,ry_(127),.7),(-.2,ry_(122),.8),(.1,ry_(117.4),.4),(0,ry_(115),.0)],[(.3,ry_(126.4),.45),(1.9,ry_(128.6),.0)],[(-.1,ry_(123.4),.45),(-1.8,ry_(125.8),.0)]]
if __name__=='__main__':
    mao_=[('racha',fios(RACHA,pele,.5,um('peito'),.14)),('risca',fios(RISCA,cab_(casco),.5,um('cabeca'),.34)),gema()]
    ZB.grava(sys.argv[1],int(sys.argv[2]),'ESC_SOMBRA','gema','do Yipsilon (gerada por fontes/yipsilon2-esculpe.py)',mao_)
