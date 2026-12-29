# Quang cao lon bia, Blender that (bpy, Cycles CPU). python canh.py <thu_muc> <rong> <mau/diem> <khung> [khung...] | all k/n
# Don vi: 1 = ban kinh lon (29 mm). Nhan: nhan.png + kim.png lam tu anh that (nhan.py, va.py).
import bpy,sys,math,os,time,random,numpy as np
from mathutils import Vector,noise
out,W,SP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);N=180;PI=math.pi
rnd=random.Random(11);bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;col=s.collection
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(name,c,rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for q,v in k.items():b.inputs[q.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def obj(name,d,loc=(0,0,0)):
    o=bpy.data.objects.new(name,d);o.location=loc;col.objects.link(o);return o
def mesh(name,V,F,m,uv=None):
    me=bpy.data.meshes.new(name);V=np.asarray(V,np.float32);F=np.asarray(F,np.int32);k=F.shape[1]
    me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype=np.int32))
    if uv is not None:me.uv_layers.new(name='uv').data.foreach_set('uv',np.asarray(uv,np.float32).ravel())
    me.update(calc_edges=True);me.shade_smooth()
    if m:me.materials.append(m)
    return me
# ---- lon: khoi tien tron
SEG=360;TH0,TH1=-150,92;XOAY=-8          # goc nhan (do) o mat truoc
def tien(name,pf,m,uvf=None):
    pf=np.array(pf,float);n=len(pf);a=np.linspace(-PI,PI,SEG+1)
    V=[(r*math.sin(t),-r*math.cos(t),z) for r,z in pf for t in a];F=[];UV=[]
    for i in range(n-1):
        for j in range(SEG):
            q=[(i,j),(i,j+1),(i+1,j+1),(i+1,j)];F.append([x*(SEG+1)+y for x,y in q])
            if uvf:UV+=[uvf(math.degrees(a[y]),pf[x][1]) for x,y in q]
    return obj(name,mesh(name,V,F,m,UV if uvf else None))
def cong(p0,p1,p2,k=12):return [tuple((1-t)**2*np.array(p0)+2*t*(1-t)*np.array(p1)+t*t*np.array(p2)) for t in np.linspace(0,1,k)]
Z0,Z1=.40,3.50
nh,nt,b=mat('nhan','ffffff',.27);n=nt.nodes;l=nt.links
def tex(f,cs):
    t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(out+'/'+f));t.image.colorspace_settings.name=cs;t.interpolation='Cubic';t.extension='EXTEND';return t
t1=tex('nhan.png','sRGB');t2=tex('kim.png','Non-Color');l.new(t1.outputs[0],b.inputs['Base Color'])
ml=n.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=.72;l.new(t2.outputs[0],ml.inputs[0]);l.new(ml.outputs[0],b.inputs['Metallic'])
b.inputs['Coat Weight'].default_value=.35;b.inputs['Coat Roughness'].default_value=.12
tien('than',[(1,z) for z in np.linspace(Z0,Z1,40)],nh,lambda a,z:((a+XOAY-TH0)/(TH1-TH0),(z-Z0)/(Z1-Z0)))
nhom=mat('nhom','d3d6da',.2,1)[0];xanh=mat('xanh','1f7f4c',.24,.75,Coat_Weight=.4,Coat_Roughness=.1)[0]
tien('day',[(.0,.16),(.35,.13),(.6,.05),(.70,.0),(.76,.0)]+cong((.76,0),(.97,.12),(1,.34),14)+[(1,Z0)],nhom)
tien('co',[(1,Z1),(1.0,Z1+.02)]+cong((1,Z1+.02),(.99,Z1+.16),(.925,Z1+.30),14)+[(.915,Z1+.33)],xanh)
zt=Z1+.33
tien('nap',[(.915,zt),(.93,zt+.01)]+cong((.945,zt+.02),(.965,zt+.06),(.945,zt+.10),8)+cong((.945,zt+.10),(.915,zt+.125),(.885,zt+.10),8)+[(.87,zt+.02),(.845,zt-.09)]+cong((.84,zt-.11),(.81,zt-.15),(.78,zt-.10),8)+[(.765,zt-.05),(.74,zt-.035),(.70,zt-.035),(.69,zt-.045),(.3,zt-.05),(0.001,zt-.05)],nhom)
def duong(ps,z,ext,bev,name):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=3
    for p in ps:
        sp=c.splines.new('POLY');sp.points.add(len(p)-1);sp.use_cyclic_u=True
        for i,(x,y) in enumerate(p):sp.points[i].co=(x,y,0,1)
    c.materials.append(nhom);return obj(name,c,(0,0,z))
def oval(cx,cy,a,b_,e=2.6,k=64):return [(cx+a*np.sign(math.cos(t))*abs(math.cos(t))**(2/e),cy+b_*np.sign(math.sin(t))*abs(math.sin(t))**(2/e)) for t in np.linspace(0,2*PI,k,endpoint=False)]
khoen=duong([oval(0,.20,.21,.36),oval(0,.36,.125,.13),oval(0,-.02,.10,.07,2)],zt+.065,.014,.016,'khoen');khoen.rotation_euler=(math.radians(-2),0,.45)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.075,location=(0,0,zt-.01));q=bpy.context.object;q.scale=(1,1,.5);bpy.ops.object.shade_smooth();q.data.materials.append(nhom)
v=[(x*.42,y*.36-.36) for x,y in oval(0,0,1,1,2.2)];v2=[(x*.40,y*.34-.36) for x,y in oval(0,0,1,1,2.2)];g=duong([v,v2],zt-.047,.004,.003,'mieng');g.rotation_euler=(0,0,.45)
# ---- nuoc va da
def kinh(name,ior,c='ffffff',rough=0.):
    m,nt,b=mat(name,c,rough,0,Transmission_Weight=1,IOR=ior);n=nt.nodes   # anh sang di xuyen nuoc, khong do bong den
    lp=n.new('ShaderNodeLightPath');tr=n.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.93,.95,.96,1);mxs=n.new('ShaderNodeMixShader');mo=[x for x in n if x.type=='OUTPUT_MATERIAL'][0]
    nt.links.new(lp.outputs['Is Shadow Ray'],mxs.inputs[0]);nt.links.new(b.outputs[0],mxs.inputs[1]);nt.links.new(tr.outputs[0],mxs.inputs[2]);nt.links.new(mxs.outputs[0],mo.inputs[0]);return m,nt,b
nuoc=kinh('nuoc',1.33)[0]
bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1);q=bpy.context.object;BV=np.array([v.co[:] for v in q.data.vertices]);BF=[list(p.vertices) for p in q.data.polygons];BF=[f if len(f)==4 else f+[f[-1]] for f in BF];bpy.data.objects.remove(q)
BT=[]
for f in BF:
    BT.append(f[:3])
    if f[3]!=f[2]:BT.append([f[0],f[2],f[3]])
BT=np.array(BT)
def giot(a,z,r,rs,dai=1.,seed=0,R=None):   # dinh cua mot giot nuoc det bam tren than lon
    R=R or 1.;g=random.Random(seed);P=BV*np.array([r*(1+g.uniform(-.12,.12)),r*rs,r*dai]);P[:,0]*=1-.18*np.clip(P[:,2]/(r*dai),0,1)*(dai>1.05)
    P[:,0]+=.10*r*np.sin(BV[:,2]*2+g.uniform(0,6));ca,sa=math.cos(a),math.sin(a);y=-(R-.15*r*rs)+P[:,1]
    # uon theo mat tru
    ang=a+P[:,0]/R;rr=-y;return np.stack([rr*np.sin(ang),-rr*np.cos(ang),z+P[:,2]],1)
def rad(z):  # ban kinh vo lon theo do cao
    if z<Z1+.02:return 1.
    t=min((z-Z1-.02)/.28,1);return 1-.075*t**1.7
CH=[(-31,3.05,.058,1),(-7.5,2.45,.05,2),(16,3.2,.062,3),(33,2.2,.052,4),(-52,2.6,.055,5),(52,2.9,.055,6)]   # giot lan: goc, do cao dau, ban kinh, hat giong
def lan(i,f):  # quang duong da lan: toc do luon duong, muot
    a,z,r,sd=CH[i];t=f/30;g=random.Random(sd);v=g.uniform(.17,.27);p=g.uniform(0,6.28);w=g.uniform(1.3,1.9)
    return v*t-v*.8/w*(math.sin(w*t+p)-math.sin(p))
def ngang(i,z):
    g=random.Random(CH[i][3]*7);p=g.uniform(0,6);return math.radians(CH[i][0])+.022*math.sin(z*5+p)+.012*math.sin(z*11+p*2)
pts=[];cell={}
def dat(a,z,r,gap=1.12):
    ix,iz=int(a/.12),int(z/.12)
    for i in(-1,0,1):
        for j in(-1,0,1):
            for(A,Z,R) in cell.get((ix+i,iz+j),()):
                if (a-A)**2+(z-Z)**2<((r+R)*gap)**2:return False
    cell.setdefault((ix,iz),[]).append((a,z,r));pts.append((a,z,r));return True
for K,r0,r1 in((90,.038,.052),(420,.022,.036),(1500,.012,.021),(3600,.006,.011)):
    for _ in range(K):
        a=math.radians(rnd.uniform(-125,125));z=rnd.uniform(.12,Z1+.27);r=rnd.uniform(r0,r1)
        if z<.36:continue
        dat(a,z,r)
VV=[];FF=[];tinh=0;dong=[]
def bien(i,a,z,r):   # khung ma giot lan i quet qua giot nho nay
    if abs(a-ngang(i,z))>CH[i][2]*.92+r or z>CH[i][1]+CH[i][2]+r:return None
    for f in range(-8,N+9):
        if CH[i][1]-lan(i,f)-CH[i][2]*1.1<=z+r*.4:return f
    return None
for k,(a,z,r) in enumerate(pts):
    fs=[f for f in(bien(i,a,z,r) for i in range(len(CH))) if f is not None];P=giot(a,z,r,.5 if r<.03 else .42,1+.25*(r>.022),k,rad(z))
    if fs:dong.append((P,min(fs)))
    else:FF.append(BT+tinh);VV.append(P);tinh+=len(P)
obj('giot',mesh('giot',np.concatenate(VV),np.concatenate(FF),nuoc));print('giot',len(pts),'bi quet',len(dong),flush=True)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
def tam(name,P):
    c=P.mean(0);return obj(name,mesh(name,P-c,BT,nuoc),tuple(c))
for P,f in dong:
    if f<=-8:continue
    o=tam('q',P)
    for ff,sc in((f-3,1),(f,.02)):o.scale=(sc,)*3;o.keyframe_insert('scale',frame=ff)
    o.hide_render=False;o.keyframe_insert('hide_render',frame=f-1);o.hide_render=True;o.keyframe_insert('hide_render',frame=f)
for i,(a0,z0,r,sd) in enumerate(CH):   # giot lan + hat nho de lai phia sau
    P=giot(0,0,r,.55,1.35,sd);P[:,1]+=1;o=obj('lan',mesh('lan',P,BT,nuoc))
    for f in range(-2,N+2):
        z=z0-lan(i,f);a=ngang(i,z);o.location=(math.sin(a),-math.cos(a),z);o.rotation_euler=(0,0,a);o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_euler',frame=f)
    z=z0+.0;g=random.Random(sd*3)
    while z>z0-lan(i,N)-.05:
        z-=g.uniform(.045,.10);rr=g.uniform(.007,.017);f=next((f for f in range(-8,N+9) if z0-lan(i,f)+r*1.5<z),None)
        if f is None:break
        o=tam('duoi',giot(ngang(i,z)+g.uniform(-.012,.012),z,rr,.5,1.3,int(z*999)))
        for ff,sc in((f,.02),(f+5,1)):o.scale=(sc,)*3;o.keyframe_insert('scale',frame=ff)
# ---- mat ban go uot
go,nt,b=mat('go','ffffff',.4);n=nt.nodes;l=nt.links
tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.22,2.6,1);mp.inputs['Rotation'].default_value=(0,0,.05);l.new(tc.outputs['Object'],mp.inputs[0])
def ns(sc,det,ro=.55,dis=0,src=None):
    x=n.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=sc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=ro;x.inputs['Distortion'].default_value=dis;l.new(src or tc.outputs['Object'],x.inputs[0]);return x.outputs[0]
def ramp(src,*st):
    x=n.new('ShaderNodeValToRGB');e=x.color_ramp.elements
    while len(e)<len(st):e.new(.5)
    for q,(p,c) in zip(e,st):q.position=p;q.color=lin(c)
    l.new(src,x.inputs[0]);return x.outputs[0]
def mth(op,a,c):
    x=n.new('ShaderNodeMath');x.operation=op;x.use_clamp=op in('ADD','SUBTRACT')
    for i,q in enumerate((a,c)):
        if isinstance(q,(int,float)):x.inputs[i].default_value=q
        else:l.new(q,x.inputs[i])
    return x.outputs[0]
van=ns(1.6,7,.6,.9,mp.outputs[0]);tho=ns(9,5,.7,.2,mp.outputs[0])
c1=ramp(van,(.30,'2c150a'),(.46,'552a13'),(.56,'70391a'),(.70,'874c25'))
mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.55;l.new(c1,mx.inputs[6]);l.new(ramp(tho,(.35,'6a5a50'),(.6,'ffffff')),mx.inputs[7]);l.new(mx.outputs[2],b.inputs['Base Color'])
vung=ns(.55,3,.5,.4);uot=ramp(vung,(.50,'000000'),(.55,'ffffff'))   # vung nuoc dong
l.new(ramp(uot,(0,'8f8f8f'),(1,'2a2a2a')),b.inputs['Roughness']);b.inputs['Coat Roughness'].default_value=.03;b.inputs['Coat IOR'].default_value=1.33;l.new(mth('MULTIPLY',uot,.6),b.inputs['Coat Weight'])
bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.02;l.new(mth('MULTIPLY',tho,mth('SUBTRACT',1.,mth('MULTIPLY',uot,.8))),bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
b2=n.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.5;b2.inputs['Distance'].default_value=.05;l.new(uot,b2.inputs['Height']);l.new(b2.outputs[0],b.inputs['Coat Normal'])
obj('ban',mesh('ban',[(-14,-12,0),(14,-12,0),(14,9,0),(-14,9,0)],[(0,1,2,3)],go));obj('mep',mesh('mep',[(-14,9,0),(14,9,0),(14,9,-1),(-14,9,-1)],[(0,1,2,3)],go))
VV=[];FF=[];k=0
for i in range(620):   # giot nuoc tren ban
    x,y=rnd.uniform(-4.5,4.5),rnd.uniform(-5,4.5);r=.012+.075*rnd.random()**3.2
    if math.hypot(x,y)<1.02:continue
    P=BV*np.array([r*rnd.uniform(.85,1.25),r*rnd.uniform(.85,1.25),r*.42]);P[:,2]=np.maximum(P[:,2],-.002);P+=np.array([x,y,.0]);FF.append(BT+k);VV.append(P);k+=len(P)
obj('giotban',mesh('giotban',np.concatenate(VV),np.concatenate(FF),nuoc))
da,nt,b=kinh('da',1.31,'f6fbff',.015);n=nt.nodes;l=nt.links;tc=n.new('ShaderNodeTexCoord');x=n.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=2.2;x.inputs['Detail'].default_value=3;l.new(tc.outputs['Object'],x.inputs[0]);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.08;l.new(x.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
bot=mat('bot','ffffff',.6,0,Transmission_Weight=.5,IOR=1.1)[0]
def vien(loc,a,rot,seed):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;me=o.data;bpy.ops.object.modifier_add(type='SUBSURF');o.modifiers[0].subdivision_type='SIMPLE';o.modifiers[0].levels=5;bpy.ops.object.modifier_apply(modifier='Subdivision')
    g=random.Random(seed);of=Vector((seed*3.1,1,2))
    for v in o.data.vertices:
        p=v.co*2;m_=(abs(p.x)**7+abs(p.y)**7+abs(p.z)**7)**(1/7);p=p/m_*max(abs(p.x),abs(p.y),abs(p.z));v.co=p*a*(1+.07*noise.noise(p*1.1+of)+.02*noise.noise(p*3.3+of))
    o.data.shade_smooth();o.data.materials.append(da);o.location=loc;o.rotation_euler=rot
    zz=min((o.rotation_euler.to_matrix()@v.co).z for v in o.data.vertices);o.location.z=-zz-.01+loc[2]
    VV=[];FF=[];k=0
    for i in range(60):
        r=.006+.022*g.random()**3;c=np.array([g.gauss(0,.2)*a,g.gauss(0,.2)*a,g.gauss(0,.35)*a]);VV.append(BV*r*np.array([1,1,g.uniform(1,3)])+c);FF.append(BT+k);k+=len(BV)
    q=obj('bot',mesh('bot',np.concatenate(VV),np.concatenate(FF),bot));q.parent=o
vien((-1.62,-.55,0),.40,(.05,.03,.5),1);vien((-1.28,-1.42,0),.33,(.02,.06,1.1),2);vien((1.58,-.85,0),.42,(.04,-.03,-.35),3);vien((1.95,.35,0),.40,(.03,.05,.7),4);vien((-2.05,.75,0),.42,(.02,-.04,.2),5);vien((1.05,-1.72,0),.27,(.3,.5,.4),6)
# ---- nen: quan nhau buoi toi, den vang day mo
def em(c,p):
    m=bpy.data.materials.new('den');m.use_nodes=True;m.cycles.emission_sampling='NONE';b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(0,0,0,1);b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=p;return m
E=[em('ffb347',26),em('ff9a3c',24),em('ffd08a',24),em('ff6a35',16),em('ffe2b0',18)]
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.17);q=bpy.context.object;ld=[]
for e_ in E:d=q.data.copy();d.materials.append(e_);ld.append(d)
bpy.data.objects.remove(q)
for i in range(6):   # day den vong
    y=rnd.uniform(24,46);z=5.2+i*1.75*y/34;x0=-22-rnd.uniform(0,3);n_=rnd.randint(17,22)
    for j in range(n_):
        u=j/(n_-1);o=obj('den',ld[rnd.choices(range(5),(6,3,4,0,2))[0]],(x0+46*u,y+3*math.sin(u*3+i),z-1.6*math.sin(PI*((u*2.4+i*.37)%1))));o.scale=(rnd.uniform(.7,1.15),)*3
for i in range(26):
    y=rnd.uniform(26,52);o=obj('den',ld[rnd.choices(range(5),(4,4,2,3,1))[0]],(rnd.uniform(-20,20),y,rnd.uniform(-1.5,5)));o.scale=(rnd.uniform(.6,1.5),)*3
def hop(loc,sc,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=sc;o.data.materials.append(m)
cot=mat('cot','3b2313',.8)[0];tuong=mat('tuong','4a2c18',.9)[0];ghe=mat('ghe','c98a16',.5)[0]
hop((0,56,6),(90,.5,40),tuong);hop((0,25,-7),(90,64,.3),tuong)
for x in(-11,-3.5,6,14):hop((x,36,4),(.9,.9,30),cot)
for x,y in((-6.5,17),(-3,19),(4.5,18),(8,20),(-10,22)):
    hop((x,y,-2.2),(2.2,.25,2.6),ghe);hop((x,y-1,-3.6),(2.2,2.2,.3),ghe)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=lin('6b4a2c');bg.inputs[1].default_value=.10
def area(loc,tgt,size,pw,c,sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=pw;d.color=lin(c)[:3];d.size=size
    if sy:d.shape='RECTANGLE';d.size_y=sy
    o=obj('a',d,loc);o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
KEY=float(os.environ.get('KEY',900))
area((-6.5,-6,5.5),(0,0,2),2.6,KEY,'fffaf4',7)
area((6.8,-3.2,4.5),(0,0,2),1.6,KEY*.65,'fff4e6',7)
area((0,-11,6.5),(0,0,1.8),6,KEY*.6,'fdfcff',4)
area((-3.5,6.5,6),(0,0,2.2),2.5,KEY*.9,'ffb765',5)
area((4.5,6,5),(0,0,2.2),2,KEY*.9,'ffa84d',5)
area((0,1,9),(0,0,3),4,KEY*.35,'fff0dd')
# ---- may quay: luot 30 do quanh mat ngoi sao, tien gan, vao em ra em
cd=bpy.data.cameras.new('cam');cam=obj('cam',cd);s.camera=cam;cd.sensor_fit='HORIZONTAL';cd.sensor_width=20.25;cd.lens=52
cd.dof.use_dof=True;cd.dof.aperture_fstop=.052/.42;cd.clip_end=300;cam.rotation_mode='QUATERNION';last=None
def pose(f):
    t=min(max(f/(N-1),0),1);e=.15*t+.85*(t*t*t*(t*(6*t-15)+10));a=math.radians(-15+29*e);d=13.6-2.7*e;h=5.3-.5*e
    T=Vector((0,0,2.22-.12*e));p=Vector((d*math.sin(a),-d*math.cos(a),h));return p,(T-p).to_track_quat('-Z','Y'),(Vector((p.x,p.y,0)).length-.93)
for f in range(-1,N+1):
    p,q,d=pose(f)
    if last and q.dot(last)<0:q.negate()
    last=q;cam.location=p;cam.rotation_quaternion=q;cd.dof.focus_distance=d
    cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_quaternion',frame=f);cd.dof.keyframe_insert('focus_distance',frame=f)
r=s.render;r.engine='CYCLES';c=s.cycles;c.samples=SP;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
c.max_bounces=8;c.diffuse_bounces=2;c.glossy_bounces=4;c.transmission_bounces=8;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4;c.sample_clamp_direct=30;c.use_light_tree=True
r.use_persistent_data=True;r.use_motion_blur=True;r.motion_blur_shutter=.5;r.resolution_x=W;r.resolution_y=W*16//9;r.fps=30;s.frame_start=0;s.frame_end=N-1
s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=float(os.environ.get('EXP',0));r.image_settings.file_format='PNG';r.image_settings.color_depth='16';r.image_settings.compression=15
tat=sys.argv[4]=='all'
fs=[f for a in(0,4,2,6,1,5,3,7) for f in range(a,N,8)] if tat else [int(x) for x in sys.argv[4:]]
os.makedirs(out+'/f',exist_ok=True)
for f in fs:
    p='%s/f/%s%04d.png'%(out,'' if tat else 'thu_',f)
    if tat and os.path.exists(p):continue
    t=time.time();s.frame_set(f);c.seed=f;r.filepath=p[:-4]+'.tmp.png';bpy.ops.render.render(write_still=True);os.rename(p[:-4]+'.tmp.png',p);print('KHUNG',f,round(time.time()-t,1),'s',flush=True)
