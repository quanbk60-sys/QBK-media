"""Cảnh, chuyển động, chữ. Đọc quangcao.json (xem README.md), vẽ từng khung."""
import json,math,os
from eng import *
from PIL import Image,ImageDraw,ImageFont
import san_pham
from chu_de import CHU_DE
FPS=60
cl=lambda x:min(max(x,0.),1.)
eo=lambda x,p=3:1-(1-cl(x))**p
ei=lambda x,p=3:cl(x)**p
ss=lambda x:(lambda x:x*x*(3-2*x))(cl(x))
ss5=lambda x:(lambda x:x**3*(x*(6*x-15)+10))(cl(x))
def sway(t,a,w,ph=0):return a*math.sin(w*t+ph)
# ---------- kịch bản
KIEU={'mo-dau':[(108,368),(62,468)],'gioi-thieu':[(98,372),(70,468)],'gia':[(92,330),(60,420)],'ket':[(104,360),(56,452)]}  # cỡ chữ, chân chữ
MOC={'mo-dau':{},'gioi-thieu':{},'gia':dict(goc=.32,gach=1.72,nhan=2.12,chi_con=3.28,moi=3.55),'ket':dict(gia=1.05,nut=1.75,mui_ten=2.10,xoay=3.05)}
def doc(f):
    """đọc và soát quangcao.json; sai thì dừng với câu dễ hiểu"""
    P=json.load(open(f,encoding='utf8'));loi=[];P['_dir']=os.path.dirname(os.path.abspath(f))
    if P.get('chu_de') not in CHU_DE:raise SystemExit(f'chu_de "{P.get("chu_de")}" không có. Có: {", ".join(CHU_DE)}')
    g=P.get('gia') or {};C=P.get('canh') or [];t=0.
    if not C:raise SystemExit('chưa có canh')
    for i,c in enumerate(C):
        k=c.get('kieu')
        if k not in KIEU:raise SystemExit(f'cảnh {i+1}: kieu "{k}" không có. Có: {", ".join(KIEU)}')
        if (k=='mo-dau')!=(i==0):loi.append('mo-dau phải là cảnh đầu và chỉ có một')
        c['a']=t;c['b']=float(c['den']);c['first']=i==0;c['last']=i==len(C)-1;d=c['b']-t
        if d<(2.2 if k!='gia' else 3.):loi.append(f'cảnh {i+1} ({k}) dài {d:.1f} giây, ngắn quá')
        if k=='gia' and not g.get('moi'):loi.append('có cảnh gia mà chưa có gia.moi: chỉ dùng giá người dùng gửi, không có thì bỏ cảnh này')
        m=dict(MOC[k]);f_=min(1.,d/(4.7 if k=='gia' else 4.2));m={n:t+v*f_ for n,v in m.items()}
        if k=='gia' and not g.get('goc'):m.update(moi=t+min(1.2,d*.3),chi_con=t+min(.9,d*.22),nhan=t+min(2.0,d*.5))
        m.update(c.get('moc') or {});c['moc']=m
        if k=='ket' and m['xoay']+1.6>c['b']:m['xoay']=None      # không đủ chỗ thì thôi, không cắt giữa vòng xoay
        for j,l in enumerate(c.get('chu') or []):
            l.setdefault('tu',t+.1+j*d*.38);l.setdefault('den',min(l['tu']+.32*len(l['text'].split()),c['b']-.3))
            if not t-.01<=l['tu']<c['b']:loi.append(f'cảnh {i+1}: chữ "{l["text"]}" bắt đầu ở {l["tu"]} giây, ngoài cảnh')
        if len(c.get('chu') or [])>2:loi.append(f'cảnh {i+1}: tối đa 2 dòng chữ')
        t=c['b']
    if g.get('goc') and g.get('moi'):
        if g['goc']<=g['moi']:loi.append('gia.goc phải lớn hơn gia.moi')
        th=100*(1-g['moi']/g['goc'])
        if g.get('giam') and abs(th-g['giam'])>1:loi.append(f'giảm {g["giam"]}% không khớp: từ {g["goc"]} còn {g["moi"]} là giảm {th:.1f}%. Hỏi lại người dùng')
        elif g.get('giam') and abs(th-g['giam'])>.05:print(f'  LƯU Ý: tính đúng là giảm {th:.1f}%, phiếu ghi {g["giam"]}% (giữ số của người dùng)')
    if loi:raise SystemExit('quangcao.json cần sửa:\n- '+'\n- '.join(loi))
    P['dur']=t;return P
class Phim:
    def __init__(s,f,w,h):
        s.P=P=doc(f);s.C=P['canh'];s.CD=CD=CHU_DE[P['chu_de']];sp=P['san_pham'];s.dur=P['dur']
        s.K=K=san_pham.khoi(os.path.join(P['_dir'],sp['anh']),sp.get('hinh','op'),sp.get('do_day'),sp.get('mau_canh'))
        s.E=Eng(w,h,K,CD['den']);s.thap=1.0044-K['hh'];s.piv=max(0,K['D']-.137)/2;s.noise=None
        s.BC=(BC if CD['dom'] is None else np.array(CD['dom'],float)[BI_])
    def canh(s,t):
        for c in s.C:
            if t<c['b']:return c
        return s.C[-1]
    def state(s,t,c):
        """máy quay và sản phẩm ở giây t của cảnh c (c cố định nên khung con không vượt chỗ cắt)"""
        a,b,m=c['a'],c['b'],c['moc'];u=t-a;out=ei((t-(b-.45))/.45)*90 if not c['last'] else 0
        inn=(eo(u/1.45,3)-1)*270 if not c['first'] else 0
        gl=lambda t0,d:-1.7+3.4*ss((t-t0)/d)
        rx=rz=0;k_=c['kieu']
        if k_=='mo-dau':
            L=1.0;shake=(0,0)
            if u<L:
                k=max(u,0)/L;y=.30-4.4*(k-.5)**2 if k<.5 else .30-1.28*(k-.5)**2;ry=-10-330*(1-cl(k/1.0))**1.7;rz=9*math.sin(math.pi*k)*(1-k)+0;rx=12*(1-k)*math.sin(3.1*k)
            else:
                v=u-L;y=-.02*math.exp(-9*v)*math.cos(20*v);rz=-3.2*math.exp(-4.2*v)*math.sin(15*v);rx=-5*math.exp(-3.8*v)*math.sin(12*v);ry=-10+16*ss(v/1.6)
                shake=(.018*math.exp(-8*v)*math.sin(55*v),.022*math.exp(-8*v)*math.cos(47*v))
            if not s.CD['tung'] and u>=.5:y=max(y,0.)+abs(math.sin(math.radians(rz)))*s.K['hw']   # sàn cứng: đứng trên sàn, không lún
            o=(t-(b-.45))/.45;y+=.13*ei(o,2);ry+=out
            y-=s.thap;q=.55*s.thap;z=6.6+.65*ss(u/1.3)-.35*ss((u-1.2)/1.8);cp=[-.45+.40*ss(u/3)+shake[0],.46-.14*ss(u/3)+shake[1]-q,z];tg=[0,.21+shake[1]-q,0];g=gl(a+1.55,1.15)
        elif k_=='gioi-thieu':
            y=.04*math.sin(2.1*u+1)+.30*(1-ss5(u/1.0))+.05;ry=inn+out+sway(u-1.2,13,1.9)*ss((u-.9)/.8);rx=3+3*math.sin(1.5*u);rz=-5+7*ss(u/2.6)
            y-=.25*s.thap;cp=[.75-1.2*ss(u/3.),.30,7.45-.40*ss(u/3)];tg=[0,.21,0];g=gl(a+1.35,1.35)
        elif k_=='gia':
            T1,T2=m['moi']+.35,m['nhan']-.02
            h=math.exp(-5*(t-T1))*math.sin(13*(t-T1)) if t>T1 else 0
            h2=math.exp(-7*(t-T2))*math.sin(16*(t-T2)) if t>T2 else 0
            y=1.03+.045*math.sin(1.9*u);y+=.10*h;ry=inn+out+sway(u-1.3,16,1.55)*ss((u-1.1)/.9);rz=3*math.sin(1.1*u)+2.5*h2;rx=4*math.sin(1.3*u+.5)-5*h
            if c.get('chu'):y-=.22
            if not s.P['gia'].get('goc') and not s.P['gia'].get('giam'):y-=.34
            cp=[.3-.6*ss(u/5),.35,9.35-.5*ss(u/5)];tg=[0,-.06,0];g=gl(m['moi'],1.2) if t>m['moi']-.95 else gl(a+1.0,1.3)
        else:
            x=m['xoay'];turn=360*ss5((t-x)/1.55) if x else 0;lang=(1-ss((t-x+.35)/.5)*(1-ss((t-x-1.35)/.6))) if x else 1
            y=.30+.035*math.sin(1.9*u);ry=inn+turn+sway(u-1.3,14,1.5)*ss((u-1.1)/.9)*lang;rz=3.5*math.sin(1.15*u);rx=3*math.sin(1.3*u+.5)
            cp=[-.5+.7*ss(u/5.8),.34,10.3-.45*ss5(u/5.8)];tg=[0,.0,0];g=gl(a+1.5,1.3) if not x or t<x+.45 else gl(x+1.3,1.2)
        cp=np.array(cp);R=rot(rx,ry,rz)
        return dict(cp=cp,cr=look(cp,tg),th=.27,focus=float(np.linalg.norm(cp)),R=R,T=np.array([0,y,0])+R@np.array([0,0,s.piv]),Sc=1.,glint=g,glintK=1.,ap=.022)
    # ---------- chữ
    def texts(s,img,t,c,obj):
        k,W,m,g=c['kieu'],s.world,c['moc'],s.P.get('gia') or {};b=c['b'];out=None if c['last'] else b-.14;dv=g.get('don_vi','đ')
        for j,l in enumerate(c.get('chu') or []):
            co,y=KIEU[k][j];f1,f2,sh=W['chu'][j];words(img,t,l['text'],l.get('co',co),540,l.get('y',y),l['tu'],l['den'],f1,f2,out,obj if j==0 and k=='mo-dau' else None,sh)
        o=1 if out is None else 1-cl((t-b+.14)/.14);S=W['bong']
        if k=='gia':
            if g.get('goc'):
                old,ch=price(g['goc'],dv),'Giá gốc';w1,w2=dai(ch,62),dai(old,96);x0=528-(w1+42+w2)/2;x1,x2=x0+w1/2,x0+w1+42+w2/2
                if t>m['goc']-.02:
                    q,a=pop(t,m['goc']);put(img,glyph(ch,62,W['nhan'],None,S)[0],x1,1086,q,a*o)
                    q,a=pop(t,m['goc']+.38);put(img,glyph(old,96,WHITE,None,S)[0],x2,1080,q,a*o)
                    e=eo((t-m['gach'])/.32)
                    if e>0:
                        w=int(w2+76);q=np.zeros((60,w,4),'f4');n=int(10+(w2+26)*e);cv2.line(q,(20,34),(20+n,int(34-8*e)),(1.,.80,.22,1.),9,cv2.LINE_AA);put(img,q,x2,1088,1,o)
            if g.get('giam'):
                x=(t-m['nhan'])/.20
                if x>0:put(img,tag(f'-{g["giam"]}%'),540,1204,1+1.1*(1-eo(x,2)),cl(x*2.5)*o,6-10*(1-eo(x)))
            tren=0 if g.get('goc') or g.get('giam') else 70;q,a=pop(t,m['chi_con'])
            if a:put(img,glyph(g.get('nhan','Chỉ còn' if g.get('goc') else 'Giá chỉ'),66,W['nhan'],None,S)[0],540,1326-tren,q,a*o)
            t0=m['moi']
            if t>t0:
                q,a=pop(t,t0,.2);v=g['moi']
                if g.get('goc'):
                    e=ss((t-t0)/.55);bc=500 if v<1e5 else 1000 if v<1e6 else 10000;v=round((g['goc']-(g['goc']-v)*e)/bc)*bc if e<.93 else v
                be=1+.13*math.exp(-6*(t-t0-.5))*abs(math.cos(9*(t-t0-.5))) if t>t0+.5 else 1
                put(img,glyph(price(v,dv),vua(price(g.get('goc') or v,dv),210,880),*W['gia'],S)[0],540,1444-tren,q*be,a*o)
        if k=='ket':
            if g.get('moi'):
                new=price(g['moi'],dv);sz=vua(new,128,560);w2=dai(new,sz);q,a=pop(t,m['gia'])
                if g.get('goc'):
                    old=price(g['goc'],dv);so=vua(old,60,300);w1=dai(old,so);x0=482-(w1+23+w2)/2
                    if a:
                        L=glyph(old,so,W['nhan'],None,S)[0].copy();h,w=L.shape[:2];cv2.line(L,(24,h//2+4),(w-24,h//2-4),(1.,.36,.36,1.),6,cv2.LINE_AA);put(img,L,x0+w1/2,1306,q,a)
                if a:put(img,glyph(new,sz,*W['gia'],S)[0],x0+w1+23+w2/2 if g.get('goc') else 540,1298,q,a)
            n=c.get('nut') or s.P.get('nut')
            if n:
                q,a=pop(t,m['nut'],.35);r=m['nut']+.45
                if a:put(img,button(n),540,1424,q*(1+.035*max(0,math.sin((t-r)*2*math.pi))**3 if t>r else 1),a)
                a=cl((t-m['mui_ten'])/.25)
                if a and c.get('mui_ten',True):put(img,arrow(),540,1552+13*math.sin((t-m['mui_ten'])*2*math.pi/1.0),.72,a)
        if s.P.get('minh_hoa'):put(img,glyph('Quảng cáo minh họa',36,W['nhan'],None,S)[0],540,200,1,.8)
    # ---------- một khung
    def frame(s,t,n=16):
        E=s.E;t=min(t,s.dur-1e-4);c=s.canh(t+1e-6);W=s.world=s.CD['canh'][c['kieu']];w,h=E.w,E.h
        world={k:v for k,v in W.items() if k not in('bk','bkc','hat','nguong','chu','nhan','gia','bong')}
        sh=.5/FPS;sts=[s.state(min(max(t+(k+.5)/n*sh-sh/2,c['a']),c['b']-1e-5),c) for k in range(n)]
        img,m=E.ray(world,sts);cam=s.state(t,c);vis,obj=m[...,:1],m[...,1:2]
        tw=.75+.25*np.sin(2.4*t+BF);bc=s.BC if W['bkc'] is None else np.array(W['bkc'],float);C=np.c_[bc*(BI*tw)[:,None]*W['bk'],np.full(len(BP),.6)];img+=E.spr(BP,C,cam,ringy=1.,coc=.13)[...,:3]*vis
        P,col,al,leaf=hat(s.CD['hat'],t,W['hat']);dz=np.linalg.norm(P[:,:3]-cam['cp'],axis=1);near=dz>1.0
        C=np.c_[col,np.where(dz<3.0,.55,.95)*al];bk=dz>np.linalg.norm(cam['cp']-np.array(cam['T']))+.05
        q=E.spr(P[bk&near],C[bk&near],cam,coc=.06,leaf=leaf);k=1-obj;img=img*(1-q[...,3:]*k)+q[...,:3]*k
        if s.CD['tung'] and c['kieu']=='mo-dau' and (pf:=puff(t-c['a'])):
            q=E.spr(pf[0],pf[1],cam,coc=.05);img=img*(1-q[...,3:])+q[...,:3]
        q=E.spr(P[~bk&near],C[~bk&near],cam,coc=.06,leaf=leaf);img=img*(1-q[...,3:])+q[...,:3]
        q=cv2.resize(np.clip(img-W['nguong'],0,3),(w//4,h//4),interpolation=cv2.INTER_AREA);bl=cv2.GaussianBlur(q,(0,0),w/4*.012)*.5+cv2.GaussianBlur(q,(0,0),w/4*.05)*.35
        img=img+cv2.resize(bl,(w,h),interpolation=cv2.INTER_LINEAR)
        if s.noise is None:
            yy,xx=np.mgrid[0:h,0:w];r=np.hypot((xx-w/2)/w,(yy-h/2)/h*1.1);s.noise=((1-.30*np.clip(r-.32,0,1)[...,None]**1.4*1.6).astype('f4'),np.random.default_rng(5).normal(0,1,(h+64,w+64,1)).astype('f4'))
        img=img*s.noise[0];img=np.where(img>.8,.8+.2*(1-np.exp(-(img-.8)/.2)),img);out=np.clip(img,0,1)**(1/2.2)
        f=int(t*FPS);dx,dy=(f*37)%64,(f*23)%64;out=np.ascontiguousarray((out+s.noise[1][dy:dy+h,dx:dx+w]*.006).astype('f4'))
        s.texts(out,t,c,obj[...,0]);return (np.clip(out,0,1)*255+.5).astype(np.uint8)
# ---------- hạt bay
G=np.random.default_rng(11)
NF=620;F0=np.c_[G.uniform(-3.2,3.2,NF),G.uniform(0,6,NF),G.uniform(-6,6.2,NF)];FS=G.uniform(.28,.62,NF);FP=G.uniform(0,6.28,(NF,2));FR=G.uniform(.007,.017,NF)
BP=[]
for k in range(6):
    y0=.6+k*.95;x0=G.uniform(-1,1)
    for x in np.linspace(-6,6,25):BP.append((x+G.uniform(-.2,.2),y0+.085*(x-x0)**2+G.uniform(-.12,.12)-.3,-9-k*.8+G.uniform(-.5,.5),G.uniform(.03,.06)))
BP=np.array(BP);BI_=G.choice(5,len(BP),p=[.34,.3,.2,.1,.06]);BC=np.array([(1,.58,.18),(1,.68,.30),(1,.50,.14),(1,.17,.10),(.35,.60,1.)])[BI_];BF=G.uniform(0,6.28,len(BP));BI=G.uniform(.25,1.0,len(BP))**1.4
NP=420;PA=G.uniform(0,6.28,NP);PV=np.c_[np.cos(PA)*G.uniform(.3,1.7,NP),G.uniform(.5,2.7,NP),np.sin(PA)*G.uniform(.2,1.5,NP)];PO=np.c_[G.uniform(-.48,.48,NP),np.full(NP,-.93),G.uniform(-.14,.1,NP)];PR=.004+.017*G.uniform(0,1,NP)**2.2
NC=46;CA=G.uniform(0,6.28,NC);CV=np.c_[np.cos(CA)*G.uniform(.4,1.3,NC),G.uniform(.15,.7,NC),np.sin(CA)*G.uniform(.2,.9,NC)];CO=np.c_[G.uniform(-.45,.45,NC),np.full(NC,-.92),G.uniform(-.1,.1,NC)]
def hat(kieu,t,col):
    """vị trí và cỡ, màu, độ đậm, có phải cánh hoa"""
    n,v,sx,sy,gio,al,leaf={'tuyet':(NF,1.15,1.,1.,.16,1.,0),'bui':(170,-.14,.55,.55,.22,.55,0),'canh-hoa':(190,.80,2.1,2.1,.30,1.,1)}[kieu]
    x=F0[:n,0]+gio*np.sin(1.3*t+FP[:n,0])+.10*t;y=(F0[:n,1]-FS[:n]*t*v)%6-2.0;z=F0[:n,2]+.12*np.cos(1.1*t+FP[:n,1]);C=np.tile(np.asarray(col,float),(n,1))
    if leaf:C[::3]=(1.,.74,.16)                                  # xen cánh mai vàng với cánh đào
    return np.c_[(x+3.2)%6.4-3.2,y,z,FR[:n]*sx],C,al,float(leaf)
def puff(t):
    if t<1.0:return puff1(t+.06,1.35,1.)
    a,b=puff1(t+.06,1.35,1.),puff1(t-1.,.8,.8)
    return (np.r_[a[0],b[0]],np.r_[a[1],b[1]]) if a and b else a or b
def puff1(v,V,A):
    if v<0 or v>1.7:return None
    d=(1-math.exp(-1.5*v))/1.5;p=PO+PV*d*V;p[:,1]-=1.55*v*v;a=A*np.clip(1.6-v,0,1)*(p[:,1]>-1.0)
    q=CO+CV*V*(1-math.exp(-3*v))/3*1.6;r=.10+.26*eo(v/1.2);ca=.15*A*math.exp(-2.6*v)*cl(v/.05)
    return np.r_[np.c_[p,PR],np.c_[q,np.full(NC,r)]],np.r_[np.c_[np.full((NP,3),.95),a],np.c_[np.full((NC,3),(.75,.84,1.)),np.full(NC,ca)]]
# ---------- chữ: từng mảnh vẽ một lần rồi dùng lại
FN=os.path.join(HERE,'fonts/baloo-2.ttf');WHITE=(255,255,255);_c={}
fnt=lambda size:ImageFont.truetype(FN,size)
dai=lambda txt,size:fnt(size).getlength(txt)
def vua(txt,size,rong):
    while size>30 and dai(txt,size)>rong:size-=2
    return size
price=lambda v,dv='đ':f'{int(v):,}'.replace(',','.')+dv
def glyph(txt,size,fill,fill2=None,sh=(0,0,0,110)):
    k=(txt,size,fill,fill2,sh)
    if k in _c:return _c[k]
    fo=fnt(size);pad=int(size*.45);w=int(fo.getlength(txt));asc,des=fo.getmetrics();h=asc+des
    m=Image.new('L',(w+2*pad,h+2*pad));ImageDraw.Draw(m).text((pad,pad),txt,font=fo,fill=255);m=np.asarray(m,'f4')/255
    g=np.linspace(0,1,m.shape[0])[:,None,None];c1=np.array(fill,'f4')/255;c2=np.array(fill2 or fill,'f4')/255;g=np.clip((g-.33)/.34,0,1);col=c1*(1-g)+c2*g
    s=cv2.GaussianBlur(np.roll(m,int(size*.045),0),(0,0),size*.075);s=np.clip(s*1.25,0,1)*sh[3]/255
    a=m+s*(1-m);rgb=(col*m[...,None]+np.array(sh[:3],'f4')/255*(s*(1-m))[...,None])
    _c[k]=(np.dstack([rgb,a]).astype('f4'),pad,w,asc,des);return _c[k]
def put(img,L,cx,cy,sc=1.,al=1.,rot_=0.,mask=None):
    """đặt một mảnh, tâm cx,cy theo khung 1080"""
    if al<=0 or sc<=.02:return
    K_=img.shape[1]/1080;sc=sc*K_;h,w=L.shape[:2];H,W=img.shape[:2];M=cv2.getRotationMatrix2D((w/2,h/2),rot_,sc);r=int(math.hypot(w,h)*sc/2)+2 if rot_ else 0
    hw=r or int(w*sc/2)+2;hh=r or int(h*sc/2)+2;cx*=K_;cy*=K_;x0,y0=int(cx)-hw,int(cy)-hh;X0,Y0=max(x0,0),max(y0,0);X1,Y1=min(int(cx)+hw,W),min(int(cy)+hh,H)
    if X1<=X0 or Y1<=Y0:return
    M[0,2]+=cx-w/2-X0;M[1,2]+=cy-h/2-Y0
    if sc<.75:L=cv2.GaussianBlur(L,(0,0),.35/sc)
    P=cv2.warpAffine(L,M,(X1-X0,Y1-Y0),flags=cv2.INTER_LINEAR)*al
    if mask is not None:P=P*(1-mask[Y0:Y1,X0:X1,None])
    R=img[Y0:Y1,X0:X1];R*=1-P[...,3:];R+=P[...,:3]
def pop(t,t0,d=.30):
    if t<t0:return 0,0
    x=cl((t-t0)/d);s=1+1.9*(x-1)**3+.9*(x-1)**2;return .55+.45*s if x<1 else 1.,cl((t-t0)/.10)
def words(img,t,line,size,cx,by,t0,t1,fill,fill2=None,out=None,mask=None,sh=(0,0,0,110)):
    """một dòng, hiện từng chữ từ t0 tới t1; by là chân chữ; dài quá thì tự thu nhỏ cho vừa khung"""
    size=vua(line,size,960);sp=dai(' ',size);ws=line.split();W=[dai(w,size) for w in ws];tot=sum(W)+sp*(len(ws)-1);x=cx-tot/2
    ao=1 if out is None else 1-cl((t-out)/.16)
    for k,w in enumerate(ws):
        s,a=pop(t,t0+(t1-t0)*k/len(ws)-.05)
        if a>0:
            L,pad,ww,asc,des=glyph(w,size,fill,fill2,sh);put(img,L,x+W[k]/2,by-asc+(asc+des)/2+22*(1-a)-18*(1-ao),s,a*ao,mask=mask)
        x+=W[k]+sp
def rrect(w,h,r,c1,c2,sh=.45,pad=40):
    q=2;m=Image.new('L',((w+2*pad)*q,(h+2*pad)*q));ImageDraw.Draw(m).rounded_rectangle([pad*q,pad*q,(pad+w)*q,(pad+h)*q],r*q,fill=255);m=np.asarray(m.resize((w+2*pad,h+2*pad),Image.LANCZOS),'f4')/255
    g=np.linspace(0,1,m.shape[0])[:,None,None];col=np.array(c1,'f4')/255*(1-g)+np.array(c2,'f4')/255*g;s=cv2.GaussianBlur(np.roll(m,9,0),(0,0),13)*sh
    return np.dstack([col*m[...,None],m+s*(1-m)]).astype('f4')
def over(a,L,cx,cy):
    e=max(0,(L.shape[0]-a.shape[0])//2+20);L=L[e:L.shape[0]-e]
    e=max(0,(L.shape[1]-a.shape[1])//2+4);L=L[:,e:L.shape[1]-e]
    a=a.copy();h,w=L.shape[:2];x,y=int(cx-w/2),int(cy-h/2);R=a[y:y+h,x:x+w];R*=1-L[...,3:];R+=L;return a
def tag(txt):
    if txt not in _c:
        r=rrect(300,128,34,(255,226,92),(255,190,30),pad=60);_c[txt]=over(r,glyph(txt,vua(txt,118,270),(190,12,30),sh=(0,0,0,0))[0],r.shape[1]/2,r.shape[0]/2+8)
    return _c[txt]
def button(txt):
    if ('nut',txt) not in _c:
        sz=vua(txt,70,680);r=rrect(max(520,int(dai(txt,sz))+130),122,61,(255,72,84),(214,16,40),pad=60);_c['nut',txt]=over(r,glyph(txt,sz,WHITE,sh=(90,0,0,90))[0],r.shape[1]/2,r.shape[0]/2+6)
    return _c['nut',txt]
def arrow():
    if 'arr' not in _c:
        q=4;m=Image.new('L',(200*q,200*q));d=ImageDraw.Draw(m)
        d.line([(100*q,40*q),(100*q,146*q)],fill=255,width=20*q);d.line([(56*q,104*q),(100*q,150*q),(144*q,104*q)],fill=255,width=20*q,joint='curve')
        for x,y in((100,40),(56,104),(144,104),(100,150)):d.ellipse([(x-10)*q,(y-10)*q,(x+10)*q,(y+10)*q],fill=255)
        m=np.asarray(m.resize((200,200),Image.LANCZOS),'f4')/255;s=cv2.GaussianBlur(m,(0,0),9)*.6
        _c['arr']=np.dstack([m[...,None]*np.array([1.,.85,.35]),m+s*(1-m)]).astype('f4')
    return _c['arr']
