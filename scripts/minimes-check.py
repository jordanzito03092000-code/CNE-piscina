#!/usr/bin/env python3
"""Comprova cada dia si les federacions han canviat el PDF d'alguna normativa de minimes-sources.json.
No toca mai les mínimes: si un PDF canvia o desapareix, ho apunta a minimes-estat.js, l'app el marca «Pendent de revisar»
i continua ensenyant l'última dada bona. Després de revisar-lo: minimes-extract.py i minimes-check.py --accepta.
Si la web no respon, les mínimes i l'última consulta correcta es queden igual, però l'intent fallit s'apunta i es veu.
Per a cada normativa: h = versió (empremta del PDF) · des = primer dia que vam veure aquesta versió · pub = data que diu el servidor de la federació
int = últim intent · ok = última consulta correcta · res = resultat de l'últim intent (igual, nova, canvi, treta, error)
rh = dia que una persona va revisar aquesta versió, només amb --accepta · rev, d = motiu per revisar-la i des de quan."""
import datetime,email.utils,hashlib,json,re,sys,time,urllib.error,urllib.request
from pathlib import Path
R=Path(__file__).resolve().parent.parent;OUT=R/'minimes-estat.js'
CAP='// Estat de cada normativa (scripts/minimes-check.py). Què vol dir cada camp: a l\'script.\n'
def baixa(url):
    """(bytes del PDF, data que diu el servidor), 'no' si ja no existeix o None si ara no se sap."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=40) as r:b=r.read();m=r.headers.get('Last-Modified')
        try:pub=email.utils.parsedate_to_datetime(m).date().isoformat() if m else None
        except Exception:pub=None
        return (b,pub) if b[:5]==b'%PDF-' else None
    except urllib.error.HTTPError as e:return 'no' if e.code in(404,410) else None
    except Exception:return None
def nou(ant,res,avui,accepta=False):
    """Estat nou d'una normativa a partir de l'anterior i del que ha tornat la web."""
    if res is None:return {**ant,'int':avui,'res':'error'}
    if res=='no':return {**ant,'int':avui,'ok':avui,'res':'treta','rev':'La federació ha tret aquesta normativa de la seva web.','d':ant.get('d',avui)}
    b,pub=res;h=hashlib.sha256(b).hexdigest()[:16];mateixa=ant.get('h')==h
    if accepta or not ant.get('h') or mateixa:
        n={'h':h,'des':ant.get('des') if mateixa else avui,'pub':pub,'int':avui,'ok':avui,'res':'igual' if mateixa else 'nova','rh':avui if accepta else ant.get('rh') if mateixa else None}
        return {k:v for k,v in n.items() if v is not None}
    return {**ant,'int':avui,'ok':avui,'res':'canvi','rev':'La federació ha canviat el PDF d’aquesta normativa.','d':ant.get('d',avui)}
def main():
    t=OUT.read_text() if OUT.exists() else '';m=re.search(r'const MINIMES_ESTAT=(\{.*\});',t,re.S);v=json.loads(m[1]) if m else {'sets':{}}
    avui=datetime.date.today().isoformat();vist={};sets={}
    for s in json.loads((R/'scripts/minimes-sources.json').read_text()):
        if s['url'] not in vist:
            vist[s['url']]=baixa(s['url']);time.sleep(1)
        r=vist[s['url']];sets[s['id']]=nou(v['sets'].get(s['id'],{}),r,avui,'--accepta' in sys.argv);print(s['id'],'sense resposta' if r is None else sets[s['id']].get('rev','igual'))
    if sets!=v['sets']:OUT.write_text(CAP+'const MINIMES_ESTAT='+json.dumps({'sets':sets},ensure_ascii=False,separators=(',',':'))+';\n')
if __name__=='__main__':main()
