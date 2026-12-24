"""Ảnh sản phẩm đã xóa nền (PNG trong suốt, chụp thẳng mặt) -> khối 3D.

  python3 san_pham.py tach ANH.jpg RA.png --khung x0,y0,x1,y1   # xóa nền ảnh chụp; luôn mở RA-soat.jpg xem lại viền

Khối là hình bóng của ảnh kéo dày ra: mặt trước là ảnh thật, cạnh và mặt sau là màu trơn lấy từ mép ảnh (ảnh không chụp tới nên không vẽ thêm gì).
"""
import sys,numpy as np,cv2
# hình khối: độ dày (đơn vị khung; None = theo bề ngang), bo cạnh, rỗng lưng, viền quanh ô khoét
HINH={'op':dict(D=.137,Rc=.042,hollow=1.,ringK=1.),       # ốp điện thoại, máy tính bảng: vỏ mỏng, lưng rỗng, có ô camera
      'the':dict(D=.024,Rc=.010,hollow=0.,ringK=0.),      # thẻ, bìa, tranh, móc khóa phẳng
      'hop':dict(D=None,Rc=.022,hollow=0.,ringK=0.)}      # hộp, sách, gói vuông: khối đặc
S=1019.;PAD=54
def sd(m):
    """khoảng cách có dấu tới mép (âm ở trong), mượt dưới một điểm ảnh"""
    H,W=m.shape;M=(cv2.resize(m.astype(np.uint8)*255,(W*2,H*2),interpolation=cv2.INTER_LINEAR)>127).astype(np.uint8)
    d=cv2.distanceTransform(1-M,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)-cv2.distanceTransform(M,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)
    return cv2.resize(cv2.GaussianBlur(d,(0,0),13),(W,H),interpolation=cv2.INTER_AREA)/2
def khoi(anh,hinh='op',do_day=None,mau_canh=None):
    """do_day: độ dày chia bề ngang sản phẩm thật (hộp 20 x 8 cm -> 0.4). mau_canh: '#rrggbb' nếu biết màu cạnh thật."""
    if hinh not in HINH:raise SystemExit(f'hinh "{hinh}" không có. Có: {", ".join(HINH)}. Hàng tròn, mềm, nhiều góc cạnh thì dùng kiểu đèn rọi.')
    im=cv2.imread(anh,cv2.IMREAD_UNCHANGED)
    if im is None:raise SystemExit('không đọc được ảnh '+anh)
    if im.ndim<3 or im.shape[2]<4 or im[...,3].min()>250:raise SystemExit('ảnh chưa xóa nền (không có phần trong suốt): '+anh+'. Chạy san_pham.py tach trước.')
    if im.dtype==np.uint16:im=(im/257).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats((im[...,3]>127).astype(np.uint8),connectivity=8)
    if n<2:raise SystemExit('ảnh rỗng: '+anh)
    k=1+int(np.argmax(st[1:,4]));le=st[1:,4].sum()-st[k,4]
    if le>.01*st[k,4]:print(f'  LƯU Ý: bỏ {n-2} mảnh rời khỏi sản phẩm ({le/st[k,4]*100:.1f}% diện tích), xem lại ảnh đã xóa nền',file=sys.stderr)
    im[lab!=k]=0;x,y,w,h=st[k,:4];im=cv2.copyMakeBorder(im[y:y+h,x:x+w],1,1,1,1,cv2.BORDER_CONSTANT)
    if max(w,h)<900:print(f'  LƯU Ý: sản phẩm chỉ {w}x{h} điểm ảnh, lên hình sẽ hơi mờ; xin ảnh lớn hơn nếu có',file=sys.stderr)
    f=min(2047/h,2*.76*S/w)                                    # vừa khung dọc: cao tối đa 2,01, ngang tối đa 1,52
    if abs(f-1)>.004:
        a=im[...,3:].astype('f4')/255;p=np.dstack([im[...,:3]*a,im[...,3]]).astype('f4');p=cv2.resize(p,None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC)
        a=np.clip(p[...,3:]/255,0,1);im=np.clip(np.dstack([p[...,:3]/np.maximum(a,1e-3),a*255]),0,255).astype(np.uint8)
    im=cv2.copyMakeBorder(im,PAD,PAD,PAD,PAD,cv2.BORDER_CONSTANT);H,W=im.shape[:2];hw,hh=(W-2*PAD-2)/2/S,(H-2*PAD-2)/2/S
    a=im[...,3]>127;bg=(~a).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(bg,connectivity=4);ngoai=lab==lab[0,0]
    hole=np.zeros_like(a)
    for i in range(1,n):
        if i!=lab[0,0] and st[i,4]>400:hole|=lab==i               # mọi ô khoét thật (camera, lỗ móc)
    outer=~ngoai;so=sd(outer)/S;sh=sd(hole)/S if hole.any() else np.full((H,W),9.,'f4')
    good=(im[...,3]>252)&(so<-3./S)&(sh>3./S)                   # bỏ viền 3 điểm ảnh rồi lấp bằng màu gần nhất: không còn viền nền cũ
    _,L=cv2.distanceTransformWithLabels((~good).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(good);T=np.zeros((L.max()+1,2),int);T[L[ys,xs]]=np.c_[ys,xs];q=T[L]
    rgb=im[...,2::-1][q[...,0],q[...,1]].astype('f4')/255;rgb=np.where(good[...,None],rgb,cv2.GaussianBlur(rgb,(0,0),2));lin=rgb**2.2
    g=lin.mean(2);det=cv2.GaussianBlur(np.abs(g-cv2.GaussianBlur(g,(0,0),14)),(0,0),1.2)
    F=HINH[hinh];D=F['D'] if do_day is None else do_day*2*hw
    if D is None:raise SystemExit('hinh "hop" cần do_day (độ dày chia bề ngang của hộp thật); không biết thì hỏi người dùng hoặc dùng kiểu đèn rọi, đừng đoán.')
    if mau_canh:edge=np.array([int(mau_canh.lstrip('#')[i:i+2],16)/255 for i in(0,2,4)])**2.2
    else:edge=np.median(lin[good&(so>-26/S)],0)
    return dict(lin=np.dstack([lin,np.clip(det*6,0,1)]).astype('f4'),sdf=np.dstack([so,sh]).astype('f4'),ctr=np.array([W/2,H/2]),D=float(D),Rc=min(F['Rc'],D*.45),
        PX=S,hollow=F['hollow'],ringK=F['ringK'] if hole.any() else 0.,tsz=np.array([W,H],float),hb=np.array([hw+.036,hh+.026]),edge=np.asarray(edge,float),hw=hw,hh=hh,lo=bool(hole.any()))
def tach(src,dst,khung):
    im=cv2.imread(src);h,w=im.shape[:2];x0,y0,x1,y1=khung;m=np.full((h,w),cv2.GC_BGD,np.uint8);m[y0:y1,x0:x1]=cv2.GC_PR_FGD
    f=min(1,1400/max(h,w));sm=cv2.resize(im,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);mm=cv2.resize(m,sm.shape[1::-1],interpolation=cv2.INTER_NEAREST)
    r=(int(x0*f),int(y0*f),int((x1-x0)*f),int((y1-y0)*f));cv2.grabCut(sm,mm,r,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_RECT)
    k=((mm==1)|(mm==3)).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(k);k=(lab==1+np.argmax(st[1:,4])).astype('f4') if n>1 else k.astype('f4')
    a=np.clip((cv2.GaussianBlur(cv2.resize(k,(w,h),interpolation=cv2.INTER_CUBIC),(0,0),max(1.2/f,1.2))-.5)*3+.5,0,1)
    cv2.imwrite(dst,np.dstack([im,(a*255).astype(np.uint8)]));yy,xx=np.mgrid[0:h,0:w];o=((yy//24+xx//24)%2*60+120)[...,None]
    s=im*a[...,None]+np.dstack([o,o*0+40,o])*(1-a[...,None]);cv2.imwrite(dst.rsplit('.',1)[0]+'-soat.jpg',s.astype(np.uint8));print(dst,f'{a.mean()*100:.0f}% khung. MỞ ảnh -soat.jpg xem viền trước khi dùng.')
if __name__=='__main__':
    A=sys.argv[1:]
    if len(A)<5 or A[0]!='tach' or A[3]!='--khung':raise SystemExit(__doc__)
    tach(A[1],A[2],[int(v) for v in A[4].split(',')])
