"""Ảnh vệ tinh Esri: đảo Phục Sinh (z11) và Thái Bình Dương (z3), có ghim. Theo projects/kim-tu-thap/fetch_sat.py."""
import sys,os
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../../studio/tools')
import satmap as S
from PIL import Image,ImageDraw,ImageFont
FT=H+'/../../studio/engine/fonts/InterDisplay-Black.otf'
def mk(name,lat,lon,z,W0,H0,W,Hh,pins):
    cx,cy=S.gpx(lat,lon,z); x0,y0=int(cx-W0/2),int(cy-H0/2); k=W/W0
    im=S.build(z,x0,y0,W0,H0,(1,1.03,1.08)).resize((W,Hh),Image.LANCZOS); d=ImageDraw.Draw(im); f=ImageFont.truetype(FT,46)
    for la,lo,t,dx,dy in pins:
        x,y=[(v-o)*k for v,o in zip(S.gpx(la,lo,z),(x0,y0))]; d.ellipse((x-17,y-17,x+17,y+17),fill='#F5C842',outline='#111',width=5)
        w=d.textlength(t,font=f); X,Y=x+dx-w/2,y+dy; d.rounded_rectangle((X-18,Y-10,X+w+18,Y+60),12,fill='#0B111C',outline='#F5C842',width=3); d.text((X,Y),t,font=f,fill='white')
    im.save(f'{H}/sat/{name}.jpg',quality=93); print(name)
mk('pacific',-24,-92,4,1100,547,1600,796,[(-27.12,-109.35,'ĐẢO PHỤC SINH',0,-100),(-30,-71,'CHILE',90,-100)])
mk('island',-27.118,-109.352,12,900,448,1600,796,[(-27.1217,-109.2886,'RANO RARAKU',-60,45)])
