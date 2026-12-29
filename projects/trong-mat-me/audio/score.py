# Nhạc nền tự sáng tác: guitar dây nylon (Karplus-Strong), piano nỉ, dây mềm. Không tiếng nhiễu.
import numpy as np, json, wave
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR=48000; DUR=65.53; N=int(SR*DUR); L=np.zeros(N+SR*4); R=np.zeros(N+SR*4)
rng=np.random.default_rng(7); hz=lambda n:440*2**((n-69)/12)
def put(x,t,g,pan=0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    x=x[:len(L)-i]; a=(pan+1)*np.pi/4; L[i:i+len(x)]+=x*g*np.cos(a); R[i:i+len(x)]+=x*g*np.sin(a)
_c={}
def gtr(n,d=3.2):
    if (n,d) in _c: return _c[n,d]
    f=hz(n); p=SR/f-.5; k=int(p); fr=p-k
    e=np.zeros(int(SR*d)); b=rng.uniform(-1,1,k); b=sosfilt(butter(2,min(2600,f*7)/(SR/2),output='sos'),np.tile(b,3))[k:2*k]
    b-=b.mean(); pk=int(k*.18); b=b-np.roll(b,pk)*.7; e[:k]=b/np.abs(b).max()
    g=.997**(1) * 10**(-3/(f*(3.4 if n<60 else 2.4)))
    a=np.zeros(k+3); a[0]=1; a[k]-=g*.5*(1-fr); a[k+1]-=g*(.5*(1-fr)+.5*fr); a[k+2]-=g*.5*fr
    y=lfilter([1],a,e); y=sosfilt(butter(1,[70/(SR/2),5200/(SR/2)],'band',output='sos'),y)
    y*=np.minimum(1,np.arange(len(y))/(SR*.003)); y*=np.minimum(1,(len(y)-np.arange(len(y)))/(SR*.3)); y/=np.abs(y).max(); _c[n,d]=y; return y
def pno(n,d=4.5):
    f=hz(n); t=np.arange(int(SR*d))/SR; y=0
    for h,a in enumerate([1,.42,.16,.07,.03],1): y=y+a*np.sin(2*np.pi*f*h*t*(1+.0002*h*h)+h)*np.exp(-t*(.7+.45*h)*(f/260)**.4)
    return y*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.4)/1.5
def strg(n,d,att=1.6,rel=1.8):
    f=hz(n); t=np.arange(int(SR*(d+rel)))/SR; y=0
    for dt in (-.0022,.0004,.0025):
        ph=2*np.pi*np.cumsum(f*(1+dt)*(1+.0022*np.sin(2*np.pi*(4.7+dt*90)*t+dt*999)*np.minimum(1,t/1.2)))/SR
        for h in range(1,8): y=y+np.sin(h*ph+h*dt*500)/h**1.75
    env=np.minimum(1,t/att)**1.4*np.clip((d+rel-t)/rel,0,1)**1.4
    return y*env/4
B=60/72; bar=4*B
# D trưởng. Ô nhịp 3,333s. Ô 0 lúc 0.0
G=['Bm','G','Em9','F#m','D','A/C#','Bm7','Gmaj','D/F#','Gmaj','Em9','Bm','Gmaj','Asus','A','D','G/D','D','D']
CH={'Bm':(47,[54,59,62,66]),'G':(43,[55,59,62,66]),'Em9':(40,[55,59,62,66]),'F#m':(42,[54,57,61,66]),'D':(38,[57,62,66,69]),'A/C#':(49,[57,61,64,69]),
 'Bm7':(47,[57,62,66,69]),'Gmaj':(43,[59,62,66,69]),'D/F#':(42,[57,62,66,69]),'Asus':(45,[57,62,64,69]),'A':(45,[57,61,64,69]),'G/D':(38,[55,59,62,67])}
T0=54.33-16*bar  # ô 16 (cao trào) trúng câu "Trong mắt mẹ"
S=[ # (thời điểm, độ dài, hợp âm, kiểu)
(0,3.33,'Bm','thưa'),(3.33,3.33,'G','thưa'),(6.67,3.33,'Em9','thưa'),(10,3.6,'F#m','thưa')]
t=14.0; seq=['D','A/C#','Bm7','Gmaj','D/F#','Gmaj','Em9','Bm7','Gmaj','D/F#']  # ấm
b2=3.33
for c in seq: S.append((t,b2,c,'rải')); t+=b2
# t≈47.3
S+=[(47.3,3.6,'Em9','thưa'),(50.9,3.3,'Asus','nhẹ'),(54.2,3.0,'Gmaj','đầy'),(57.2,2.9,'D/F#','đầy'),(60.1,1.7,'Em9','nhẹ'),(61.8,1.2,'A','nhẹ'),(63.0,3,'D','kết')]
for i,(t,d,c,k) in enumerate(S):
    b,v=CH[c]; e=d/8; h=lambda:rng.uniform(-.008,.012)
    if k=='thưa':
        put(pno(b+12),t,.5,-.1); put(pno(v[2]+12),t+2*e,.26,.25); put(pno(v[1]+12),t+5*e,.22,.3)
    elif k=='rải':
        g=.5 if t<37 else .44
        put(gtr(b if b>=45 else b+12,4),t+h(),g*1.05,-.15)
        for j,p in enumerate([0,1,2,3,2,1,2]): put(gtr(v[p]),t+(j+1)*e+h(),g*(.62+.12*(j==2)),.12+.08*p)
        for n in v[:3]: put(strg(n,d),t-.4,.07,(n%3-1)*.5)
    elif k=='nhẹ':
        put(gtr(b if b>=45 else b+12,4),t,.5,-.15)
        for j,p in enumerate([1,2,3]): put(gtr(v[p]),t+(j*2+2)*e*(1 if d>2 else .9)+h(),.36,.2)
        for n in v[:3]: put(strg(n,d),t-.3,.07,(n%3-1)*.5)
    elif k=='đầy':
        put(gtr(b if b>=45 else b+12,4),t,.55,-.15); put(pno(b),t,.5,0)
        for j,p in enumerate([0,1,2,3,2,3,2]): put(gtr(v[p]),t+(j+1)*e+h(),.4,.12+.08*p)
        for n in [b+12]+v+[v[1]+12]: put(strg(n,d,1.1),t-.3,.12,(n%4-1.5)*.45)
    else:
        put(pno(38,5),t,.55); put(pno(50,5),t,.3)
        for j,n in enumerate([57,62,66,69,74]): put(gtr(n,4),t+j*.11,.42,.1*j-.2)
        for n in [50,57,62,66]: put(strg(n,1.2,.8,2.4),t-.2,.09,(n%3-1)*.4)
# giai điệu piano nỉ: chỉ ở khoảng lặng giữa các câu
for t,n,g in [(13.0,74,.3),(13.5,78,.34),(18.5,81,.3),(18.95,78,.28),(24.0,76,.3),(24.45,74,.28),(27.6,73,.26),(28.0,74,.26),(31.3,78,.3),(31.75,76,.28),
 (36.8,74,.34),(37.35,71,.3),(42.5,78,.28),(42.95,76,.26),(47.9,74,.26),(53.2,76,.3),(53.7,78,.36),(58.7,81,.4),(59.2,78,.34),(62.7,76,.3),(63.2,74,.38),(64.0,78,.3)]: put(pno(n),t,g,.2)
# vang
n=int(SR*2.2); ir=np.stack([rng.standard_normal(n) for _ in 'LR'])*np.exp(-np.arange(n)/SR*3.1); ir=np.array([sosfilt(butter(2,[250/(SR/2),3800/(SR/2)],'band',output='sos'),c) for c in ir]); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
wet=[fftconvolve(x,i)[:len(x)] for x,i in ((L,ir[0]),(R,ir[1]))]
M=np.stack([L+.24*wet[0],R+.24*wet[1]])[:,:N]; tt=np.arange(N)/SR
M*=np.minimum(1,tt/.05)*np.clip((DUR-tt)/1.6,0,1); M/=np.abs(M).max()/.8
w=wave.open('audio/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M.T*32767).astype('<i2').tobytes()); w.close()
print('ok',[round(float(np.sqrt((M[:,int(a*SR):int((a+5)*SR)]**2).mean())),3) for a in range(0,65,5)])
