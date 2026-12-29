"""Bản đồ vệ tinh Esri, không ghim (ghim và đường vẽ trong sketch.mjs). Ghi tọa độ điểm ra sat/pts.json (px trong khung W×H)."""
import sys,os,json
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../../studio/tools')
import satmap as S
from PIL import Image
P={'sh':(51.1789,-1.8262),'ww':(51.398,-1.770),'pr':(51.963,-4.72),'sc':(58.35,-3.45),'db':(54.75,2.2)}
O={}
def mk(name,lat,lon,z,W0,H0,W,Hh,g=(1,1.05,1.05)):
    cx,cy=S.gpx(lat,lon,z); x0,y0=int(cx-W0/2),int(cy-H0/2); k=W/W0
    S.build(z,x0,y0,W0,H0,g).resize((W,Hh),Image.LANCZOS).save(f'{H}/sat/{name}.jpg',quality=93)
    O[name]={n:[round((v-o)*k) for v,o in zip(S.gpx(*p,z),(x0,y0))] for n,p in P.items()}
    print(name,O[name])
mk('uk',55.15,-1.9,7,1880,1875,1080,1077,(1.15,1.05,1.05))
mk('near',51.283,-1.81,11,700,698,1080,1077)
mk('nearw',51.283,-1.75,10,800,397,1080,536)
mk('south',51.55,-3.2,9,1500,1496,1080,1077,(1.1,1.05,1.05))
mk('close',51.17886,-1.82618,18,760,377,1080,536)
mk('ukw',53.0,-2.6,6,900,447,1080,536,(1.15,1.05,1.05))
json.dump(O,open(H+'/sat/pts.json','w'))
