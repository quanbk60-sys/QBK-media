# Nhac 6 giay tu tong hop, chi am co cao do, khong tieng nhieu. python nhac.py ra.wav
import numpy as np,sys,wave
R=48000;T=6.0;n=int(R*T);L=np.zeros((n+R*3,2))
f=lambda m:440*2**((m-69)/12)
def dat(t,x,p=0,g=1):
    i=int(t*R);L[i:i+len(x)]+=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g
def go(m,d=.9):   # marimba
    t=np.arange(int(R*d))/R;w=2*np.pi*f(m)*t;return (np.sin(w)*np.exp(-t*6)+.35*np.sin(3.93*w)*np.exp(-t*16)+.12*np.sin(9.2*w)*np.exp(-t*40))*np.minimum(t/.003,1)
def day(m,d=.6):  # gay dan
    t=np.arange(int(R*d))/R;return sum(np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*(4+2.2*k))/k for k in range(1,8))*np.minimum(t/.002,1)*np.minimum((d-t)/.05,1)
def bas(m,d=.42):
    t=np.arange(int(R*d))/R;w=2*np.pi*f(m)*t;return np.tanh(1.6*(np.sin(w)+.3*np.sin(2*w)))*np.minimum(t/.006,1)*np.minimum((d-t)/.08,1)*np.exp(-t*2)
def trong():
    t=np.arange(int(R*.3))/R;return np.sin(2*np.pi*(48*t+75*(1-np.exp(-t*32))/32))*np.exp(-t*11)*np.minimum(t/.002,1)
def dem(ms,d):
    t=np.arange(int(R*d))/R;e=np.minimum(t/.25,1)*np.minimum((d-t)/.3,1);return sum(np.sin(2*np.pi*f(m)*t*(1+q))+.3*np.sin(4*np.pi*f(m)*t*(1-q)) for m in ms for q in(-.0012,.0012))*e
B=.5;hoa=[(45,(57,60,64,67)),(41,(57,60,65,69)),(48,(55,60,64,67))];gd=[76,79,81,84,81,79,81,None, 77,81,84,88,86,84,81,None, 79,84,88,91]
for b in range(3):
    r,ch=hoa[b];t0=b*2.0;dat(t0,dem(ch,2.25),0,.028)
    for i in range(4):
        if b==2 and i==3:continue
        dat(t0+i*B,trong(),0,.6)
        for q,(o,v) in enumerate(((0,1),(.375,.7))):dat(t0+i*B+o*B,bas(r-12+12+(7 if i==3 and q else 0),.24),0,.24*v)
        for m in ch[1:]:dat(t0+(i+.5)*B,day(m+12,.35),.35,.06)
for i,m in enumerate(gd):
    if m:dat(i*.25+(.012 if i%2 else 0),go(m),-.3+.6*(i%2),.2*(1 if i%2==0 else .8))
for m in(60,67,72,76,84):dat(5.0,go(m,1.),0,.13);dat(5.0,day(m,1.),0,.06)
dat(5.0,trong(),0,.6)
for d,g in((.19,.22),(.31,.15),(.47,.1)):k=int(d*R);L[k:]+=L[:-k][:,::-1]*g*.6
L=L[:n];e=np.ones(n);k=int(.45*R);e[-k:]=np.cos(np.linspace(0,np.pi/2,k))**1.5;L*=e[:,None];L=np.tanh(L/np.abs(L).max()*1.3);L*=.8/np.abs(L).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((L*32767).astype('<i2').tobytes());w.close()
