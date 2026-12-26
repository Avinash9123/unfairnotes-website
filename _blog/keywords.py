#!/usr/bin/env python3
"""python3 _blog/keywords.py ["extra seed" ...]  Lists today's Google Trends and live Google suggestions (India, US, UAE), leaving out keywords already used.
regions=3 means the phrase is suggested in all three countries. These are suggestions, NOT search volumes."""
import urllib.request,urllib.parse,json,re,sys,pathlib,datetime,concurrent.futures as cf
D=pathlib.Path(__file__).resolve().parent/'posts'; used={json.loads(p.read_text())['keyword'].lower() for p in D.glob('*.json')}
SEEDS={'morning-numbers':['weekly business review','kpi dashboard','executive dashboard','okr examples','business metrics','monthly business review','cash flow forecast','sales pipeline review'],
'first-pitch':['sales pitch','discovery call','how to pitch','sales proposal','price negotiation','follow up after meeting','client onboarding','how to close a deal'],
'ad-money':['meta ads','google ads budget','roas','customer acquisition cost','facebook ads cost','ad creative testing','landing page conversion','performance max'],
'found-first':['ai overviews','how to rank in chatgpt','answer engine optimization','local seo','google business profile','keyword research','llms.txt','ai search optimization'],
'cold-open':['cold email','cold email subject lines','linkedin outreach','cold calling script','follow up email','lead generation b2b','email deliverability','whatsapp marketing'],
'say-it-once':['how to write an email to','status update','presentation skills','how to say no at work','meeting agenda','difficult conversations at work','executive summary','feedback to employee'],
'good-eye':['design brief','presentation design','brand guidelines','landing page design','logo design brief','canva tips','website design mistakes','ux writing'],
'worth-following':['instagram content ideas','content calendar','linkedin post ideas','reels hooks','social media strategy','youtube shorts ideas','personal branding','content repurposing']}
day=datetime.date.today().toordinal()
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=15).read().decode('utf8','ignore')
def sug(a):
    p,s,g=a
    try: return p,g,json.loads(get('https://suggestqueries.google.com/complete/search?'+urllib.parse.urlencode(dict(client='firefox',gl=g,hl='en',q=s))))[1]
    except Exception as x: print('failed',s,g,x,file=sys.stderr); return p,g,[]
for g in('IN','US','AE'):
    try: print('TRENDS',g,'|',' ; '.join(re.findall('<title>([^<]*)',get(f'https://trends.google.com/trending/rss?geo={g}'))[1:]))
    except Exception as x: print('TRENDS',g,'failed',x)
jobs=[(p,f'{q}{s}',g) for p,ss in SEEDS.items() for s in (ss[(day)%len(ss)],ss[(day+3)%len(ss)]) for q in('','how to ') for g in('in','us','ae')]+[('extra',s,g) for s in sys.argv[1:] for g in('in','us','ae')]
R={}
for p,g,r in cf.ThreadPoolExecutor(6).map(sug,jobs):
    for k in r: R.setdefault((p,k),set()).add(g)
last=None
for (p,k),v in sorted(R.items(),key=lambda x:(x[0][0],-len(x[1]))):
    if k.lower() in used or len(k.split())<3: continue
    if p!=last: print('\n##',p); last=p
    print(len(v),k)
