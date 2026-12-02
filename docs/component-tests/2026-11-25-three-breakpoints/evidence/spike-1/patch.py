import json,sys
S='/private/tmp/claude-502/-Users-bartosz-Documents-Concrete-To-Framer-Migration-Tool/d2a73aef-4165-4c7a-83c3-898af0f035ff/scratchpad/spike/out/'
B='Database/digest/nesting/home/1200/default/'
C='/private/tmp/claude-502/-Users-bartosz-Documents-Concrete-To-Framer-Migration-Tool/d2a73aef-4165-4c7a-83c3-898af0f035ff/scratchpad/spike/cap/digest/nesting/home/390/default/'
s1=json.load(open(B+'structure.json'))['nodes']; s3=json.load(open(C+'structure.json'))['nodes']
p1={p['id']:p for p in json.load(open(S+'plan-1200.json'))['plans']}
p3={p['id']:p for p in json.load(open(S+'plan-390.json'))['plans']}
sel3={v['selector']:k for k,v in s3.items()}
FIELDS=['kind','width','height','padding','layout','direction','gap','distribution','alignment','lines','textWidth']
patches=[];blockers=[]
for id1,a in p1.items():
    sel=s1[id1]['selector']; id3=sel3.get(sel)
    if not id3 or id3 not in p3: blockers.append({'node':id1,'why':'missing at 390'}); continue
    b=p3[id3]; diff={k:b.get(k) for k in set(a)|set(b) if k in FIELDS+['abs','absoluteChildren','rowFrames','spacers'] and a.get(k)!=b.get(k)}
    if diff: patches.append({'node':id1,'selector':sel,'tag':a['tag'],'set':diff,'from':{k:a.get(k) for k in diff}})
for id3 in p3:
    if s3[id3]['selector'] not in {s1[i]['selector'] for i in p1}: blockers.append({'node':id3,'why':'only at 390'})
json.dump({'organism':'03','width':390,'patches':patches,'blockers':blockers},open(S+'patch-03-390.json','w'),indent=1)
print(len(p1),'nodes',len(patches),'patches',len(blockers),'blockers')
for p in patches: print(p['node'],p['tag'],p['from'],'->',p['set'])
for b in blockers: print('BLOCK',b)
