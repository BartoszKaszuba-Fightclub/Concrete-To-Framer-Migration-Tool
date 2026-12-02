import json,collections,sys
def load(p):
    s=json.load(open(p+'/structure.json')); c=json.load(open(p+'/computed.json'))
    return s['nodes'],c['nodes']
B='Database/digest/nesting/home/1200/default'
base_s,base_c=load(B)
def vis(n): 
    r=n['render']; b=n['box']
    return r['display']!='none' and r['visibility']!='hidden' and b['width']>0 and b['height']>0
def key(n): return n['selector']
for w in ['810','390']:
    s,c=load(sys.argv[1]+'/digest/nesting/home/%s/default'%w)
    bk=collections.defaultdict(list)
    for i,n in base_s.items(): bk[key(n)].append(i)
    tk=collections.defaultdict(list)
    for i,n in s.items(): tk[key(n)].append(i)
    uniq=[k for k in bk if len(bk[k])==1 and len(tk.get(k,[]))==1]
    nb=len(base_s)
    print(w,'base nodes',nb,'target nodes',len(s),'matched by unique selector',len(uniq),'(%.1f%% of base)'%(100*len(uniq)/nb),'base-only',len([k for k in bk if k not in tk]),'target-only',len([k for k in tk if k not in bk]))
    chg=boxchg=fs=hid=show=0
    for k in uniq:
        a=base_s[bk[k][0]]; b=s[tk[k][0]]
        ca=base_c[bk[k][0]]; cb=c[tk[k][0]]
        d=False
        if a['box']!=b['box']: boxchg+=1; d=True
        if ca.get('fontSize')!=cb.get('fontSize') or ca.get('lineHeight')!=cb.get('lineHeight'): fs+=1; d=True
        if vis(a) and not vis(b): hid+=1; d=True
        if not vis(a) and vis(b): show+=1; d=True
        if d: chg+=1
    print('  changed vs 1200:',chg,'(%.1f%% of matched)'%(100*chg/len(uniq)),'box',boxchg,'font/line-height',fs,'became hidden',hid,'became visible',show)
print('--- size-only and parent-relative offset')
for w in ['810','390']:
    s,c=load(sys.argv[1]+'/digest/nesting/home/%s/default'%w)
    bk={key(n):i for i,n in base_s.items()}; tk={key(n):i for i,n in s.items()}
    common=[k for k in bk if k in tk]
    def rel(nodes,i):
        n=nodes[i]; p=nodes.get(n['parentId']); 
        return (n['box']['x']-(p['box']['x'] if p else 0), n['box']['y']-(p['box']['y'] if p else 0))
    size=off=both=0
    for k in common:
        a=base_s[bk[k]];b=s[tk[k]]
        sz=(a['box']['width'],a['box']['height'])!=(b['box']['width'],b['box']['height'])
        of=rel(base_s,bk[k])!=rel(s,tk[k])
        size+=sz; off+=of; both+= (sz or of)
    print(w,'common',len(common),'size changed',size,'parent-relative offset changed',off,'either',both,'unchanged',len(common)-both)
