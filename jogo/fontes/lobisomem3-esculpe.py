# Escultura 3D do lobisomem pelo método do Zé Bob: tronco, braços e pernas são uma só pele de pelo; a cabeça (crânio, maxilar, bochechas, céu da boca e orelhas) é outra; mãos com três dedos e polegar de duas dobras, garras no mesmo volume do dedo; calções rasgados numa peça.
# Volumes e madeixas de lobisomem2-esculpe.py; mesmos ossos e medidas, boca esculpida aberta (ESC_LOBIS.aberta).
# Gerar: PARTES=1 python3 lobisomem3-esculpe.py ../lobis.js 38000; depois muda-lobisomem.py e `boneco` de mapas/alivia.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
L2=importlib.import_module("lobisomem2-esculpe"); CO=importlib.import_module("lobos-comum"); ZB=CO.ZB; E=L2.E; L0=L2.L0
import numpy as np
DED=L2.DED; TX=[(-4.7,0),(0,2),(4.7,0)]
novos=[('dedo%d'%(i+1),'dedos',(64.4+l*.4,72.4,z)) for i,(z,l) in enumerate(DED)]+[('dedo%db'%(i+1),'dedo%d'%(i+1),(71.6+l,73.2,z*1.12)) for i,(z,l) in enumerate(DED)]+[('dedo4','dedos',(64,72,5.4)),('dedo4b','dedo4',(71,72,6))]+[('pol','mao',(57.4,70.4,6.4)),('polb','pol',(61.8,68.7,11.5))]+[('pon%d'%(i+1),'pe',(12+x*.95,5.6,6+e)) for i,(x,e) in enumerate(TX)]
MX_=CO.prepara(L2,novos)
globals().update({k:v for k,v in vars(ZB).items() if not k.startswith('__')})
PELO,ESC,MEIO,CLARO,CREME,PATA,GAR,LAR='#35688a','#1c3752','#4f88aa','#9ccbe2','#f1ece2','#22384f','#fbf0dc','#ff7a2c'
ZB.LIM=[(-94,95),(-2,128),(-58,36)]; ZB.ARE=(1.1,A([14,13,12])); ZB.FINA=True
Wm=lambda p,**k:_W(p,k)
def _W(p,k):
    w=np.zeros((len(p),len(OSSOS)))
    for n,v in k.items(): w[:,NO[n]]+=v
    return w
TF={k:[] for k in ('cab','corpo','rabo')}
for m in MX_:
    m['w']*=1.12; m['g']*=1.15; m['m']=min(.8,m['m']+.06); o=CO.dono(m); TF['cab' if o in('cabeca','boca') or o[:3]=='ore' else 'rabo' if o[:4]=='rabo' else 'corpo'].append(m)
print({k:len(v) for k,v in TF.items()})
tc,tk,tr=[(lambda p,k=k:CO.juntaMad(p,TF[k])) for k in ('cab','corpo','rabo')]
# ================= CORPO =================
def corpo(p):
    q=ab(p); d=smin(L2.torax(p),L2.ventre(p),3); d=smin(d,L2.bacia(p),3); d=smin(d,L2.pescoco(p),4); d=smin(d,L2.ombro(q),3); d=smin(d,L2.bracoF(q),2.5); d=smin(d,L2.anteF(q),1.6)
    return smin(smin(smin(d,L2.coxaF(q),2.5),L2.canelaF(q),1.6),L2.peF(q),1.4)
def pCorpo(p):
    q=ab(p); x,y,z=X(q),Y(p),Z(p); br=ss(10,20,x)*ss(60,64,y); co=ss(29,37,x); pu=ss(50,57,x); pr=ss(49,41,y); jo=ss(34.5,26.5,y); to=ss(20.5,14.5,y); t=ss(50,59,y); n=ss(76,88,y)*(1-br)
    w=_W(p,dict(anca=(1-t)*(1-pr),peito=t*(1-n)*(1-br),cabeca=t*n,bracoE=t*br*(1-co),anteE=t*br*co*(1-pu),maoE=t*br*co*pu,coxaE=(1-t)*pr*(1-jo),canelaE=(1-t)*pr*jo*(1-to))); pe=(1-t)*pr*jo*to
    s=np.stack([np.abs(x-12-k*1.1) for k,_ in TX],-1); s=np.exp(-(s-s.min(1,keepdims=True))/.6); s/=s.sum(1,keepdims=True)
    for i,(k,e) in enumerate(TX): a=ss(3.5+e,8.5+e,z); w[:,NO['pon%dE'%(i+1)]]+=pe*s[:,i]*a; w[:,NO['peE']]+=pe*s[:,i]*(1-a)
    return w
def cCor(p):
    x,y,z=np.abs(X(p)),Y(p),Z(p); c=tile(PELO,p); c=mix(c,hx(ESC),ss(-2,-9,z)*.5*ss(30,40,y)); c=mix(c,hx(PATA),np.maximum(ss(21,11,y),ss(47,55,x))); return mix(c,hx(MEIO),ss(9.5,8,x)*ss(3,6,z)*ss(47,52,y)*.8)
barriga=lambda p:np.maximum(np.maximum(np.abs(X(p))-7.4+.03*(Y(p)-58)**2*.5,3.4-Z(p)),np.maximum(Y(p)-70,-Y(p)+40)) # barriga clara
garP=lambda p:np.minimum.reduce([cad(ab(p),G,.9) for G in L2.GPE])
# ================= MÃOS =================
def dedo(i): return L2.dedoP(DED[i][1]*0+DED[i][0],DED[i][1])
def mao(p):
    d=L2.maoF(p); e=None
    for i in range(3): P=dedo(i); q=smin(cad(p,P,.5),ell(p,(P[1][0],P[1][1]+.5,P[1][2]),(2.9,2.6,2.8)),.6); q=smin(q,ell(p,(64.2,73.6,DED[i][0]),(3,2.4,2.6)),.8); e=q if e is None else smin(e,q,.3)
    d=smin(d,e,1.); d=smin(d,L2.polF(p),1.2); return smin(d,smax(L2.anteF(p),50-X(p),1),1.6)
garM=lambda p:np.minimum.reduce([cad(p,G,.9) for G in L2.GMAO])
almof=lambda p:np.maximum(np.minimum.reduce([ell(p,(59.4,67.8,-.6),(4.6,2.6,4.8))]+[ell(p,(75+l,69,z*1.16),(2.3,2,1.9)) for z,l in DED]+[ell(p,(64.4,65.4,12.6),(2.1,1.8,1.9))]),Y(p)-71)
def pMao(p):
    x=X(p); t=ss(50,57,x); P=[dedo(i)+L2.GMAO[i][1:] for i in range(3)]+[L2.POL+L2.GMAO[3][1:]]; D=np.stack([cad(p,q,.5) for q in P],-1); s=np.exp(-np.clip(D-D.min(1,keepdims=True),0,40)/.55); s/=s.sum(1,keepdims=True); w=_W(p,dict(anteE=1-t))
    for i,(z,l) in enumerate(DED): a=ss(62,66.6,x-l*.4); b=ss(69.6,73.6,x-l); w[:,NO['maoE']]+=t*s[:,i]*(1-a); w[:,NO['dedo%dE'%(i+1)]]+=t*s[:,i]*a*(1-b); w[:,NO['dedo%dbE'%(i+1)]]+=t*s[:,i]*a*b
    A0,A1=A(L2.POL[0][:3]),A(L2.POL[1][:3]); u=A1-A0; L=ln(u); k=((p-A0)@u)/L; a=ss(-.8,3.2,k); b=ss(L-1.8,L+1.8,k); w[:,NO['maoE']]+=t*s[:,3]*(1-a); w[:,NO['polE']]+=t*s[:,3]*a*(1-b); w[:,NO['polbE']]+=t*s[:,3]*a*b; return w
cMao=lambda p:mix(tile(PATA,p),hx('#345a78'),ss(72.6,75.4,Y(p))*.6)
# ================= CABEÇA =================
fD,ID=L2.orel(L2.OD),[(x,y,z+.9*r,r*.62) for x,y,z,r in L2.OD]; fE,IE=L2.orel(L2.OE),[(x,y,z+.9*r,r*.62) for x,y,z,r in L2.OE]
orel=lambda p:np.minimum(fD(p),fE(p))
def cabeca(p): d=smin(smin(L2.cranio(p),orel(p),1.8),L2.maxil(p),.5); d=smin(d,L2.bochecha(p),1.4); return smax(d,-L2.goela(p),.6)
def corte_(p): r=L2.fecha(p); return r
bocaD=lambda p:np.minimum(ell(p,(0,83.6,11),(5,4.4,5)),np.maximum(np.maximum(L2.dentro(p)-.55,np.abs(X(p))-5.3),4-Z(p)))
clara=lambda p:np.maximum(np.maximum(Y(p)-92.4+.27*(np.abs(X(p))-3),7-Z(p)),L2.cranio(p)-.7)
olheira=lambda p:np.maximum(ell(rot(ab(p),(6.5,95.1,12.6),rz=.44,ry=.5),(0,0,0),(4.7,2.4,3.8))-1.7,5.5-Z(p))
beico=lambda p:np.maximum(np.maximum(np.abs(Y(p)-L2.labio(Z(p),X(p))-.1)-.8*ss(10.5,16,Z(p)),11-Z(p)),L2.cranio(p)-.4)
def beicoB(p): r=L2.fecha(p); z=Z(r); t=85.9+.5*np.exp(-((z-24)/3)**2)-.5*np.exp(-((z-17)/4)**2); return np.maximum(np.maximum(t-1.*ss(16,20,z)-Y(r),16.2-z),L2.maxil(p)-.4)
cic=lambda p:np.maximum(np.minimum.reduce([np.abs(X(p)+6.2+k-.2*(Y(p)-99))+.2*np.maximum(0,np.abs(Y(p)-101.5)-2)-1. for k in (-2.1,2.1)]),3.5-Z(p))
dOrel=lambda p:np.maximum(np.minimum(cad(p,ID,2),cad(p,IE,2))-.25,np.maximum(100.5-Y(p),1.-L2.cranio(p)))
nariz=L2.narina; narF=lambda p:ell(p,(0,92.8,30.4),(3.6,2.8,3))
def cCab(p):
    x,y,z=np.abs(X(p)),Y(p),Z(p); c=tile(PELO,p); c=mix(c,hx(ESC),ss(97.5,103,y)*ss(12,4,z)*ss(116,104,y)*.5+ss(106,118,y)*.55); r=L2.fecha(p); m=ss(.6,-.6,L2.maxil(p)-np.minimum(L2.cranio(p),L2.bochecha(p)))
    c=mix(c,mix(mix(tile(CREME,p),hx(CLARO),ss(20,12,Z(r))),hx(PELO),ss(11,4,Z(r))),m); return mix(c,hx(CLARO),ss(.6,-.6,L2.bochecha(p)-np.minimum(L2.cranio(p),L2.maxil(p)))*ss(90,86,y)*.5)
def cBoca(p): return mix(tile('#8a2440',p),hx('#2a0812'),ss(13,8,Z(p)))
def pCab(p):
    D=np.stack([L2.cranio(p),L2.maxil(p),L2.bochecha(p)],-1); s=np.exp(-np.clip(D-D.min(1,keepdims=True),0,40)/.8); s/=s.sum(1,keepdims=True); t=ss(88.6,83.4,Y(p)); b=s[:,1]+s[:,2]*t; o=ss(100.5,107,Y(p))*ss(1.6,.4,orel(p))*ss(5,7,np.abs(X(p))); x=X(p)
    return _W(p,dict(boca=b*(1-o),cabeca=(1-b)*(1-o),orelhaD=o*(x<0),orelhaE=o*(x>=0)))
# ================= CALÇÕES RASGADOS =================
trapo=lambda p:smin(L0.trapo(p)-1,L0.perna(ab(p))-1,1.2)-1.5*ss(-1,-6,Z(p))*ss(49,46,Y(p))
cos_=lambda p:L0.cos_(p)-1
def poeP():
    R=[]
    for a,y,r in ((.5,46,1.9),(1.2,44.4,2.1),(1.95,46.2,2.),(2.6,44.4,2.),(.75,39.8,2.),(1.5,38.4,1.9),(2.2,40.4,2.1),(.2,40.4,1.8)):
        c=A((0. if y>43 else 8.6,y,0. if y>43 else 2.4)); u=A((np.sin(a),0,np.cos(a))); t=np.linspace(0,24,300); d=trapo(c+u*t[:,None]); i=np.where((d[:-1]<0)&(d[1:]>=0))[0]
        if len(i): P=c+u*t[i[-1]]; R.append((P,r))
    return R
PINTAS=poeP()
def bola(p):
    d=np.full(p.shape[:-1],99.); q=ab(p)
    for c,r in PINTAS: d=np.minimum(d,ln(q-c)-r)
    return d
def pCal(p): w=L2.pCox(ab(p)); e=X(p)<0; w[e]=w[e][:,TROCA]; a=W(p,anca=1); k=ss(.5,4.5,np.abs(X(p)))[:,None]; return w*k+a*(1-k)
P0=E.PARTES
def olho(p,k=0): return L2.olhS(p,k)
disco=lambda c,r,e:(lambda p:np.maximum(ln((p-A(c))*A(e))-r,6-Z(p)))
pup,bri=disco((5.4,95,14),.85,(1,.42,.2)),disco((6.6,95.9,14),.55,(1,1,.2))
cGar=lambda e,a,b:grad(GAR,'#cdb9a4',a,b,.8,e)
PEC=ZB.PEC={
 'calcas':P([(trapo,lambda p:mix(tile('#f6b42a',p),hx('#d98614'),ss(41,31,Y(p))*.7),0,0),(cos_,grad('#ffcf52','#eda928',51,48),.3,.05),(CO.so(bola,cos_),cor('#fffdf6'),0,0,1)],pCal,6000,.42),
 'corpo':P([(corpo,cCor,0,.05),(tk,CO.corM(TF['corpo'],'c0',cCor),.6,.06),(lambda p:ell(p,(0,82.4,10),(6,4.4,6.6)),cor('#5a1630'),0,.4,1),(garP,cGar(2,17,14),.2,.7)],par(lambda p:pCorpo(p)) if 0 else (lambda p:CO.pesoM(TF['corpo'],par(pCorpo))(p)),15000,.6),
 'mao':P([(mao,cMao,0,.1),(CO.so(almof,garM),cor('#8a5b68'),0,.25,1),(garM,cGar(0,82,77),.2,.7)],par(pMao),3600,.42,m=1),
 'rabo':P([(L2.rabF,lambda p:tile(PELO,p),0,.05),(tr,CO.corM(TF['rabo'],'c0',lambda p:tile(PELO,p)),.6,.06)],CO.pesoM(TF['rabo'],L2.pRab),2600,.55),
 'cabeca':P([(cabeca,cCab,0,.06),(tc,CO.corM(TF['cab'],'c0',cCab),.5,.06),(CO.menos(CO.so(clara,tc,narF),olheira,beico,bocaD),grad(CREME,'#c9d6de',90,85,.5),0,.08,1),(CO.so(CO.menos(olheira,bocaD),tc),cor('#101a29'),0,.15,1),(CO.menos(CO.so(beico,tc,narF),bocaD),cor('#1a1720'),0,.5,1),(CO.menos(CO.so(beicoB,tc),bocaD),cor('#1a1720'),0,.5,1),(lambda p:np.maximum(bocaD(p),np.minimum(-tc(p)+.3,ell(p,(0,83.6,11),(5,4.4,5)))),cBoca,0,.6,1),(CO.so(cic,tc),cor(LAR),0,.05,1),(CO.so(dOrel,tc),grad('#b8737a','#7c4854',103,115),0,.1,1),(nariz,cor('#15121b'),.3,1.)],CO.pesoM(TF['cab'],pCab),13000,.45),
 'gengiva':P([(L2.geng,cor('#c2506a'),0,.7)],um('cabeca'),620,.3,l=0,ao=.5),'gengB':P([(L2.gengB,cor('#c2506a'),0,.7)],um('boca'),520,.3,l=0,ao=.5),
 'lingua':P([(lambda p:cad(L2.fecha(p)*A((.62,1,1)),[(0,85,9,2.3),(0,85.6,15,2.4),(0,85.4,21,2),(0,85.2,25,1.1)],1.5)+.35*np.exp(-(X(p)/.55)**2),grad('#e8637a','#a92c48',16,9,1,2),0,.8)],um('boca'),420,.32,l=0,ao=.5),
 'dentesC':P([(L2.dentC,cor('#fffaf0'),0,.5)],um('cabeca'),1500,.24,l=.3,ao=.3),'dentesB':P([(L2.dentB,cor('#fffaf0'),0,.5)],um('boca'),1300,.24,l=.3,ao=.3),
 'laco':P([(P0['laco']['f'],grad('#fffdf6','#d5cbd6',51,41),0,.1)],um('anca'),800,.3,l=.6),
 'olho':P([(lambda p:olho(p),lambda p:mix(tile('#ffc81e',p),hx('#e07b00'),ss(3.2,4.7,ln((p-A((5.9,95,14.6)))*A((1,1.2,.2))))),0,.9),(CO.menos(pup,bri),cor('#120408'),0,.8,1),(bri,cor('#ffffff'),0,0,1)],um('cabeca'),900,.24,l=0,m=1,ao=.2),
 'palp':P([(P0['palp']['f'],cor(ESC),0,0)],um('palpE'),160,.5,l=0,m=1,ao=0),
 'sobr':P([(P0['sobr']['f'],grad('#142941',PELO,8,17,.6,0),0,.08)],um('sobE'),420,.4,l=.6,m=1,ao=.6),
}
for k in ('calcas','cabeca','mao','olho'): PEC[k]['fio']=5.
PEC['calcas']['fio']=12.
PEC['cabeca']['q']=lambda p:np.where((Z(p)>8)&(np.abs(X(p))<12),2.2,1.)*np.where((Y(p)>97.5)&(Y(p)<106)&(np.abs(X(p)+6.2)<4)&(Z(p)>3),4.,1.)
PEC['corpo']['q']=lambda p:np.where((Y(p)<50)&(Y(p)>38)&(np.abs(X(p))<14),.15,1.)*np.where(np.abs(X(p))>52,.12,1)*np.where(Y(p)>86,.4,1)
PEC['calcas']['q']=lambda p:np.where(corpo(p)<-.6,.2,1.)
ZB.FORA=('dentesC','dentesB','gengiva','gengB','lingua','olho','palp')
if __name__=='__main__': CO.grava(sys.argv[1],int(sys.argv[2]),'ESC_LOBIS','calcas','do lobisomem (gerada por fontes/lobisomem3-esculpe.py)',[],dict(aberta=L2.AB))
