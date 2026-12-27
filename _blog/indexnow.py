#!/usr/bin/env python3
"""python3 _blog/indexnow.py [--all]  Tells Bing and other IndexNow search engines about pages changed today (or every page).
Run only after the pages are live. Google doesn't use IndexNow; it reads sitemap.xml."""
import re,json,sys,pathlib,datetime,urllib.request
S=pathlib.Path(__file__).resolve().parent.parent; K='f43ceb8af8bfa3e1ff3fe7e8172819ee'
rows=re.findall(r'<loc>(.*?)</loc><lastmod>(.*?)</lastmod>',(S/'sitemap.xml').read_text())
day=(datetime.datetime.utcnow()+datetime.timedelta(hours=5.5)).date().isoformat()
u=[a for a,d in rows if '--all' in sys.argv or d==day]
if not u: sys.exit('nothing changed today')
q=urllib.request.Request('https://api.indexnow.org/indexnow',json.dumps(dict(host='unfairnotes.online',key=K,keyLocation=f'https://unfairnotes.online/{K}.txt',urlList=u)).encode(),{'Content-Type':'application/json; charset=utf-8'})
print(urllib.request.urlopen(q,timeout=30).status,len(u),'pages sent')
