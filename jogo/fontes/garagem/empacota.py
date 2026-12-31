# junta as formas e as imagens num só ficheiro do jogo: python3 empacota.py <pasta> <jogo/garagem-dados.js>
import sys,json,base64,io;import numpy as np;from PIL import Image,ImageFilter
S,D=sys.argv[1:3];F=json.load(open(S+'/formas.json'));m=F.pop('_');b=lambda x:base64.b64encode(x).decode();P=lambda p:[round(p[0]*100,2),round(p[2]*100,2),round(-p[1]*100,2)];ESC=20
o={'cam':P(m['cam']),'alvo':P(m['alvo']),'tx':m['tx'],'ty':m['ty'],'portao':m['portao']*100,**{k:P(m[k]) for k in('pas','lampada','luz','bolbo')},'esc':ESC,'formas':{},'img':{}}
for g,q in F.items():
    v=np.array(q['v']);v=np.clip(np.stack([v[:,0],v[:,2],-v[:,1]],1)*100*ESC,-32767,32767).round().astype('<i2');t=np.array(q['t']);assert len(v)<65536;o['formas'][g]=[b(v.tobytes()),b(t.astype('<u2').tobytes())]
def estica(im,n=14): # alastra as cores para fora dos objetos, para as bordas não apanharem o vazio
    c=im.copy()
    for r in [1,2,3,4,6]*3: d=im.filter(ImageFilter.GaussianBlur(r));a=np.asarray(d).astype(float);al=np.maximum(a[...,3:],1);cor=Image.fromarray(np.concatenate([np.clip(a[...,:3],0,255),np.where(a[...,3:]>3,255,0)],2).astype('uint8'),'RGBA');cor.alpha_composite(im);im=cor
    f=Image.new('RGBA',im.size,(24,20,32,255));f.alpha_composite(im);return f.convert('RGB')
def pre(im): a=np.asarray(im).astype(float);return Image.fromarray(a.astype('uint8'),'RGBA')
for n,(f,larg,q) in {'fundo':('ad',2400,84),'coisas':('bd',2400,84),'fundoN':('An',1200,80),'coisasN':('Bn',1200,78)}.items():
    im=Image.open(f'{S}/{f}.png').convert('RGBA');im=im.resize((larg,round(larg*im.height/im.width)),Image.LANCZOS) if im.width!=larg else im;im=estica(im);x=io.BytesIO();im.save(x,'JPEG',quality=q,optimize=True,progressive=True);o['img'][n]=b(x.getvalue());print(n,im.size,len(x.getvalue())//1024,'KB')
t='// GERADO por jogo/fontes/garagem/empacota.py: formas e luz da garagem do ecrã inicial. Não editar à mão.\nconst GARAGEM = '+json.dumps(o,separators=(',',':'))+';\n';open(D,'w').write(t);print(len(t)//1024,'KB',{g:len(q['t']) for g,q in F.items()})
