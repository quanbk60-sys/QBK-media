"""Hòa âm Đi nhờ: mưa trầm mềm, tiếng ù dâng từ cảnh 4 rồi tắt phụt; không giai điệu, không tiếng xì."""
import json,os,sys,numpy as np,soundfile as sf; from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T=json.load(open(D+'/dung/timeline.json')); Q=T['cues']; SR=48000; N=int(T['dur']*SR); tt=np.arange(N)/SR; rng=np.random.default_rng(4)
q=lambda k:Q[k]['t']; e=lambda k:Q[k]['t']+Q[k]['d']
def F(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x,axis=0)
def cur(K): return np.interp(tt,[a for a,_ in K],[b for _,b in K])
vo=np.zeros((N,2)); nen=np.zeros((N,2)); wet=np.zeros((N,2))
def add(b,x,at,g=1,p=0):
    i=int(at*SR); x=x[:max(0,N-i)]; a=(p+1)*np.pi/4; b[i:i+len(x),0]+=x*g*np.cos(a)*1.414; b[i:i+len(x),1]+=x*g*np.sin(a)*1.414
def load(f):
    x,sr=sf.read(f); return resample_poly(x,SR,sr)
def lv(x): m=np.abs(x)>.02; return x*(.12/np.sqrt((x[m]**2).mean()))
# một hệ số chung cho mỗi vai (giữ nguyên to nhỏ trong lượt)
G={}
for c,ids in (('KE',[k for k in Q if Q[k]['who'] in('KE','LAN')]),('BE',[k for k in Q if Q[k]['who']=='BE']),('ME',['7c'])):
    x=np.concatenate([load(f'{D}/audio/cut/{k}.wav') for k in ids]); m=np.abs(x)>.02; G[c]=.12/np.sqrt((x[m]**2).mean())
G['LAN']=G['KE']; PAN={'KE':0,'LAN':.06,'BE':-.12,'ME':.18}; V={'5h':1.5,'7e':1.05,'5e':1,'5f':1}
for k,v in Q.items():
    x=F(load(f'{D}/audio/cut/{k}.wav'),75,'high')*G[v['who']]*V.get(k,1); p=PAN[v['who']]
    if k=='5h': p=-.45; x=x+.25*F(F(x,320,'low'),90,'high')
    add(vo,x,v['t']-v['pre'],1,p); add(wet,x,v['t']-v['pre'],{'KE':.03,'LAN':.06,'BE':.07,'ME':.12}[v['who']],p)
c=load(D+'/audio/thu/cuoi_c.wav'); add(vo,F(c,90,'high')*.055/np.sqrt((c[np.abs(c)>.02]**2).mean()),e('7c')+2.0,1,-.4)
# mưa: nhiễu nâu lọc trầm, không dải xì
def slow(hz,s): r=np.random.default_rng(s); m=int(T['dur']*hz)+4; return np.interp(tt*hz,np.arange(m),r.random(m))
R=F(F(rng.standard_normal((N,2)),520,'low',2),110,'high',1); R=F(R,900,'low',2); R/=R.std(); R2=F(F(rng.standard_normal((N,2)),1300,'low',2),500,'high',2); R2=F(R2,1700,'low',2); R2/=R2.std()
lev=cur([(0,.0),(.25,1),(e('5h')+.1,1),(e('5h')+.5,.7),(q('6a')-.2,.75),(q('6a')+.4,1.1),(q('6c')-.4,1.05),(q('6c'),.8),(q('7a')-.9,.85),(q('7a')-.6,1),(e('7c')+.1,.9),(e('7c')+.6,.5),(q('7d'),.6),(T['dur'],.6)])
nen+=(.0125*R*(.85+.3*slow(.5,1))[:,None]+.0022*R2*(.7+.6*slow(.8,2))[:,None])*lev[:,None]
def drop(f,v): t=np.arange(int(.22*SR))/SR; return v*np.sin(2*np.pi*np.cumsum(f*(1+.5*(1-np.exp(-t*34))))/SR)*np.exp(-t*24)*np.minimum(1,t/.003)
for _ in range(int(T['dur']*15)): a=rng.uniform(.2,T['off']-.3); add(nen,drop(rng.uniform(260,720),1),a,.0042*rng.uniform(.2,1)*np.interp(a,tt[::4800],lev[::4800]),rng.uniform(-.8,.8))
# tiếng ù: vài sóng sin trầm lệch nhau, dâng dần từ cảnh 4
h=sum(g*np.sin(2*np.pi*f*tt+p+.6*np.sin(2*np.pi*.07*k*tt)) for k,(f,g,p) in enumerate([(54,1,0),(81.3,.55,1),(108.7,.4,2),(163,.16,.5),(217.6,.07,3)],1)); H=cur([(q('4a')-.3,0),(q('4c'),.12),(q('5a'),.25),(q('5h'),.5),(q('6a'),.55),(q('6c'),.6),(q('7a')-.6,.5),(q('7a')+1,.3),(q('7c'),.45),(e('7c')+2,.62),(q('7e'),.95),(T['off'],1)])
nen+=(.021*H*h*(.9+.1*np.sin(2*np.pi*.31*tt)))[:,None]
# tiếng nhỏ có cao độ: líp xe, chân kéo lê, công tắc
def tick(f,v): t=np.arange(int(.05*SR))/SR; return v*(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.6*t))*np.exp(-t*120)*np.minimum(1,t/.0006)
def dap(a,b,p0,p1,v):
    t=a
    while t<b: add(nen,tick(880*rng.uniform(.97,1.03),1),t,v,.1); t+=np.interp(t,[a,b],[p0,p1])
dap(q('1c')-.1,q('1e')-.3,.21,.21,.010); dap(q('3a')-1,q('4b'),.21,.3,.012); dap(q('4b'),q('5a')-.4,.34,.5,.013); dap(q('5a')-.4,q('6a')-.4,.52,.52,.009); dap(q('6a')-.3,q('6c')-.3,.3,.16,.014); dap(q('7a')-.85,q('7a')+1.2,.16,.6,.012)
dr=F(F(rng.standard_normal(N),300,'low',2),90,'high',2); dr/=dr.std(); add(nen,dr*cur([(q('4b')+1.8,0),(q('4c')+.6,1),(q('5a')-.6,.9),(q('5a'),.35),(q('6a'),.4),(q('6c')-.4,.4),(q('6c')-.3,0)])*(.6+.6*slow(2.2,7)),0,.016,-.3)
add(nen,tick(1900,1),T['off']-.012,.10,.2)
ir=rng.standard_normal((int(.9*SR),2))*np.exp(-np.arange(int(.9*SR))/SR*6.5)[:,None]; ir=F(ir,2600,'low'); ir/=np.sqrt((ir**2).sum(0)); W=np.stack([fftconvolve(wet[:,i],ir[:,i])[:N] for i in(0,1)],1)
k=int(T['off']*SR); cut=np.ones(N); cut[k:k+240]=np.linspace(1,0,240); cut[k+240:]=0; ck=np.ones(N); ck[k+int(.05*SR):]=0
nen=nen*cut[:,None]; add(nen,tick(1900,1),T['off'],.09,.2); y=vo+W*cut[:,None]+nen; pk=np.abs(y).max(); sf.write(D+'/audio/mix.wav',y/pk*.8,SR,subtype='PCM_24')
o=[]
for i,v in Q.items(): a,b=int(v['t']*SR),int((v['t']+v['d'])*SR); o.append((round(10*np.log10((vo[a:b]**2).mean()/(nen[a:b]**2).mean()),1),i))
print('hơn nền thấp nhất',sorted(o)[:5])
