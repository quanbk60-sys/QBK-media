"""Bộ dựng tia (GLSL qua EGL, chạy bằng CPU): sản phẩm là khối 3D tạo từ một ảnh, nền, quả cầu, hạt bay."""
import os,numpy as np,moderngl,cv2
HERE=os.path.dirname(os.path.abspath(__file__))
def nrm(v): v=np.asarray(v,float);return v/np.linalg.norm(v)
def rot(rx,ry,rz):
    x,y,z=np.radians([rx,ry,rz]);c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]])
    return Z@X@Y
def look(p,t,roll=0):
    f=nrm(np.subtract(t,p));r=nrm(np.cross(f,[0,1,0]));u=np.cross(r,f);a=np.radians(roll);r,u=r*np.cos(a)+u*np.sin(a),u*np.cos(a)-r*np.sin(a)
    return np.stack([r,u,-f],1)
def pano(seed=3,cols=None):
    g=np.random.default_rng(seed);e=np.zeros((512,1024,3),np.float32)
    cols=cols or [(1,.62,.22),(1,.72,.35),(1,.5,.15),(1,.2,.12),(.45,.7,1)]
    for i in range(230):
        x=int(g.uniform(0,1024));y=int(np.clip(g.normal(205,45),60,290));cv2.circle(e,(x,y),int(g.integers(1,4)),[float(v)*g.uniform(2,8) for v in cols[g.integers(0,5)]],-1,cv2.LINE_AA)
    return cv2.GaussianBlur(e,(0,0),.8)
def gl():
    try:return moderngl.create_standalone_context(backend='egl')
    except Exception:return moderngl.create_standalone_context(backend='egl',libgl='libGL.so.1',libegl='libEGL.so.1')
class Eng:
    def __init__(s,w,h,K,cols=None):
        """K: kết quả san_pham.khoi(); cols: màu đèn nền phản chiếu trên quả cầu bóng"""
        s.w,s.h=w,h;c=s.c=gl()
        rd=lambda f:open(os.path.join(HERE,f)).read()
        s.p=c.program(vertex_shader='#version 330\nin vec2 v;void main(){gl_Position=vec4(v,0,1);}',fragment_shader=rd('ray.frag'))
        s.q=c.vertex_array(s.p,[(c.buffer(np.array([-1,-1,3,-1,-1,3],'f4').tobytes()),'2f','v')])
        s.sp=c.program(vertex_shader=rd('spr.vert'),fragment_shader=rd('spr.frag'))
        def T(a,u,mip=False):
            t=c.texture((a.shape[1],a.shape[0]),a.shape[2],np.ascontiguousarray(a,'f4').tobytes(),dtype='f4');t.repeat_x=t.repeat_y=False
            t.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR) if mip else (moderngl.LINEAR,moderngl.LINEAR)
            if mip:t.build_mipmaps()
            t.use(u);return t
        s.t=[T(K['lin'],0,True),T(K['sdf'],1),T(pano(3,cols),2,True)];s.t[2].repeat_x=True
        for n,u in(('tex',0),('sdf',1),('env',2)):s.p[n]=u
        
        for n in('ctr','D','Rc','PX','hollow','ringK','tsz','hb','edge'):s.u(n,K[n])
        s.p['np']=11 if K['D']>.25 else 1;s.p['buoc']=56 if K['hollow'] else 160;s.p['bong']=1. if K['hollow'] else .25
        s.a=[c.texture((w,h),4,dtype='f4') for _ in range(2)];s.f=c.framebuffer(s.a);s.b=c.texture((w,h),4,dtype='f4');s.fb=c.framebuffer([s.b]);c.enable(moderngl.PROGRAM_POINT_SIZE)
    def u(s,n,v):
        if n in s.p:
            v=np.asarray(v)
            if v.shape==(3,3):s.p[n].write(v.T.astype('f4').tobytes())
            elif v.ndim==2:
                z=np.zeros((10,4),'f4');z[:len(v)]=v;s.p[n].write(z.tobytes())
            else:s.p[n]=tuple(float(x) for x in v) if v.ndim else v.item()
    def ray(s,world,states):
        """states: one dict per sub-sample"""
        s.f.use();s.f.clear();c=s.c;c.enable(moderngl.BLEND);c.blend_func=moderngl.ONE,moderngl.ONE
        for k,v in world.items():s.u(k,v)
        s.u('res',(float(s.w),float(s.h)));N=len(states)
        for i,st in enumerate(states):
            j=((i*.7548777+.5)%1-.5,(i*.5698403+.5)%1-.5);r=np.sqrt((i+.5)/N);a=i*2.39996
            s.u('jit',j);s.u('lens',(st['ap']*r*np.cos(a),st['ap']*r*np.sin(a)))
            for k,v in st.items():
                if k!='ap':s.u(k,v)
            s.q.render()
        g=lambda t:np.frombuffer(t.read(),'f4').reshape(s.h,s.w,4)[::-1]/N
        return g(s.a[0])[...,:3].copy(),g(s.a[1])[...,:3].copy()
    def spr(s,P,C,cam,ringy=0.,coc=.05,leaf=0.):
        """returns premultiplied rgba"""
        s.fb.use();s.fb.clear()
        if len(P)==0:return np.zeros((s.h,s.w,4),'f4')
        c=s.c;c.enable(moderngl.BLEND);c.blend_func=moderngl.ONE,moderngl.ONE_MINUS_SRC_ALPHA
        z=np.argsort(((np.asarray(P)[:,:3]-cam['cp'])**2).sum(1))[::-1];d=np.hstack([P,C])[z].astype('f4')
        va=c.vertex_array(s.sp,[(c.buffer(d.tobytes()),'4f 4f','a','c')])
        p=s.sp;p['cp']=tuple(map(float,cam['cp']));p['cr'].write(cam['cr'].T.astype('f4').tobytes());p['th']=cam['th'];p['focus']=cam['focus'];p['coc']=coc;p['H']=float(s.h);p['asp']=s.w/s.h;p['ringy']=ringy;p['leaf']=leaf
        va.render(moderngl.POINTS);va.release();return np.frombuffer(s.b.read(),'f4').reshape(s.h,s.w,4)[::-1].copy()
