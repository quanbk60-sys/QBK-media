import sys,glob
from PIL import Image,ImageDraw
F=sorted(glob.glob(sys.argv[1]+'/*.jpg')); n=7
W=Image.new('RGB',(n*280,((len(F)-1)//n+1)*240),'#222'); d=ImageDraw.Draw(W)
for i,f in enumerate(F):
    try: im=Image.open(f).convert('RGB')
    except Exception: continue
    im.thumbnail((276,206)); x,y=i%n*280,i//n*240; W.paste(im,(x,y)); d.text((x+4,y+210),f.split('/')[-1][:44],fill='white')
W.save(sys.argv[2])
