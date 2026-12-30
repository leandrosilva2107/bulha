import re,sys
J=sys.argv[1]; out=sys.argv[2]; palco=sys.argv[3]
r=lambda p:open(p,encoding='utf8').read()
luz=re.search(r"const luzes = .*?\n\};\n",r(J+'cena.js'),re.S).group(0)
s=lambda c,n:f'<script>\n/* ===== {n} ===== */\n{c}\n</script>\n'
html='''<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A entrada do Zé Bob</title><meta name="claude:search" content="Animação 3D da entrada de uma personagem de jogo: um homem das obras parte um muro à martelada, tira um mapa enrolado do bolso, roda-o nos dedos e pousa o martelo no ombro. Dá para rever, ver em câmara lenta e rodar com o dedo.">
<style>html,body{margin:0;height:100%;background:#1c8377;overflow:hidden}canvas{display:block;width:100%;height:100%;touch-action:none}#b{position:fixed;left:0;right:0;bottom:max(20px,env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center;pointer-events:none}button{pointer-events:auto;white-space:nowrap;min-height:48px;padding:0 20px;border:0;border-radius:12px;background:#fff;color:#2b1233;font:700 17px system-ui,sans-serif}button[aria-pressed=true]{background:#ffd21f}</style></head><body><canvas id="c"></canvas><div id="b"><button id="outra">Ver outra vez</button><button id="lenta" aria-pressed="false">Câmara lenta</button></div>
'''+s(r(J+'three.min.js'),'three.js')+s(r(J+'draw.js'),'cores')+s(r(J+'modelos.js'),'modelos e cenário')+s('const ESC_LOBO = null, ESC_LOBIS = null, ESC_ARVORE = null, ESC_SOMBRA = null;\n'+r(J+'obras.js'),'modelo 3D do Zé Bob')+s(r(J+'figura.js'),'motor das personagens')+s(r(sys.argv[4] if len(sys.argv)>4 else J+'zebob.js'),'A ENTRADA DO ZÉ BOB')+s(luz+r(palco),'palco')+'</body></html>'
open(out,'w',encoding='utf8').write(html); print(len(html))
