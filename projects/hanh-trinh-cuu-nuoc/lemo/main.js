import * as THREE from 'three';
import {R,D2,v3,build,cam,old,dot,norm} from './camera.js';
const W=1080,H=1920, cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}, env=(t,a,b,i=.45,o=.45)=>Math.min(ss(a,a+i,t),1-ss(b-o,b,t));
const C=document.getElementById('c'),g=C.getContext('2d');
const gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});gl.setSize(W,H,false);gl.autoClear=false;gl.outputColorSpace=THREE.LinearSRGBColorSpace;
const camera=new THREE.PerspectiveCamera(40,W/H,1,1e5);camera.setViewOffset(W,H,0,125,W,H);
const TAN=Math.tan(20*D2)*W/H, AM='#FFB347',WH='#FBF3E4';
// [tên, W,S,E,N, lưới, phóng đại núi, ẩn dần từ .. đến (bề ngang km)]
const PT=[['vn',97.5,5.5,111,25.5,385,2.4,2600,4300],['weu',-10,41,15,56,385,2.4,2600,4300],['waf',-20,8,-8,21,385,2.4,2400,4200],['scn',105,18,121,31,385,2.4,2400,4200],['nea',-83,35.5,-65,48,385,2.4,2400,4200],['saigon',105.7,9.3,108.3,11.9,385,2.4,420,900],['marseille',3.4,42.2,7.8,45.4,385,2.4,600,1200],['paris',-.4,47,4,50.4,385,2.4,600,1100],['london',-2.2,50.2,2.4,52.7,385,2.4,560,1000],['newyork',-75.6,39.4,-71.8,42.4,385,2.4,560,1300],['hongkong',111.8,21.2,115.8,24.2,385,2.4,600,1200],['dakar',-18.4,13.4,-15.4,15.9,385,2.4,650,1500],['pacbo',105.75,22.6,106.45,23.15,641,1.5,90,240],['pb2',105.95,22.9,106.15,23.06,641,1.5,16,34]];
const VS=`varying vec2 vU;varying vec3 vP;attribute float f;varying float vF;void main(){vU=uv;vF=f;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const FS=`precision highp float;varying vec2 vU;varying vec3 vP;varying float vF;uniform sampler2D m;uniform float op,alt,w,dim;uniform vec3 eye;
void main(){vec3 n=normalize(vP),v=eye-vP;float D=length(v);v/=D;float c=dot(n,v);if(c<-.02)discard;
 vec3 a=texture2D(m,vU).rgb;a=pow(a,vec3(1.32))*1.10;float l=dot(a,vec3(.3,.59,.11));a=mix(vec3(l),a,.92)*vec3(1.07,1.,.91);
 float far=smoothstep(4500.,9500.,w);float Dh=sqrt(2.*6371.*alt+alt*alt);
 float hz=smoothstep(.30,1.02,D/Dh)*(1.-far);vec3 hc=mix(vec3(.62,.50,.36),vec3(.30,.38,.44),smoothstep(60.,1500.,alt));
 a=mix(a,hc,hz*.72);
 vec3 L=normalize(vec3(eye.x*.75-eye.z*-.5,eye.y*.8+length(eye)*.45,eye.z*.75+eye.x*-.5));float s=smoothstep(-.15,.75,dot(n,L));a*=mix(1.,.30+.80*s,far);
 a+=vec3(.16,.30,.46)*pow(1.-max(c,0.),3.)*far*.9;
 gl_FragColor=vec4(a*dim,op*vF);}`;
const U={alt:{value:1},w:{value:1},eye:{value:new THREE.Vector3()},dim:{value:1}};
const mat=()=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{...U,m:{value:null},op:{value:1}},transparent:true,side:THREE.DoubleSide});
async function tex(u){const im=await createImageBitmap(await(await fetch(u)).blob(),{imageOrientation:'flipY'});const t=new THREE.Texture(im);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;gl.initTexture(t);im.close();return t}
const scGlobe=new THREE.Scene(),patches=[];
async function globe(){for(let j=0;j<2;j++)for(let i=0;i<4;i++){const n=128,pos=[],uv=[],f=[],ix=[];for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){pos.push(...v3(-180+90*(i+x/n),90-90*(j+y/n),R));uv.push(x/n,1-y/n);f.push(1)}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*(n+1)+x;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('f',new THREE.Float32BufferAttribute(f,1));G.setIndex(ix);
  const M=mat();M.depthTest=M.depthWrite=false;M.uniforms.m.value=await tex(`assets/w${i}${j}.jpg`);const o=new THREE.Mesh(G,M);o.frustumCulled=true;scGlobe.add(o)}}
async function patch([k,w,s,e,n,N,ex,a,b]){const h=new Float32Array(await(await fetch(`assets/${k}.h`)).arrayBuffer()),pos=[],uv=[],f=[],ix=[];
  const fe=(u,v)=>ss(0,.10,Math.min(u,1-u,v,1-v));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/(N-1),v=y/(N-1),q=fe(u,v);pos.push(...v3(w+(e-w)*u,n-(n-s)*v,R+h[y*N+x]/1000*ex*q));uv.push(u,1-v);f.push(q)}
  for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){const a=y*N+x;ix.push(a,a+1,a+N,a+1,a+N+1,a+N)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('f',new THREE.Float32BufferAttribute(f,1));G.setIndex(ix);
  const M=mat();M.uniforms.m.value=await tex(`assets/${k}.jpg`);const o=new THREE.Mesh(G,M),S=new THREE.Scene();S.add(o);
  const mid=v3((w+e)/2,(s+n)/2),rad=Math.max((e-w)*Math.cos((s+n)/2*D2),n-s)*111*.75;
  patches.push({k,S,o,M,a,b,mid,rad,ht:(lo,la)=>{const u=(lo-w)/(e-w),v=(n-la)/(n-s);if(u<=0||v<=0||u>=1||v>=1)return null;const X=u*(N-1),Y=v*(N-1),i=X|0,j=Y|0,p=X-i,q=Y-j,z=(a,b)=>h[Math.min(N-1,b)*N+Math.min(N-1,a)];return((z(i,j)*(1-p)+z(i+1,j)*p)*(1-q)+(z(i,j+1)*(1-p)+z(i+1,j+1)*p)*q)/1000*ex*fe(u,v)}})}
const ground=(lo,la)=>{for(let i=patches.length-1;i>4;i--){const h=patches[i].ht(lo,la);if(h!==null)return h}return 0};
// bầu trời + quầng khí quyển
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...U,ip:{value:new THREE.Matrix4()}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;varying vec2 q;uniform mat4 ip;uniform vec3 eye;uniform float alt,w,dim;float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
void main(){vec4 a=ip*vec4(q,.5,1.);vec3 d=normalize(a.xyz/a.w-eye);float b=dot(eye,d),r=length(eye);float h=b<0.?sqrt(max(r*r-b*b,0.))-6371.:alt;h=max(h,0.);float e=b<0.?0.:b/r;
 float far=smoothstep(4500.,9500.,w),H=mix(clamp(alt*.09,5.,70.),110.,far);
 vec3 lo=mix(vec3(.80,.62,.40),vec3(.30,.50,.72),smoothstep(80.,2500.,alt));float up=max(0.,h/H)+e*9.;
 vec3 c=lo*exp(-up*.9)*.85+vec3(.10,.15,.21)*exp(-up*.16)*(1.-far)+vec3(.012,.016,.028);
 vec3 s=floor(d*260.);float st=step(.9965,hs(s))*smoothstep(.5,0.,length(fract(d*260.)-.5));c+=st*far*.55*smoothstep(1.,6.,up);gl_FragColor=vec4(c*dim,1.);}`}));sky.frustumCulled=false;
const scSky=new THREE.Scene();scSky.add(sky);
// tuyến đường: dải sáng bề rộng tính theo điểm ảnh
const LEG=[['A',11.6,26.6,[[11.6,0],[13.5,14],[16,58],[18.6,150],[19.8,900],[21,3300],[22.3,7000],[23.7,10400],[25.2,12600],[26.6,1e9]]],['B',29.9,33.5],['C',41.1,44.2],['D',44.6,47.1],['E',48.8,51.7],['F',56.4,59.2],['T',85.2,87.4],['G',90.7,94.3],['H',95.0,99.0],['I',99.9,104.4],['J',104.9,107.8],['K',113.7,118.6],['L',119.1,123.8],['M',124.2,126.7],['N',133.6,137.3],['O',137.9,142.0],['P',144.9,147.5]];
const scL=new THREE.Scene(),legs={};
const LV=`attribute vec3 pb;attribute vec2 cr;attribute vec2 sq;uniform vec2 rs;uniform float wd;uniform vec3 eye;varying vec2 A,B,Q;varying vec2 S;varying float vc;void main(){mat4 M=projectionMatrix*viewMatrix;vec4 a=M*vec4(position,1.),b=M*vec4(pb,1.);S=sq;vc=min(dot(normalize(position),normalize(eye-position)),dot(normalize(pb),normalize(eye-pb)));
 if(a.w<=0.||b.w<=0.||vc<0.){gl_Position=vec4(9.,9.,9.,1.);return;}A=(a.xy/a.w*.5+.5)*rs;B=(b.xy/b.w*.5+.5)*rs;vec2 d=B-A;float l=length(d);d=l<1e-3?vec2(1.,0.):d/l;vec2 n=vec2(-d.y,d.x);Q=mix(A,B,cr.x*.5+.5)+d*cr.x*wd+n*cr.y*wd;gl_Position=vec4(Q/rs*2.-1.,0.,1.);}`;
const LF=`precision highp float;varying vec2 A,B,Q,S;varying float vc;uniform float p,br,tail;void main(){vec2 e=B-A,q=Q-A;float t=clamp(dot(q,e)/max(dot(e,e),1e-6),0.,1.);float lim=S.y>S.x?(p-S.x)/(S.y-S.x):1.;if(lim<=0.)discard;t=min(t,lim);float vs=mix(S.x,S.y,t),x=length(q-e*t);float core=1.-smoothstep(2.0,3.8,x),gw=exp(-x*x/110.)*.42;float hd=exp(-max(p-vs,0.)/tail);float k=br*(1.+hd*.8);vec3 c=mix(vec3(1.,.60,.16),vec3(1.,.90,.66),core*(.55+.45*hd));float a=(core*.95+gw)*k*smoothstep(.0,.12,vc);gl_FragColor=vec4(min(c*a,1.),min(a*.55,1.));}`;
const LRT=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,type:THREE.HalfFloatType}),scC=new THREE.Scene();{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:LRT.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,u);}'}));m.frustumCulled=false;scC.add(m)}
function leg([k,t0,t1,keys],pts,gap=.7){{const q=[pts[0]];for(const p of pts){const l=q[q.length-1];if(Math.hypot((p[0]-l[0])*Math.cos(p[1]*D2),p[1]-l[1])*111>(k=='P'?.02:gap))q.push(p)}q[q.length-1]=pts[pts.length-1];pts=q}const P=pts.map(([lo,la])=>v3(lo,la,R+ground(lo,la)+(k=='P'?.02:.05))),n=P.length,cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(...P[i].map((x,j)=>x-P[i-1][j])));
  const L=cum[n-1],pos=[],pb=[],cr=[],sq=[],ix=[];for(let i=0;i<n-1;i++){const o=pos.length/3;for(const c of[[-1,-1],[1,-1],[-1,1],[1,1]]){pos.push(...P[i]);pb.push(...P[i+1]);cr.push(...c);sq.push(cum[i],cum[i+1])}ix.push(o,o+1,o+2,o+1,o+3,o+2)}
  const G=new THREE.BufferGeometry();for(const[a,b,c]of[['position',pos,3],['pb',pb,3],['cr',cr,2],['sq',sq,2]])G.setAttribute(a,new THREE.Float32BufferAttribute(b,c));G.setIndex(ix);
  const M=new THREE.ShaderMaterial({vertexShader:LV,fragmentShader:LF,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{rs:{value:new THREE.Vector2(W,H)},wd:{value:27},eye:U.eye,p:{value:0},br:{value:1},tail:{value:100}}});
  const o=new THREE.Mesh(G,M);o.frustumCulled=false;scL.add(o);
  let f=t=>L*(.35*cl((t-t0)/(t1-t0))+.65*ss(t0,t1,t));
  if(keys){const K=keys.map(([a,b])=>[a,Math.min(b,L)]),lg=x=>Math.log(x+6);const xs=K.map(k=>k[0]),ys=K.map(k=>lg(k[1])),m=[],d=[];for(let i=0;i<K.length-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));m[0]=d[0];for(let i=1;i<d.length;i++)m[i]=d[i]*d[i-1]<=0?0:2*d[i]*d[i-1]/(d[i]+d[i-1]);m.push(d[d.length-1]*.4);
    f=t=>{if(t<=xs[0])return 0;if(t>=xs[xs.length-1])return L;let i=0;while(t>xs[i+1])i++;const h=xs[i+1]-xs[i],u=(t-xs[i])/h,u2=u*u,u3=u2*u;return Math.exp((2*u3-3*u2+1)*ys[i]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*ys[i+1]+(u3-u2)*h*m[i+1])-6}}
  return legs[k+'_'+gap]={k,lod:gap<1?0:gap<10?1:2,t0,t1,L,M,o,f,at:x=>{x=cl(x,0,L);let a=0,b=n-1;while(b-a>1){const m=(a+b)>>1;cum[m]<=x?a=m:b=m}const u=(x-cum[a])/(cum[b]-cum[a]||1);return P[a].map((v,j)=>v+(P[b][j]-v)*u)}}}
let cues,DUR,now;
// chiếu điểm lên khung
const V=new THREE.Vector3();
function scr(p){V.set(p[0],p[1],p[2]);const e=camera.position,n=norm(p),c=n[0]*(e.x-p[0])+n[1]*(e.y-p[1])+n[2]*(e.z-p[2]);const D=Math.hypot(e.x-p[0],e.y-p[1],e.z-p[2]);V.project(camera);return{x:(V.x+1)*W/2,y:(1-V.y)*H/2,v:V.z<1?ss(.02,.12,c/D):0}}
const pt=(lo,la)=>v3(lo,la,R+ground(lo,la)+.02);
const F=(w,s)=>g.font=`${w} ${s}px BC`;
function txt(s,x,y,w,z,col,al='left',a=1,sp=0){if(a<=.003)return;F(w,z);g.textAlign=al;g.textBaseline='alphabetic';g.letterSpacing=sp+'px';g.globalAlpha=a;g.shadowColor='rgba(6,12,18,.75)';g.shadowBlur=14;g.shadowOffsetY=2;g.fillStyle=col;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0;g.globalAlpha=1;g.letterSpacing='0px'}
const TW=(s,w,z)=>{F(w,z);return g.measureText(s).width};
// ghim lớn có chân, vòng lan trên mặt đất, nhãn bên cạnh
const PIN=[
[8.9,15.6,106.7068,10.7682,'Bến Nhà Rồng','Sài Gòn · 5/6/1911',1],[26.0,29.7,5.36,43.295,'Marseille','Pháp · 6/7/1911',1],
[34.3,37.8,-17.44,14.67,'Dakar','Tây Phi · 1912',1],[38.3,41.0,11.88,-4.76,'Congo','',-1],[38.3,41.0,55.5,-21.1,'Réunion','',-1],
[43.3,45.4,-58.38,-34.6,'Argentina','',-1],[43.3,45.4,-56.0,-34.5,'Uruguay','',1],[46.8,51.0,-74.01,40.71,'New York','Mỹ · cuối 1912',-1],
[49.6,56.6,-.1,51.507,'London','Anh · khoảng 1913–1917',1],[58.6,61.3,2.35,48.857,'Paris','Pháp · khoảng cuối 1917',1],[73.0,77.6,2.35,48.857,'Paris',"Báo L’Humanité · 7/1920",1],
[86.6,90.4,.69,47.39,'Tours','Đại hội Tours · 12/1920',1],[90.6,92.4,2.35,48.857,'Paris','6/1923',-1],[93.9,96.4,9.99,53.55,'Hamburg','Đức',-1],[97.2,99.0,30.3,59.94,'Petrograd','',-1],[98.5,100.6,37.62,55.75,'Moskva','',-1],[103.7,105.6,131.9,43.13,'Vladivostok','Mùa thu 1924',-1],
[107.3,113.9,113.26,23.12,'Quảng Châu','Tháng 11/1924',1],[116.5,117.9,37.62,55.75,'Liên Xô','1927',-1],[118.2,119.9,14.25,41.2,'Nước Ý','Giữa năm 1928',-1],[123.2,125.0,100.5,13.75,'Xiêm','Nay là Thái Lan · 1928',1],
[126.4,133.5,114.17,22.30,'Hồng Kông','',1],[136.7,138.4,37.62,55.75,'Liên Xô','1934',-1],[144.9,149.0,106.050,22.9765,'Pác Bó','Cao Bằng · 28/1/1941',1]];
function pin(p,a,t,k,col=AM){const q=scr(p);a*=q.v;if(a<.01)return q;const e=1-Math.pow(1-cl(k/.5),3),h=78*e;
  g.globalAlpha=a;for(let i=0;i<2;i++){const u=((t*.55+i*.5)%1);g.globalAlpha=a*(1-u)*.8;g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.ellipse(q.x,q.y,14+70*u,(14+70*u)*.55,0,0,7);g.stroke()}
  g.globalAlpha=a;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=12;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(q.x,q.y,13,7,0,0,7);g.fill();
  g.fillStyle=col;g.beginPath();const r=29;g.moveTo(q.x,q.y);g.bezierCurveTo(q.x-8,q.y-h*.42,q.x-r,q.y-h*.58,q.x-r,q.y-h);g.arc(q.x,q.y-h,r,Math.PI,0);g.bezierCurveTo(q.x+r,q.y-h*.58,q.x+8,q.y-h*.42,q.x,q.y);g.fill();g.shadowBlur=0;
  g.fillStyle='#FFF8EA';g.beginPath();g.arc(q.x,q.y-h,12,0,7);g.fill();g.globalAlpha=1;return{...q,h}}
function label(q,a,ti,sub,side){a*=q.v*ss(20,90,Math.min(q.x,1080-q.x));if(a<.01)return;const wt=Math.max(TW(ti,700,62),sub?TW(sub,600,34):0);let x=q.x+side*46;if(side>0&&x+wt>1010)side=-1;if(side<0&&q.x-46-wt<50)side=1;if(wt>470){const x=Math.max(60,Math.min(1010-wt,q.x-wt/2)),y=q.y-190;txt(ti,x,y+4,700,62,WH,'left',a);if(sub)txt(sub,x,y+46,600,34,AM,'left',a);return}x=q.x+side*46;if(side>0)x=Math.min(x,1030-wt);const al=side>0?'left':'right',y=q.y-78;
  txt(ti,x,y+(sub?4:20),700,62,WH,al,a);if(sub)txt(sub,x,y+46,600,34,AM,al,a)}
const AREA=[[19.6,22.4,78,-1,'ẤN ĐỘ DƯƠNG'],[22.6,24.6,38.6,20.5,'BIỂN ĐỎ'],[24.1,26.2,18,33.4,'ĐỊA TRUNG HẢI'],[30.2,33.9,20,12,'CHÂU PHI'],[38,41.4,22,4,'CHÂU PHI'],[41.6,44,-54,-12,'NAM MỸ'],[49.3,51.3,-37,38.5,'ĐẠI TÂY DƯƠNG'],[56.8,59,-1.2,50.1,'BIỂN MANCHE'],[91,94,10.8,51.1,'ĐỨC'],[101,104,95,60,'SIBERIA'],[105.4,107.4,125.5,29.5,'BIỂN HOA ĐÔNG'],[114.6,117,95,60,'SIBERIA'],[121,123,78,-1,'ẤN ĐỘ DƯƠNG'],[134.4,136.8,95,60,'SIBERIA'],[140.4,142.6,104,31,'TRUNG QUỐC'],
[150.4,156.6,112.0,16.45,'QĐ. HOÀNG SA'],[150.4,156.6,112.7,10.2,'QĐ. TRƯỜNG SA'],[150.4,156.6,112.2,13.2,'BIỂN ĐÔNG']];
const YEARS=[[8.4,1911],[29.6,1912],[48.9,1913],[56.5,1917],[60.4,1919],[73,1920],[90.5,1923],[99.8,1924],[108.7,1925],[113.7,1927],[119,1928],[124.5,1930],[129.9,1931],[133.6,1934],[137.6,1938],[142.2,1941]];
function year(t){let y=1911;for(let i=0;i<YEARS.length;i++)if(t>=YEARS[i][0]){const p=i?YEARS[i-1][1]:1911;y=p+(YEARS[i][1]-p)*ss(0,.7,t-YEARS[i][0])}return y}
const NAMES=[[14.2,16.0,'Tên trên tàu','Văn Ba'],[16.0,60.5,'Tên khi ấy','Nguyễn Tất Thành'],[66.7,142.0,'Tên ký từ năm 1919','Nguyễn Ái Quốc']];
function hud(t){const a=env(t,8.3,149.4,.6,.6);if(a<=0)return;const y=year(t);txt(String(Math.round(y)),58,292,700,132,WH,'left',a);
  const x0=60,x1=1020,yy=330;g.globalAlpha=a*.55;g.strokeStyle='#D9E6EE';g.lineWidth=2;for(let i=0;i<=30;i++){const x=x0+(x1-x0)*i/30;g.beginPath();g.moveTo(x,yy);g.lineTo(x,yy+(i%10?12:22));g.stroke()}
  g.globalAlpha=a;g.fillStyle=AM;const xe=x0+(x1-x0)*(y-1911)/30;g.fillRect(x0,yy-3,Math.max(4,xe-x0),6);g.beginPath();g.arc(xe,yy,9,0,7);g.fill();g.globalAlpha=1;txt('1911',x0,yy+54,600,28,'#D9E6EE','left',a*.85);txt('1941',x1,yy+54,600,28,'#D9E6EE','right',a*.85);
  for(const[b,c,k,n]of NAMES){const q=a*env(t,b,c,.35,.35);txt(k,1020,222,500,32,'#BCDBE6','right',q);txt(n,1020,284,600,54,WH,'right',q)}}
function wrap(s,w,z,mx){F(w,z);if(g.measureText(s).width<=mx)return[s];const a=s.split(' ');let b=1,bd=1e9;for(let i=1;i<a.length;i++){const l=g.measureText(a.slice(0,i).join(' ')).width,r=g.measureText(a.slice(i).join(' ')).width,d=Math.max(l,r);if(d<bd){bd=d;b=i}}return[a.slice(0,b).join(' '),a.slice(b).join(' ')]}
const NB=['Ấn Độ Dương','Đại Tây Dương','Địa Trung Hải','Biển Đỏ','Hồng Kông','Việt Nam','Nhà Rồng','Sài Gòn','New York','Liên Xô','Tây Âu','Thái Lan','Đảng Cộng sản','Cao Bằng','Pác Bó','Quảng Châu','Cách mạng','Thanh niên','Hội nghị','phụ bếp','thanh niên','21 tuổi','khách sạn','nước Anh','châu Phi','châu Mỹ'];const nb=s=>{for(const k of NB)s=s.split(k).join(k.replace(/ /g,'\u00a0'));return s};
function subs(t){for(let i=0;i<cues.length;i++){const c=cues[i],n=cues[i+1],a0=c.s-.10,b=n?Math.min(c.e+.55,n.s-.10):c.e+.9;if(t<a0||t>=b)continue;const a=Math.min(ss(a0,a0+.14,t),1-ss(b-.10,b,t));const L=wrap(nb(c.t),600,62,800),y=1492;g.globalAlpha=a;g.fillStyle=AM;g.fillRect(60,y-50,6,L.length*72-8);g.globalAlpha=1;L.forEach((l,k)=>txt(l,86,y+k*72,600,62,WH,'left',a))}}
function pillar(t){const a=env(t,62.0,66.6,.4,.5);if(a<=0)return;const q=scr(pt(2.12,48.805));const c=now,n=cl((t-62.5)/1.7)*8,rx=92,ry=rx*Math.cos(c.pitch)*.95,st=47;{const S=g.createRadialGradient(0,0,10,0,0,1);const L=300*cl(n/8);g.save();g.translate(q.x+rx*.4,q.y+6);g.scale(1,.26);const s=g.createRadialGradient(L*.35,0,20,L*.35,0,120+L*.6);s.addColorStop(0,'rgba(8,10,6,.75)');s.addColorStop(1,'rgba(8,10,6,0)');g.globalAlpha=a;g.fillStyle=s;g.fillRect(-400,-400,1000,800);g.restore()}
  for(let i=0;i<2;i++){const u=(t*.5+i*.5)%1;g.globalAlpha=a*(1-u)*.7;g.strokeStyle=AM;g.lineWidth=3;g.beginPath();g.ellipse(q.x,q.y,rx+90*u,(rx+90*u)*ry/rx,0,0,7);g.stroke()}
  for(let i=0;i<Math.ceil(n);i++){const e=cl(n-i),y=q.y-i*st-(1-e)*46;g.globalAlpha=a*e;const G=g.createLinearGradient(q.x-rx,0,q.x+rx,0);G.addColorStop(0,'#7A2F0C');G.addColorStop(.3,'#E9822A');G.addColorStop(.55,'#C95A18');G.addColorStop(1,'#5A2008');g.fillStyle=G;g.beginPath();g.ellipse(q.x,y,rx,ry,0,0,Math.PI);g.lineTo(q.x-rx,y-st+9);g.ellipse(q.x,y-st+9,rx,ry,0,Math.PI,0,true);g.closePath();g.fill();g.fillStyle='#FFC36B';g.beginPath();g.ellipse(q.x,y-st+9,rx,ry,0,0,7);g.fill();g.fillStyle='#F2A344';g.beginPath();g.ellipse(q.x,y-st+9,rx*.86,ry*.86,0,0,7);g.fill()}
  g.globalAlpha=1;const y=q.y-Math.max(1,n)*st;txt(String(Math.max(1,Math.round(n))),q.x+rx+34,y+66,700,150,AM,'left',a);txt('điểm yêu sách',q.x+rx+36,y+112,600,42,WH,'left',a);txt('Hội nghị Versailles · 6/1919',q.x,q.y+ry+70,600,46,WH,'center',a)}
const lodOf=w=>w<250?0:w<1800?1:2;
function head(t){for(const k in legs){const l=legs[k];if(l.lod!=lodOf(now.w)||t<l.t0||t>l.t1+.5)continue;const x=l.f(t);const a=ss(l.t0,l.t0+.3,t)*(1-ss(l.t1,l.t1+.5,t));const q=scr(l.at(x)),q2=scr(l.at(Math.max(0,x-Math.max(.02,now.w*.02))));if(q.v*a<.01)continue;const r=46+4*Math.sin(t*5),G=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);G.addColorStop(0,'rgba(255,226,160,.95)');G.addColorStop(.25,'rgba(255,176,70,.5)');G.addColorStop(1,'rgba(255,140,30,0)');g.globalAlpha=a*q.v;g.globalCompositeOperation='lighter';g.fillStyle=G;g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill();g.globalCompositeOperation='source-over';
   g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.y-q2.y,q.x-q2.x));g.fillStyle='#FFF8EA';g.beginPath();g.moveTo(20,0);g.lineTo(-13,11);g.lineTo(-7,0);g.lineTo(-13,-11);g.closePath();g.fill();g.restore();g.globalAlpha=1}}
function over(t,c,rt){now=c;
  let G=g.createLinearGradient(0,0,0,470);G.addColorStop(0,'rgba(7,14,22,.80)');G.addColorStop(.7,'rgba(7,14,22,.42)');G.addColorStop(1,'rgba(7,14,22,0)');g.fillStyle=G;g.fillRect(0,0,W,470);
  {const a=Math.max(env(t,-1,4.9,.1,.6),ss(158,159,t));if(a>0){const q=g.createLinearGradient(0,0,0,860);q.addColorStop(0,`rgba(5,9,16,${.85*a})`);q.addColorStop(.72,`rgba(5,9,16,${.62*a})`);q.addColorStop(1,'rgba(5,9,16,0)');g.fillStyle=q;g.fillRect(0,0,W,860)}}
  G=g.createLinearGradient(0,1290,0,1920);G.addColorStop(0,'rgba(7,14,22,0)');G.addColorStop(.32,'rgba(7,14,22,.62)');G.addColorStop(1,'rgba(7,14,22,.90)');g.fillStyle=G;g.fillRect(0,1290,W,630);
  G=g.createRadialGradient(540,900,560,540,960,1180);G.addColorStop(0,'rgba(5,9,14,0)');G.addColorStop(1,'rgba(5,9,14,.5)');g.fillStyle=G;g.fillRect(0,0,W,H);
  for(const[a,b,lo,la,s]of AREA){const q=scr(pt(lo,la)),e=env(t,a,b,.5,.5)*q.v,w=TW(s,600,36)+s.length*9;if(q.x-w/2>30&&q.x+w/2<1050&&q.y>420&&q.y<1400){txt(s,q.x,q.y,600,s.startsWith('QĐ')?32:36,'#CFE4EC','center',e*.9,9);if(s.startsWith('QĐ'))txt('(Việt Nam)',q.x,q.y+34,500,28,'#CFE4EC','center',e*.9)}}
  head(t);pillar(t);
  for(const[a,b,lo,la,ti,sub,sd]of PIN){const e=env(t,a,b,.35,.4);if(e<=0)continue;const jail=ti=='Hồng Kông'&&t>129.8;const q=pin(pt(lo,la),e,t,t-a,jail?'#C9D3DA':AM);
    if(ti=='Hồng Kông'){label(q,e*env(t,126.4,127.5,.3,.3),ti,'Đầu năm 1930',sd);label(q,e*env(t,127.4,129.9,.4,.3),'Đảng Cộng sản Việt Nam','Hội nghị thành lập · đầu năm 1930',sd);label(q,e*env(t,129.8,133.5,.4,.4),'Bị bắt giam','Hồng Kông · 1931',sd)}
    else if(ti=='New York'&&t>49.0){label(q,e,ti,'',sd)}else if(ti=='Quảng Châu'){label(q,e*env(t,107.3,110.6,.3,.3),ti,sub,sd);label(q,e*env(t,110.5,114,.4,.4),'Hội Việt Nam Cách mạng Thanh niên','Quảng Châu · 6/1925',sd)}
    else label(q,e,ti,sub,sd)}
  // cột mốc 108
  {const e=env(t,144.3,149,.5,.4),q=scr(pt(106.0405,22.991));if(e*q.v>.01){g.globalAlpha=e*q.v;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(q.x+6,q.y,26,10,0,0,7);g.fill();g.fillStyle='#EDE6D6';g.beginPath();g.moveTo(q.x-15,q.y);g.lineTo(q.x-11,q.y-84);g.lineTo(q.x,q.y-98);g.lineTo(q.x+4,q.y);g.fill();g.fillStyle='#A99F8C';g.beginPath();g.moveTo(q.x+4,q.y);g.lineTo(q.x,q.y-98);g.lineTo(q.x+13,q.y-84);g.lineTo(q.x+17,q.y);g.fill();g.globalAlpha=1;txt('Cột mốc 108',q.x+34,q.y-54,700,50,WH,'left',e*q.v);txt('vị trí gần đúng',q.x+34,q.y-16,500,32,'#BCDBE6','left',e*q.v)}}
  // 30 năm
  {const e=env(t,150.2,156.6,.5,.5);if(e>0){const A=pt(106.7068,10.7682),B=pt(106.05,22.9765),k=ss(152.3,154.0,t),n=40;g.strokeStyle=WH;g.lineWidth=5;g.lineCap='round';for(let i=0;i<n*k;i+=1){const p=scr(norm(A.map((v,j)=>v+(B[j]-v)*i/n)).map(v=>v*(R+.3))),q=scr(norm(A.map((v,j)=>v+(B[j]-v)*(i+.5)/n)).map(v=>v*(R+.3)));g.globalAlpha=e*p.v*.9;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}g.globalAlpha=1;
    const a=pin(A,e,t,t-150.2),b=pin(B,e*ss(152.4,152.9,t),t,t-152.4);label(a,e,'1911 · 21 tuổi','Rời bến Nhà Rồng',1);label(b,e*ss(152.4,152.9,t),'1941 · 50 tuổi','Về Pác Bó, Cao Bằng',1);const m=scr(pt(106.4,16.9));txt('30 NĂM',m.x-24,m.y+20,700,120,AM,'right',e*ss(153.6,154.2,t))}}
  hud(t);
  {const a=env(t,-1,4.9,.1,.6),b=a*ss(.05,.5,t);txt('30 NĂM',58,420,700,232,WH,'left',Math.max(a*.0,b));txt('4 CHÂU LỤC',62,560,700,136,AM,'left',a*ss(.75,1.15,t));}
  {const a=env(t,66.75,69.9,.3,.5);txt('Tên ký dưới bản yêu sách',540,520,500,48,'#BCDBE6','center',a);txt('NGUYỄN ÁI QUỐC',540,690,700,146,WH,'center',a);g.globalAlpha=a;g.fillStyle=AM;const l=430*ss(66.9,67.8,t);g.fillRect(540-l,722,2*l,7);g.globalAlpha=1}
  {const a=env(t,79.9,84.5,.4,.5),b=a*ss(81.6,82.1,t);['“Đây là cái cần thiết','cho chúng ta,'].forEach((s,i)=>txt(s,62,560+i*92,600,88,WH,'left',a));['đây là con đường','giải phóng chúng ta!”'].forEach((s,i)=>txt(s,62,770+i*104,700,100,AM,'left',b));txt('Lời Bác kể lại về Luận cương của Lênin, 7/1920',64,950,500,40,'#CFE4EC','left',b)}
  {const a=ss(158.2,159,t);txt('1911 – 1941',58,400,700,190,WH,'left',a);txt('Hành trình tìm đường cứu nước',62,486,600,74,AM,'left',a)}
  if(!(t>79.7&&t<84))subs(rt);
  txt('Tuyến đường: sơ đồ · Núi phóng đại ×1,5–2,4 · Ảnh: Copernicus Sentinel-2 / ESA WorldCover 2021 (CC BY 4.0),',60,1672,500,25,'#C4D2DA','left',.8);txt('Natural Earth · Độ cao: Terrain Tiles (SRTM, GMTED, ETOPO1)',60,1702,500,25,'#C4D2DA','left',.8);
}
window.render=rt=>{const c=cam(rt),t=old(rt),d=c.w/2/TAN,lo=Math.atan2(-c.n[2],c.n[0])/D2,la=Math.asin(c.n[1])/D2;
  const n=c.n,E=norm([-Math.sin(lo*D2),0,-Math.cos(lo*D2)]),N=[n[1]*E[2]-n[2]*E[1],n[2]*E[0]-n[0]*E[2],n[0]*E[1]-n[1]*E[0]],ch=Math.cos(c.head),sh=Math.sin(c.head),f=N.map((v,i)=>v*ch+E[i]*sh),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
  const gh=c.w<900?ground(lo,la)*0+(la>22.8&&la<23.1&&c.w<60?.9*(1-ss(20,60,c.w)):0):0,T=n.map(v=>v*(R+gh)),e=T.map((v,i)=>v+n[i]*d*cp-f[i]*d*sp);
  camera.setViewOffset(W,H,0,125-185*ss(5000,9800,c.w),W,H);camera.position.set(...e);camera.up.set(...f.map((v,i)=>v*cp+n[i]*sp));camera.lookAt(...T);const alt=Math.hypot(...e)-R;camera.near=Math.max(.05,Math.min(d*.12,alt*.3));camera.far=Math.sqrt(2*R*alt+alt*alt)*1.3+d+200;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  U.eye.value.set(...e);U.alt.value=alt;U.w.value=c.w;U.dim.value=1-.34*env(t,129.8,133.8,.7,.7)-.42*env(t,79.4,84.8,.7,.7)-.25*env(t,66.4,70,.5,.6);
  sky.material.uniforms.ip.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
  gl.clear();gl.render(scSky,camera);gl.render(scGlobe,camera);
  for(const p of patches){const op=1-ss(p.a,p.b,c.w);if(op<=0)continue;const ang=Math.acos(cl(dot(n,p.mid),-1,1))*R;if(ang>p.rad+Math.max(c.w*2.5,250))continue;p.M.uniforms.op.value=op;gl.clearDepth();gl.render(p.S,camera)}
  const all=Math.max(1-ss(3.9,5.6,t),ss(156.4,158,t));
  for(const kk in legs){const l=legs[kk],k=l.k,live=t>=l.t0;l.o.visible=(all>0||live)&&l.lod==lodOf(c.w);if(!l.o.visible)continue;l.M.uniforms.tail.value=Math.max(.05,c.w*.05);const age=t-l.t1;let br=live?(age<0?1:1-.72*ss(.8,3.2,age)):0;br*=(1-env(t,149.3,156.6,.7,.5))*(1-.92*env(t,79.3,84.7,.6,.6));if(k!='N'&&k!='O'&&k!='P')br*=1-.65*env(t,127.6,133.6,.6,.3);
    if(all>0&&!live){l.M.uniforms.p.value=1e9;br=all*.85}else{l.M.uniforms.p.value=l.f(t);br=Math.max(br,all*.85)}if(k=='P'&&c.w>400)br=0;l.M.uniforms.br.value=br}
  gl.setRenderTarget(LRT);gl.setClearColor(0,0);gl.clear();gl.render(scL,camera);gl.setRenderTarget(null);gl.render(scC,camera);
  g.globalAlpha=1;g.drawImage(gl.domElement,0,0);over(t,c,rt);return true};
window.READY=false;
(async()=>{const J=await(await fetch('cues.json')).json(),Q=await(await fetch('routes.json')).json();cues=J.cues;DUR=window.DUR=J.dur;build(DUR,J.warp);
  await Promise.all(['500','600','700'].flatMap(w=>[document.fonts.load(`${w} 40px BC`,'Aa'),document.fonts.load(`${w} 40px BC`,'ếữ')]));
  await globe();for(const p of PT)await patch(p);for(const l of LEG){leg(l,Q[l[0]]);leg(l,Q[l[0]],6);leg(l,Q[l[0]],45)}window.render(0);window.READY=true})();
