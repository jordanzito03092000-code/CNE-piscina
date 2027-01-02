"""Estat de les normatives: una consulta fallida no esborra res, però es veu. python3 scripts/test-minimes-check.py"""
import importlib.util
from pathlib import Path
s=importlib.util.spec_from_file_location('m',Path(__file__).with_name('minimes-check.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
A,B=(b'%PDF-a','2026-09-01'),(b'%PDF-b',None)
e=m.nou({},A,'2027-01-01');assert e['res']=='nova' and e['ok']==e['int']==e['des']=='2027-01-01' and e['pub']=='2026-09-01' and 'rh' not in e
f=m.nou(e,None,'2027-01-02');assert f=={**e,'int':'2027-01-02','res':'error'},f
g=m.nou(f,A,'2027-01-03');assert g['ok']=='2027-01-03' and g['des']=='2027-01-01' and g['res']=='igual' and 'rev' not in g
c=m.nou(g,B,'2027-01-04');assert c['rev'] and c['h']==g['h'] and c['res']=='canvi' and c['d']=='2027-01-04','un canvi no toca la versió bona'
assert m.nou(c,B,'2027-01-05')['d']=='2027-01-04' and m.nou(c,None,'2027-01-05')['rev']==c['rev']
r=m.nou(c,B,'2027-01-06',True);assert r['rh']==r['des']=='2027-01-06' and 'rev' not in r and r['h']!=g['h'],'només una persona ho tanca'
assert m.nou(r,B,'2027-01-07')['rh']=='2027-01-06' and m.nou(r,'no','2027-01-07')['res']=='treta'
assert m.nou({'h':e['h']},A,'2027-01-07').get('des') is None,'no s\'inventa des de quan tenim una versió antiga'
print('OK estat de les normatives')
