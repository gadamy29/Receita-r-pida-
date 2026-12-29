"""Junta o app-simples em um arquivo só (app-simples-unico/index.html), que abre com dois cliques e imprime."""
import re,os
P=os.path.dirname(os.path.abspath(__file__));A=P+'/app-simples/'
s=open(A+'index.html',encoding='utf-8').read()
s=re.sub(r'<script src="([\w-]+\.js)"></script>',lambda m:'<script>\n'+open(A+m[1],encoding='utf-8').read().replace('</script','<\\/script')+'\n</script>',s)
assert 'src="' not in re.sub(r'<script>.*?</script>','',s,flags=re.S)
os.makedirs(P+'/app-simples-unico',exist_ok=True);open(P+'/app-simples-unico/index.html','w',encoding='utf-8').write(s);print(len(s))
