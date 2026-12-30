# junta.sh ids: exporta em paralelo, copia para o editor e empacota
cd /mnt/project-files/mapas/editor; P=pagina/pecas; for i in "$@"; do mkdir -p /root/w/pj/$i; cp $P/indice.json /root/w/pj/$i/; done
printf '%s\n' "$@" | xargs -P3 -I{} sh -c 'SAIDA=/root/w/pj/{} timeout 100 python3 exporta.py {} 2>&1 | grep "^{}\|rror"'
for i in "$@"; do cp /root/w/pj/$i/$i-0.bin /root/w/pj/$i/$i-0.webp $P/; done
python3 - "$@" <<'P'
import json,sys
N=sys.argv[1:]; D='/mnt/project-files/mapas/editor/pagina/pecas/'; a=[q for q in json.load(open(D+'indice.json')) if q['id'] not in N]
for n in N: a+=[q for q in json.load(open(f'/root/w/pj/{n}/indice.json')) if q['id']==n]
json.dump(a,open(D+'indice.json','w'),ensure_ascii=False,indent=0)
from PIL import Image
o=Image.new('RGB',(400*min(5,len(N)),400*((len(N)+4)//5)),'#fff')
for k,i in enumerate(N): m=Image.open(D+i+'-0.webp').convert('RGBA').resize((400,400)); o.paste(m,(k%5*400,k//5*400),m)
o.save('/root/w/t1.jpg')
P
python3 empacota.py | tail -1; cp -r publicar/pecas/. /root/w/ed/pecas/
