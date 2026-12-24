#version 330
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec2 res; uniform vec2 jit; uniform vec2 lens; uniform float focus;
uniform vec3 cp; uniform mat3 cr; uniform float th;      // camera
uniform mat3 R; uniform vec3 T; uniform float Sc;        // case rotation, position, scale
uniform sampler2D tex, sdf, env; uniform vec2 ctr;
uniform vec3 skyTop, skyHor, glowCol; uniform vec3 keyDir, keyCol, ambUp, ambDn, rimDir, rimCol, floorCol, shCol;
uniform float floorY, mound, envK, glint, glintK, spark; uniform vec3 moundP; uniform float pool;
uniform int nb; uniform vec4 ball[10]; uniform vec4 bcol[10];
// hình khối sản phẩm: D độ dày, Rc bo cạnh, PX điểm ảnh trên một đơn vị, tsz cỡ ảnh, hb nửa bề ngang và cao, hollow rỗng lưng, ringK viền ô khoét, edge màu cạnh
uniform float D, Rc, PX, hollow, ringK, rough; uniform vec2 tsz, hb; uniform vec3 edge; uniform int np, buoc; uniform float bong;
vec2 sd2(vec2 p){ vec2 px=vec2(p.x*PX+ctr.x,-p.y*PX+ctr.y)+.5; vec2 s=tsz;
  vec2 c=clamp(px,vec2(1),s-1.); return textureLod(sdf,c/s,0.).xy+length(px-c)/PX; }
float ringH(float h){ return .030*smoothstep(-.004,.042,h)*(1.-smoothstep(.050,.078,h)); }
float map(vec3 p){
  vec2 s=sd2(p.xy); float z=p.z-ringK*ringH(s.y)*step(-.05,p.z);
  float r=Rc; vec2 q=vec2(s.x+r,abs(z+D*.5)-D*.5+r);
  float d=min(max(q.x,q.y),0.)+length(max(q,0.))-r;
  float cav=max(s.x+.026,p.z+.028); if(hollow>.5) d=max(d,-cav);
  vec2 e=vec2(-s.y+.006,abs(p.z)-.5); d=max(d,-s.y);
  return d; }
vec3 nor(vec3 p){ vec2 e=vec2(.0035,-.0035); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
bool box(vec3 o,vec3 d,out float a,out float b){ vec3 c=vec3(0,0,-D*.5+.015),h=vec3(hb,D*.5+.03); vec3 m=1./d,n=m*(o-c),k=abs(m)*h; vec3 t1=-n-k,t2=-n+k;
  a=max(max(t1.x,t1.y),t1.z); b=min(min(t2.x,t2.y),t2.z); return a<b&&b>0.; }
float march(vec3 o,vec3 d){ float a,b; if(!box(o,d,a,b)) return -1.; float t=max(a,0.);
  for(int i=0;i<buoc;i++){ float h=map(o+d*t); if(h<.0009) return t; t+=max(h*.72,.0008); if(t>b) return -1.; } return -1.; }
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float hgt(vec2 p){ if(rough<.001) return floorY; float h=rough*(.16*(vn(p*.8+3.)-.5)+.05*(vn(p*2.6+9.)-.5)+.012*(vn(p*11.)-.5)+.004*(vn(p*37.)-.5));
  vec2 q=(p-moundP.xz)/vec2(.75,.33); h=h*(1.-.6*exp(-dot(q,q)))+mound*exp(-dot(q,q)); return floorY+h; }
vec3 sky(vec3 d){ float y=d.y; vec3 c=mix(skyHor,skyTop,smoothstep(-.05,.38,y)); vec2 g=vec2(d.x,d.y-.02)*vec2(3.6,2.6); return c+glowCol*exp(-dot(g,g)); }
vec3 envm(vec3 d,float l){ vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159265); vec3 L=textureLod(env,u,l).rgb*envK;
  vec3 g=mix(ambDn,skyHor*.8+ambUp*.4,smoothstep(-.12,.05,d.y)); g=mix(g,skyTop*.7+ambUp*.6,smoothstep(.05,.8,d.y));
  float sb=smoothstep(.80,.86,dot(d,normalize(vec3(-.55,.65,.6)))); return g+L+keyCol*sb*1.1; }
vec3 lgt(vec3 n){ float w=.35; return mix(ambDn,ambUp,n.y*.5+.5)+keyCol*max(0.,(dot(n,keyDir)+w)/(1.+w)); }
// soft shadow of the case plate and balls at point p toward l
float shad(vec3 p,vec3 l,int skip){ float s=1.; vec3 o=transpose(R)*(p-T)/Sc,d=transpose(R)*l; for(int j=0;j<np;j++){ float zc=np==1?-D*.5:-D*(.04+.92*float(j)/float(np-1));
  if(abs(d.z)>1e-3){ float t=(zc-o.z)/d.z; if(t>0.){ vec2 q=(o+d*t).xy; vec2 k=sd2(q); float w=.02+.10*t; float e=max(k.x-D*.35,-k.y); s=min(s,smoothstep(-w,w,e)); } } }
  for(int i=0;i<nb;i++){ if(i==skip) continue; vec3 oc=ball[i].xyz-p; float b=dot(oc,l); if(b>0.){ float r=ball[i].w; float e=sqrt(max(dot(oc,oc)-b*b,0.))-r; float w=.02+.12*b; s*=smoothstep(-w,w,e);} }
  return s; }
float occB(vec3 p,vec3 n,int skip){ float a=1.; for(int i=0;i<nb;i++){ if(i==skip) continue; vec3 oc=ball[i].xyz-p; float l2=dot(oc,oc),r=ball[i].w; a*=1.-clamp(dot(n,oc)/sqrt(l2),0.,1.)*min(r*r/l2,1.)*.85; } return a; }
vec3 fshade(vec3 p,vec3 rd,float t){ vec2 e=vec2(.012+t*.0009,0); vec3 n=normalize(vec3(hgt(p.xz-e.xy)-hgt(p.xz+e.xy),2.*e.x,hgt(p.xz-e.yx)-hgt(p.xz+e.yx)));
  float s=shad(p,keyDir,-1); vec3 q=transpose(R)*(p-T)/Sc; vec2 k=sd2(clamp(q.xy,-1.2,1.2)); float dc=length(vec2(max(k.x,0.),max(max(q.z,-D-q.z),0.)))+max(abs(q.y)-1.2,0.);
  float ao=(1.-.55*exp(-dc*7.))*occB(p,n,-1);
  vec3 c=floorCol*(mix(ambDn,ambUp,.5+.5*n.y)*ao+keyCol*(.25+.75*max(dot(n,keyDir),0.))*s+shCol*(1.-s)*ao+rimCol*max(dot(n,rimDir),0.)*.35*ao);
  c*=mix(1.,.30+.95*exp(-dot(p.xz-vec2(0,.5),p.xz-vec2(0,.5))*.22),pool);
  if(spark>0.){ vec2 g=p.xz*90.; vec2 ci=floor(g); float r=h1(ci+7.); vec2 off=vec2(h1(ci+1.3),h1(ci+5.7))*.6+.2; float a=h1(ci+3.1+floor(cp.x*40.)*.37);
    c+=spark*step(.965,r)*pow(a,6.)*smoothstep(.28,.05,length(fract(g)-off))*(.4+s)*keyCol*3.; }
  return mix(c,sky(rd),1.-exp(-pow(max(t-6.,0.)*.17,1.7))); }
float hitFloor(vec3 o,vec3 d){ if(floorY<-50.) return -1.; if(d.y>-.002) return -1.; float t=(floorY-o.y)/d.y; if(t<0.) return -1.; for(int i=0;i<4;i++){ vec3 p=o+d*t; t+=clamp((p.y-hgt(p.xz))/max(-d.y,.12),-.35,.35)*.9; } return t; }
vec3 caseShade(vec3 op,vec3 ord,bool cheap){
  vec3 no=cheap?vec3(0,0,sign(-ord.z)):nor(op); vec3 nw=R*no, wp=R*op*Sc+T, rd=R*ord; vec2 s=sd2(op.xy);
  vec2 uv=(vec2(op.x*PX+ctr.x,-op.y*PX+ctr.y)+.5)/tsz; vec4 tx=texture(tex,uv);
  bool inner=hollow>.5&&op.z<-.024&&s.x<-.012;
  float f=inner?0.:smoothstep(.10,.55,no.z);
  vec3 L=lgt(nw); vec3 kd0=normalize(vec3(-.35,.55,.76)); float w=.35;
  float base0=.42+.10*no.y+.62*max(0.,(dot(no,kd0)+w)/(1.+w)); float baseF=.42+.62*(kd0.z+w)/(1.+w);
  vec3 alb=mix(edge,tx.rgb*clamp(baseF/base0,.8,1.35),f);
  if(inner) alb=edge*.95;
  float sh=shad(wp+nw*.02*Sc+keyDir*.09*Sc,keyDir,-1); sh=1.; // self plate is thin: skip
  float bs=1.; for(int i=0;i<nb;i++){ vec3 oc=ball[i].xyz-wp; float b=dot(oc,keyDir); if(b>0.){ float r=ball[i].w; float e=sqrt(max(dot(oc,oc)-b*b,0.))-r; float ww=.03+.15*b; bs*=mix(1.,smoothstep(-ww,ww,e),.55);} }
  float ao=occB(wp,nw,-1); if(inner) ao*=mix(.42,1.,smoothstep(-.02,-.13,op.z))*mix(.75,1.,smoothstep(0.,-.2,s.x+.026));
  if(floorY>-50.) ao*=mix(.45,1.,smoothstep(-.02,.30,wp.y-hgt(wp.xz)));
  vec3 c=alb*L*ao*bs*1.14; c+=alb*floorCol*keyCol*.10*max(-nw.y+.3,0.)*step(-50.,floorY);
  // silicone sheen, rim, travelling softbox
  float fr=pow(1.-clamp(dot(-rd,nw),0.,1.),4.); vec3 r=reflect(rd,nw);
  c+=bong*rimCol*(fr*.55+.35*pow(max(dot(nw,rimDir),0.),2.))*ao; vec3 hv=normalize(keyDir-rd); c+=keyCol*.05*pow(max(dot(nw,hv),0.),24.)*bs;
  float det=f*tx.a; float g=op.x*.9+op.y*.42-glint; float band=exp(-g*g*26.)+.45*exp(-pow(g+.42,2.)*160.);
  c+=glintK*band*f*(vec3(1.,.98,.94)*(.16+.12*det));
  return c; }
vec3 ballShade(int i,vec3 p,vec3 rd){ vec3 c=ball[i].xyz; float r=ball[i].w; vec3 n=(p-c)/r; vec3 r1=reflect(rd,n); vec3 col=bcol[i].rgb; float gl=bcol[i].a; // gl: 1 mirror gloss, 0 satin
  vec3 e; float l=mix(4.5,1.,gl); e=envm(r1,l); float tf=hitFloor(p+n*.01,r1); if(tf>0.){ vec3 q=p+r1*tf; float sf=shad(q,keyDir,-1); e=mix(floorCol*(ambUp+keyCol*(.2+.6*sf)),skyHor,1.-exp(-tf*.12)); }
  if(gl>.5){ vec3 o=transpose(R)*(p-T)/Sc,d=transpose(R)*r1; if(abs(d.z)>1e-3){ float t=-o.z/d.z; if(t>0.){ vec3 q=o+d*t; vec2 s=sd2(q.xy); if(max(s.x,-s.y)<0.) e=caseShade(q,d,true);} }
    for(int k=0;k<nb;k++){ if(k==i) continue; vec3 oc=p-ball[k].xyz; float b=dot(oc,r1),cc=dot(oc,oc)-ball[k].w*ball[k].w,h=b*b-cc; if(h>0.&&-b-sqrt(h)>0.) e=bcol[k].rgb*lgt((oc+r1*(-b-sqrt(h)))/ball[k].w)*.7; } }
  float fr=pow(1.-clamp(dot(-rd,n),0.,1.),5.); float sh=shad(p+n*.01,keyDir,i); float ao=occB(p,n,i); if(floorY>-50.) ao*=mix(.35,1.,smoothstep(-.1,1.1,(p.y-floorY)/r));
  vec3 F=mix(col,vec3(1),fr*.7); vec3 dif=col*lgt(n)*mix(.75,.22,gl)*mix(.55,1.,sh)*ao; vec3 o=dif+F*e*mix(.30,.85,gl)*mix(ao,1.,.4);
  vec3 hv=normalize(keyDir-rd); o+=keyCol*mix(.10,1.2,gl)*pow(max(dot(n,hv),0.),mix(18.,260.,gl))*sh; return o; }
void main(){
  vec2 q=(gl_FragCoord.xy+jit-.5*res)/(.5*res.y); vec3 rl=vec3(q*th,-1.); vec3 fp=rl*focus; vec3 lo=vec3(lens,0.);
  vec3 ro=cp+cr*lo, rd=normalize(cr*(fp-lo));
  float best=1e9; int id=-1; vec3 col;
  float tf=hitFloor(ro,rd); if(tf>0.){best=tf;id=0;}
  for(int i=0;i<nb;i++){ vec3 oc=ro-ball[i].xyz; float b=dot(oc,rd),c=dot(oc,oc)-ball[i].w*ball[i].w,h=b*b-c; if(h>0.){ float t=-b-sqrt(h); if(t>0.&&t<best){best=t;id=10+i;} } }
  vec3 o=transpose(R)*(ro-T)/Sc,d=transpose(R)*rd; float tc=march(o,d); if(tc>0.&&tc*Sc<best){best=tc*Sc;id=1;}
  if(id<0) col=sky(rd); else if(id==0) col=fshade(ro+rd*best,rd,best); else if(id==1) col=caseShade(o+d*tc,d,false); else col=ballShade(id-10,ro+rd*best,rd);
  float fogv=id==0?1.-exp(-pow(max(best-6.,0.)*.17,1.7)):0.;
  o0=vec4(min(col,vec3(12.)),1.); o1=vec4(id<0?1.:fogv, (id==1||id>=10)?1.:0., id==1?1.:0.,1.); }
