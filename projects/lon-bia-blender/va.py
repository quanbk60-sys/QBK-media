# Va cho bi dua va la che, nan thang, can sang -> nhan.png + mat na kim loai. python va.py <thu_muc>
# Mau va chi lay tu diem anh xanh/trang ngay ben canh trong chinh anh chup.
import cv2,sys,numpy as np
from scipy.interpolate import PchipInterpolator as Pch,griddata
o=sys.argv[1];I=cv2.imread(o+'/ghep.png').astype(np.float32);H,W=I.shape[:2];bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def poly(ps,zoom=True,s=3.2,tron=0):
    p=np.float32(ps)
    if zoom:p=p/2+np.float32([1000,930])
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(p*16).astype(np.int32)],255,cv2.LINE_AA,4);m=m.astype(np.float32)/255
    if tron:m=np.clip((bl(m,tron)-.5)*4+.5,0,1)
    return bl(m,s) if s else m
hsv=cv2.cvtColor(I.astype(np.uint8),cv2.COLOR_BGR2HSV)
dua=poly([(478,262),(560,268),(800,305),(1250,425),(1600,530),(1900,600),(1900,850),(1500,740),(1240,665),(900,565),(530,498),(505,440),(512,392),(480,345)],s=0)
la=poly([(0,1262),(250,1165),(330,1120),(345,1105),(480,1066),(600,1066),(590,1096),(500,1108),(476,1118),(476,1180),(430,1200),(395,1275),(395,1400),(0,1400)],zoom=False,s=0)
xau=(dua+la>0.02)
def field(sel,s):  # noi suy muot mau nen/muc tu cac diem anh lan can
    w=(sel&~cv2.dilate(xau.astype(np.uint8),np.ones((9,9))).astype(bool)).astype(np.float32);n=np.zeros_like(I);d=np.zeros((H,W,1),np.float32)
    for k,g in((s,1),(s*3,.02),(s*9,.0005)):n+=g*bl(I*w[...,None],k);d+=g*bl(w,k)[...,None]
    return n/np.maximum(d,1e-9)
band=np.zeros((H,W),bool);band[910:1290]=1
gr=cv2.erode(((hsv[...,1]>110)&(hsv[...,0]>45)&(hsv[...,0]<105)&band).astype(np.uint8),np.ones((9,9))).astype(bool);gr[:,1640:]=0
wh=cv2.erode(((hsv[...,1]<60)&(hsv[...,2]>150)&band).astype(np.uint8),np.ones((11,11))).astype(bool);wh[:,1740:]=0;wh[:,:200]=0
GR,WH=field(gr,12)*.86,field(wh,30)
e=[(330,300),(440,240),(560,232),(622,290),(652,338),(655,352),(640,358),(490,391),(330,428),(300,380)]          # phan phai chu e: thanh ngang
e+=[]
duoi=[(400,560),(400,520),(470,510),(530,488),(590,452),(628,424),(650,422),(658,440),(650,480),(628,508),(590,540),(500,580)]
than=[(738,250),(922,250),(922,470),(930,500),(950,522),(985,534),(990,545),(988,582),(975,586),(690,591),(676,586),(666,545),(672,535),(710,522),(732,502),(738,470)]
chan=[(922,330),(1040,235),(1105,318),(1180,410),(1238,482),(1268,508),(1310,520),(1316,532),(1314,564),(1302,570),(1045,580),(1034,574),(1032,540),(1040,530),(1072,522),(1082,510),(1070,488),(1000,398),(962,352),(922,385)]
a=np.zeros((H,W),np.float32)
for p in(e,duoi,than,chan):a=np.maximum(a,poly(p,tron=2.5))
lo=poly([(245,340),(250,290),(290,250),(350,240),(410,252),(440,300),(446,345),(430,358),(260,385)]);a*=1-lo
va=WH*(1-a[...,None])+GR*a[...,None]
m=bl(cv2.dilate(dua,np.ones((15,15))),3)[...,None];J=I*(1-m)+va*m
# chu e thu ba (ria phai) va chu e thu nhat (ria trai): nhan ban chu e giua da va
def nhan(dx,dy,mask):
    global J
    s=cv2.warpAffine(J,np.float32([[1,0,dx],[0,1,dy]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);k=WH.copy()
    s=s/np.maximum(cv2.warpAffine(WH,np.float32([[1,0,dx],[0,1,dy]]),(W,H),borderMode=cv2.BORDER_REPLICATE),1)*WH
    J=J*(1-mask[...,None])+s*mask[...,None]
r=np.zeros((H,W),np.float32);r[950:1240,1642:]=1;r[835:1300,1745:]=1
keep=bl(r,3);nhan(632,-14,keep)
xa=poly([(1328,1150-0),(1,1)],zoom=False,s=0)*0
l=np.zeros((H,W),np.float32);l[960:1400,:481]=1;l=bl(l,1.5);nhan(-843,-34,l)
# la con lai: than chu i mau xanh, con lai mau trang
al=poly([(508,1000),(602,1000),(604,1160),(508,1160)],zoom=False);v2=WH*(1-al[...,None])+GR*al[...,None]
# mau muc quanh chu i lay ngay tren/duoi vet la
m2=np.zeros((H,W),np.float32);m2[1060:1112,476:606]=1;m2[1225:,:450]=1;m2[1112:,:]=m2[1112:,:]*1;m2[:1112]*=(cv2.dilate(la,np.ones((9,9)))>0)[:1112];m2=bl(m2,2)[...,None];J=J*(1-m2)+v2*m2
rc=np.zeros((H,W),np.float32);rc[1240:1282,1568:1622]=1;nhan(938,8,bl(rc,2))
cv2.imwrite(o+'/va.png',np.clip(J,0,255).astype(np.uint8))
# ---- nan thang theo ba duong: mep duoi dai xanh, duong ke doi, mep duoi phan trang
X=np.arange(W);ft=Pch([0,250,500,700,860,1100,1400,1700,1935],[115,135,146,150,151,144,139,130,118])(X);kink=np.interp(X,[688,700,760,820,845,866],[0,1,5,10,6,0])
fd=Pch([0,30,250,500,860,1250,1500,1780,1935],[822,832,866,882,897,905,897,870,850])(np.arange(W));fb=fd+382
HO=1400;KT,KD=.012,.665;v=np.linspace(0,1,HO)[:,None]
y=np.where(v<KD,ft+(v-KT)/(KD-KT)*(fd-ft)+kink*np.clip(1-v/.13,0,1),fd+(v-KD)/(1-KD)*(fb-fd)).astype(np.float32);x=np.broadcast_to(np.arange(W,dtype=np.float32),y.shape)
L=cv2.remap(J,x.copy(),y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# hai ria anh khong thay: bac tron
sil=np.median(L[int(.1*HO):int(.6*HO),400:1650].reshape(-1,3),0);ww=np.clip((np.arange(W)-1735)/30,0,1)+np.clip((175-np.arange(W))/40,0,1);row=(np.arange(HO)<KD*HO-24)
ww=ww[None,:]*bl(row[:,None].astype(np.float32),2)
L=L*(1-ww[...,None])+sil*ww[...,None]
k=np.zeros((HO,W),np.float32);k[int(KD*HO)-24:,1960-30:]=1
# can sang: chia cho do sang muot cua phan trang (duoi) va phan bac (tren), ve cung mot muc
gy=L.mean(2);hs=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV);tr=(hs[...,1]<75)
def sang(r0,r1,q):
    c=np.array([np.percentile(gy[r0:r1,max(0,i-30):i+30][tr[r0:r1,max(0,i-30):i+30]],q) for i in range(0,W,12)]);return np.interp(np.arange(W),np.arange(0,W,12),np.convolve(np.pad(c,5,'edge'),np.ones(11)/11,'valid'))
b=sang(int(.7*HO),int(.96*HO),70);t=sang(int(.05*HO),int(.62*HO),55);k=1/(1+np.exp(-(np.arange(HO)-KD*HO)/14))[:,None]
L*=(1-k[...,None])*(168/t)[None,:,None]+k[...,None]*(222/b)[None,:,None]
# trung hoa am xanh cua den quan: phan trang ve trung tinh
wm=np.median(L[int(.7*HO):int(.96*HO)][tr[int(.7*HO):int(.96*HO)]],0);L*=wm.mean()/wm*np.float32([1.015,1.0,.985]);print('trang',wm)
L=L+.35*(L-bl(L,3.2));L=np.clip(L,0,255)
q=np.clip((190-np.arange(W))/50,0,1)[None,:,None]*k[...,None];L=L*(1-q)+222*q
L[:30]=L[30:60][::-1]  # bo vien xanh sot o mep tren
cv2.imwrite(o+'/nhan.png',L.astype(np.uint8))
hs=cv2.cvtColor(L.astype(np.uint8),cv2.COLOR_BGR2HSV);mt=1-np.clip((hs[...,1].astype(np.float32)-55)/60,0,1);mt*=1-k*.92;cv2.imwrite(o+'/kim.png',(bl(mt,2)*255).astype(np.uint8))
P=I[:,1000:1500];print('xanh co lon',np.median(I[70:120,950:1450].reshape(-1,3),0))
