import sys,glob
from PIL import Image
paths=sorted(glob.glob(sys.argv[1]+'/pictures/*.png'))[:int(sys.argv[3]) if len(sys.argv)>3 else 12]; w=1500
cols=[[],[]];hs=[0,0]
for p in paths:
    im=Image.open(p).convert('RGB'); f=min(1,(w//2-10)/im.width,300/im.height); im=im.resize((max(1,int(im.width*f)),max(1,int(im.height*f))))
    k=0 if hs[0]<=hs[1] else 1
    cols[k].append(im);hs[k]+=im.height+12
o=Image.new('RGB',(w,max(hs)),(255,0,255))
for k in (0,1):
    y=0
    for im in cols[k]: o.paste(im,(k*(w//2),y));y+=im.height+12
o.save(sys.argv[2]);print(o.size)
