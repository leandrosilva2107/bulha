# Escultura 3D do Zé Bob, refeita: em vez de sessenta peças encaixadas, uma dúzia de volumes contínuos (a cabeça com nariz, orelhas, beiços e barba é um só; a camisa com mangas, gola e colete é outro).
# As cores mudam por um corte exato na malha, sem abrir a superfície. Pesos dos ossos repartidos pelo sítio, para dobrar como um corpo. Os ossos são os de sempre (obras-esculpe.py), por isso os movimentos continuam a servir.
# fixo = últimos índices (linhas da planta) que alivia.py não simplifica
# Gerar: python3 zebob2-esculpe.py ../obras.js 32000   (precisa de scikit-image, pymeshlab, libopengl0); depois correr só `boneco` de mapas/alivia.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); B=importlib.import_module("obras-esculpe")
def junta_ossos(B,novos): # dedos, polegar e pontas dos pés: (nome, pai, sítio) do lado E; o D é o espelho. Entram no fim, para os outros ficarem onde estavam
    for l,s in (('D',-1),('E',1)): B.OSSOS.extend((n+l,q+l,(x*s,y,z)) for n,q,(x,y,z) in novos)
    B.NO.clear(); B.NO.update({n:i for i,(n,_,_) in enumerate(B.OSSOS)})
if any(n=='martelo' for n,_,_ in B.OSSOS) and 'dedo1D' not in B.NO: junta_ossos(B,[x for i,h in enumerate((65.7,60.7,55.5,50.5)) for x in (('dedo%d'%(i+1),'mao',(61.6,h,-4.4)),('dedo%db'%(i+1),'dedo%d'%(i+1),(66,h,3.2)))]+[('pol','mao',(49.6,62.4,2)),('polb','pol',(54,67.8,12)),('pon1','pe',(21.2,4,9.4))])
globals().update({k:v for k,v in vars(B).items() if not k.startswith('__')})
tile=lambda s,p:np.tile(hx(s),(len(p),1))
def cad(p,P,k=1.5):
    d=cone(p,P[0][:3],P[1][:3],P[0][3],P[1][3])
    for a,b in zip(P[1:],P[2:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),k)
    return d
corda=lambda a,b,r:np.sqrt(a*a+b*b)-r        # cordão ao longo da linha onde duas superfícies se cruzam: serve para beiços, costuras e vincos
hipo=lambda *a:np.sqrt(sum(x*x for x in a))
zer=lambda p:np.zeros(p.shape[:-1])
# ================= CABEÇA =================
OL=(8.7,84.2,13.4)
BOCA=[(-11.2,66.2),(-9.4,71.4),(-5.4,73.2),(0,72.),(7.8,67.2),(6.8,65.5),(0,65.8)]
def rosto(p):
    q=ab(p); d=smin(ell(p,(0,83,-.5),(21.2,19,20.3)),ell(p,(0,69.5,2.6),(18.6,12.5,16.4)),9)
    d=smin(d,ell(p,(0,60.6,10.4),(10.4,7,8.6)),7)                              # queixo
    d=smin(d,ell(q,(11.4,72.6,10.6),(6.6,6.2,6.4)),4)                          # maçãs do rosto
    return smin(d,cad(q,[(2,89.6,18.4,2.6),(9,92,17.6,3.1),(16.5,91,11,2.4)],2),3.5) # arcada por baixo das sobrancelhas
def orelha(p):
    q=rot(ab(p),(22.4,77.6,-1),ry=-.5,rz=-.14); d=ell(q,(1,.4,0),(4.6,9.8,8)); d=smax(d,-ell(q,(5.4,1,1.2),(4.2,7,5.2)),1.8)
    return smin(d,ell(q,(3.1,-1.4,3.2),(1.7,3,1.9)),1.6)
def nariz(p):
    q=ab(p); d=cad(p,[(0,88,17.4,2.5),(0,82.5,21,3),(0,78,24.6,4.4)],2.5); d=smin(d,ell(p,(0,76.8,25.2),(5.9,5.1,5.4)),2); return smin(d,ell(q,(4.7,75.6,21.8),(2.7,2.7,3.2)),1.6)
def globo(p,k=0): return ell(ab(p),OL,(7.3+k,7.5+k,8+k))
def pboca(p): return poly(X(p),Y(p),BOCA)
def cara(p):
    r=rosto(p); d=smin(r,nariz(p),2.6); d=smin(d,orelha(p),2.4); d=smin(d,cone(p,(0,50,-1),(0,66,0),11,11.5),4)
    q=ab(p); fr_=np.where(Z(p)>4,0,30.)
    b=pboca(p); d=smin(d,corda(r-.2,b-.9,1.35)+fr_,1.8)                         # beiços
    d=smax(d,-(smax(smax(b,np.abs(r)-3.2,.6),4-Z(p),.5)),.7)                    # boca aberta
    d=smax(d,-(cad(q,[(6.6,76.4,20.6,.5),(10.6,72.6,18.6,.8),(12.6,67.4,15.2,.4)],1)),1.6)  # vinco do nariz aos cantos da boca
    d=smax(d,-globo(p,.35),1.); return d
def cabelo(p): # curto, com patilhas; tapa o alto da cabeça para quando o capacete salta
    r=rosto(p); q=ab(p); x,y,z=X(q),Y(q),Z(q); atras=smax(z+1.5+.22*(y-80),68.6+.012*x*x-y,3); pat=smax(np.maximum(np.abs(z-5)-5.4,71.5+.5*np.abs(z-3.6)-y),13-x,1.2); topo=94-y+.12*z
    return smax(r-1.5,np.minimum(np.minimum(atras,pat),topo),1.2)
BAR=[(-11.6,62.6),(-9.6,65.),(-6.4,62.),(-2.6,60.6),(0,62.4),(2.6,60.6),(6.4,62.),(9.6,65.),(11.6,62.6),(10.4,55),(5,48),(0,45),(-5,48),(-10.4,55)]
def barba(p):
    v=smin(rosto(p)-2.3,cad(p,[(0,58,14.6,6.4),(0,52.4,17,4.6),(.4,47.6,18.2,2)],4),3); d=smax(v,np.maximum(poly(X(p),Y(p),BAR),4-Z(p)),1.4)
    g=np.minimum(cad(p,[(-4.6,60.4,20.6,.3),(-3.4,54,22.4,.75),(-1.2,48,20.6,.4)],1),cad(p,[(4.6,60.4,20.6,.3),(3.8,54,22.4,.75),(1.8,48,20.6,.4)],1)); return smax(d,-g,1.1)
def dentes(p):
    r=rosto(p); b=pboca(p); x,y=X(p),Y(p); g=np.minimum(np.minimum(np.abs(x+7),np.abs(x+2.4)),np.abs(x-2.2))
    d=smax(np.maximum(-1.6-r,r+.35-.12*np.minimum(g,2)),b+.15,.5); d=smax(d,.2-g,.5); return smax(d,np.maximum(4-Z(p),64.6-y),.5)
def sobr(p):
    d=cad(p,[(2.4,87.6,22.6,2.),(8.6,91.4,21.8,3.),(16.4,93.4,15.4,2.),(19.6,92.4,11.6,.7)],2); q=rot(p,(9,91,20),rz=-.3)
    return smax(d,-cad(p,[(12.8,96,20.4,.3),(14.6,91.6,19.2,.6)],.5),.6)
# cores da cara
PELE,CORADO='#f2ab80','#e2734f'
def cCara(p):
    q=ab(p); c=tile(PELE,p); y=Y(p); c=mix(c,hx(CORADO),np.exp(-ln((q-A((13.4,72.6,13)))/A((6.4,5,8)))**2)*.6)
    c=mix(c,hx('#d9583c'),np.exp(-ln((p-A((0,76,26)))/A((6.6,6,7)))**2)*.95); c=mix(c,hx('#c97a5c'),ss(66,54,y)*.6)
    c=mix(c,hx('#cf6147'),ss(1.6,-1.2,ell(rot(q,(22.4,77.6,-1),ry=-.5,rz=-.14),(5.4,1,1.2),(4.2,7,5.2)))*.8); c=mix(c,hx('#b9806a'),ss(6.5,0,pboca(p))*ss(4,9,Z(p))*.38*ss(75,70,y)) # sombra da barba por fazer
    return mix(c,hx('#c98263'),np.exp(-((np.maximum(globo(p,.4),0))/1.7)**2)*ss(6,11,Z(p))*.55)
cBoca=lambda p:mix(tile('#4a1420',p),hx('#1a0a12'),ss(1,-2.5,rosto(p)))
# ================= CAPACETE =================
def capac(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(q); d=ell(p,(0,92,-1),(26.4,30.4,28.6)); base=d
    larg=8.6-.05*(y-92); crista=smax(d-3.9,x-larg,2.6); lado=smax(smax(d-1.9,np.abs(x-17.4)-3.2,1.8),y-115,3)
    d=smin(smin(d,crista,1.6),lado,1.6); d=smin(d,smax(base-3.7,np.abs(y-95.4)-3.2,2.4),1.8); d=smax(d,-smax(corda(base-.2,x-12.6,1.1),98-y,1),1.4)   # vinco entre as nervuras; faixa à volta
    d=smax(d,91.5-y,1.2); zz=z+1; fr_=ss(-5,30,zz); r=np.sqrt((x/34.4)**2+(zz/np.where(zz>0,40.5,35.4))**2)+1e-6; h=94.2-7.2*ss(.6,1.05,r)-1.8*ss(.5,1.,x/34)*(1-fr_*.4)+2.*fr_*ss(.7,1,r)
    aba_=smax(np.abs(y-h)*.93-1.9,(r-1)*34.6,2.6); aba_=smin(aba_,corda((r-.97)*34.6,y-h,1.9),.8); d=smin(d,aba_,3)
    return smax(d,-smax(ell(p,(0,90,-1),(23.6,27.6,25.8)),88-y,.5),1.)
def cCap(p): return mix(mix(tile('#ffc915',p),hx('#ff9d0c'),ss(102,87,Y(p))*.5),hx('#ffdf4a'),ss(108,124,Y(p))*.5)
# ================= CAMISA, GOLA, COLETE =================
def tronco(p):
    q=ab(p); d=smin(ell(p,(0,56.5,-1.4),(22.5,10.6,14)),ell(p,(0,42.2,4.6),(30.6,15.6,27.4)),9); d=smin(d,ell(p,(0,44,-5),(25.6,14,16)),6)
    d=smin(d,cone(q,(4,61,-2),(19,58.4,-.6),8,8.6),5); d=smin(d,ell(q,(10.6,54.6,8.6),(9,6.6,6)),5)     # ombros e peito
    return d
def saia(p): return ell(p,(0,31,2),(26,13,20.5))
def vira(p): return Y(p)-34.2                                     # a camisa acaba dentro do cinto
def pano(p): # camisa com mangas: o mesmo pano, com pregas onde o corpo o puxa
    q=ab(p); d=smax(tronco(p),31-Y(p),2.5); m=cad(q,[(15,57.6,-.4,11.2),(24,57.8,-.2,11.7),(33,57.6,0,11.2)],3); d=smin(d,m,4.5)
    v=np.minimum(cad(q,[(18.6,47.6,12.5,.3),(14.5,50.8,19,1.),(9,51.5,21.5,.3)],1),cad(q,[(20.6,44.6,14,.3),(17.6,46.6,20.5,.9),(12.4,46.4,25,.3)],1))
    v=np.minimum(v,cad(q,[(21,47.4,-9,.3),(15,50.4,-15,1.),(7,51,-16.6,.3)],1))
    v=np.minimum(v,cad(q,[(25,36.6,8,.3),(18.6,37.8,20,.9),(11,37.4,26.6,.3)],1)); return smax(d,-v,3)
def punho_(p): # dobra da manga
    q=ab(p); d=smax(cone(q,(28,57.6,0),(36,57.6,0),12.7,12.5),np.abs(X(q)-32.4)-3.1,2.2); return d
COL=[(3.4,57.4),(7.4,48.6),(16.6,54),(19.4,60.6),(17,69),(6,69)]
def gola(p):
    q=ab(p); d=smax(pano(p)-2.4,np.maximum(poly(X(q),Y(q),COL),1-Z(p)),1.5)
    r=np.sqrt((X(p)/15.6)**2+((Z(p)+1)/14)**2)*14.6-14.6; return smin(d,smax(np.abs(r-.14*(Y(p)-64))-1.8,np.maximum(np.abs(Y(p)-62.6)-4.4,Z(p)-5),1.5),2)
FR=[(13.6,71),(22.4,70),(22.6,57),(26,51),(33,46),(33,28),(23.4,28),(21.4,40),(15.6,47.6),(13.6,53),(14.4,59)]
TR=[(-1,66),(13.6,70),(22.4,70),(21.4,56),(27,48),(33,46),(33,28),(-1,28)]
def colete(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(p); a=ss(-3,3,z); g=poly(x,y,FR)*a+poly(x,y,TR)*(1-a); return smax(pano(p)-1.9,g,1.7)
def tapa(p): return smax(pano(p)-.75,np.maximum(np.abs(X(p))-2.7,np.maximum(Y(p)-50.5,-Z(p))),.8)
def botao(p): d=np.minimum(ln((p-A((0,46.6,31.2)))*A((1,1,.8)))-1.55,ln((p-A((0,39.8,32)))*A((1,1,.8)))-1.55); return d
CAM='#eccda6'
def cPano(p): c=mix(tile(CAM,p),hx('#c79a70'),ss(45,33,Y(p))*.6); return mix(c,hx('#f7e3c0'),ss(56,64,Y(p))*.35)
# ================= BRAÇO, LUVA =================
def braco(p): q=ab(p); d=cad(q,[(24,57.8,0,7.4),(31,57.8,0,8.2),(38,57.8,0,8.7),(47,58,0,7.2)],3); return smax(d,24-X(q),1)
MAO=[(65.7,3.),(60.7,3.2),(55.5,3.2),(50.5,2.95)]
def luva(p):
    q=ab(p)-A((57,58,3)); x,y,z=X(q),Y(q),Z(q); d=smax(box(q-A((-2.4,-.1,-4.2)),(7.8,10.2,6.4),5.2),-ln(q[...,[0,2]])+3.6,1.5)
    for i,(h,r) in enumerate(MAO):
        h-=58; k=(1,0,0,.7)[i]; f=cad(q,[(3.4,h*.96,-8.2,r*.98),(8.6,h,-4.6,r),(9.2,h,2.2,r),(4.4,h,7.4-k,r),(-2.4,h*.98,7.2-k,r*.92)],1.4); d=smin(d,f,.35)
    return smin(d,cad(q,[(-7.6,4,-1.6,4.4),(-7.4,8.4,4.4,4.1),(-3,9.8,9.2,3.8),(2.4,9,10.6,3.3)],2),1.4)
def cano_(p): q=ab(p); x=X(q); d=smax(cone(q,(38,57.8,0),(51,58,0),11.4,8.6),np.abs(x-45)-4.6,2); return smax(d,-np.maximum(cone(q,(34,57.8,0),(43.4,58,0),9.8,8.6),x-43),.9)
def debrum(p): q=ab(p); return corda(np.sqrt(Y(q-A((0,57.9,0)))**2+Z(q)**2)-10.4,X(q)-41.4,1.5)
LUV='#8f5039'
def cLuva(p): q=ab(p); c=tile(LUV,p); c=mix(c,hx('#a4634a'),ss(60,68,X(q))*.55); return mix(c,hx('#5e2f28'),ss(52,46,Y(q))*.4)
# ================= CALÇAS, CINTO =================
def calcas(p):
    q=ab(p); d=smin(ell(p,(0,30.5,1.5),(25.6,11,20)),cad(q,[(12.6,25,.4,12.8),(15.6,18,1,12.2),(17.6,12.4,-.6,12.6)],3),4)
    v=np.minimum(cad(q,[(6,16.6,11.4,.3),(12,19.4,14.4,1.),(20,19,12.6,.3)],1),cad(q,[(25.4,20,8,.3),(28,16.4,1,.9),(26.4,18.6,-6,.3)],1)); v=np.minimum(v,cad(q,[(.4,24,18,.3),(5,22,15.6,.9),(9.4,22.6,14,.3)],1)); v=np.minimum(v,cad(q,[(4,19,-10,.3),(13,17.6,-12.6,1),(23,19,-9.4,.3)],1))
    d=smax(d,-v,2.6); d=smax(d,12.6-Y(p),2); return smax(d,Y(p)-36,1)
def bainha(p): q=ab(p); return smax(calcas(p)-1.7,np.abs(Y(q)-14.4)-2.4,1.5)
def fita(p): return smax(calcas(p)-.5,np.maximum(np.abs(Y(p)-20.6)-2.3,X(p)+3.4),.8)
def nucleo(p): return smin(tronco(p),saia(p),6)
def cinto(p): d=smax(nucleo(p)-2.6,np.abs(Y(p)-32)-4.7,1.7); return smax(d,-np.minimum(corda(nucleo(p)-2.7,Y(p)-35,.45),corda(nucleo(p)-2.7,Y(p)-29,.45)),.5)
FIV=(0,32.2,29,.42)
def fivela(p):
    q=rot(p,FIV[:3],rx=FIV[3]); d=smax(box(q,(9.6,7.8,2.4),2.2),-box(q,(5.5,3.8,9),1.4),1.2); return d
def poe_(f,c,ry,s,rx=0): return lambda p:f(rot(p,c,ry=ry,rx=rx)/s)*s
def bo1(q): d=box(q-A((0,-.4,0)),(9.6,8.,5.4),4); return smin(d,ell(q,(0,-2.6,2.4),(8.2,5.4,4.4)),3)
def bo2(q): d=smax(smax(box(q-A((0,1.4,.3)),(10.4,8,6.5),3.6),-2.6-.045*X(q)**2*-1-Y(q)-1.6,1.4),-99-Y(q),1); return d
def bo3(q): return ln((q-A((0,-1.4,7.)))*A((1,1,.8)))-1.5
BD=(((-22.8,29,18.4),-.74,1.12),((23.4,29.2,18),.8,.92))
# ================= BOTAS =================
rb=lambda p:rot(ab(p),(19,0,0),ry=.2)
def bota(p):
    q=rb(p); d=smin(ell(q,(0,8.4,8.4),(11.6,8.8,12.4)),cone(q,(-.6,9,-3.2),(-1.2,15.6,-1.6),10.6,9.6),5); d=smin(d,ell(q,(0,7,-6),(10.6,7.6,8)),3); return smax(smax(d,Y(q)-16.4,1.6),3-Y(q),1)
def biq(p): q=rb(p); return smax(bota(p)-.9,16.2-.1*(Y(q)-8)-Z(q),1.1)            # biqueira
def fivb(p): q=rb(p); return smax(bota(p)-1.5,np.maximum(np.abs(Z(q)-10.6-.2*(Y(q)-10))-2.4,5-Y(q)),1.2) # tira
def sola(p):
    q=rb(p); x,y,z=X(q),Y(q),Z(q)-4.6; e=((np.abs(x)/(13.2+.8*ss(-4,10,z)))**2.5+(np.abs(z)/18.6)**2.5)**(1/2.5); d=smax((e-1)*13.4,np.abs(y-3.5)-3.5,1.9)
    for k in (-10,-2.4,5.2,12): d=smax(d,-np.maximum(np.maximum(np.abs(z-k)-1.25,y-2.7),9.6-np.abs(x)-ss(9,16,np.abs(z))*9),.8)
    return smax(d,-corda((e-1)*13.4,y-5,.55),.6)
# ================= MARTELO, PLANTA =================
def cabo(p):
    q=p-A((-57,58,3)); y=Y(q); w=4.2+1.1*ss(4,-25,y)-.5*ss(8,24,y); a,b=np.abs(X(q)),np.abs(Z(q)); o=smax(smax(a,b,1.2),(a+b)*.755,1.4)-w; d=smax(o,np.abs(y-3.4)-26.6,2); return d
def anilha(p): q=p-A((-57,58,3)); return smax(cabo(p)-1.1,np.abs(Y(q)+20)-1.7,1)
def ferro_(p):
    q=p-A((-57,91,3)); x,y,z=X(q),Y(q),Z(q); a,b=np.abs(y),np.abs(z); oct_=lambda r,k:smax(smax(a,b,k),(a+b)*.745,k)-r
    mid=smax(smax(smax(a-8.8,b-8,2),(a+b)*.72-9.8,1.6),np.abs(x)-10,2); pesc=smax(oct_(6.9,1.4),np.abs(x+12)-6,.8)
    face=smax(oct_(11.2,1.6)+.22*np.maximum(0,np.abs(x+20.5)-4.2),np.abs(x+20.5)-7.2,2.2)
    t=np.clip((x-6)/23,0,1.2); cy=3-12.5*t*t; th=7*(1-t)+1.1; wz=7.8+1.4*t; g=smax(smax(np.abs(y-cy)-th,b-wz,1.2)*.8,np.maximum(5-x,x-28),1.2); g=smax(g,2.9*ss(.42,1.05,t)-.4-b-6*(1-ss(.38,.5,t)),.9)
    return smin(smin(mid,pesc,1.6),smin(face,g,.5),1.8)
def cFerro(p): return mix(mix(tile('#7f86a8',p),hx('#5d628a'),ss(92,82,Y(p))*.8),hx('#b3bad6'),ss(94,102,Y(p))*.7)
def rolo(p):
    q=p-A((57,61,3)); r=ln(q[...,[0,2]]); an=np.arctan2(X(q),Z(q)); esp=r-7.9-.45*(an/np.pi); y=np.abs(Y(q)); d=smax(esp,y-25,1.1)
    furo=np.maximum(r-5.2,17-y); d=smax(d,-furo,.8); m=smax(np.abs(r-3.1-.6*(an/np.pi))-.75,y-23.4,.5); return np.minimum(d,m)
def linhas_(): # desenho da casa na planta: fitas finas coladas ao rolo
    R=[]; E=.62
    for a0 in (0,3.14):
        for x0,y0,w,h in ((0,0,9.4,20),(1.6,9.4,5.6,7),(-3.6,-7.6,3.8,8.4),(4.8,-10,2.6,6)):
            for u0,u1,v0,v1 in ((x0-w-E,x0+w+E,y0-h-E,y0-h+E),(x0-w-E,x0+w+E,y0+h-E,y0+h+E),(x0-w-E,x0-w+E,y0-h+E,y0+h-E),(x0+w-E,x0+w+E,y0-h+E,y0+h-E)): R.append((a0,u0,u1,v0,v1))
    V=[];N=[];T=[]
    for a0,u0,u1,v0,v1 in R:
        m=max(1,int(np.ceil((u1-u0)/1.3)))
        for i in range(m+1):
            a=a0+(u0+(u1-u0)*i/m)/8; a_=(a+np.pi)%(2*np.pi)-np.pi; r=7.9+.45*a_/np.pi+.07
            for y in (v0,v1): V.append((57+np.sin(a)*r,61+y,3+np.cos(a)*r)); N.append((np.sin(a),0,np.cos(a)))
        k=len(V)-2*(m+1); T+=[t for i in range(m) for t in ((k+2*i,k+2*i+2,k+2*i+1),(k+2*i+1,k+2*i+2,k+2*i+3))]
    V,N,T=A(V),A(N,float),A(T); n=len(V); return 'linhas',[(V,N,T,tile('#d6e2ff',V),W(V,planta=1),np.full(n,.1),0,0)]
# ================= PESOS =================
def soma(p,**k): return W(p,**k)
def lados(p,wE): # pesos escritos para o lado esquerdo (x>0), trocados do outro
    w=wE(ab(p)); e=X(p)<0; w[e]=w[e][:,TROCA]; return w
TROCA=[NO.get(n[:-1]+{'E':'D','D':'E'}.get(n[-1],n[-1]),i) for i,(n,_,_) in enumerate(OSSOS)]
def wTron(q,v):
    y,a=Y(q),X(q); t=ss(31,58,y); g=np.where(a<17,ss(55,66,y)*.35,0); return dict(anca=v*(1-t),peito=v*t*(1-g),cabeca=v*t*g)
def pTr(q): return W(q,**{k:v+1e-9 for k,v in wTron(q,1.).items()})
def pCam(q): # camisa: o tronco passa ao braço devagar, à volta do ombro
    a,y=X(q),Y(q); s=ss(11,31,a)*(ss(40,50,y)*.75*(1-ss(17,27,a))+ss(17,27,a)); e=ss(27,41,a); r=wTron(q,1-s); return W(q,bracoE=s*(1-e),anteE=s*e,**r)
def pBr(q): a=X(q); s=ss(11,31,a); e=ss(27,41,a); u=ss(41,49,a); return W(q,peito=1-s+1e-9,bracoE=s*(1-e),anteE=s*e*(1-u),maoE=s*e*u)
def pLu(q): # a luva: cada dedo com o seu osso, a dobrar no nó e a meio
    a=X(q); u=ss(38,47,a); e=ss(27,41,a); w=W(q,bracoE=(1-e),anteE=e*(1-u),maoE=e*u+1e-9); p=q-A((57,58,3)); x,z=X(p),Z(p); cs=[]; D=[]
    for i,(h,r) in enumerate(MAO): h-=58; D.append(cad(p,[(3.4,h*.96,-8.2,r*.98),(8.6,h,-4.6,r),(9.2,h,2.2,r),(4.4,h,7.4,r),(-2.4,h*.98,7.2,r*.92)],1.4))
    D.append(cad(p,[(-7.4,8.4,4.4,4.1),(-3,9.8,9.2,3.8),(2.4,9,10.6,3.3)],2)); D=np.stack(D,-1); s=np.exp(-np.clip(D-D.min(1,keepdims=True),0,40)/.4); s/=s.sum(1,keepdims=True); d=D.min(1); f=ss(1.4,-.4,d)
    k=ss(1.5,7,x+.9*np.clip(z+6,0,99)*(x>-3)); k=np.where(z>3.5,1.,k)*ss(-5.5,-3.5,x); m=ss(-2.2,2.6,z)*1.; g=w[:,NO['maoE']]*f; w[:,NO['maoE']]-=g
    for i in range(4): v=g*s[:,i]; w[:,NO['dedo%dE'%(i+1)]]+=v*k*(1-m); w[:,NO['dedo%dbE'%(i+1)]]+=v*k*m; w[:,NO['maoE']]+=v*(1-k)
    v=g*s[:,4]; o=ss(2,6,z); n=ss(-4.6,-1.4,x+.2*(z-9)); w[:,NO['maoE']]+=v*(1-o); w[:,NO['polE']]+=v*o*(1-n); w[:,NO['polbE']]+=v*o*n; return w
def pCal(q):
    y,a=Y(q),X(q); k=ss(31,18,y)*ss(1,11,a); c=ss(21,12,y); t=c*ss(14,9,y)*.5; r=wTron(q,1-k); return W(q,coxaE=k*(1-c),canelaE=k*(c-t),peE=k*t,**r)
def pBo(q): t=ss(10,20,Y(q))*.7; b=ss(5.5,13,Z(rb(q)))*(1-ss(9,15,Y(q))*.0); return W(q,peE=(1-t)*(1-b)+1e-9,canelaE=t*(1-b),pon1E=b)
def pCara(p): # queixo e barba seguem sempre a cabeça; só o pescoço cede
    t=np.maximum(ss(56,64,Y(p)),ss(2.6,.4,np.minimum(rosto(p),barba(p))))
    b=ss(4.2,.2,pboca(p))*ss(8,12,Z(p))*ss(4,2,np.abs(rosto(p))); w=W(p,peito=1-t+1e-9,cabeca=t); return w*(1-b[:,None])+W(p,boca=1)*b[:,None]
um=lambda n:(lambda p:W(p,**{n:1}))
par=lambda f:(lambda p:lados(p,f))
# ================= PEÇAS =================
# camadas: (volume, cor, junção, brilho). A primeira é a base; as outras nascem dela
cor=lambda s:(lambda p:tile(s,p))
def grad(s,t,a,b,k=1,e=1): return lambda p:mix(tile(s,p),hx(t),ss(a,b,p[...,e])*k)
def P(cam,peso,n,h=.5,l=1,cava=None,m=0,ao=1,det=1.): return dict(cam=cam,peso=peso,n=n,h=h,l=l,cava=cava,m=m,ao=ao,det=det)
def bolsa(i,osso,n):
    c,ry,s=BD[i]; f=lambda g:poe_(g,c,ry,s); return P([(f(bo1),grad('#96481d','#6d3014',30,21,.7),0,.15),(f(bo2),grad('#cc7430','#a9551f',36,26,.7),.35,.25),(f(bo3),cor('#ffc62a'),.3,1)],um(osso),n)
PEC={
 'capacete':P([(capac,cCap,0,1.)],um('capacete'),4600,.55),
 'cabeca':P([(cara,cCara,0,.12),(lambda p:smax(rosto(p)+.55,np.maximum(pboca(p)+.1,4-Z(p)),.1),cBoca,0,0),(cabelo,grad('#553a30','#38241f',70,92),.5,.15),(barba,grad('#4a2f28','#2a1916',62,48),.5,.15)],pCara,7200,.45),
 'dentes':P([(dentes,grad('#fffaf0','#e6d6c8',68,72,.6),0,.5)],um('boca'),620,.3,l=0,ao=.5),
 'olho':P([(lambda p:ell(p,OL,(7.3,7.5,8)),grad('#ffffff','#b7b3dc',85,90.5,.9),0,.5)],um('cabeca'),420,.45,l=0,m=1,ao=.35),
 'iris':P([(lambda p:smax(ell(p,OL,(7.45,7.65,8.15)),ln((p-A((6.7,83.9,21)))*A((1,1,.25)))-3.5,.15),grad('#7a4420','#3a1c12',82,87),0,.4),(lambda p:smax(ell(p,OL,(7.6,7.8,8.3)),ln((p-A((6.6,83.9,21)))*A((1,1,.25)))-2.3,.15),cor('#120a12'),0,.4),(lambda p:smax(ell(p,OL,(7.75,7.95,8.45)),ln((p-A((7.7,85.4,21)))*A((1,1,.25)))-.95,.15),cor('#ffffff'),0,0)],um('cabeca'),420,.22,l=0,m=1,ao=0),
 'palp':P([(lambda p:ell(p,(8.6,84.2,14),(8.,8.2,8.2)),grad('#e59a72','#c06f50',80,90),0,0)],um('palpE'),160,.7,l=0,m=1,ao=0),
 'sobr':P([(sobr,grad('#2c1a18','#1b1013',94,88),0,.1)],um('sobE'),460,.4,l=.6,m=1,ao=.6),
 'camisa':P([(pano,cPano,0,0),(punho_,grad('#f3dcb6','#d8b187',58,46),.5,0),(tapa,cor('#f0d8b0'),.4,0),(colete,grad('#54393c','#3a272c',60,34),.4,.12),(gola,grad('#f3dcb4','#d9b88a',64,48),.4,0),(botao,cor('#8a5638'),.3,.5)],par(pCam),6900,.55),
 'braco':P([(braco,lambda p:mix(tile(PELE,p),hx('#cf7f5c'),ss(60,49,Y(p))*.6),0,.1)],par(pBr),700,.6),
 'luva':P([(luva,cLuva,0,.22),(cano_,grad('#6b3a2d','#4f2822',62,48),.8,.2),(debrum,cor('#a4623f'),.5,.2)],par(pLu),5200,.45),
 'calcas':P([(calcas,grad('#303f98','#1f276a',16,33),0,0),(bainha,grad('#3f50b0','#2c3a8a',14,9),.5,0),(fita,cor('#c3cbf0'),.3,.5)],par(pCal),4200,.55),
 'cinto':P([(cinto,grad('#6b3a2c','#4e281f',36,28),0,.2)],par(pTr),1100,.6),
 'fivela':P([(fivela,grad('#ffd23a','#f79a10',37,27),0,1.)],par(pTr),900,.4),
 'bolsaD':bolsa(0,'bolsaD',1700),'bolsaE':bolsa(1,'bolsaE',1500),
 'bota':P([(bota,grad('#5c3a2f','#402620',14,4),0,.35),(biq,grad('#6b4133','#4a2b23',14,5),.4,.45),(fivb,cor('#c9702e'),.35,.25),(sola,grad('#a06a52','#6b4236',6,1),.4,.1)],par(pBo),7600,.5),
 'martelo':P([(cabo,grad('#d5803a','#9d4f1e',70,34),0,.25),(anilha,cor('#7f86a8'),.3,.8),(ferro_,cFerro,.3,.9)],um('martelo'),2700,.5),
 'planta':P([(rolo,lambda p:mix(tile('#4d7cee',p),hx('#1f3a8c'),ss(6.9,5.6,ln((p-A((57,0,3)))[...,[0,2]]))),0,.15)],um('planta'),900,.45),
}
def junta(Pc): # o volume final de uma peça, com todas as camadas (as que têm um quinto valor são só pintura: dão cor e não volume)
    def f(p):
        d=Pc['cam'][0][0](p)
        for g,_,k,_ in [c for c in Pc['cam'][1:] if len(c)<5]: e=g(p); d=smin(d,e,k) if k else np.minimum(d,e)
        return smax(d,-Pc['cava'](p),.8) if Pc['cava'] else d
    return f
def corta(v,t,g): # abre a malha ao longo de g=0: cada cor acaba numa linha limpa, sem serrilha
    g=np.where(np.abs(g)<.07,0,g); s=np.sign(g); a=s[t]; cru=(a.max(1)>0)&(a.min(1)<0)
    if not cru.any(): return v,t
    V=list(v); T=[]; H={}
    def meio(i,j):
        k=(min(i,j),max(i,j))
        if k not in H: r=g[i]/(g[i]-g[j]); H[k]=len(V); V.append(v[i]+(v[j]-v[i])*r)
        return H[k]
    for tri in t[cru]:
        S=[s[i] for i in tri]; z=[i for i in range(3) if S[i]==0]
        if z: o=z[0]; i,j,k=tri[o],tri[(o+1)%3],tri[(o+2)%3]; m=meio(j,k); T+=[(i,j,m),(i,m,k)]; continue
        o=[i for i in range(3) if S[i]!=S[(i+1)%3] and S[i]!=S[(i+2)%3]][0]; i,j,k=tri[o],tri[(o+1)%3],tri[(o+2)%3]; m,n=meio(i,j),meio(i,k); T+=[(i,m,n),(m,j,k),(m,k,n)]
    return A(V),np.r_[t[~cru],A(T,int)]
def grade(f,v,e): return np.stack([f(v+A(o)*e)-f(v-A(o)*e) for o in np.eye(3)],-1)/(2*e)
def poeN(f,v):
    n=grade(f,v,.32); n/=ln(n)[:,None]+1e-9; return n
FAT=[1.]; SOLTAS=(); FINA=False; LIM=[(-94,95),(-2,130),(-44,46)]; ARE=(1.12,26)   # limites da grelha e quanto clareiam as arestas (outras personagens mudam-nos)
def faz_(nome):
    Q=PEC[nome]; f=junta(Q); g=np.stack(np.meshgrid(*[np.arange(a,b,2.) for a,b in LIM],indexing='ij'),-1); d=f(g); m=d<2.6
    if Q['m']: m&=g[...,0]>-3
    ix=np.where(m); lo=A([g[...,k][m].min() for k in range(3)])-1.5; hi=A([g[...,k][m].max() for k in range(3)])+1.5; h=Q['h']
    ax=[np.arange(lo[k],hi[k]+h,h) for k in range(3)]; G=np.zeros([len(a) for a in ax],np.float32)
    for i in range(0,len(ax[0]),24): G[i:i+24]=f(np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1))
    v,t,_,_=marching_cubes(G,0,spacing=(h,)*3); v=(v+lo).astype(float)
    # detalhe onde a forma curva mais e onde a cor muda; menos nas partes lisas
    import pymeshlab as ml
    lap=np.abs(sum(f(v+A(o)*1.)+f(v-A(o)*1.) for o in np.eye(3))-6*f(v)); C=np.stack([c[0](v) for c in Q['cam']],-1); q=1+np.clip(lap,0,3)*.7
    if C.shape[1]>1: s=np.sort(C,1); q+=1.3*(s[:,1]-s[:,0]<.8)
    if nome=='cabeca': q+=1.6*((v[:,2]>8)&(v[:,1]>62)&(v[:,1]<93)); q*=np.where((v[:,1]>96)|(v[:,1]<54),.25,1)
    if Q.get('fio') and C.shape[1]>1: q=q*(1+Q['fio']*(s[:,1]-s[:,0]<.45)) # mais malha onde a cor muda: linhas sem serrilha
    if Q.get('q'): q=q*Q['q'](v)
    M=ml.MeshSet(); M.add_mesh(ml.Mesh(v,t.astype(np.int32),v_scalar_array=q)); alvo=int(Q['n']*FAT[0])
    if len(t)>alvo: M.meshing_decimation_quadric_edge_collapse(targetfacenum=alvo,qualitythr=.45,preservenormal=True,qualityweight=True,optimalplacement=True)
    c=M.current_mesh(); v,t=c.vertex_matrix(),c.face_matrix()
    for _ in range(3): n=grade(f,v,.12); s=f(v)[:,None]*n/((n*n).sum(1,keepdims=True)+1e-6); v=v-np.clip(np.nan_to_num(s),-.35,.35)
    n=grade(f,v,.3); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*n[t].sum(1)).sum()<0: t=t[:,::-1]
    K=len(Q['cam'])
    for k in range(1,K):
        D=np.stack([c[0](v) for c in Q['cam']],-1); v,t=corta(v,t,D[:,k]-np.min(np.delete(D,k,1),1))
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); t=t[ln(fn)>1e-5]
    D=np.stack([c[0](v[t].mean(1)) for c in Q['cam']],-1); dono=D.argmin(1)
    n=poeN(f,v); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); vn=np.zeros_like(v); [np.add.at(vn,t[:,k],fn) for k in range(3)]; vn/=ln(vn)[:,None]+1e-9; bad=((n*vn).sum(1)<.35)|~np.isfinite(n).all(1); n[bad]=vn[bad]
    n=n*.7+vn*.3; n/=ln(n)[:,None]+1e-9
    ch=np.unique(np.c_[t.ravel(),np.repeat(dono,3)],axis=0,return_inverse=True); U,inv=ch[0],np.asarray(ch[1]).ravel(); t=inv.reshape(-1,3); v,n=v[U[:,0]],n[U[:,0]]; qm=U[:,1]
    co=np.zeros((len(v),3)); gl=np.zeros(len(v))
    for k in range(K): e=qm==k; co[e]=Q['cam'][k][1](v[e]) if e.any() else 0; gl[e]=Q['cam'][k][3]
    # arestas gastas mais claras, reentrâncias mais fundas: como pintado à mão
    if Q['ao']: lp=sum(f(v+A(o)*1.3)+f(v-A(o)*1.3) for o in np.eye(3))/6-f(v); lp=np.clip(lp*Q['det'],-.5,.42); co=np.where(lp[:,None]>.06,mix(co,np.minimum(255,co*ARE[0]+ARE[1]),np.clip((lp-.06)*2.1,0,.6)),co*(1+np.minimum(0,lp+.02)[:,None]*1.0))
    w=Q['peso'](v); out=[(v,n,t,co,w,gl,Q['l'],Q['ao'])]
    if Q['m']: out.append((v*A((-1,1,1)),n*A((-1,1,1)),t[:,::-1],co,w[:,TROCA],gl,Q['l'],Q['ao']))
    return nome,out
FORA=('dentes','iris','palp')
def tudo(p):
    d=np.full(len(p),40.)
    for nm,Q in PEC.items():
        if nm in FORA: continue
        f=junta(Q); d=np.minimum(d,f(p)); 
        if Q['m']: d=np.minimum(d,f(espelho(p)))
    return d
def sombra_(a): # luz tapada pelo próprio corpo: perto (contacto) e ao largo
    v,n=a; o=np.zeros(len(v))
    for r,k in ((1.2,.34),(3.,.3),(6.5,.26),(13,.2)): o+=k*np.clip(1-tudo(v+n*r)/r,0,1)
    return o
def grava(sai,alvo,const,cap,quem,mao_,mais={}): # mao_: peças desenhadas à mão (linhas finas, pedras), que ficam no fim e não se simplificam
    FAT[0]=alvo/sum(q['n']*(2 if q['m'] else 1) for q in PEC.values())
    with ProcessPoolExecutor(4) as ex:
        R=dict(ex.map(faz_,PEC)); R.update(mao_); L=[(k,x) for k in R for x in R[k]]
        fs=[[ex.submit(sombra_,(a,b)) for a,b in zip(np.array_split(x[0],max(1,len(x[0])//1200)),np.array_split(x[1],max(1,len(x[0])//1200)))] for _,x in L]; ao=[np.concatenate([f.result() for f in q])*x[7] for q,(_,x) in zip(fs,L)]
    V=[];N=[];T=[];C=[];I=[];Wt=[];n0=0
    for (nm,(v,n,t,c,w,g,l,_)),o in zip(L,ao):
        V.append(v);N.append(np.c_[np.nan_to_num(n)*127,np.full(len(v),l*100)*(ss(.35,.8,np.clip(1-o,0,1)) if FINA else 1)]);T.append(t+n0);n0+=len(v);C.append(np.c_[c,g*255,(1-np.clip(o,0,1))*255]); ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=ww.sum(1,keepdims=True); q=np.round(ww*255); q[:,0]+=255-q.sum(1); I.append(ix);Wt.append(q)
    c0=sum(len(x[0]) for k,x in L[:[k for k,_ in L].index(cap)])
    V,C=np.concatenate(V),np.concatenate(C); assert len(V)<65536 and np.isfinite(V).all(); b=lambda a,t:base64.b64encode(np.ascontiguousarray(np.concatenate(a) if isinstance(a,list) else a).round().astype(t).tobytes()).decode()
    if os.environ.get('PARTES'): np.savez(sai+'.npz',part=np.concatenate([np.full(len(x[0]),k) for k,x in L]))
    D=dict(ossos=[[n,-1 if q is None else NO[q],*map(float,c)] for n,q,c in OSSOS],cap=[c0,c0+len(R[cap][0][0])],fixo=sum(len(x[2]) for k,_ in mao_ if k not in SOLTAS for x in R[k])*3,**mais,p=b(V*200,'<i2'),n=b(N,'i1'),c=b(np.clip(C[:,:4],0,255),'u1'),o=b(C[:,4],'u1'),j=b(I,'u1'),w=b(Wt,'u1'),i=b(T,'<u2'))
    open(sai,'w').write(f'// Escultura 3D {quem}\nconst {const} = '+json.dumps(D)+';\n'); print('verts',len(V),'tris',sum(len(t) for t in T),{k:sum(len(x[2]) for x in R[k]) for k in R})
if __name__=='__main__': grava(sys.argv[1],int(sys.argv[2]),'ESC_OBRAS','capacete','do Zé Bob (gerada por fontes/zebob2-esculpe.py)',[linhas_()])
