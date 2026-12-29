# Tiếng động nhỏ, có cao độ (không nhiễu): tích tắc, đếm ngón, chạm chén, chuông gọi
import numpy as np,wave
SR=48000;N=int(65.53*SR);y=np.zeros((N,2));rng=np.random.default_rng(3)
def tone(f,d,dec,parts=((1,1),),att=.002):
    t=np.arange(int(SR*d))/SR; x=sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*dec*k**.5) for k,a in parts)
    return x*np.minimum(1,t/att)*np.minimum(1,(d-t)/.02)
def put(x,t,g,p=0):
    i=int(t*SR);x=x[:N-i];y[i:i+len(x),0]+=x*g*(1-max(0,p));y[i:i+len(x),1]+=x*g*(1+min(0,p))
for i,t in enumerate([14,15,16,17,18]): put(tone(1250 if i%2 else 1000,.12,55,((1,1),(2.7,.3))),t,.10,.4)
for t,n in zip([19.62,19.97,20.32,20.67,21.02],[74,76,78,81,83]): put(tone(440*2**((n-69)/12),1.6,4,((1,1),(3.01,.18),(5.4,.06))),t,.13,.1)
def chen(t,g,p=0): put(tone(1960,1.0,9,((1,1),(2.32,.5),(3.9,.2))),t,g,p); put(tone(180,.15,30),t,g*1.2,p)
chen(41.45,.11,.1);chen(51.7,.10,0)
put(tone(140,.2,24),12.85,.12,0);put(tone(110,.25,18),29.36,.22,-.2)
for t in (61.3,): put(tone(425,.42,1.2,((1,1),),.03),t,.07,0)
for t0 in (61.8,): 
    for k,n in enumerate([81,85,88]): put(tone(440*2**((n-69)/12),.5,7,((1,1),(2,.25))),t0+k*.13,.10,.2)
w=wave.open('audio/fx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
