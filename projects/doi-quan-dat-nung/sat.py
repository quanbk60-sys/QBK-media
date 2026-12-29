"""Bản đồ vệ tinh Esri, không ghim (ghim vẽ trong sketch.mjs). Ghi tọa độ điểm ra sat/pts.json (px trong khung W×H)."""
import sys,os,json
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../../studio/tools')
import satmap as S
from PIL import Image
P={'xa':(34.265,108.954),'mo':(34.3815,109.2540),'h1':(34.3856,109.2740)}
O={}
def mk(name,lat,lon,z,W0,H0,W,Hh,g=(1.05,1.1,1.05)):
    cx,cy=S.gpx(lat,lon,z); x0,y0=int(cx-W0/2),int(cy-H0/2); k=W/W0
    S.build(z,x0,y0,W0,H0,g).resize((W,Hh),Image.LANCZOS).save(f'{H}/sat/{name}.jpg',quality=93)
    O[name]={n:[round((v-o)*k) for v,o in zip(S.gpx(*p,z),(x0,y0))] for n,p in P.items()}
    print(name,O[name])
mk('china',37.5,108.5,5,900,897,1080,1077,(1.15,1.1,1.05))
mk('xian',34.33,109.12,11,900,897,1080,1077,(1.15,1.1,1.05))
mk('lang',34.3830,109.2640,15,1150,1147,1080,1077)
mk('go',34.3815,109.2540,17,1200,1197,1080,1077)
mk('ham',34.3856,109.2740,17,900,897,1080,1077)
json.dump(O,open(H+'/sat/pts.json','w'))
