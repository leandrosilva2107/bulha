# Escultura 3D do Pseudo pelo método do Zé Bob: o rapaz é uma só pele, e por cima assentam o capuz (com focinho, orelhas e máscara), o colete, as luvas, os calções e as pantufas, cada um num volume só, com as cores em corte limpo.
# Tem o esqueleto de uma pessoa: ombro, cotovelo, pulso, quatro dedos e polegar com duas dobras, anca, joelho, tornozelo e dedos dos pés. Volumes e madeixas de lobo2-esculpe.py; mesmos ossos e medidas.
# Gerar: PARTES=1 python3 lobo3-esculpe.py ../lobo.js 38000; depois muda-lobisomem.py e `boneco` de mapas/alivia.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
L2=importlib.import_module("lobo2-esculpe"); CO=importlib.import_module("lobos-comum"); ZB=CO.ZB; E=L2.E
DED=[(-4.3,-1.3),(-1.45,.1),(1.45,.4),(4.3,-.5)]                      # mindinho, anelar, médio, indicador
PE_X=[(-6.8,0),(0,2.6),(6.8,0)]
rp=L2.rp; Rp=rp(np.eye(3)+np.array([12.5,0,0])) if False else None
import numpy as np
_o=np.array([12.5,0,0]); _R=np.stack([rp((_o+e)[None])[0] for e in np.eye(3)],1); dePe=lambda q:tuple(_o+_R.T@np.array(q,float))
novos=[('dedo%d'%(i+1),'dedos',(49.6+l*.5,68.7,z)) for i,(z,l) in enumerate(DED)]+[('dedo%db'%(i+1),'dedo%d'%(i+1),(53.2+l*.8,69,z*1.04)) for i,(z,l) in enumerate(DED)]+[('pol','mao',(43.8,66.9,5.4)),('polb','pol',(47.6,66.2,9.2))]+[('pon%d'%(i+1),'pe',dePe((x*.95,6.4,11+e))) for i,(x,e) in enumerate(PE_X)]
MX_=CO.prepara(L2,novos,{'dedosD':(-49.6,68.4,0),'dedosE':(49.6,68.4,0)})
globals().update({k:v for k,v in vars(ZB).items() if not k.startswith('__')})
PELO,ESC,MEIO,CLARO,CREME,PATA,GAR,PELE,PELE2,LAR,FORRO='#35688a','#1f3d58','#4f88aa','#a3cbe0','#f3ece0','#26405a','#fbf0dc','#dc9468','#a85c40','#ff7a2c','#2a2038'
ZB.LIM=[(-72,73),(-2,137),(-54,34)]; ZB.ARE=(1.1,A([14,13,12])); ZB.FINA=True
pw_=lambda m:CO.dono(m)
MX_=[m for m in MX_ if not(abs(m['a'][1]-113)<.01 and abs(abs(m['a'][0])-6.4)<.01)]
for m in MX_:
    m['w']*=1.12; m['g']*=1.15; m['m']=min(.8,m['m']+.12); x,y,z=np.abs(m['a'][0]),m['a'][1],m['a'][2]
    if CO.dono(m)[:4]=='cane': m['a']=m['a']-(0,3.2,0); m['lo']=m['lo']-(0,3.2,0); m['c0']=hx('#8dbad2'); m['c1']=hx('#f3ece0')
    elif 45<y<78 and z>7 and x<14: m['c0']=hx('#d5d9dc'); m['c1']=hx('#fbf6ec'); m['m']=.62   # a orla do colete é toda de pelo claro
TF={k:[] for k in ('capuz','colete','luva','bota','rabo')}
for m in MX_:
    o=pw_(m); k='capuz' if o=='cabeca' else 'rabo' if o[:4]=='rabo' else 'luva' if o[:4] in('ante','mao'+o[-1],'dedo') else 'bota' if o[:4]=='cane' or o[:2]=='pe' and o!='peito' else 'colete'
    if k in('luva','bota') and m['a'][0]<0: continue
    TF[k].append(m)
print({k:len(v) for k,v in TF.items()})
mad_=lambda k:(lambda p:CO.juntaMad(p,TF[k]))
# ================= CORPO =================
def pele(p): # ombros, braços e pernas saem do mesmo volume
    q=ab(p); d=smin(L2.torax(p),L2.ventre(p),2.4); d=smin(d,L2.bacia(p),2); d=smin(d,L2.pescoco(p),3); d=smin(d,L2.ombro(q),2.4); d=smin(d,L2.bracoF(q),2); d=smin(d,L2.anteF(q),1.4)
    d=smin(d,L2.coxaF(q),2); d=smin(d,L2.canelaF(q),1.4); d=smin(d,ell(q,(26.4,67.6,-3.1),(1.9,1.8,1.4)),1.2)   # bico do cotovelo
    d=smin(d,ell(q,(10.4,27.2,5.9),(2.5,2.7,1.9)),1); d=smin(d,ell(q,(12.6,64.6,-.4),(4,4.4,4.6)),2); return smax(d,-ell(p,(0,54.6,8.6),(.7,1.,1.4)),.6)          # joelho e umbigo
def Wm(p,**k):
    w=np.zeros((len(p),len(OSSOS)))
    for n,v in k.items(): w[:,NO[n]]+=v
    return w
def pPele(p):
    q=ab(p); x,y=X(q),Y(p); br=ss(8.5,16.5,x)*ss(58,62,y); co=ss(22.5,29.5,x); pu=ss(36,42,x); pr=ss(49,40,y); jo=ss(31,22.5,y); to=ss(15.5,9,y); t=ss(49,57,y); n=ss(69,76,y)*(1-br)
    return Wm(p,anca=(1-t)*(1-pr),peito=t*(1-n)*(1-br),cabeca=t*n,bracoE=t*br*(1-co),anteE=t*br*co*(1-pu),maoE=t*br*co*pu,coxaE=(1-t)*pr*(1-jo),canelaE=(1-t)*pr*jo*(1-to),peE=(1-t)*pr*jo*to)
def cPele(p): x=np.abs(X(p)); return mix(mix(L2.cPele(p),hx('#7c3f30'),ss(69,75,Y(p))*ss(9,7,x)*.6),hx('#f0ac7e'),ss(70,73,Y(p))*ss(10,14,x)*.35)
# ================= CARA =================
FE,LS,LI=L2.FE,L2.LS,L2.LI
def cCara(p): return mix(cCara_(p),hx(ESC),ss(95,99,Y(p))) # o alto da cabeça só se vê a mudar de forma
def cCara_(p):
    q=ab(p); x,y,z=X(p),Y(p),Z(p); c=tile(PELE,p); c=mix(c,hx('#d0704f'),np.exp(-ln((q-A((8.8,84,12)))/A((4.4,3,6)))**2)*.4); return mix(c,hx('#8f4c36'),np.maximum(ss(85.6,88.6,y)*ss(4,8,z)*.5,ss(12.2,15,np.abs(x))*.4)) if 0 else mix(mix(c,hx('#b2553f'),ss(.7,.0,np.minimum(cad(p,LS,.8),cad(p,LI,.8)))*.6*ss(8.8,7,np.abs(x))),hx('#8f4c36'),np.maximum(ss(85.6,88.6,y)*ss(4,8,z)*.5,ss(12.2,15,np.abs(x))*.4))
rasgo=lambda p:np.maximum(cad(p,[(a,b,c-.1,r+.1) for a,b,c,r in FE],.4),6-Z(p))
beico=lambda p:np.maximum(np.minimum(cad(p,LS,.8),cad(p,LI,.8))-.02,np.abs(X(p))-8.4)
# ================= CAPUZ =================
CAR=L2.CAR; OD,OE=L2.OD,L2.OE
fD,ID=L2.orelha(OD); fE,IE=L2.orelha(OE)
orel=lambda p:np.minimum(fD(p),fE(p))
def capuz(p): return smin(L2.capuz(p),orel(p),2.2)
def masc(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(q); m=np.maximum(y-(103.2-.5*np.abs(x-9.4)),x-17.2+.02*(y-95)**2); m=np.maximum(m,6.5-z); return np.maximum(m,-np.maximum(np.maximum(x-3.6-.1*np.abs(z-16),97.2-y+.35*x),11.5-z))
nar=L2.nar; rem=L2.remendo; pto=L2.pontos
olheira=lambda p:np.maximum(L2.ORB(p)-1.2,8-Z(p))
narF=lambda p:ell(p,(0,94.8,25),(4.1,3.2,3.4))
forroC=lambda p:np.maximum(poly(np.abs(X(p)),Y(p),CAR)-.3,np.maximum(3-Z(p),L2.capuz(p)-.6))
dOrel=lambda p:np.maximum(np.minimum(cad(p,ID,2),cad(p,IE,2))-.25,np.maximum(108.5-Y(p),1.2-L2.capuz(p)))
def cOr(p): return mix(tile('#d9988c',p),hx('#8f5560'),ss(116,108,Y(p)))
def cCap(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(q); c=tile(PELO,p); c=mix(c,hx(ESC),ss(106,113,y)*ss(12,4,z)*ss(9,5,x)*.5+ss(88,76,y)*ss(4,-4,z)*.5); return mix(c,hx(ESC),ss(119,128,y)*.8)
def cMasc(p): return mix(tile(CREME,p),hx('#cfd3dc'),ss(92,87,Y(p))*.55)
def pCap(p): y=Y(p); x=X(p); t=ss(105.5,113,y)*ss(8.6,11,np.abs(x))*ss(2.2,.6,orel(p)); return Wm(p,cabeca=1-t,orelhaD=t*(x<0),orelhaE=t*(x>=0))
tC=mad_('capuz')
CAPUZ=[(capuz,cCap,0,.08),(tC,CO.corM(TF['capuz'],'c0',cCap),.4,.08),(CO.menos(CO.so(masc,narF,rem,pto,tC),olheira,forroC),cMasc,0,.08,1),(CO.so(olheira,nar),cor('#141c2b'),0,.15,1),(CO.so(forroC,nar),lambda p:mix(tile(FORRO,p),hx('#c98058'),ss(4.6,3.8,np.abs(X(p)))*ss(12,13,Z(p))),0,0,1),(CO.so(dOrel,tC),cOr,0,.1,1),
 (nar,cor('#15121b'),.3,1.),(rem,grad(LAR,'#d8541a',112,103),.2,.05),(pto,cor('#fff6df'),.1,.1)]
# ================= COLETE =================
folga=lambda p:L2.folga(p.reshape(-1,3)).reshape(p.shape[:-1])
def cavaR(p): g=folga(p); q=ab(p); return np.minimum(np.where((g>-2.4)&~((X(q)<9)&(Z(p)>4)),pele(p)-g,30.),np.maximum.reduce([11.7-X(q),-.4-Z(p),Y(p)-70.8,56.5-Y(p)]))
def forro(p): g=folga(p); return np.where(g>-.4,pele(p)-g-.4,9.)
def cCol(p): return mix(tile(PELO,p),hx(ESC),ss(58,46,Y(p))*.45)
pCol=lambda p:L2.pCol(p)
tV=mad_('colete')
def debrum(p): return L2.lapela(p)
# ================= LUVAS =================
def dedo(i): z,l=DED[i]; return [(47.6,68.5,z*.96,2.15),(52.9+l*.7,69,z*1.04,1.98),(56.5+l,68,z*1.08,1.78)]
def garra(i): z,l=DED[i]; z*=1.08; return [(56.4+l,68.2,z,1.42),(59+l,68.1,z*1.01,1.2),(61.2+l,66.9,z*1.02,.72),(62.6+l,65.3,z*1.02,.14)]
POL=[(43.4,66.9,5,2.5),(47.4,66.2,9,2.15),(50.3,65.9,10.3,1.85)]; GPOL=[(50.2,66.1,10.3,1.42),(52.6,66.1,11.2,1.15),(54.5,65.2,11.7,.68),(55.6,63.9,11.9,.14)]
def dedos(p):
    d=None
    for i in range(4): P=dedo(i); q=smin(cad(p,P,.5),ell(p,(P[1][0],P[1][1]+.5,P[1][2]),(2.1,1.9,2.1)),.6); q=smin(q,ell(p,(49.3+DED[i][1]*.4,69.7,DED[i][0]),(2.2,1.9,1.9)),.7); d=q if d is None else smin(d,q,.22)
    return d
def luva(p):
    m=lambda f:L2.menor(f)(p); d=smin(m(lambda p:smin(cone(p,(37,68.2,0),(42,68,0),3.9,4.3),ell(p,(45.6,68.1,0),(6.4,4,6.5)),3)),ell(p,(44,66.8,3.8),(3.6,2.8,3)),1.6)
    d=smin(d,dedos(p),.8); d=smin(d,cad(p,POL,.6),1.); return smin(d,L2.punho(p),.5)
garras=lambda p:np.minimum(np.minimum.reduce([cad(p,garra(i),.8) for i in range(4)]),cad(p,GPOL,.8))
almof=lambda p:np.maximum(np.minimum.reduce([ell(p,(44.6,64.6,-.4),(3.4,2.4,3.8))]+[ell(p,(54.6+l*.8,66.2,z*1.06),(1.7,1.5,1.4)) for z,l in DED]+[ell(p,(49.2,64.2,9.8),(1.6,1.5,1.5))]),Y(p)-67.4)
def pLuva(p):
    x=X(p); t=ss(35,41.5,x); P=[dedo(i) for i in range(4)]; D=np.stack([cad(p,P[i]+garra(i)[1:],.5) for i in range(4)]+[cad(p,POL+GPOL[1:],.5)],-1); s=np.exp(-np.clip(D-D.min(1,keepdims=True),0,40)/.45); s/=s.sum(1,keepdims=True); w=Wm(p,anteE=1-t)
    for i,(z,l) in enumerate(DED):
        a=ss(48,51.2,x-l*.5); b=ss(51.9,54.5,x-l*.8); w[:,NO['maoE']]+=t*s[:,i]*(1-a); w[:,NO['dedo%dE'%(i+1)]]+=t*s[:,i]*a*(1-b); w[:,NO['dedo%dbE'%(i+1)]]+=t*s[:,i]*a*b
    u=A(POL[1][:3])-A(POL[0][:3]); L=ln(u); k=((p-A(POL[0][:3]))@u)/L; a=ss(-.6,2.6,k); b=ss(L-1.4,L+1.4,k); w[:,NO['maoE']]+=t*s[:,4]*(1-a); w[:,NO['polE']]+=t*s[:,4]*a*(1-b); w[:,NO['polbE']]+=t*s[:,4]*a*b; return w
def cLuv(p): return mix(mix(tile(MEIO,p),hx(PELO),ss(38,44,X(p))),hx(PATA),ss(45,53,X(p)))
tL=mad_('luva')
# ================= CALÇÕES =================
def bola(p): # pintas pousadas no pano
    d=np.full(p.shape[:-1],99.); q=ab(p)
    for c,r in PINTAS: d=np.minimum(d,ln(q-c)-r)
    return d
def poeP():
    R=[]
    for a,y,r in ((.42,47.2,1.9),(1.15,45.4,2.2),(1.95,47.4,2.1),(2.7,45.2,2.2),(.62,40.6,2.2),(1.35,38.6,2.1),(2.1,40.4,2.3),(2.75,37.6,1.9),(.95,35.4,1.7),(1.75,34.8,1.7),(.2,38.6,2.),(.0,44.8,0.),(3.0,42.4,1.9)):
        c=A((0. if y>43.5 else 9.,y,0. if y>43.5 else 1.5)); u=A((np.sin(a),0,np.cos(a))); t=np.linspace(0,24,300); d=L2.calc(c+u*t[:,None]); i=np.argmax((d[:-1]<0)&(d[1:]>=0)&(t[1:]>5)); P=c+u*t[i]
        if P[0]>-.2: R.append((P,r))
    return R
PINTAS=poeP()
cCalc=lambda p:mix(tile('#ffc42e',p),hx('#ea9a18'),ss(41,33,Y(p))*.6)
barra=lambda p:smax(L2.calc(p)-.55,Y(p)-35.6-.2*np.sin(X(p)),.4)
pCal=lambda p:L2.pCal(p)
# ================= PANTUFAS =================
def bainha(p): q=rp(p); return smax(cone(q,(-.6,14,-1.8),(-.6,20.6,-1.2),8.4,6.7),np.abs(Y(q)-17.4)-3.3,1.6)
def bota(p): return smin(smax(L2.pantufa(p),Y(p)-19,1),bainha(p),1.2)
GP=[[(x*1.05,6.4,19.2+e,2.9),(x*1.08,5.7,24+e,2.45),(x*1.1,3.1,27.4+e,1.45),(x*1.1,.9,28.8+e,.24)] for x,e in PE_X]
garP=lambda p:np.minimum.reduce([cad(rp(p),G,.9) for G in GP])
def cBot(p): return mix(mix(tile('#8dbad2',p),hx(PELO),ss(16,13,Y(p))),hx(PATA),ss(15,7,Y(p)))
def pBot(p):
    q=rp(p); y=Y(p); t=ss(19,11,y); w=Wm(p,canelaE=1-t); s=np.stack([np.abs(X(q)-x*1.04) for x,_ in PE_X],-1); s=np.exp(-(s-s.min(1,keepdims=True))/.7); s/=s.sum(1,keepdims=True)
    for i,(x,e) in enumerate(PE_X): a=ss(8+e,14+e,Z(q)); w[:,NO['pon%dE'%(i+1)]]+=t*s[:,i]*a; w[:,NO['peE']]+=t*s[:,i]*(1-a)
    return w
sola=lambda p:np.maximum(Y(p)-1.5,-9.)
tB=mad_('bota'); tR=mad_('rabo'); P0=L2.E.PARTES
cRab=lambda p:tile(PELO,p)
olS=L2.olS
disco=lambda c,r,e:(lambda p:np.maximum(ln((p-A(c))*A(e))-r,8-Z(p)))
iris,pup,bri=disco((7.5,96.7,19),2.6,(1,1,.2)),disco((7.4,96.7,19),1.4,(1.15,.85,.2)),disco((8.5,97.8,19),.8,(1,1,.2))
PEC=ZB.PEC={
 'calcas':P([(L2.calc,cCalc,0,0),(L2.cos_,grad('#ffd85e','#f5b52c',52,49),.3,.05),(barra,cor('#f0a51e'),.2,0),(CO.so(bola,L2.cos_,barra),cor('#fffdf6'),0,0,1)],pCal,7000,.45),
 'pele':P([(pele,cPele,0,.1)],par(pPele),5200,.5),
 'cara':P([(L2.cabeca,cCara,0,.12),(rasgo,cor('#3a1218'),0,0,1)],um('cabeca'),2600,.42),
 'dente':P([(L2.dente,cor('#fffdf6'),0,.6)],um('cabeca'),420,.2,l=.4,ao=.3),
 'capuz':P(CAPUZ,CO.pesoM(TF['capuz'],pCap),12000,.5),
 'colete':P([(L2.colete,cCol,0,.05),(tV,CO.corM(TF['colete'],'c0',cCol),.4,.08),(debrum,grad('#8fb6cc','#dfe3e8',66,46),.4,.05),(forro,cor(FORRO),0,0,1)],CO.pesoM(TF['colete'],pCol),11000,.5,cava=cavaR),
 'luva':P([(luva,cLuv,0,.1),(tL,CO.corM(TF['luva'],'c0',cLuv),.35,.08),(CO.so(almof,garras),cor('#6d4c5c'),0,.25,1),(garras,grad(GAR,'#cdb9a4',58,55,.8,0),.15,.7)],par(CO.pesoM(TF['luva'],pLuva)),4300,.36,m=1),
 'bota':P([(bota,cBot,0,.1),(tB,CO.corM(TF['bota'],'c0',cBot),.4,.08),(CO.so(sola,garP),cor('#4a3646'),0,.1,1),(garP,grad(GAR,'#cdb9a4',22,17,.8,2),.2,.7)],par(CO.pesoM(TF['bota'],pBot)),3400,.5,m=1),
 'rabo':P([(L2.rabF,cRab,0,.05),(tR,CO.corM(TF['rabo'],'c0',cRab),.5,.08),],CO.pesoM(TF['rabo'],L2.pRab),3200,.55),
 'coleira':P([(P0['coleira']['f'],grad('#ef4437','#b51f2a',75,69),0,.3),(P0['carica']['f'],grad('#f04a3a','#b3212c',70,60),.2,.8),(P0['estrela']['f'],cor('#ffd84a'),.1,.6)],um('peito'),1500,.36),
 'laco':P([(L2.laco,grad('#fffdf6','#d5cbd6',52,42),0,.1)],um('anca'),800,.3,l=.6),
 'olho':P([(lambda p:olS(p),grad('#ffffff','#b9c3e0',97.6,100.4),0,.6),(CO.menos(iris,pup,bri),grad('#ffd23c','#d97a10',95.4,98.4),0,.7,1),(CO.menos(pup,bri),cor('#120b16'),0,.8,1),(bri,cor('#ffffff'),0,0,1)],um('cabeca'),1500,.24,l=0,m=1,ao=.3),
 'palp':P([(P0['palp']['f'],lambda p:mix(tile(PELO,p),hx(ESC),ss(98,95.6,Y(p))*.7),0,0)],um('palpE'),180,.5,l=0,m=1,ao=0),
 'palpF':P([(P0['palpF']['f'],cor(ESC),0,0)],um('cabeca'),260,.36,l=0,m=1,ao=.4),
 'sobr':P([(P0['sobr']['f'],grad('#16293e',PELO,8,19,.7,0),0,.08)],um('sobE'),420,.4,l=.6,m=1,ao=.6),
}
for k in ('calcas','cara','capuz','colete','luva','bota','rabo','olho'): PEC[k]['fio']=5.
PEC['cara']['q']=lambda p:np.where(Z(p)<2,.12,1.)*np.where((Z(p)>6)&(Y(p)<90),2.2,1)
PEC['pele']['q']=lambda p:np.where((cavaR(p)>20)&(np.abs(X(p))<16)&(Z(p)<0),.25,1.)*np.where((Y(p)<49)&(Y(p)>35),.25,1)*np.where((Y(p)<18)|(np.abs(X(p))>36.5),.15,1)
PEC['capuz']['q']=lambda p:np.where((Z(p)>6)&(Y(p)>84)&(Y(p)<108),2.2,1.)*np.where(L2.cabeca(p)<-1,.1,1)
PEC['colete']['q']=lambda p:np.where(pele(p)<-.6,.1,1.)
PEC['luva']['q']=lambda p:np.where(X(p)>43,1.7,1.)*np.where(pele(p)<-.8,.2,1)
PEC['calcas']['fio']=12.; PEC['calcas']['q']=lambda p:np.where(pele(p)<-.6,.2,1.)
ZB.FORA=('dente','olho','palp','palpF')
if __name__=='__main__': CO.grava(sys.argv[1],int(sys.argv[2]),'ESC_LOBO','calcas','do Pseudo (gerada por fontes/lobo3-esculpe.py)',[])
