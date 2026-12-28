"""Ảnh vệ tinh thật (Esri) có ghim, cho các địa điểm không có ảnh tự do trên Commons. Ra sat/*.jpg (1600x1600)."""
import sys, os
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../../studio/tools')
import satmap as S
from PIL import Image, ImageDraw, ImageFont
FT=H+'/../../studio/engine/fonts/'
F=['InterDisplay-Black.otf']
font=lambda s: ImageFont.truetype(FT+F[0],s)
W=1600
def mk(name,lat,lon,z,pins,line=None,scale=1):
    n=W//scale; cx,cy=S.gpx(lat,lon,z); x0,y0=int(cx-n/2),int(cy-n/2)
    im=S.build(z,x0,y0,n,n,(0.95,1.0,1.08)).resize((W,W),Image.LANCZOS); d=ImageDraw.Draw(im)
    P=lambda a,b:tuple((v-o)*scale for v,o in zip(S.gpx(a,b,z),(x0,y0)))
    if line:
        a,b=P(*line[0]),P(*line[1]); k=40
        for i in range(0,k,2):
            p=[(a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k) for t in (i,i+1)]; d.line(p,fill='#F5C842',width=10)
    for la,lo,t,dx,dy in pins:
        x,y=P(la,lo); d.ellipse((x-24,y-24,x+24,y+24),fill='#F5C842',outline='#111',width=6)
        f=font(58); w=d.textlength(t,font=f); X,Y=x+dx-(w/2),y+dy
        d.rounded_rectangle((X-22,Y-14,X+w+22,Y+76),14,fill='#0B111C',outline='#F5C842',width=4); d.text((X,Y),t,font=f,fill='white')
    im.save(f'{H}/sat/{name}.jpg',quality=92); print(name)
G=(29.9792,31.1342)
mk('jarf-map',29.42,31.95,9,[(*G,'GIZA',0,-130),(28.8888,32.6815,'WADI AL-JARF',-60,50)],scale=1)
mk('jarf',28.8888,32.6790,16,[],scale=1)
mk('tura',29.955,31.215,13,[(*G,'GIZA',0,-130),(29.937,31.292,'MỎ ĐÁ TURA',-60,50)],line=((29.937,31.292),G))
mk('town',29.9738,31.1385,17,[(29.97527,31.13767,'TƯỢNG NHÂN SƯ',0,-130),(29.97134,31.14123,'KHU PHỐ THỢ',0,50)])
mk('hatnub',28.75,31.1,8,[(*G,'GIZA',0,-130),(27.55,31.0,'MỎ HATNUB',0,50)])
