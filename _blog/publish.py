#!/usr/bin/env python3
"""Unfair Notes blog publisher. Run from anywhere: python3 _blog/publish.py [--check]
Each post = _blog/posts/<slug>.json + <slug>.html (body only) + a cover at img/blog/<slug>.jpg.
Checks every post, renders blog/<slug>.html, the blog index pages and sitemap.xml. Exits 1 if any post fails."""
import re,json,html,sys,pathlib,datetime,urllib.parse
from PIL import Image
S=pathlib.Path(__file__).resolve().parent.parent; D=S/'_blog/posts'; BASE='https://unfairnotes.online/'; e=html.escape
PACKS={'morning-numbers':('Build a Daily Numbers Dashboard in an Hour','What to check each day, in what order, and what to do next.','#fd6038'),'first-pitch':('Turn First Meetings into Second Meetings','What to say first, what to ask, and how to answer "it\'s too expensive".','#66bfff'),
'ad-money':('Find an Ad That Makes Profit','How much to spend, what to track and when to stop an ad.','#3fb77a'),'found-first':('Get Your Business Named by Google and ChatGPT','How to show up in Google, AI answers and chat assistants.','#8f7bff'),
'cold-open':('Book Sales Calls with Cold Email','How to write to strangers and get a reply.','#ff9d5c'),'say-it-once':('Get a Clear Yes from Senior People','How to write and speak so people act the first time.','#ffb3c7'),
'good-eye':('Get Good Designs Without Being a Designer','How to brief, judge and improve design without being a designer.','#7fd6c9'),'worth-following':('Plan a Month of Instagram in One Afternoon','What to post, how often, and how to know it works.','#ffcf5c')}
BAN=['delve','tapestry','testament to','pivotal','ever-evolving','evolving landscape','fast-paced world','game-changer','game changer','unlock the power','in conclusion','groundbreaking','seamless','let\'s dive','dive into','it is important to note','it\'s important to note','at its core','look no further','in today\'s','underscore','\u2014','revolutionize','supercharge','navigate the']
txt=lambda h:html.unescape(re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',h))).strip()
words=lambda t:re.findall(r"[\w₹$%’'.,-]*\w[\w%’'-]*",t)
def shing(t):
    w=re.findall(r'\w+',t.lower()); return {' '.join(w[i:i+6]) for i in range(len(w)-5)}
def load():
    out=[]
    for j in sorted(D.glob('*.json')):
        m=json.loads(j.read_text()); m['slug']=j.stem; m['body']=(D/f'{j.stem}.html').read_text(); out.append(m)
    return sorted(out,key=lambda m:(m['date'],m.get('order',0)),reverse=True)
def check(m,allp):
    b,E=m['body'],[]; full=txt(b)+' '+' '.join(q+' '+a for q,a in m.get('faq',[])); n=len(words(txt(full))); m['words']=n; low=full.lower().replace('\u2019',"'")
    for k in('title','seo_title','description','keyword','pack','date','cover_alt','lead','faq','sources'):
        if not m.get(k): E.append('missing '+k)
    if E: return E
    if not 1900<=n<=2800: E.append(f'{n} words; need 1900-2800')
    if len(m['seo_title'])>60: E.append('seo_title over 60 characters')
    if not 110<=len(m['description'])<=158: E.append(f"description is {len(m['description'])} characters; need 110-158")
    kw=m['keyword'].lower(); head=txt(b)[:900].lower()+m['lead'].lower()
    if kw not in m['title'].lower()+m['seo_title'].lower(): E.append('keyword not in a title')
    if kw not in head: E.append('keyword not near the start')
    if low.count(kw)>12: E.append('keyword stuffed')
    if m['pack'] not in PACKS: E.append('unknown pack')
    if not any(kw in txt(x).lower() for x in re.findall(r'<h2>(.*?)</h2>',b,re.S)): E.append('main keyword not in any h2')
    if len(allp)>1 and not re.search(r'href="/blog/[^"]+\.html',b): E.append('needs a link to another blog post in the text')
    if b.count('<h2')<5: E.append('needs 5+ h2 sections')
    if '<h1' in b or '<script' in b or 'style=' in b: E.append('body has h1, script or inline style')
    if not re.search('<table|<ol|class="say"',b): E.append('needs a table, steps or worked script')
    if not 4<=len(m['faq'])<=7: E.append('needs 4-7 FAQs')
    E+=[f'banned phrase: {x!r}' for x in BAN if x in low or x in (m['title']+m['description']+m['lead']).lower()]
    if len(m['sources'])<2: E.append('needs 2+ sources')
    ext=re.findall(r'href="(https?://[^"]+)"',b)
    for s in m['sources']:
        if s['url'] not in ext: E.append('source not linked in the text: '+s['url'])
    ins=set(re.findall(r'href="(/[^"#]*)',b)); 
    if len(ins)<3: E.append('needs 3+ internal links')
    for h in ins:
        t=S/h.lstrip('/'); t=t/'index.html' if h.endswith('/') else t
        if not t.exists() and not (h.startswith('/blog/') and any(h==f"/blog/{o['slug']}.html" for o in allp)) and h!='/blog/': E.append('broken link '+h)
    mine=shing(full)
    for o in allp:
        if o['slug']==m['slug']: continue
        if o['keyword'].lower()==kw: E.append('keyword already used by '+o['slug'])
        ov=len(mine&shing(txt(o['body'])))/max(1,len(mine))
        if ov>.06: E.append(f"{ov:.0%} of the wording repeats {o['slug']}")
    c=S/f"img/blog/{m['slug']}.jpg"
    if not c.exists(): E.append('no cover')
    else:
        w,h=Image.open(c).size
        if (w,h)!=(1200,675): E.append(f'cover is {w}x{h}; need 1200x675')
        if c.stat().st_size>260000: E.append('cover over 260 KB')
    return E
def absol(h): return re.sub(r'(href|src)="(?!https?:|#|/|mailto:|data:)',r'\1="/',h).replace('href="/index.html"','href="/"')
T=(S/'guides.html').read_text()
def shell(path,title,desc,main,ld,image='img/share.jpg',kind='website',index=True):
    h=T; canon=BASE+path; a,rest=h.split('<main id="main">',1); foot=rest.split('</main>',1)[1]
    a=re.sub(r'<title>.*?</title>',lambda _:f'<title>{e(title)}</title>',a); a=re.sub(r'<meta name="claude:search"[^>]*>\n?','',a)
    a=re.sub(r'<meta name="description"[^>]*>',lambda _:f'<meta name="description" content="{e(desc)}">',a)
    a=re.sub(r'<link rel="canonical".*?<meta name="twitter:card"[^>]*>',lambda _:f'<link rel="canonical" href="{canon}"><meta property="og:site_name" content="Unfair Notes"><meta property="og:type" content="{kind}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{BASE}{image}"><meta name="twitter:card" content="summary_large_image">',a,flags=re.S)
    a=re.sub(r' aria-current="?page"?','',a); a=re.sub(r'(<a href="/?blog/")',r'\1 aria-current="page"',a)
    a=a.replace('</head>',f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>\n</head>')
    foot=foot.replace('Cover art and narration were made with AI tools.','Articles, cover art and narration are made with AI tools.')
    f=S/path; f=f/'index.html' if path.endswith('/') else f; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(absol(a)+'<main id="main">\n'+absol(main)+'\n</main>'+absol(foot))
nice=lambda d:datetime.date.fromisoformat(d).strftime('%-d %B %Y')
def tables(b):
    def one(m):
        t=m.group(0); hs=[txt(x) for x in re.findall(r'<th[^>]*>(.*?)</th>',t.split('</thead>')[0],re.S)]; hd,bd=t.split('</thead>',1)
        def row(r):
            i=iter(hs); return re.sub(r'<(th|td)( scope="row")?>',lambda c:f'<{c.group(1)}{" scope=%srow%s"%(chr(34),chr(34)) if c.group(1)=="th" else ""} data-l="{e(next(i,""))}">',r.group(0))
        return '<div class="tbl">'+hd+'</thead>'+re.sub(r'<tr>.*?</tr>',row,bd,flags=re.S)+'</div>'
    return re.sub(r'<table>.*?</table>',one,b,flags=re.S)
def cards(ps): return '<ul class="guides">'+''.join(f'<li><a href="/blog/{p["slug"]}.html"><img src="/img/blog/{p["slug"]}.jpg" width="1200" height="675" loading="lazy" alt=""><h3>{e(p["title"])}</h3><p>{e(p["lead"])}</p></a></li>' for p in ps)+'</ul>'
def render(ps):
    for m in ps:
        s=m['slug']; name,line,col=PACKS[m['pack']]; i=ps.index(m); ring=ps[i+1:]+ps[:i]; rel=([o for o in ring if o['pack']==m['pack']][:1]+[o for o in ring if o['pack']!=m['pack']])[:3]
        ld={'@context':'https://schema.org','@graph':[{'@type':'BlogPosting','headline':m['title'],'description':m['description'],'datePublished':m['date'],'dateModified':m.get('updated',m['date']),'image':f'{BASE}img/blog/{s}.jpg','mainEntityOfPage':f'{BASE}blog/{s}.html','author':{'@type':'Organization','name':'Unfair Notes','url':BASE},'publisher':{'@type':'Organization','name':'Unfair Notes','url':BASE,'logo':{'@type':'ImageObject','url':BASE+'img/icon-512.png'}}},
          {'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':txt(a)}} for q,a in m['faq']]},
          {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Blog','item':BASE+'blog/'},{'@type':'ListItem','position':2,'name':m['title'],'item':f'{BASE}blog/{s}.html'}]}]}
        faq='<h2>Common questions</h2><div class="faq">'+''.join(f'<details><summary>{e(q)}</summary><p>{a}</p></details>' for q,a in m['faq'])+'</div>'
        src='<h2>Sources</h2><ul>'+''.join(f'<li><a href="{e(x["url"])}">{e(x["name"])}</a></li>' for x in m['sources'])+'</ul>'
        main=f'''<section class="band"><div class="wrap"><article class="prose post"><p class="small"><a href="/blog/">Blog</a></p><h1>{e(m["title"])}</h1><p class="lead">{e(m["lead"])}</p><p class="small">{nice(m["date"])}. {max(1,round(m["words"]/230))} minute read.</p><img class="shot" src="/img/blog/{s}.jpg" width="1200" height="675" alt="{e(m["cover_alt"])}">
{tables(m["body"])}
{faq}{src}</article></div></section><section class="phero" style="--bg:{col}"><div class="wrap"><div class="copy"><h2>Go deeper with {name}</h2><p class="lead">{e(line)}</p><a class="btn" href="/{m["pack"]}.html">See the pack</a></div><span class="cover"><img src="/img/{m["pack"]}.jpg" width="720" height="960" alt="" loading="lazy"><b>{name}</b></span></div></section>'''
        if rel: main+=f'<section class="band pale"><div class="wrap"><div class="head"><h2>Read next</h2></div>{cards(rel)}</div></section>'
        shell(f'blog/{s}.html',f'{m["seo_title"]} | Unfair Notes' if len(m['seo_title'])<46 else m['seo_title'],m['description'],main,ld,f'img/blog/{s}.jpg','article')
    N=30; pages=max(1,-(-len(ps)//N))
    for i in range(pages):
        pth='blog/' if i==0 else f'blog/page-{i+1}.html'
        nav='' if pages==1 else '<p class="pages">'+' '.join(f'<a href="/blog/{"" if j==0 else f"page-{j+1}.html"}"{" aria-current=%spage%s"%(chr(34),chr(34)) if j==i else ""}>{j+1}</a>' for j in range(pages))+'</p>'
        shell(pth,'Business Blog: Sales, Ads, SEO and Management | Unfair Notes' if i==0 else f'Business blog, page {i+1} | Unfair Notes','Practical articles on pitching, ads, SEO and AI search, cold outreach, dashboards, communication, design and social media.',f'<section class="band"><div class="wrap"><div class="head"><h1>Business blog</h1><p class="lead">One question per article, answered with an example you can copy.</p></div><h2 style="margin-bottom:20px">Latest articles</h2>{cards(ps[i*N:(i+1)*N])}{nav}</div></section>',{'@context':'https://schema.org','@type':'Blog','name':'Unfair Notes blog','url':BASE+'blog/'})
    sm=S/'sitemap.xml'; x=re.sub(r'  <url><loc>[^<]*/blog/.*?</url>\n','',sm.read_text())
    add=''.join(f'  <url><loc>{BASE}{p}</loc><lastmod>{d}</lastmod></url>\n' for p,d in ([('blog/',ps[0]['date'])] if ps else [])+[(f'blog/{m["slug"]}.html',m.get('updated',m['date'])) for m in ps])
    sm.write_text(x.replace('</urlset>',add+'</urlset>'))
if __name__=='__main__':
    ps=load(); bad=0
    for m in ps:
        E=check(m,ps); print('OK  ' if not E else 'FAIL',m['slug'],m.get('words'),*E,sep=' | '); bad+=bool(E)
    if bad: sys.exit(1)
    if '--check' not in sys.argv: render(ps); print('rendered',len(ps),'posts')
