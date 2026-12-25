// Máy quay: một đường bay duy nhất. Khóa thưa -> nội suy trên mặt cầu, độ cao theo log -> làm mượt Gauss, nên không có chỗ khựng hay nhảy.
export const R=6371, D2=Math.PI/180;
export const v3=(lo,la,r=1)=>[r*Math.cos(la*D2)*Math.cos(lo*D2),r*Math.sin(la*D2),-r*Math.cos(la*D2)*Math.sin(lo*D2)];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
export const slerp=(a,b,u)=>{const w=Math.acos(Math.min(1,Math.max(-1,dot(a,b))));if(w<1e-7)return a.map((x,i)=>x+(b[i]-x)*u);const s=Math.sin(w),p=Math.sin((1-u)*w)/s,q=Math.sin(u*w)/s;return a.map((x,i)=>x*p+b[i]*q)};
// [t, lon, lat, bề ngang khung (km), nghiêng, hướng]
export const KEYS=[
[0,72,24,11800,0,0],[3.4,86,20,10200,2,0],[8.3,106.72,10.74,84,50,18],[12.2,106.74,10.72,56,56,42],[15.8,106.86,10.60,70,57,58],[18.6,107.02,10.33,190,48,40],[20.7,98,5.5,3000,16,8],[22.1,72,9,4300,10,0],[23.6,41,20,3600,14,0],[25.1,20,36,2200,24,14],[27.0,5.40,43.34,285,54,48],[28.9,5.36,43.36,240,57,58],
[31.8,14,8,8300,4,0],[32.9,8,8,8200,4,0],[35.0,-17.0,14.62,430,46,-34],[36.7,-17.15,14.66,340,50,-46],[39.2,27,-10,7300,6,0],[40.7,24,-12,7800,6,0],[43.0,-40,-24,6000,10,0],[44.7,-57,-33.6,2300,26,8],[45.9,-60,8,5700,8,0],[47.7,-73.95,40.76,300,53,34],[48.4,-73.95,40.76,275,54,40],
[50.2,-37,46,7000,12,0],[52.3,-.1,51.42,330,50,-10],[55.8,-.1,51.46,250,53,-28],[57.6,1.2,50.1,520,42,-6],[59.4,2.35,48.86,250,50,8],[61.8,2.16,48.80,135,59,22],[65.0,2.14,48.80,120,60,32],[67.4,2.3,48.9,330,48,22],[71.8,2.35,48.95,390,46,4],[74.2,2.35,48.84,185,54,-14],[76.8,2.35,48.84,160,55,-22],
[80.4,18,38,5200,12,0],[83.0,26,34,6200,8,0],[86.2,1.5,48.05,350,48,8],[89.4,1.3,48.0,300,51,18],[91.6,5,50.6,760,40,16],[94.2,10.6,52.9,680,42,6],[96.6,19.5,57,1500,34,0],[99.0,35.5,56.6,1050,38,4],[101.6,60,57,2700,34,0],[103.2,98,54.8,3300,32,0],[104.6,129,45.5,2300,30,0],[106.3,123,33,2500,24,0],[108.2,113.4,22.98,400,50,-24],[112.6,113.3,23.0,290,54,-42],
[115.0,124,40,4300,16,0],[116.4,88,54,5600,16,0],[117.6,40,54,4400,18,0],[118.9,14.5,42.2,1500,32,0],[120.8,38,26,4000,12,0],[122.1,72,10,5200,8,0],[123.9,101.2,13.6,1350,34,0],[125.5,107.5,13.8,1500,26,0],[127.4,114.08,22.4,225,54,36],[132.4,114.0,22.42,165,56,44],
[135.2,124,40,4300,14,0],[136.2,90,54,5800,14,0],[137.4,44,54.5,3600,20,0],[139.4,66,47,3900,20,0],[140.6,92,41,3500,22,0],[141.9,107,28.5,2000,28,0],[145.4,106.046,22.984,10.5,44,-24],[148.2,106.046,22.984,8.8,47,-36],
[151.8,108.4,16.2,1760,9,0],[155.4,108.6,16.0,1680,9,0],[159.4,98,21,10400,2,0],[162.6,88,23,11600,0,0]];
const sm=u=>u*u*u*(u*(6*u-15)+10), HZ=60;
let T=[],WP=[[0,0],[1,1]],IV=[];
const pl=(x,a,b)=>{let i=0;while(i<WP.length-2&&x>WP[i+1][a])i++;const p=WP[i],q=WP[i+1];return p[b]+(q[b]-p[b])*(x-p[a])/(q[a]-p[a])};
export const old=t=>{const x=Math.min(IV.length-1.001,Math.max(0,t*HZ)),i=Math.floor(x);return IV[i]+(IV[i+1]-IV[i])*(x-i)};
export function build(dur,warp){WP=warp;const KS=KEYS.map(k=>[pl(k[0],0,1),...k.slice(1)]);{const n=Math.ceil((dur+1)*HZ)+1,r=[];for(let i=0;i<n;i++)r.push(pl(i/HZ,1,0));const m=24;IV=r.map((_,i)=>{let a=0,w=0;for(let j=-m;j<=m;j++){const k=Math.exp(-j*j/200),q=i+j;a+=k*(q<0?r[0]+q/HZ:q>=n?r[n-1]+(q-n+1)/HZ:r[q]);w+=k}return a/w})}
  const N=Math.ceil((dur+1)*HZ)+1, raw=[];
  for(let n=0;n<N;n++){const t=n/HZ;let i=0;while(i<KS.length-2&&t>KS[i+1][0])i++;const a=KS[i],b=KS[i+1],u=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));
    const A=v3(a[1],a[2]),B=v3(b[1],b[2]),dist=Math.acos(Math.min(1,dot(A,B)))*R, la=Math.log(a[3]),lb=Math.log(b[3]);
    // khi lao xuống hoặc bay lên, tâm khung phải trượt theo tỉ lệ độ cao để tốc độ trên màn hình đều
    const s=.5*u+.5*sm(u), k=lb-la, c=Math.abs(k)>.9&&dist>8? (Math.exp(k*s)-1)/(Math.exp(k)-1):s;
    raw.push([...slerp(A,B,c),la+k*s,a[4]+(b[4]-a[4])*s,a[5]+(b[5]-a[5])*s])}
  const g=.42*HZ,M=Math.ceil(g*3),kw=[];for(let j=-M;j<=M;j++)kw.push(Math.exp(-j*j/2/g/g));
  // tâm khung làm mượt theo trọng số 1/độ rộng, để lúc sà xuống thấp không bị kéo lệch khỏi địa điểm
  T=raw.map((_,n)=>{const o=[0,0,0,0,0,0];let w=0,wp=0;for(let j=-M;j<=M;j++){const r=raw[Math.min(N-1,Math.max(0,n+j))],q=kw[j+M],qp=q*Math.exp(-r[3]*.7);w+=q;wp+=qp;for(let k=0;k<3;k++)o[k]+=r[k]*qp;for(let k=3;k<6;k++)o[k]+=r[k]*q}
    const d=norm(o.slice(0,3));return[...d,o[3]/w,o[4]/w,o[5]/w]});
}
export function cam(t){const x=Math.min(T.length-1.001,Math.max(0,t*HZ)),i=Math.floor(x),f=x-i,a=T[i],b=T[i+1],o=a.map((v,k)=>v+(b[k]-v)*f);const n=norm(o.slice(0,3));return{n,w:Math.exp(o[3]),pitch:o[4]*D2,head:o[5]*D2}}
