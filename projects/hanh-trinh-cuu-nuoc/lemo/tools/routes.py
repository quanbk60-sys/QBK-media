# Tuyến đường sơ đồ: đường biển dò đường ngắn nhất trên mặt nước thật (không cắt đất liền); đường bộ theo các ga, thành phố chính
import sys,json,math,numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
sys.path.insert(0,'/home/user/work'); from fetch import P
from prep_s import samp
OUT='/home/user/qbk-media/projects/hanh-trinh-cuu-nuoc/lemo/'
w=np.load('/home/user/work/raw/world_t.npz'); t=w['a'].astype(np.float32); m=tuple(w['m'])
class G:
    def __init__(s,W,S,E,N,st,water,pen=3.5):
        s.W,s.N,s.st=W,N,st; H,L=water.shape; s.H,s.L=H,L
        d=nd.distance_transform_edt(water); c=np.where(water,1+pen/np.maximum(d,1),400.)
        lat=N-(np.arange(H)+.5)*st; cx=np.cos(np.radians(lat)); I,J=np.mgrid[0:H,0:L]; id=I*L+J; r=[];cc=[];v=[]
        for di,dj in((0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(2,-1),(1,-2)):
            a=(slice(0,H-di),slice(max(0,-dj),L-max(0,dj))); b=(slice(di,H),slice(max(0,dj),L+min(0,dj)))
            ln=np.sqrt(di**2+(dj*cx[:H-di,None])**2); r.append(id[a].ravel()); cc.append(id[b].ravel()); v.append((ln*(np.maximum(c[a],c[b]))).ravel())
        n=H*L; A=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(cc))),shape=(n,n)).tocsr(); s.A=A+A.T
    def go(s,pts,sm):
        o=[]
        for a,b in zip(pts,pts[1:]):
            f=lambda p:int((s.N-p[1])/s.st)*s.L+int((p[0]-s.W)/s.st)
            _,pr=dijkstra(s.A,indices=f(a),return_predecessors=True); k=f(b); q=[]
            while k!=f(a): q.append(k);k=pr[k]
            q=np.array(q[::-1]); X=s.W+(q%s.L+.5)*s.st; Y=s.N-(q//s.L+.5)*s.st; lim=.55 if s.st>.1 else 0; z=(np.hypot(X-a[0],Y-a[1])>lim)&(np.hypot(X-b[0],Y-b[1])>lim); q=q[z]; o+=[a]+[(s.W+(i%s.L+.5)*s.st,s.N-(i//s.L+.5)*s.st) for i in q]
        o.append(pts[-1]); o=np.array(o,float); e=o.copy()
        if s.st>.1:   # đường biển: lấy mẫu dày rồi làm mượt, hai đầu mút giữ nguyên
            q=np.r_[0,np.cumsum(np.hypot(*np.diff(o,axis=0).T))]; z=np.arange(0,q[-1],.04); o=np.stack([np.interp(np.r_[z,q[-1]],q,o[:,c]) for c in(0,1)],-1); n=len(o); m=min(n-1,75)
            f=np.concatenate([2*o[0]-o[1:m+1][::-1],o,2*o[-1]-o[-m-1:-1][::-1]]); return nd.gaussian_filter1d(f,.19*sm/.04,axis=0,mode='nearest')[m:m+n][::3 if n>200 else 1]
        for c in range(2): e[:,c]=nd.gaussian_filter1d(o[:,c],sm,mode='nearest')
        n=min(len(o)//2,int(sm*2)); k=np.clip(np.minimum(np.arange(len(o)),np.arange(len(o))[::-1])/max(n,1),0,1)[:,None]; k=k*k*(3-2*k)
        return o*(1-k)+e*k
st=.2; lon=-82+(np.arange(1150)+.5)*st; lat=67-(np.arange(560)+.5)*st; h=samp(nd.uniform_filter(t,3),m,lon,lat); W=h<-8
def carve(a,b,r=1):
    for u in np.linspace(0,1,80):
        x=int((a[0]+(b[0]-a[0])*u+82)/st); y=int((67-(a[1]+(b[1]-a[1])*u))/st); W[y-r+1:y+r,x-r+1:x+r]=True
for a,b in [((32.35,31.5),(32.35,30.5)),((32.35,30.5),(32.6,29.7)),((32.6,29.7),(33.3,28.4)),((-6.2,35.95),(-5,36)),((9.1,53.9),(10.2,54.4)),((8.3,54.05),(9.1,53.9)),((9.97,53.55),(9.1,53.9)),((103.6,1.15),(104.5,1.3)),((102.3,1.9),(103.6,1.15)),((1.3,51),(1.6,51.3)),((113.7,22.0),(113.5,23)),((100.6,13.4),(100.6,12.8)),((28,60),(30.2,59.95)),((43.2,12.6),(43.5,12.3)),((-58.3,-34.5),(-56,-35.3)),((114.2,22.2),(114.3,21.9)),((-73.9,40.6),(-73.6,40.2)),((.2,51.47),(1.3,51.5)),((131.9,43),(132,42.5))]: carve(a,b)
g=G(-82,0,0,67,st,W)
# sông Sài Gòn - Lòng Tàu trên ảnh vệ tinh
d=np.load('/home/user/work/raw/saigon.npz'); s=d['s2'].astype(np.float32)/1e4; pp=1200; X0,X1,Y0,Y1=[int(v) for v in((106.6-105.7)*pp,(107.3-105.7)*pp,(11.9-10.9)*pp,(11.9-10.2)*pp)]
wa=((s[1]-s[3])/(s[1]+s[3]+1e-4)>.0)&(s[3]<.16)|~d['ok']; wa=wa[Y0:Y1,X0:X1]
gs=G(106.6,0,0,10.9,1/pp,wa,1.2); NR=(106.7068,10.7682); river=gs.go([NR,(107.03,10.33),(107.1,10.22)],4)
bad=[bool(wa[int((10.9-p[1])*pp),int((p[0]-106.6)*pp)]) for p in river[3:-3]]; print('sông: tỉ lệ điểm trên nước',np.mean(bad))
# cửa sông Châu Giang và cảng Hồng Kông: dò trên mặt nước ảnh vệ tinh, không cắt đảo
d=np.load('/home/user/work/raw/hongkong.npz'); s=d['s2'].astype(np.float32)/1e4; pp=900; X0,X1,Y0,Y1=[round(v) for v in((113.1-111.8)*pp,(114.5-111.8)*pp,(24.2-23.2)*pp,(24.2-21.7)*pp)]
wk=(((s[1]-s[3])/(s[1]+s[3]+1e-4)>.0)&(s[3]<.16)|~d['ok'])[Y0:Y1,X0:X1]; gk=G(113.1,0,0,23.2,1/pp,wk,2.5)
SEA=(114.35,21.8); pearl=gk.go([(113.262,23.108),SEA],9)[::6]; port=gk.go([(114.17,22.289),SEA],7)[::5]; pearl=np.r_[[[113.26,23.12]],pearl,[SEA]]; port=np.r_[port,[SEA]]
print('Châu Giang trên nước',np.mean([wk[min(wk.shape[0]-1,int((23.2-b)*pp)),int((a-113.1)*pp)] for a,b in pearl[1:-1]]),'cảng',np.mean([wk[int((23.2-b)*pp),int((a-113.1)*pp)] for a,b in port[1:-1]]))
R={}
R['A']=np.concatenate([river[::4],g.go([(107.3,9.9),(104.2,1.25),(80.5,5.4),(51.5,12.6),(32.35,31.4),(5.34,43.27)],5)])
R['B']=np.concatenate([g.go(q,4) for q in ([(5.36,43.295),(-5.6,35.95),(-17.46,14.66)],[(-17.46,14.66),(11.9,-4.75)],[(11.9,-4.75),(18,-35.6),(55.27,-20.95)],[(55.27,-20.95),(51.8,12.8),(32.35,31.4),(5.36,43.295)])])
R['C']=g.go([(-17.46,14.66),(-56.1,-35.2),(-58.3,-34.58)],9)
R['D']=g.go([(-58.3,-34.58),(-73.9,40.55),(-74.01,40.70)],9)
R['E']=np.concatenate([g.go([(-74.01,40.70),(-6,49.1)],10),g.go([(-6,49.1),(.1,49.5),(1.45,51.2),(.3,51.47),(-.08,51.505)],4)])
def land(p,k=14):
    p=np.array(p,float); q=np.linspace(0,len(p)-1,(len(p)-1)*k+1); o=np.stack([np.interp(q,range(len(p)),p[:,c]) for c in(0,1)],-1); e=o.copy()
    for c in(0,1): e[:,c]=nd.gaussian_filter1d(o[:,c],k*.33,mode='nearest')
    e[0]=p[0]; e[-1]=p[-1]; return e
R['F']=land([(-.08,51.505),(.05,50.79),(1.08,49.93),(1.1,49.44),(2.35,48.857)])
R['T']=land([(2.35,48.857),(1.9,47.9),(.69,47.39)])
R['G']=land([(2.35,48.857),(4.4,50.6),(6.96,50.94),(9.73,52.37),(13.4,52.52),(9.99,53.55)])
R['H']=np.concatenate([g.go([(9.99,53.55),(11.5,54.45),(18,55.7),(24,59.6),(30.2,59.95)],3),land([(30.3,59.93),(34,57.8),(37.62,55.75)])[1:]])
sib=[(37.62,55.75),(39.9,57.6),(49.7,58.6),(56.25,58),(60.6,56.8),(73.4,55),(82.9,55),(92.9,56),(104.3,52.3),(107.6,51.8),(113.5,52),(123.9,54),(135.1,48.5),(131.9,43.13)]
R['I']=land(sib); R['J']=np.concatenate([g.go([(131.9,43.1),(129.3,34.8),(118.7,23.2),SEA],4),pearl[::-1][1:]])
R['K']=np.concatenate([R['J'][::-1],R['I'][::-1],land([(37.62,55.75),(21,52.2),(13.4,52.5),(2.35,48.86)])[1:]])
R['L']=g.go([(14.25,40.8),(32.35,31.4),(51.5,12.9),(80.5,5.3),(104.4,1.2),(100.6,13.4),(100.5,13.73)],5)
R['M']=g.go([(100.5,13.73),(100.7,12.6),(105,7.8),SEA],5)
R['M']=np.concatenate([R['M'],port[::-1][1:]])
R['N']=np.concatenate([port,g.go([SEA,(118.7,23.2),(129.3,34.8),(131.9,43.1)],4),R['I'][::-1][1:]])
R['O']=land([(37.62,55.75),(55,51.8),(68,45),(76.9,43.2),(87.6,43.8),(95.5,40.6),(103.8,36.06),(108.9,34.3),(110.3,25.3),(106.4,23.13)])
R['P']=land([(106.0405,22.991),(106.0425,22.9885),(106.041,22.986),(106.045,22.9835),(106.0465,22.980),(106.050,22.9765)],20)
for k,v in R.items():
    v=v[np.r_[True,np.abs(np.diff(v,axis=0)).sum(1)>1e-7]]; R[k]=[[round(a,5),round(b,5)] for a,b in v]; print(k,len(v),end=' ')
json.dump(R,open(OUT+'routes.json','w'),separators=(',',':'))
import PIL.Image as I,PIL.ImageDraw as D
im=I.fromarray(np.where(W,40,120).astype(np.uint8)).convert('RGB').resize((2300,1120)); q=D.Draw(im)
for k,v in R.items(): q.line([((a+82)*10,(67-b)*10) for a,b in v],fill=(255,170,60),width=2)
im.resize((1150,560)).save('/home/user/work/routes.png')
v=I.open(OUT+'assets/saigon.jpg').crop((X0,Y0,X1,Y1)); q=D.Draw(v); q.line([((a-106.6)*pp,(10.9-b)*pp) for a,b in river],fill=(255,180,40),width=2); v.save('/home/user/work/river.png')

v=I.open(OUT+'assets/hongkong.jpg').crop((X0,Y0,X1,Y1)); q=D.Draw(v)
for k in 'JMN': q.line([((a-113.1)*pp,(23.2-b)*pp) for a,b in R[k]],fill=(255,180,40),width=4)
v.resize((630,1125)).save('/home/user/work/pearl.png')
