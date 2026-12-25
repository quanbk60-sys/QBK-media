# Dựng ảnh nền: màu đất (Natural Earth II / Sentinel-2) + màu biển theo độ sâu + bóng đổ nướng sẵn
import sys,json,math,numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
R='/home/user/work/raw/'; OUT='/home/user/qbk-media/projects/hanh-trinh-cuu-nuoc/lemo/assets/'
sys.path.insert(0,'/home/user/work'); from fetch import P
def lin(a): return a**2.2
def samp(t,m,lon,lat,order=1):
    z,x0,y0=m; n=2**z*256; X=(lon+180)/360*n-x0*256-.5; Y=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-y0*256-.5
    return nd.map_coordinates(t,[np.repeat(Y[:,None],len(X),1),np.repeat(X[None],len(Y),0)],order=order,mode='nearest').astype(np.float32)
def sea(d,relief):
    d=np.clip(d,0,6000)[...,None]
    c=[(0,(.075,.20,.21)),(25,(.040,.135,.165)),(150,(.020,.082,.120)),(1500,(.011,.046,.082)),(6000,(.005,.022,.048))]
    xs=[a for a,_ in c]; out=np.concatenate([np.interp(d[...,0],xs,[v[i] for _,v in c])[...,None] for i in range(3)],-1)
    return out*relief[...,None]
def shade(h,dx,dy,k):
    gy,gx=np.gradient(h); gx=gx/dx*k; gy=gy/dy*k   # y xuống nam
    nn=1/np.sqrt(gx*gx+gy*gy+1); L=np.array([-.62,-.50,.60]); L/=np.linalg.norm(L)
    return (np.clip((-gx*L[0]-gy*L[1]+L[2])*nn,0,1.6)/L[2]).astype(np.float32)
def grade(a):
    l=(a*[.2126,.7152,.0722]).sum(-1,keepdims=True); a=l+(a-l)*.92; return a*np.array([1.05,1.0,.86])
def save(a,f,q=90): Image.fromarray((np.clip(a,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(OUT+f,quality=q,subsampling=0)
k=sys.argv[1]
if k=='world':
    im=Image.open(R+'NE2_HR_LC_SR_W_DR.tif'); w=np.load(R+'world_t.npz'); t=w['a'].astype(np.float32); m=tuple(w['m']); N=5400
    for j in range(2):
        for i in range(4):
            if len(sys.argv)>2 and f'{i}{j}'!=sys.argv[2]: continue
            a=np.asarray(im.crop((i*N,j*N,i*N+N,j*N+N)).convert('RGB'),np.float32)/255
            lon=-180+(i*N+np.arange(N)+.5)/60; lat=90-(j*N+np.arange(N)+.5)/60; la=np.clip(lat,-84.9,84.9)
            h=samp(t,m,lon,la); r,g,b=a[...,0],a[...,1],a[...,2]
            wat=nd.gaussian_filter(((b>r+.03)&(b>g-.02)&~((h>400)&(r>.75))).astype(np.float32),.7)[...,None]
            rel=np.clip(shade(h,1850*np.cos(np.radians(la))[:,None],1850,9),.55,1.45)
            L=grade(lin(a))*.62; L=L**1.12
            fine=np.clip(shade(h,1850*np.cos(np.radians(la))[:,None],1850,5),.6,1.3)[...,None]
            o=L*(.45+.55*fine)*(1-wat)+sea(np.maximum(-h,0),.75+.25*rel)*wat
            save(o,f'w{i}{j}.jpg',88)
else:
    W,S,E,Nn,ppd,tz=P[k]; d=np.load(R+k+'.npz'); s=d['s2'].astype(np.float32)/10000; H,Wd=s.shape[1:]
    lon=W+(np.arange(Wd)+.5)/ppd; lat=Nn-(np.arange(H)+.5)/ppd; h=samp(d['t'],tuple(d['m']),lon,lat,1)
    ok=d['ok']; ndwi=(s[1]-s[3])/(s[1]+s[3]+1e-4)
    inland=k in('pacbo','pb2')
    wat=(~ok)|((ndwi>.02)&(s[3]<.14))
    if inland: wat[:]=False
    px=111320/ppd; wat=nd.binary_opening(wat,iterations=1) if ppd<500 else wat
    big=nd.gaussian_filter(wat.astype(np.float32),.8)[...,None]
    c=np.moveaxis(s[:3],0,-1); c=np.clip(c*3.0,0,1.2)
    # khớp tông với ảnh thế giới: kéo trung bình vùng rộng về bảng màu chung
    im=Image.open(R+'NE2_HR_LC_SR_W_DR.tif'); ne=np.asarray(im.crop((int((W+180)*60),int((90-Nn)*60),int((E+180)*60),int((90-S)*60))).convert('RGB').resize((Wd//8,H//8),Image.BICUBIC),np.float32)/255
    ne=(grade(lin(ne))*.62).clip(0,1)**1.12
    lw=(~wat).astype(np.float32); sg=max(6,Wd/8/14)
    f=lambda x:nd.gaussian_filter(np.asarray(Image.fromarray(x.astype(np.float32)).resize((Wd//8,H//8),Image.BOX)),sg)
    den=f(lw)+1e-3; c=c**1.12
    rat=np.stack([((nd.gaussian_filter(ne[...,i]*np.asarray(Image.fromarray(lw).resize((Wd//8,H//8),Image.BOX)),sg)/den)+.004)/((f(c[...,i]*lw)/den)+.004) for i in range(3)],-1)
    rat=np.clip(rat,.3,3)**.75; rat=np.stack([np.asarray(Image.fromarray(rat[...,i].astype(np.float32)).resize((Wd,H),Image.BICUBIC)) for i in range(3)],-1)
    L=c*rat; l=L.mean(-1,keepdims=True); L=l+(L-l)*1.12
    dy=px; dx=px*np.cos(np.radians(lat))[:,None]; hh=nd.gaussian_filter(h,1.2 if inland else .8)
    ex={'pacbo':1.5,'pb2':1.5,'waf':3.5,'scn':3.5,'nea':3.5,'vn':3.5,'weu':3.5}.get(k,2.4)
    sh=np.clip(shade(np.maximum(hh,0),dx,dy,ex),.32,1.55)
    # bóng đổ: đi dần về phía mặt trời (tây bắc, cao ~24 độ)
    occ=np.zeros_like(h); up=np.maximum(hh,0)*ex; dd=px*2
    while dd<(9000 if inland else 26000):
        sy,sx=int(round(dd*.63/dy)),int(round(dd*.78/(px*math.cos(math.radians((S+Nn)/2)))))
        q=np.full_like(up,-1e4); q[sy:,sx:]=up[:H-sy,:Wd-sx]; occ=np.maximum(occ,(q-up-dd*.45)/(40+dd*.05)); dd*=1.22
    lit=1-.45*np.clip(nd.gaussian_filter(occ,1),0,1)
    L=L*(.35+.65*sh[...,None])*lit[...,None]
    dep=np.where(h<0,-h,0); dist=nd.distance_transform_edt(wat[::2,::2]).repeat(2,0).repeat(2,1)[:H,:Wd]*2*px
    dep=np.maximum(dep,np.minimum(dist/400,12)); rel=np.clip(shade(np.minimum(h,0),dx,dy,5),.6,1.4)
    o=L*(1-big)+sea(dep,.8+.2*rel)*big
    save(o,k+'.jpg',91)
    g=6 if Wd>3400 else 5; G=np.where(wat,0,np.maximum(hh,0)); G=nd.zoom(G,(385/H,385/Wd),order=1).astype(np.float32) if not inland else nd.zoom(nd.gaussian_filter(G,3),(641/H,641/Wd),order=1).astype(np.float32)
    G.astype('<f4').tofile(OUT+k+'.h'); print(k,o.shape,G.shape,float(G.max()),float(wat.mean()))
