import sys,os,io,math,urllib.request,numpy as np,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
import rasterio
from rasterio.windows import from_bounds
R='/home/user/work/raw/'
# name: W,S,E,N, px per degree of image, terrain zoom
P={'waf':(-20,8,-8,21,240,7),'scn':(105,18,121,31,220,7),'nea':(-83,35.5,-65,48,200,7),'pb2':(105.95,22.90,106.15,23.06,11100,13),'vn':(97.5,5.5,111.0,25.5,240,7),'weu':(-10.0,41.0,15.0,56.0,220,7),'saigon':(105.7,9.3,108.3,11.9,1200,9),'marseille':(3.4,42.2,7.8,45.4,800,9),'paris':(-0.4,47.0,4.0,50.4,800,9),
'london':(-2.2,50.2,2.4,52.7,800,9),'newyork':(-75.6,39.4,-71.8,42.4,800,9),'hongkong':(111.8,21.2,115.8,24.2,900,9),
'dakar':(-18.4,13.4,-15.4,15.9,800,9),'pacbo':(105.75,22.6,106.45,23.15,5500,12)}
def el(z,x,y):
    f=f'{R}t/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        os.makedirs(R+'t',exist_ok=True)
        for k in range(5):
            try: b=urllib.request.urlopen(urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',headers={'User-Agent':'video-map-tool/1.0'}),timeout=40).read(); break
            except Exception as e: err=e
        else: raise err
        open(f,'wb').write(b)
    a=np.asarray(Image.open(f).convert('RGB'),np.float32); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def terr(z,W,S,E,N):
    n=2**z; X=lambda l:(l+180)/360*n; Y=lambda l:(1-math.asinh(math.tan(math.radians(l)))/math.pi)/2*n
    x0,x1,y0,y1=int(X(W)),min(n-1,int(X(E))),max(0,int(Y(N))),min(n-1,int(Y(S)))
    J=[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    out=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    with ThreadPoolExecutor(24) as ex:
        for (x,y),a in zip(J,ex.map(lambda j:el(z,*j),J)): out[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a
    return out,(z,x0,y0)
def s2(n,W,S,E,N,ppd):
    H,Wd=round((N-S)*ppd),round((E-W)*ppd); out=np.zeros((4,H,Wd),np.float32); ok=np.zeros((H,Wd),bool)
    def one(ll):
        la,lo=ll; nm=lambda la,lo:f"{'N' if la>=0 else 'S'}{abs(la):02d}{'E' if lo>=0 else 'W'}{abs(lo):03d}"
        u=f"/vsicurl/https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/{nm(la,lo)[:3]}/ESA_WorldCover_10m_2021_v200_{nm(la,lo)}_S2RGBNIR.tif"
        w,e,s,no=max(W,lo),min(E,lo+1),max(S,la),min(N,la+1)
        x0,x1,y0,y1=round((w-W)*ppd),round((e-W)*ppd),round((N-no)*ppd),round((N-s)*ppd)
        if x1<=x0 or y1<=y0: return
        try:
            with rasterio.open(u) as d: a=d.read([1,2,3,4],window=from_bounds(w,s,e,no,d.transform),out_shape=(4,y1-y0,x1-x0),resampling=rasterio.enums.Resampling.average,boundless=False)
            return x0,x1,y0,y1,a
        except rasterio.errors.RasterioIOError as ex: print(n,nm(la,lo),'none',str(ex)[-60:]); return
    J=[(la,lo) for la in range(math.floor(S),math.ceil(N)) for lo in range(math.floor(W),math.ceil(E))]
    with ThreadPoolExecutor(16) as ex:
        for r in ex.map(one,J):
            if r: x0,x1,y0,y1,a=r; out[:,y0:y1,x0:x1]=a; ok[y0:y1,x0:x1]=a.sum(0)>0
    return out,ok
if __name__=='__main__':
    k=sys.argv[1]
    if k=='world':
        for z in (5,): a,m=terr(z,-180,-85,179.99,85); np.savez(R+'world_t',a=a.astype(np.int16),m=m); print(a.shape)
    else:
        W,S,E,N,ppd,tz=P[k]; a,m=terr(tz,W,S,E,N); o,ok=s2(k,W,S,E,N,ppd)
        np.savez(R+k,t=a,m=m,s2=o.astype(np.uint16),ok=ok); print(k,a.shape,o.shape,ok.mean(),np.percentile(o,[5,50,95]))
