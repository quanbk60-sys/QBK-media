# Nhạc tự sáng tác (không tiếng nhiễu): đàn gảy trầm, đệm dây, chuông tay; giọng nổi hơn nhạc ~11 dB
import json,numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfiltfilt,fftconvolve
P='/home/user/qbk-media/projects/hanh-trinh-cuu-nuoc/'; sr=48000; J=json.load(open(P+'lemo/cues.json')); D=J['dur']; n=int(D*sr); W=np.array(J['warp'])
new=lambda t:float(np.interp(t,W[:,0],W[:,1])); L=np.zeros((n+sr*8,2)); rng=np.random.default_rng(4)
hz=lambda m:440*2**((m-69)/12)
def add(x,t,g,pan=0):
    i=int(t*sr); 
    if i<0 or i>=n: return
    x=x[:len(L)-i]; L[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2); L[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
def pluck(m,d=2.6):   # đàn gảy cộng hưởng: tổng hợp cộng, không dùng nhiễu
    t=np.arange(int(d*sr))/sr; f=hz(m); x=sum(np.sin(2*np.pi*f*k*(1+.00018*k*k)*t+k)*np.exp(-t*(1.3+.75*k))/k**1.35 for k in range(1,9)); return x*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.1)
def pad(ms,d):
    t=np.arange(int(d*sr))/sr; x=np.zeros_like(t)
    for m in ms:
        for dt in(-.05,.05): 
            f=hz(m+dt); x+=sum(np.sin(2*np.pi*f*k*t+.6*np.sin(2*np.pi*.17*t+m)+k*m)/k**1.9 for k in range(1,6))
    return x*np.sin(np.pi*np.clip(t/3.2,0,.5))*np.sin(np.pi*np.clip((d-t)/3.2,0,.5))
def bell(m,d=4):
    t=np.arange(int(d*sr))/sr; f=hz(m); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,1.2),(2.0,.4,2.2),(3.01,.18,3.6),(5.2,.06,6)))*np.minimum(1,t/.004)
def drum(d=1.1):
    t=np.arange(int(d*sr))/sr; return np.sin(2*np.pi*(52*t+7*(1-np.exp(-t*18))))*np.exp(-t*5)*np.minimum(1,t/.004)
# La thứ ngũ cung -> sáng dần về Đô trưởng ở Quảng Châu, Hồng Kông, Pác Bó
MI=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]; MA=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])]; DK=[(45,[57,60,64]),(40,[55,59,64]),(41,[57,60,65]),(40,[56,59,64])]
beat=60/76; bar=4*beat; k=0; t=0.
while t<D-4:
    o=t; sect=MA if new(107)<=o<new(129.5) or o>=new(142) else DK if new(129.5)<=o<new(133.6) or new(60)<=o<new(72) else MI
    r,c=sect[k%4]; add(pad([x-12 for x in c]+c[1:2],bar+3),t,.030); 
    q=0 if o<4 else 1
    if not(new(129.5)<=o<new(133.6)) and o<D-9:
        pat=[r,c[0],c[1],c[2],c[1]+12,c[2],c[1],c[0]] if k%2==0 else [r,c[1],c[2],c[0]+12,c[2],c[1],c[0],c[1]]
        for i,m in enumerate(pat): add(pluck(m),t+i*beat/2+rng.uniform(-.006,.006),(.105 if i==0 else .062)*(.75+.25*q),(-1)**i*.28)
    add(drum(),t,.16*q); 
    if sect is MA: add(drum(),t+2*beat,.08)
    t+=bar;k+=1
for a,m in[(26.3,81),(34.4,76),(38.4,79),(46.9,81),(51.4,84),(58.7,81),(66.9,84),(73.1,79),(86.7,81),(93.9,76),(98.6,79),(103.8,81),(107.4,84),(110.6,88),(118.3,79),(123.3,81),(126.5,84),(127.6,88),(144.95,88),(150.3,84),(152.5,88),(158.3,91)]: add(bell(m),new(a),.045,.2)
for i in range(8): add(pluck(57+[0,3,5,7,10,12,15,19][i],1.6),new(62.5+i*1.7/8+.1),.10,.1)
ir=np.zeros((int(2.2*sr),2)); 
for j in range(260):   # vang phòng bằng các tiếng dội rời, lọc êm
    i=int(rng.uniform(.012,2.1)*sr); ir[i,rng.integers(2)]+=rng.choice([-1,1])*np.exp(-i/sr*2.6)
s=butter(2,3500,'low',fs=sr,output='sos'); ir=sosfiltfilt(s,ir,axis=0)
wet=np.stack([fftconvolve(L[:,c],ir[:,c])[:len(L)] for c in(0,1)],1); L=(L+wet*.16)[:n]
L=sosfiltfilt(butter(2,[38,9000],'band',fs=sr,output='sos'),L,axis=0)
v,_=sf.read(P+'audio/narration.wav'); v=np.pad(v,(0,max(0,n-len(v))))[:n]; v=sosfiltfilt(butter(2,75,'high',fs=sr,output='sos'),v)
e=np.sqrt(np.maximum(fftconvolve(v**2,np.ones(sr//10)/(sr//10),'same'),0)); on=e>.012; vr=np.sqrt((v[on]**2).mean()); v*=.12/vr
g=fftconvolve(on.astype(float),np.hanning(int(.5*sr))/np.hanning(int(.5*sr)).sum(),'same'); mr=np.sqrt((L**2).mean()); L*=.12/mr*10**(-11/20)*np.sqrt(2)/np.sqrt(2)
L*=(10**((3-5.0*g)/20))[:,None]; f=np.ones(n); m=int(2.2*sr); f[-m:]=np.cos(np.linspace(0,np.pi/2,m))**2; L*=f[:,None]; L[:int(.3*sr)]*=np.linspace(0,1,int(.3*sr))[:,None]
x=L+v[:,None]*.95; x=np.tanh(x*1.1)/1.1; sf.write('/home/user/work/mix.wav',x,sr)
nv=~on; print('giọng RMS',20*np.log10(.12*.95),'nhạc khi có giọng',20*np.log10(np.sqrt((L[on]**2).mean())),'nhạc lúc nghỉ',20*np.log10(np.sqrt((L[nv]**2).mean())))
