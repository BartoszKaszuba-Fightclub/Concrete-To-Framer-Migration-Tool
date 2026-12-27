# python3 unseen.py <root> <reviews> <kept>   things that are in the build, but whose place in the picture is one flat colour (not on the source); and new overlaps with their cause
import json,sys
from PIL import Image
root,rev,kept=sys.argv[1:4]
for n in ('A','B','tow-1','tow-2','zep-1','zep-2'):
    r=json.load(open(f'{rev}/{n}/review.json')); b=json.load(open(f'{kept}/{n}/build.json'))['items']; s=json.load(open(f"{root}/Database/review/{r['meta']['site']}/1440/source.json"))['items']
    A=Image.open(f'{kept}/{n}/source.png').convert('RGB'); B=Image.open(f'{kept}/{n}/build.png').convert('RGB'); by={c['id']:c for c in r['checks']}
    def rootof(c):
        k=0
        while c.get('follows') and c['follows'] in by and k<30: c=by[c['follows']]; k+=1
        return c['id']
    pair={c['s']:c['b'] for c in r['checks'] if c.get('s') is not None and c.get('b') is not None}
    def flat(im,x):
        q=[max(0,round(x['box'][0])),max(0,round(x['box'][1])),min(im.width,round(x['box'][0]+x['box'][2])),min(im.height,round(x['box'][1]+x['box'][3]))]
        if q[2]-q[0]<2 or q[3]-q[1]<2: return None
        return max(hi-lo for lo,hi in im.crop(q).getextrema())
    print('==',n)
    for i,j in sorted(pair.items()):
        x,y=s[i],b[j]
        if x['kind'] not in ('text','graphic') or x['shown']<0.02 or y['shown']<0.02: continue
        fa,fb=flat(A,x),flat(B,y)
        if fa is not None and fb is not None and fa>24 and fb<=12:
            t=by.get(f'{i}|graphic-there|') or by.get(f'{i}|text-there|'); c=by.get(f'{i}|close-up|')
            print('  not to be seen:',i,x['kind'],(x.get('text') or x.get('name') or '')[:30],'contrast',fa,'->',fb,'there',t and t['ok'],'close-up',c and c['actual'],'root',c and rootof(c))
    for c in r['checks']:
        if c['measure']=='overlap' and c['ok'] is False and c['actual']!='missing': x=s[c['s']]; print('  overlap:',c['s'],(x.get('text') or x.get('name') or '')[:26],'|',c['actual'][:44],'| root',rootof(c))
