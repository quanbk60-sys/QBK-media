# Trai nhan lon thanh phang tu anh that. python nhan.py <anh> <thu_muc_ra>
# Toa do: 4x cua khung cat (735,990). Moi lon: mep tren/duoi (xc,R,y_mep,b).
import cv2,sys,numpy as np
src=cv2.imread(sys.argv[1]).astype(np.float32);out=sys.argv[2]
OX,OY=735,990
CAN={ # top: duong duoi dai xanh ; bot: duong trang/bac duoi cung
 'phai':dict(t=(469,356,290,88),b=(446,331,1398,112)),
 'giua':dict(t=(-318,356,298,88),b=(-323,331,1390,112)),
}
PPD=8;PH=1160   # pixel/do, pixel cao than
def unwrap(c,a0,a1,v0,v1,H):
    t,b=CAN[c]['t'],CAN[c]['b'];A=np.radians(np.linspace(a0,a1,int((a1-a0)*PPD)))[None];v=np.linspace(v0,v1,H)[:,None]
    P=[t[i]+(b[i]-t[i])*v for i in range(4)]
    x=P[0]+P[1]*np.sin(A);y=P[2]+P[3]*np.cos(A)
    mx=(x/4+OX).astype(np.float32);my=(y/4+OY).astype(np.float32)
    return cv2.remap(src,mx,my,cv2.INTER_LANCZOS4)
if __name__=='__main__':
    for c in CAN:
        im=unwrap(c,-84,84,-.12,1.08,1400);
        for d in range(-80,81,20):cv2.line(im,(int((d+84)*PPD),0),(int((d+84)*PPD),12),(0,0,255),2)
        for v in(0,1):cv2.line(im,(0,int((v+.12)/1.2*1400)),(im.shape[1],int((v+.12)/1.2*1400)),(255,0,255),1)
        cv2.imwrite(f'{out}/thu_{c}.png',im)
    # ---- khop lon giua vao lon phai (hai lon cung mot nhan, cung mot buc anh)
    H=1400;P=unwrap('phai',-84,84,-.12,1.08,H);G=unwrap('giua',-84,84,-.12,1.08,H);W=P.shape[1]
    SH=68.5*PPD;g=lambda a:cv2.GaussianBlur(cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY),(0,0),3)
    A,B=[],[]
    for t0 in(26,34,42,50,58):
        for v0 in np.arange(.2,.84,.08):
            x0,y0=int(t0*PPD),int(v0*H);t=g(P)[y0:y0+130,x0:x0+100];X0,Y0=x0+int(63*PPD),y0-50
            R=cv2.matchTemplate(g(G)[Y0:Y0+240,X0:X0+100+13*PPD],t,cv2.TM_CCOEFF_NORMED);_,q,_,(u,v)=cv2.minMaxLoc(R)
            if q>.8:A.append((x0+50,y0+65));B.append((X0+u+50,Y0+v+65))
    M,ok=cv2.estimateAffine2D(np.float32(A),np.float32(B),ransacReprojThreshold=9);print('khop',len(A),int(ok.sum()),M.round(3).tolist())
    # khung chung: goc theo lon phai, -150..+92
    A0,A1=-150,92;CW=(A1-A0)*PPD;off=(-84-A0)*PPD
    T=np.float32([[1,0,-off],[0,1,0]]);M3=np.vstack([M,[0,0,1]])@np.vstack([T,[0,0,1]])
    Pc=cv2.warpAffine(P,T,(CW,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    Gc=cv2.warpAffine(G,M3[:2].astype(np.float32),(CW,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    # bu lech con lai bang dong quang hoc trong vung chung
    a,b=int((-64-A0)*PPD),int((-14-A0)*PPD);f=cv2.DISOpticalFlow_create(2);f.setFinestScale(2)
    fl=f.calc(g(Pc[:,a:b]),g(Gc[:,a:b]),None);fl=cv2.GaussianBlur(cv2.medianBlur(fl,5),(0,0),14);print('lech con lai px',np.abs(fl).mean((0,1)).round(2))
    F=np.zeros((H,CW,2),np.float32);F[:,a:b]=fl;F[:,:a]=fl[:,40:41];F[:,b:]=fl[:,-1:]
    F[:int(.18*H)]=F[int(.18*H)];F[int(.88*H):]=F[int(.88*H)]
    yy,xx=np.mgrid[0:H,0:CW].astype(np.float32);Gc=cv2.remap(Gc,xx+F[...,0],yy+F[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    # can sang theo vung chung
    s=slice(int((-50-A0)*PPD),int((-30-A0)*PPD));r=cv2.GaussianBlur(Pc,(0,0),40)[:,s].mean(1)/cv2.GaussianBlur(Gc,(0,0),40)[:,s].mean(1);Gc*=r[:,None]
    np.savez(f'{out}/ghep.npz',P=Pc.astype(np.float16),G=Gc.astype(np.float16))
    seam=int((-42-A0)*PPD);w=np.clip((np.arange(CW)-seam)/16+.5,0,1)[None,:,None]
    N=Gc*(1-w)+Pc*w
    cv2.imwrite(f'{out}/ghep.png',np.clip(N,0,255).astype(np.uint8))
