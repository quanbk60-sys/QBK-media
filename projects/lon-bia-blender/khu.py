# Khu lung linh giua cac khung (nhieu con lai cua Cycles): trung binh theo chuyen dong 5 khung lien nhau, khong tao khung moi.
# python khu.py <thu_muc> [khung dau] [khung cuoi+1]   doc f/, ghi g/
import cv2,sys,os,numpy as np
d=sys.argv[1];A=int(sys.argv[2]) if len(sys.argv)>2 else 0;B=int(sys.argv[3]) if len(sys.argv)>3 else 180;os.makedirs(d+'/g',exist_ok=True);C={}
def doc(i):
    if i not in C:
        im=cv2.imread(f'{d}/f/{i:04d}.png',-1)[...,:3].astype(np.float32)/65535;C[i]=(im,cv2.GaussianBlur((cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)**.6*255),(0,0),.8).astype(np.uint8))
        for k in [k for k in C if k<i-6]:del C[k]
    return C[i]
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
for i in range(A,B):
    a,g=doc(i);H,W=g.shape;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);S=a.copy();w=np.ones((H,W,1),np.float32)
    for j in(i-2,i-1,i+1,i+2):
        if not(0<=j<180 and os.path.exists(f'{d}/f/{j:04d}.png')):continue
        b,h=doc(j);f=D.calc(g,h,None);q=cv2.remap(b,xx+f[...,0],yy+f[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
        r=D.calc(h,g,None);fb=np.abs(f+cv2.remap(r,xx+f[...,0],yy+f[...,1],1)).sum(2)
        e=cv2.GaussianBlur(np.abs(q-a).max(2),(0,0),1.2);k=(np.exp(-(e/.055)**2)*np.exp(-(fb/1.2)**2))[...,None];S+=q*k;w+=k
    cv2.imwrite(f'{d}/g/{i:04d}.png',(np.clip(S/w,0,1)*65535+.5).astype(np.uint16))
