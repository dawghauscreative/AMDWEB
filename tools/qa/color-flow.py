"""Recolour every page (except home and password) light-to-dark: light cream > cream > mint > tan > emerald > olive.
The first section (page header) is skipped because CSS makes it sand beige. Run: python3 tools/qa/color-flow.py"""
import json,glob,re,os
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
ADD=[('grey','Light cream'),('green-light','Mint'),('beige','Tan')]
opts={}
for f in glob.glob(R+'sections/*.liquid'):
    t=open(f).read()
    m=re.search(r'(\{%-?\s*schema\s*-?%\})(.*?)(\{%-?\s*endschema\s*-?%\})',t,re.S)
    if not m: continue
    s=json.loads(m.group(2)); ch=False
    for st in s.get('settings',[]):
        if st.get('id')=='color_scheme':
            vals=[o['value'] for o in st['options']]
            if not set(vals)&{'dark','light'}: continue
            for v,l in ADD:
                if v not in vals: st['options'].append({'value':v,'label':l}); ch=True
            opts[os.path.basename(f)[:-7]]=[o['value'] for o in st['options']]
    if ch:
        t=t[:m.start(2)]+'\n'+json.dumps(s,indent=2,ensure_ascii=False)+'\n'+t[m.end(2):]
        open(f,'w').write(t)
RAMP=['grey','light','green-light','beige','green','dark']
SKIP_TYPES={'pdp-main'}
report=[]
for f in sorted(glob.glob(R+'templates/*.json')):
    name=os.path.basename(f)
    if name in ('index.json','password.json'): continue
    raw=open(f).read(); k=raw.index('{'); d=json.loads(raw[k:])
    seq=[]
    for i,key in enumerate(d['order']):
        s=d['sections'][key]
        if s.get('disabled') or s['type'] not in opts or s['type'] in SKIP_TYPES: continue
        if i==0: continue  # page header: sand via CSS
        st=s.get('settings',{})
        if s['type']=='video-slot' and not st.get('video') and not st.get('video_url'): continue
        seq.append(key)
    if len(seq)<3: continue
    n=len(seq); prev=None; out=[]
    for j,key in enumerate(seq):
        c=min(len(RAMP)-1, j*len(RAMP)//n)
        if j==n-1: c=len(RAMP)-1
        sc=RAMP[c]
        if sc not in opts[d['sections'][key]['type']]: sc='light'
        d['sections'][key].setdefault('settings',{})['color_scheme']=sc
        prev=sc; out.append(sc)
    open(f,'w').write(raw[:k]+json.dumps(d,indent=2,ensure_ascii=False)+'\n')
    report.append((name,out))
for r in report: print(r[0],' > '.join(r[1]))
