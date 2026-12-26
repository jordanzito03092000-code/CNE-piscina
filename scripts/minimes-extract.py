#!/usr/bin/env python3
# Llegeix les taules de mínimes de les normatives oficials (FCN i RFEN, temporada 2026-27) i escriu minimes-data.js.
# Ús: python3 scripts/minimes-extract.py   (cal pdftotext). Les fonts i les columnes (sexe/anys) són a scripts/minimes-sources.json.
import re, subprocess, json, sys, os, tempfile, urllib.request, datetime
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
ST={'L':'Lliure','E':'Esquena','B':'Braça','M':'Papallona','S':'Estils'}
ORDER=['Lliure','Esquena','Braça','Papallona','Estils']
TRE=r'\d{1,2}:\d{2}[,.]\d{2}'
def secs(t):
    m=re.match(r'(\d+):(\d{2})[,.](\d{2})$',t);return round(int(m.group(1))*60+int(m.group(2))+int(m.group(3))/100,2)
def text(url,tmp):
    p=os.path.join(tmp,re.sub(r'\W','_',url)[-60:]+'.pdf')
    if not os.path.exists(p):
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
        open(p,'wb').write(urllib.request.urlopen(req,timeout=60).read())
    return subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,text=True).stdout.splitlines()
def tables(lines,kind):
    out=[];cur=None;prevd=None;blk=-1
    for ln in lines:
        u=ln.upper()
        if re.search(r'(TAULA|M[IÍ]NIM[EA]S)',u) and re.search(r'PISCINA (DE )?(50|25)',u) and not re.search(TRE,ln):
            cur={'pool':re.search(r'PISCINA (DE )?(50|25)',u).group(2),'rows':{}};out.append(cur);prevd=None;blk=-1;continue
        if cur is None: continue
        if 'RELEVO' in u or 'RELLEU' in u or '4X' in u: cur=None;continue
        ts=re.findall(TRE,ln)
        if not ts: continue
        if kind=='fcn':
            m=re.match(r'\s*(\d{2,4})([LEBMS])\s',ln)
            if m: cur['rows'][f"{m.group(1)}|{ST[m.group(2)]}"]=[secs(x) for x in ts]
        else:
            m=re.match(r'\s*(?:(?:LIB|ESP|BRA|MAR|EST)\s+)?(50|100|200|400|800|1500)\s+'+TRE,ln)
            if m:
                d=int(m.group(1))
                if prevd is None or d<=prevd: blk+=1
                prevd=d;cur['rows'][f"{d}|{ORDER[blk]}"]=[secs(x) for x in ts]
    return [t for t in out if t['rows']]
def taules(nom,url,tria,kind,n,tmp):
    tb=tables(text(url,tmp),kind);pools={}
    if tria: tb=[tb[i] for i in tria]
    for t in tb:
        bad=[k for k,v in t['rows'].items() if len(v)!=n]
        if bad: sys.exit(f"{nom}: files amb columnes que no quadren {bad}")
        pools.setdefault(t['pool'],t['rows'])
    if set(pools)!={'25','50'}: sys.exit(f"{nom}: no trobo les taules de 25 i 50 m")
    return pools
def main():
    src=json.load(open(os.path.join(HERE,'minimes-sources.json')));res=[]
    with tempfile.TemporaryDirectory() as tmp:
        for d in src:
            pools=taules(d['id'],d['url'],d.get('tables'),d['kind'],len(d['cols']),tmp)
            e={k:v for k,v in d.items() if k not in('kind','tables','prev')};e['times']=pools
            # Temporada anterior, amb les mateixes columnes per edat (la referència lila, només orientativa).
            if d.get('prev'): e['prev']={'season':'2025-26','url':d['prev']['url'],'times':taules(d['id']+' 25-26',d['prev']['url'],d['prev'].get('tables'),d['kind'],len(d['cols']),tmp)}
            res.append(e)
            print(d['id'],{p:len(r) for p,r in pools.items()})
    js=('// Mínimes oficials 2026-27 de la Federació Catalana (FCN) i de la Federación Española (RFEN), llegides de les normatives.\n'
        f'// Generat per scripts/minimes-extract.py el {datetime.date.today().isoformat()}. No l\'editis a mà.\n'
        'const MINIMES_DATA='+json.dumps({'season':'2026-27','checked':datetime.date.today().isoformat(),'sets':res},ensure_ascii=False,separators=(',',':'))+';\n')
    open(os.path.join(ROOT,'minimes-data.js'),'w').write(js)
main()
