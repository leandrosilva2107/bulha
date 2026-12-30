# Escultura 3D da árvore das frutas, fiel à imagem do Jorge (jogo/imagens/arvore/referencia-jorge.png). Medidas tiradas da imagem: x=(px-680)*.11, y=(1180-py)*.11. Gera arvore.js
import esculpe as E
from esculpe import *
CLARA,MEIA,ESC,FUNDO='#cf7b46','#924a35','#7d3f37','#2e1420'
MA,LA,PE=(-59,56.5,14),(47,47,15),(50,24.5,18) # maçã, laranja e pera
E.OSSOS=[('raiz',None,(0,0,0)),('anca','raiz',(0,24,0)),('peito','anca',(0,42,0)),('cabeca','peito',(1,62,0)),('copa','cabeca',(1,86,0)),('folhaT','copa',(-2,102,0)),('olhoD','cabeca',(-6.5,70,18)),('olhoE','cabeca',(10.5,70,17)),
 ('bracoD','peito',(-19,57,0)),('anteD','bracoD',(-34,57,0)),('maca','anteD',(MA[0],MA[1]+11,MA[2])),('bracoE','peito',(19,52,0)),('anteE','bracoE',(30,46,3)),('laranja','anteE',(LA[0],LA[1]+9,LA[2])),('pera','anteE',(PE[0],PE[1]+13,PE[2])),
 ('peD','anca',(-30,11,1)),('peE','anca',(22,12,1)),('peT','anca',(-3,12,-20)),('cascaA','peito',(1,60,0)),('cascaB','peito',(1,60,0)),('cascaC','peito',(-1,38,0))]
E.NO={n:i for i,(n,_,_) in enumerate(E.OSSOS)}
tile=lambda s,p:np.tile(hx(s),(len(p),1))
def cad(p,P,k=1.4):
    d=cone(p,P[0][:3],P[1][:3],P[0][3],P[1][3])
    for a,b in zip(P[1:],P[2:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),k)
    return d
def talha(p,cx=0,n=9,amp=1.): # sulcos da casca, a descer torcidos
    a=np.arctan2(X(p)-cx,Z(p)+.01)+.22*np.sin(Y(p)*.075+1)+.1*np.sin(Y(p)*.19); g=np.cos(a*n); return amp*ss(.55,1,g)
def cor(p,s,base=MEIA,luz=CLARA,esc=ESC): # s = quanto é sulco; por cima mais claro
    c=mix(tile(base,p),hx(luz),np.clip(.5+.5*np.sin(X(p)*.31+np.sin(Y(p)*.13)*2),0,1)*.35); return mix(c,hx(esc),np.clip(s,0,1)*.8)
# galho com a ponta cortada a direito, como na imagem
def galho(P,k=1.2):
    a,b=A(P[-2][:3],float),A(P[-1][:3],float); n=(b-a)/np.linalg.norm(b-a)
    def f(p):
        d=cad(p,P,k); q=np.zeros(d.shape)
        for i,(u,v) in enumerate(zip(P,P[1:])): # facetas
            q=q+0
        return smax(d,((p-b)@n),.7)
    f.b,f.n=b,n; return f
# ---- corpo: um tronco redondo, com a cara esculpida em relevo e enrolada à volta dele (u = distância ao longo da casca, y = altura)
CX=lambda y:np.interp(y,[29,42,62,84],[-3,-.5,1.5,1.5]); RU=20.
def uy(p): y=Y(p); return np.arctan2(X(p)-CX(y),Z(p)+1e-6)*RU,y
def enrola(P,R=23.): # do desenho (visto de frente) para a casca
    o=[]
    for x,y in P: k=x-1.5; a=min(abs(k)/R,.93); o.append((np.sign(k)*(np.arcsin(a)*RU+max(0,abs(k)-.93*R)*1.6),y))
    return o
def base(p): return smin(cad(p,[(-3,30,0,14.5),(-.5,43,0,16),(1.5,62,-.5,20.8),(1.5,80,-.5,19),(1.5,92,-.5,16.5)],7),ell(p,(-3,28,0),(18,9,16)),6)
MASC=enrola([(-15.5,100),(-19,84),(-20.5,74),(-21.8,58),(-14.5,49),(-11.5,51),(-7.5,39.5),(1.5,24.5),(9.5,41),(11.5,45),(20,52.5),(23.5,64),(22,74),(19,84),(14.5,98)])
OLD=enrola([(-1.4,83),(-2,71),(-4,65.6),(-10,64.8),(-13.4,68.6),(-14.2,75.4)]); OLE=enrola([(6.8,82),(6.4,71.5),(8.8,65.2),(13.4,64),(16.8,67.5),(17.2,73.8)])
BOCA=enrola([(-18,70),(-16,70.4),(-13,65.4),(-8.5,61.4),(-2,58.4),(5,57.6),(11.5,58.8),(17.2,62.4),(18.8,61.6),(15.8,54.6),(11.4,49.6),(5.5,46),(-.5,45),(-6,47),(-10.8,51.6),(-14.2,58.5)])
def monte(u,y,cu,cy,su,sy,h,r=0.): # um inchaço suave na casca
    a,b=u-cu,y-cy
    if r: co,si=np.cos(r),np.sin(r); a,b=co*a+si*b,-si*a+co*b
    return h*np.exp(-(a/su)**2-(b/sy)**2)
def relevo(u,y): # testa, sobrancelhas, nariz, bochechas, lábios e barba de madeira
    h=monte(u,y,-8,84.5,9,3.6,5.6,.38)+monte(u,y,11.5,83,8,3.6,5.4,-.42) # sobrancelhas pesadas e tristes
    h+=monte(u,y,-19,63.5,6,6,4.8)+monte(u,y,20.5,59.5,5.5,6,4.6) # bochechas puxadas pelo sorriso
    h+=monte(u,y,1.4,66.8,3.6,4.4,2.8)+monte(u,y,1.6,64,3.4,2.4,2) # nariz: um nó de madeira
    h+=monte(u,y,-6.5,62.2,8,2.2,2.2,-.2)+monte(u,y,9,60.6,8,2.2,2.2,.1) # por baixo dos olhos
    h+=monte(u,y,0,43.2,12,3.2,5.4) # lábio de baixo
    h+=monte(u,y,.6,34.5,6.5,8,6.6)+monte(u,y,0,79,4,8,1.2); return h # queixo comprido, em bico para a frente
def casca(p,u,y): # placas grossas de casca, com sulcos fundos e irregulares
    q=u/RU+.16*np.sin(y*.085+1.2)+.07*np.sin(y*.21+u*.1); a=np.abs(np.sin(q*4.5)); v=ss(.34,.0,a); w=ss(.3,0,np.abs(np.sin(q*9+.9+.4*np.sin(y*.12))))*ss(.2,.9,np.sin(y*.17+q*7)); return 3.8*v+1.7*w, np.maximum(v,w*.7)
NOS=[(52,66,6.5,7.5),(-41,45,4.6,5.4),(38,82,4,4.6)] # nós da madeira, atrás e de lado
SULC=[[(-10,97),(-7,97),(-10.4,85.5)],[(8.4,98),(11.4,98),(9.4,86.5)],[(15.4,93),(17.6,91),(16,81)],[(-1.4,41),(-.2,41),(1.2,28)],[(6,45),(7.6,45),(4.6,34)],[(-21.6,77),(-16,79.6),(-16.6,78)],[(-3,90),(4,91.4),(0,88.8)],[(-23,60),(-21,61),(-17.6,48)],[(23,57),(24.6,56),(19,47)]]
P2=lambda u,y,P:poly(u,y,P)
def buracos(u,y): return np.minimum.reduce([P2(u,y,OLD),P2(u,y,OLE)]),P2(u,y,BOCA)
def corpo(p):
    b=base(p); u,y=uy(p); m=P2(u,y,MASC); fr=ss(1.4,-1.4,m); sc,_=casca(p,u,y); h=relevo(u,y)*ss(3,-5,m)
    sul=np.minimum.reduce([P2(u,y,L) for L in SULC]); d=b+sc*(1-fr)*.95-2.8*fr-h+2.4*ss(.5,-.8,sul)*fr
    for cu,cy,ru,ry in NOS: r=np.sqrt(((u-cu)/ru)**2+((y-cy)/ry)**2); d=d-2.6*np.exp(-((r-1)/.34)**2)+3.6*ss(.8,.2,r)
    d=smax(d*.86,y-(96.5+2.6*np.sin(u*.42+.6)+1.6*np.sin(u*1.1)),1.2); d=smax(d,-ell(p,(1.5,103,-.5),(12.5,20,12.5)),1.4) # oco em cima, com o rebordo partido
    d=smin(d,cad(p,[(-18,58,5,5),(-24,65,4,4.4),(-28,73,2.5,2.8)]),3.5); d=smin(d,cad(p,[(18,53,5,5),(23.5,59,4,4),(27.5,66,2.5,2.4)]),3.5)
    o,bo=buracos(u,y); d=smax(d,-np.maximum(o,-(b+6)),.8); d=smax(d,-np.maximum(bo,-(b+11)),1.1) # olhos e boca são buracos a sério
    return d
def cCo(p):
    u,y=uy(p); b=base(p); m=P2(u,y,MASC); fr=ss(.8,-.8,m); _,v=casca(p,u,y); o,bo=buracos(u,y); h=relevo(u,y)
    t=mix(mix(tile(MEIA,p),hx('#b8653f'),np.clip(.5+.5*np.sin(u*.33+np.sin(y*.13)*2),0,1)*.7),hx(ESC),v*1.); t=mix(t,hx(ESC),ss(60,26,y)*.25)
    c=mix(tile('#cc7843',p),hx('#ec9f63'),np.clip(h/5.5,0,1)*.75); c=mix(c,hx('#b06139'),ss(.2,.9,np.sin(u*.8+np.sin(y*.16)*1.6))*.32); c=mix(c,hx('#96492f'),ss(3.4,.3,-m)*.7)
    c=mix(c,hx('#7a3a33'),ss(.7,-.4,np.minimum.reduce([P2(u,y,L) for L in SULC]))*.8); c=mix(t,c,fr)
    for cu,cy,ru,ry in NOS: r=np.sqrt(((u-cu)/ru)**2+((y-cy)/ry)**2); c=mix(c,hx('#c77d4c'),np.exp(-((r-1)/.3)**2)*.8); c=mix(c,hx(FUNDO),ss(.75,.4,r)*.85)
    c=mix(c,hx('#d98d58'),ss(94,97,y)*.7); c=mix(c,hx(FUNDO),ss(1.4,-.6,ell(p,(1.5,103,-.5),(12.5,20,12.5)))*.9)
    e=ss(.45,.05,np.minimum(o,bo)); return mix(c,hx(FUNDO),e)
# ---- olhos: globos cortados pela pálpebra pesada, dentro das órbitas
OC=[((-7.6,69.6),(6,5.6,4.8),(-.36,73)),((11.8,69),(5,5.6,4.8),(.4,72.4))]
def noc(i): (x,y),r,_=OC[i]; a=np.arcsin((x-1.5)/23.); return A((CX(y)+np.sin(a)*17.6,y,np.cos(a)*17.6)),a,r
def olho(i):
    c,a,r=noc(i); inc,ty=OC[i][2]
    def f(p): q=rot(p,c,ry=-a) if 0 else p-c; co,s=np.cos(a),np.sin(a); x=co*X(q)-s*Z(q); z=s*X(q)+co*Z(q); q=np.stack([x,Y(q),z],-1); return smax(ell(q,(0,0,0),r),Y(p)-ty+inc*x*-1.,.9)
    return f
def cOl(i): c,a,r=noc(i); return lambda p:mix(tile('#ffedc4',p),hx('#e3b67c'),ss(OC[i][2][1]-3.4,OC[i][2][1],Y(p))*.75)
def lingua(p): return smax(smin(smin(ell(p,(-2.5,47.5,11.5),(6.5,5,8)),ell(p,(6,47.2,11.5),(6.2,4.6,8)),2),ell(p,(1.6,44,9),(10,5,9)),3),base(p)+1.5,1)
cLi=lambda p:mix(tile('#74394a',p),hx('#4c2232'),ss(50,44,Y(p)))
def pTr(p): y=Y(p); a=ss(26,44,y); b=ss(46,66,y); c=ss(86,96,y); return W(p,anca=1-a+1e-6,peito=a*(1-b),cabeca=a*b*(1-c),copa=a*b*c)
# ---- raízes: abrem-se para todos os lados
D1=[[(-8,28,0,12),(-20,25,1,10),(-29,19,1.5,8.6),(-33,11,2,7)],[(-32,12,0,6.4),(-44,9,-3,4.8),(-55,1.6,-7,2.4)],[(-32,12,4,6),(-37,8,16,5),(-41,1.6,26,3)],[(-20,23,5,8),(-18,12,14,6),(-13,1.6,23,3)],[(-29,14,-4,6.4),(-34,8,-16,5),(-36,1.6,-26,2.6)],[(-32,11,3,5.4),(-45,6,9,4),(-52,1.4,14,2.2)],[(-20,20,-6,7),(-18,8,-15,4.6),(-15,1.6,-21,2.6)]]
D2=[[(3,28,0,12),(13,26,1,10),(21,20,1.5,8.6),(23.5,12,2,7)],[(23,12,0,6.4),(34,8.5,-3,4.7),(44,1.6,-8,2.4)],[(23,12,4,6),(28,8,16,5),(33,1.6,26,3)],[(12,23,5,8),(10,12,14,6),(5,1.6,23,3)],[(20,14,-4,6.4),(25,8,-16,5),(28,1.6,-26,2.6)],[(23,11,3,5.4),(35,6,9,4),(42,1.4,14,2.2)],[(11,20,-6,7),(10,8,-15,4.6),(7,1.6,-21,2.6)]]
D3=[[(-3,29,-4,11),(-3,22,-14,7.6),(-4,11,-24,5.6),(-6,1.8,-38,2.6)],[(-4,11,-23,4.6),(3,2,-34,2.4)]]
def raizes(L,cx):
    def f(p):
        d=None
        for P in L: q=cad(p,P,2.4); d=q if d is None else smin(d,q,2.4)
        a=np.sin(np.arctan2(X(p)-cx,Z(p)+1e-6)*7+np.sin(Y(p)*.3)*.8); return smax(d+1.2*ss(.45,1,a),.25-Y(p),.8)
    return f
def cRa(cx): return lambda p:mix(cor(p,ss(.35,1,np.sin(np.arctan2(X(p)-cx,Z(p)+1e-6)*7+np.sin(Y(p)*.3)*.8)),'#b0603d','#dc8a50'),hx(ESC),ss(9,0,Y(p))*.35)
def pRa(n,cx,s): return lambda p:(lambda t:W(p,anca=1-t+1e-6,**{n:t}))(ss(5,15,(X(p)-cx)*s)*.5+ss(27,13,Y(p))*.5)
def pRt(p): t=ss(-8,-22,Z(p)); return W(p,anca=1-t+1e-6,peT=t)
# ---- copa: os quatro galhos da imagem e mais três atrás, a sair do rebordo
G=[[(-10,82,6,7.4),(-21,88,8,5.4),(-29.5,103,7,3.8)],[(-6,87,9,8),(-9.5,96,9,7),(-16,110,11,4.4)],[(9,88,8,7.5),(9,98,6,5.8),(12,111,3,4)],[(13,81,5,7.4),(21,85.5,5,5.6),(31.5,98,6,4)],
 [(-8,84,-9,7),(-16,92,-15,5.2),(-21,105,-20,3.6)],[(5,86,-11,7.4),(6,97,-16,5.6),(1,110,-22,3.8)],[(14,82,-7,6.4),(23,89,-13,4.8),(27,100,-19,3.4)]]
def estria(p): return ss(.4,1,np.sin(X(p)*.8+Y(p)*.35+Z(p)*.9))
def copa(p):
    d=None
    for P in G: q=galho(P)(p); d=q if d is None else smin(d,q,1.6)
    return smax(d+.9*estria(p),-ell(p,(1.5,103,-.5),(9.5,18,9.5)),1)
def cGa(L):
    def f(p):
        c=cor(p,estria(p),'#ab5d3d',CLARA)
        if L is G: c=mix(c,hx('#cd7a47'),ss(4,9,Z(p))*ss(18,10,np.abs(X(p)))*.8)
        for P in L: g=galho(P); q=p-g.b; t=q@g.n; m=(t>-1.1)&(ln(q)<P[-1][3]+1.2); c[m]=hx('#e5a56c'); r=ln(q-t[:,None]*g.n); c[m&(r<P[-1][3]*.45)]=hx('#c98250') # topo cortado, com o anel da madeira
        return c
    return f
def pCopa(p): t=ss(84,94,Y(p)); return W(p,cabeca=1-t+1e-6,copa=t)
# ---- braços: dobram para a frente, com garfos em várias profundidades
BD=[[(-14,57,0,7.4),(-24,56.5,-3,5.8),(-34,57.5,-2,5.6),(-47,66.5,6,4.6),(-57,71,13,3.4),(-61,69.5,15,2.4)],[(-45,65.5,5,4.2),(-47,73,1,3.4),(-44,81,-3,3)],[(-33,57,-1,5),(-42,52.5,9,4.2),(-55,43.5,18,3.2)],[(-38,60,0,4),(-45,58,-9,3.2),(-51,62,-17,2.4)]]
BE=[[(14,52.5,0,7.4),(23,49,2,5.8),(30,45.5,4,5.5),(39,57.5,9,4.6),(45,63.5,13,3.5),(51,66.5,16,2.4)],[(38,57,8,4),(39,65,4,3.5),(39.5,74,0,3)],[(29,46,4,5),(38,41.5,11,3.9),(49.5,38.5,18,2.7)],[(44,63,12.5,2.7),(47,56.5,15,1.7)],[(35,52,6,3.8),(43,52,-4,3),(48,57,-12,2.3)]]
def braco(L):
    def f(p):
        d=None
        for P in L: q=galho(P)(p); d=q if d is None else smin(d,q,1.8)
        return d+.7*estria(p)
    return f
def pBr(l,x0,x1): return lambda p:(lambda s,t:W(p,peito=(1-s)+1e-6,**{'braco'+l:s*(1-t),'ante'+l:s*t}))(ss(16,23,np.abs(X(p))),ss(x0,x1,np.abs(X(p))))
# ---- fruta
def maca(p):
    q=p-A(MA); r=np.sqrt(X(q)**2+Z(q)**2); a=np.arctan2(X(q),Z(q)); d=ell(q,(0,0,0),(12,10.8,12))+.55*np.cos(a*5)*ss(3,-10,Y(q))*ss(1,6,r); d=smax(d,-ell(q,(0,11.4,0),(4.8,4,4.8)),2.6); return smax(d,-ell(q,(0,-11.8,0),(3.6,2.8,3.6)),2)
laranja=lambda p:smax(ell(p,LA,(9,8.6,9)),-ell(p,(LA[0],LA[1]+9.2,LA[2]),(2,1.5,2)),1)
pera=lambda p:smin(ell(p,PE,(9,8.4,9)),ell(p,(PE[0]-.3,PE[1]+8.4,PE[2]),(5.3,5.9,5.3)),5.5)
def cFr(a,b,c,r): return lambda p:mix(mix(tile(a,p),hx(b),ss(r*.05,r*1.1,(X(p)-c[0])*.4-(Y(p)-c[1])*.75-(Z(p)-c[2])*.45)),hx('#ffffff'),ss(3.,1.2,ln((p-A((c[0]-r*.36,c[1]+r*.55,c[2]+r*.72)))))*.5)
pe=lambda L:(lambda p:np.minimum.reduce([cad(p,P,.6) for P in L]))
# ---- folhas: (pé, ponta, largura, osso, para onde olha a face)
def F(b,t,w,o,n=(0,.25,1)): return (A(b,float),A(t,float),w,o,A(n,float))
FT=[F((-3,95,3),(3.5,119,9),16,'folhaT',(-.5,.35,1)),F((3,94,-4),(13,112,-9),11,'folhaT',(.7,.4,-.6)),F((-4,95,-4),(-13,109,-11),10,'folhaT',(-.8,.5,-.4)),
 F((-27,93,8),(-43,89,14),10,'copa',(-.3,.9,.6)),F((-20,84,4),(-31,75,8),8,'cabeca',(-.6,.3,.8)),F((16,90,8),(26,104,11),8,'copa',(.6,.2,.9)),F((22,86,3),(36,76,7),10,'cabeca',(.5,.7,.6)),
 F((-18,94,-15),(-31,90,-24),9,'copa',(-.4,.9,-.3)),F((3,100,-17),(12,96,-30),9,'copa',(.2,.8,-.7)),F((24,92,-14),(37,90,-21),8.5,'copa',(.4,.9,-.4)),F((-19,72,-8),(-31,66,-13),8,'cabeca',(-.6,.7,-.5)),F((6,70,-20),(12,57,-26),9,'cabeca',(.2,.4,-1)),F((-6,52,-16),(-11,40,-22),8,'peito',(-.3,.4,-1)),
 F((-17,39,9),(-17,52,18),9,'peito',(-.6,.2,1)),F((-13,45,13),(-15,31,21),8.5,'peito',(-.1,.3,1)),F((-18,43,4),(-29,33,8),7.5,'peito',(-.7,.6,.6)),F((14,40,9),(24,34,15),7.5,'peito',(.6,.5,.8)),F((14,42,8),(24,46,12),6,'peito',(.5,.8,.6)),F((13,37,10),(17,26,17),6,'peito',(.5,.3,1)),
 F((-14,10,17),(-10,2.4,33),9,'peD',(.3,1,.25)),F((32,10,3),(38,21,5),8,'peE',(.5,.3,.9)),F((31,10,5),(25,17,9),6,'peE',(-.4,.5,.9)),F((-34,10,-14),(-42,18,-20),7.5,'peD',(-.6,.5,-.7))]
FD=[F((-57,71,13),(-72,68,20),8.5,'anteD',(-.4,.9,.4)),F((-47,70,3),(-57,83,6),8,'anteD',(-.6,.3,.8)),F((-42,53,10),(-44,37,14),10,'anteD',(-.3,.2,1)),F((-26,54,-4),(-31,43,-6),7,'bracoD',(-.4,.3,.9)),F((-50,61,-15),(-62,57,-22),8,'anteD',(-.4,.9,-.3)),F((-45,79,-3),(-38,89,-9),7,'anteD',(.4,.5,-.8))]
FE=[F((47,65,14),(59,76,18),8.5,'anteE',(-.5,.6,.8)),F((50,65,16),(62,57,21),9,'anteE',(.5,.7,.6)),F((47,55,17),(53,62.5,22),5.5,'laranja',(-.4,.5,1)),F((38,42,12),(31,27,15),10,'anteE',(-.4,.2,1)),F((50,38.5,20),(62,34,25),7.5,'pera',(.2,.9,.5)),F((46,55,-9),(57,53,-17),8,'anteE',(.3,.9,-.3)),F((39.5,72,0),(32,82,-5),7,'anteE',(-.5,.5,-.7))]
def loc(p,l):
    b,t,w,o,n=l; L=np.linalg.norm(t-b); u=(t-b)/L; n=n-u*(n@u); n/=np.linalg.norm(n); v=np.cross(n,u); q=p-(b+t)/2; return q@u,q@v,q@n,L
def folha(p,l):
    x,y,z,L=loc(p,l); w=l[2]; x2=x+.08*L*(np.abs(y)/w*2)**2; h=L/2; R=(h*h+w*w/4)/w; d=np.sqrt(x2**2+(np.abs(y)+R-w/2)**2)-R; z=z+.02*x*x-.3*np.abs(y); return smax(d*.9,np.abs(z)-1.35,1.2)
def folhas(L): return lambda p:np.minimum.reduce([folha(p,l) for l in L])
def qual(p,L): return np.argmin(np.stack([folha(p,l) for l in L]),0)
def cFo(L):
    def f(p):
        k=qual(p,L); c=tile('#8fc233',p)
        for i,l in enumerate(L):
            x,y,z,_=loc(p,l); m=k==i; e=ss(-.15,.15,y)[m]; c[m]=mix(tile('#93c636',p[m]),hx('#5d9a2c'),e); r=np.maximum(ss(.55,.2,np.abs(y)),0)[m]; c[m]=mix(c[m],hx('#3f7424'),r*.85)
        return c
    return f
def pFo(L):
    def f(p): 
        k=qual(p,L); w=np.zeros((len(p),len(E.OSSOS)))
        for i,l in enumerate(L): w[k==i,E.NO[l[3]]]=1
        return w
    return f
# ---- manha: placas de casca grossa que tapam o tronco (ossos próprios, para saírem de dentro)
CP={'cascaA':[[(-30,54),(-26,62),(-27,80),(-33,92),(-41,84),(-43,66),(-38,52)],[(29,50),(27,62),(28,80),(34,93),(41,82),(42,64),(37,49)],[(47,70),(45,86),(51,96),(57,84),(56,68)],[(-48,68),(-47,84),(-53,94),(-60,85),(-58,66)]],
 'cascaB':[[(47,46),(46,60),(50,66),(57,62),(58,46),(53,40)],[(60,64),(59,82),(66,92),(66,60)],[(-49,44),(-48,58),(-53,63),(-60,58),(-59,42)],[(-62,64),(-61,84),(-66,92),(-66,60)],[(62,38),(61,54),(66,56),(66,36)],[(-62,38),(-61,54),(-66,56),(-66,36)]],
 'cascaC':[[(-14,29),(-13,42),(-19,49),(-27,46),(-27,30),(-21,25)],[(-30,27),(-30,45),(-36,48),(-41,38),(-38,27)],[(13,28),(12,40),(19,47),(26,44),(27,31),(21,24)],[(30,27),(29,44),(35,48),(41,40),(39,27)]]}
def placa(n):
    def f(p):
        u,y=uy(p); d=None
        for P in CP[n]:
            m=P2(u,y,P); a=np.abs(base(p)-6.8-.9*np.sin(u*.5+y*.13))-3.2+1.9*ss(.55,.0,np.abs(np.sin(u*.36+.5*np.sin(y*.17)))); q=smax(a,(m+.7*np.sin(y*.55+u*.3))*.8,2.2); d=q if d is None else np.minimum(d,q)
        return d
    return f
def cPl(p):
    u,y=uy(p); v=ss(.55,.0,np.abs(np.sin(u*.36+.5*np.sin(y*.17)))); c=mix(tile('#ad6a3e',p),hx('#dfa066'),ss(6.5,10.5,base(p))*.75); c=mix(c,hx('#5d3527'),v*.9); return mix(c,hx('#86a83a'),ss(.6,.95,np.sin(u*.37+1)*np.sin(y*.23+2))*.85)
E.PARTES.clear(); E.PARTES.update({
 'corpo':pt(corpo,cCo,pTr,8200,.42),
 'olhoD':pt(olho(0),cOl(0),'olhoD',260,.35,g=.3,l=0),'olhoE':pt(olho(1),cOl(1),'olhoE',260,.35,g=.3,l=0),'lingua':pt(lingua,cLi,pTr,220,.45,l=0),
 'raizD':pt(raizes(D1,-30),cRa(-30),pRa('peD',-14,-1),2100,.6),'raizE':pt(raizes(D2,22),cRa(22),pRa('peE',8,1),2100,.6),'raizT':pt(raizes(D3,-3),cRa(-3),pRt,700,.6),
 'copa':pt(copa,cGa(G),pCopa,2000,.55),
 'bracoD':pt(braco(BD),cGa(BD),pBr('D',29,38),1300,.5),'bracoE':pt(braco(BE),cGa(BE),pBr('E',26,34),1400,.5),
 'cascaA':pt(placa('cascaA'),cPl,'cascaA',620,.6),'cascaB':pt(placa('cascaB'),cPl,'cascaB',420,.6),'cascaC':pt(placa('cascaC'),cPl,'cascaC',520,.6),
 'maca':pt(maca,cFr('#e8213f','#a30f24',MA,11),'maca',640,.5,g=.8),'pesM':pt(pe([[(MA[0],MA[1]+6,MA[2],1.1),(MA[0]-1,MA[1]+13.5,MA[2],1.2)]]),ESC,'maca',50,.35),
 'laranja':pt(laranja,cFr('#ff8420','#d64e0c',LA,8.8),'laranja',460,.5,g=.6),'pera':pt(pera,cFr('#ffd034','#cf8c10',PE,8.8),'pera',500,.5,g=.6),'pesP':pt(pe([[(PE[0]-.2,PE[1]+11,PE[2],1),(PE[0]-.5,PE[1]+15,PE[2],1)]]),ESC,'pera',50,.35),
 'folhasT':pt(folhas(FT),cFo(FT),pFo(FT),2300,.45,g=.2),'folhasD':pt(folhas(FD),cFo(FD),pFo(FD),760,.45,g=.2),'folhasE':pt(folhas(FE),cFo(FE),pFo(FE),860,.45,g=.2),
})
E.SEMAO=('olhoD','olhoE','cascaA','cascaB','cascaC')
if __name__=='__main__': E.grava('arvore.js','ESC_ARVORE','folhasT','folhasE','da árvore das frutas (gerada por fontes/arvore-esculpe.py)')
