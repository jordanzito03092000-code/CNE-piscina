#!/usr/bin/env python3
"""Comprova cada dia si les federacions han canviat el PDF d'alguna normativa de minimes-sources.json.
No toca mai les mínimes: si un PDF canvia o desapareix, ho apunta a minimes-estat.js, l'app el marca «Pendent de revisar»
i continua ensenyant l'última dada bona. Després de revisar-lo: minimes-extract.py i minimes-check.py --accepta.
Si la web no respon, no canvia res."""
import datetime,hashlib,json,re,sys,time,urllib.error,urllib.request
from pathlib import Path
R=Path(__file__).resolve().parent.parent;OUT=R/'minimes-estat.js'
CAP='// Estat de cada normativa (scripts/minimes-check.py). rev = motiu per revisar-la; si no n\'hi ha, és vigent.\n'
def baixa(url):
    """bytes del PDF, 'no' si ja no existeix o None si ara no se sap."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=40) as r:b=r.read()
        return b if b[:5]==b'%PDF-' else None
    except urllib.error.HTTPError as e:return 'no' if e.code in(404,410) else None
    except Exception:return None
def nou(ant,res,avui,accepta=False):
    """Estat nou d'una normativa a partir de l'anterior i del que ha tornat la web."""
    if res is None:return ant
    if res=='no':return {**ant,'rev':'La federació ha tret aquesta normativa de la seva web.','d':ant.get('d',avui)}
    h=hashlib.sha256(res).hexdigest()[:16]
    if accepta or not ant.get('h') or ant['h']==h:return {'h':h}
    return {**ant,'rev':'La federació ha canviat el PDF d’aquesta normativa.','d':ant.get('d',avui)}
def main():
    t=OUT.read_text() if OUT.exists() else '';m=re.search(r'const MINIMES_ESTAT=(\{.*\});',t,re.S);v=json.loads(m[1]) if m else {'sets':{}}
    avui=datetime.date.today().isoformat();vist={};sets={}
    for s in json.loads((R/'scripts/minimes-sources.json').read_text()):
        if s['url'] not in vist:
            vist[s['url']]=baixa(s['url']);time.sleep(1)
        r=vist[s['url']];sets[s['id']]=nou(v['sets'].get(s['id'],{}),r,avui,'--accepta' in sys.argv);print(s['id'],'sense resposta' if r is None else sets[s['id']].get('rev','igual'))
    if sets!=v['sets']:OUT.write_text(CAP+'const MINIMES_ESTAT='+json.dumps({'sets':sets},ensure_ascii=False,separators=(',',':'))+';\n')
if __name__=='__main__':main()
