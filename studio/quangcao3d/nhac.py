"""Âm thanh: giọng đọc + nhạc tự soạn (không bản quyền) + tiếng chạm nhẹ khớp với hình. Không dùng tiếng nhiễu sột soạt chói."""
import os,sys,subprocess,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;HERE=os.path.dirname(os.path.abspath(__file__))
F=lambda m:440*2**((m-69)/12)
rms=lambda x:float(np.sqrt((x**2).mean()))
def doc_wav(f):
    """đọc mọi định dạng qua ffmpeg, về 48 kHz một kênh"""
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    if r.returncode:raise SystemExit('không đọc được âm thanh '+f+': '+r.stderr.decode()[-200:])
    return np.frombuffer(r.stdout,'f4').astype(float)
def add(b,t,x,v,pan=0.):
    i=int(t*SR);n=min(len(x),len(b)-i);b[i:i+n,0]+=x[:n]*v*np.cos((pan+1)*np.pi/4)*1.414;b[i:i+n,1]+=x[:n]*v*np.sin((pan+1)*np.pi/4)*1.414
def env(n,a,tau):t=np.arange(n)/SR;return np.minimum(t/a,1)*np.exp(-t/tau)
def box(m,d=1.6):
    n=int(d*SR);t=np.arange(n)/SR;f=F(m);y=0
    for k,a,tau in((1,1,.55),(2,.42,.34),(3,.10,.2),(5.4,.09,.07)):
        if f*k<11000:y=y+a*np.sin(2*np.pi*f*k*t)*np.exp(-t/tau)
    y*=np.minimum(t/.003,1);y*=np.minimum((d-t)/.1,1);return y
def pad(ms,d):
    n=int(d*SR);t=np.arange(n)/SR;L=np.zeros((n,2))
    for m in ms:
        for c,s in((0,-.05),(1,.06)):
            for h,a in((1,1),(2,.28),(3,.10)):L[:,c]+=a*np.sin(2*np.pi*F(m+s)*h*t+m*c)
    e=np.minimum(t/.35,1)*np.minimum((d-t)/.45,1);return L*np.clip(e,0,1)[:,None]
def bass(m,d):
    n=int(d*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*F(m)*t)+.35*np.sin(4*np.pi*F(m)*t)+.12*np.sin(6*np.pi*F(m)*t);return y*np.minimum(t/.012,1)*np.exp(-t/.55)*np.minimum((d-t)/.06,1)
def kick():n=int(.35*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(48*t+ (110-48)*.035*(1-np.exp(-t/.035))))*np.exp(-t/.11)*np.minimum(t/.002,1)
def snap():
    n=int(.18*SR);y=np.random.default_rng(4).normal(0,1,n);b,a=sg.butter(2,[900/(SR/2),2600/(SR/2)],'band');return sg.lfilter(b,a,y)*env(n,.002,.028)*2.2
def thump(v=1.):n=int(.6*SR);t=np.arange(n)/SR;return v*np.sin(2*np.pi*(42*t+3.*(1-np.exp(-t/.05))))*np.exp(-t/.16)*np.minimum(t/.003,1)
def snow(d,fc):
    n=int(d*SR);y=np.random.default_rng(6).normal(0,1,n);b,a=sg.butter(3,fc/(SR/2));y=sg.lfilter(b,a,y);b,a=sg.butter(1,120/(SR/2),'high');return sg.lfilter(b,a,y)*env(n,.012,d/5)
# "Jingle Bells" (J. Pierpont, 1857, hết bản quyền), tự hòa âm, giọng Sol trưởng. (phách, nốt, độ dài)
mel=[(0,71,1),(1,71,1),(2,71,2),(4,71,1),(5,71,1),(6,71,2),(8,71,1),(9,74,1),(10,67,1.5),(11.5,69,.5),(12,71,4),(16,72,1),(17,72,1),(18,72,1.5),(19.5,72,.5),(20,72,1),(21,71,1),(22,71,1.5),(23.5,71,.5),(24,74,1),(25,74,1),(26,72,1),(27,69,1),(28,67,4)]
ch=[('G',(55,59,62,67),43),('G',(55,59,62,67),43),('G',(55,59,62,67),43),('Em',(52,59,64,67),40),('C',(52,60,64,67),48),('G',(55,59,62,67),43),('D',(54,57,62,66),38),('G',(55,59,62,67),43)]
def jingle(dur):
    """8 ô nhịp (32 phách) co giãn cho khớp độ dài phim; phim dài thì chơi lại"""
    n=max(1,round(dur/16.8));BT=dur*(16/16.8)/(32*n);mx=np.zeros((int(SR*(dur+4)),2));g=np.random.default_rng(4)
    for v in range(n):
        o=v*32*BT;cuoi=v==n-1
        for b,m,d in mel:
            h=o+b*BT+(g.uniform(-.004,.004) if b else 0);add(mx,h,box(m+12),.17,.12);add(mx,h,box(m),.06,-.15)
        for k,(nm,ms,bs) in enumerate(ch):
            t0=o+k*4*BT;p=pad(ms,4*BT+.45);i=int(t0*SR);mx[i:i+len(p)]+=p*.026;add(mx,t0,bass(bs,1.),.20)
            if k==7 and cuoi:continue
            add(mx,t0+2*BT,bass(bs,.9),.15)
            for s in range(8):add(mx,t0+s*BT/2,box([ms[0],ms[2],ms[1],ms[3]][s%4]+12,.7),.030,(-.5,.5)[s%2])
            for s in(0,2):add(mx,t0+s*BT,kick(),.24)
            for s in(1,3):add(mx,t0+s*BT,snap(),.085,.1)
    e=n*32*BT
    for j,m in enumerate((79,83,86,91)):add(mx,e-4*BT+j*.09,box(m,2.6),.09,(-.4,.4)[j%2])
    for j,m in enumerate((67,74,79,83,91)):add(mx,e+j*.05,box(m,1.6),.08,(-.4,.4)[j%2])
    return mx
def nhac(kieu,dur):
    if kieu=='none':return np.zeros((int(SR*(dur+4)),2))
    if kieu=='jingle':return jingle(dur)
    if os.path.exists(kieu):x=doc_wav(kieu);x=np.c_[x,x]
    else:
        f=os.path.join('/tmp',f'nhac-{os.getpid()}.wav');subprocess.run([sys.executable,os.path.join(HERE,'../tools/music.py'),f,'--dur',str(dur),'--mood',kieu,'--bpm','96'],check=True,stdout=subprocess.DEVNULL);x=doc_wav(f);x=np.c_[x,x]*2;os.remove(f)
    y=np.zeros((int(SR*(dur+4)),2));n=min(len(x),int(SR*dur));y[:n]=x[:n];return y
def tieng(P,tuyet):
    """tiếng khớp hình: chạm sàn, nhãn giảm giá, số chạy, nút"""
    fx=np.zeros((int(SR*(P['dur']+4)),2))
    for c in P['canh']:
        m=c['moc'];g=P.get('gia') or {}
        if c['kieu']=='mo-dau':
            a=c['a'];add(fx,a,thump(),.30);add(fx,a+1.,thump(),.34)
            if tuyet:add(fx,a,snow(1.2,900),.30);add(fx,a+1.,snow(.9,800),.26)
        elif c['kieu']=='gia':
            if g.get('giam'):add(fx,m['nhan']+.04,thump(),.22);add(fx,m['nhan']+.04,box(86,.5),.07)
            for j,n in enumerate((74,79,83,86,91)):add(fx,m['moi']+.25+j*.055,box(n,1.8),.12,(-.35,.35)[j%2])
        elif c['kieu']=='ket' and (c.get('nut') or P.get('nut')):add(fx,m['nut']+.03,box(83,.5),.10);add(fx,m['nut']+.11,box(91,.9),.09)
    return fx
def tron(P,CD,ra):
    """P['am'] = {"giong": tệp, "tu": giây bắt đầu, "nhac": "auto"|"none"|kiểu|tệp} hoặc {"san": tệp đã trộn xong}"""
    A=P.get('am') or {};D=P['_dir'];N=int(SR*P['dur'])
    if A.get('san'):return os.path.join(D,A['san'])
    k=A.get('nhac','auto');k=CD['nhac'] if k=='auto' else k
    if k not in('none','jingle','bright','warm','chill','cinematic'):k=os.path.join(D,k)
    if not(k in('none','jingle','bright','warm','chill','cinematic') or os.path.exists(k)):raise SystemExit('không có nhạc '+k)
    mx=nhac(k,P['dur']);fx=tieng(P,CD['tung']) if A.get('tieng',True) else np.zeros_like(mx)
    g=np.random.default_rng(8);ir=g.normal(0,1,(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR/.32)[:,None];b,a=sg.butter(2,[250/(SR/2),5200/(SR/2)],'band');ir=sg.lfilter(b,a,ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
    rv=lambda x,w:x+w*np.stack([sg.fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
    mx=rv(mx,.32)[:N];fx=rv(fx,.25)[:N];mx*=.0345/max(rms(mx),1e-9)/.62 if k!='none' else 0;v=np.zeros(N)
    if A.get('giong'):
        x=doc_wav(os.path.join(D,A['giong']));o=int(A.get('tu',0)*SR)
        if o+len(x)>N+.05*SR:raise SystemExit(f'giọng đọc dài tới giây {(o+len(x))/SR:.2f}, phim chỉ {P["dur"]:.2f} giây: kéo dài cảnh cuối')
        x=x[:N-o];v[o:o+len(x)]=x;v=sg.sosfiltfilt(sg.butter(2,90,'high',fs=SR,output='sos'),v)
    e=np.sqrt(sg.fftconvolve(v**2,np.ones(1200)/1200,'same').clip(0));op=(e>.1*e.max()).astype(float) if v.any() else np.zeros(N);op=maximum_filter1d(op,int(.16*SR))
    if v.any():v*=.115/rms(v[op>.5])
    duck=1-.42*uniform_filter1d(op,int(.30*SR));m=mx*(1. if v.any() else 2.4);y=v[:,None]+m*duck[:,None]+fx*(.62+.38*duck[:,None])*.55
    y*=np.minimum(1,(N-np.arange(N))/(.35*SR))[:,None];y/=max(1,np.abs(y).max())
    if v.any() and k!='none':print(f'  giọng to hơn nhạc {20*np.log10(rms(v[op>.5])/rms((m*duck[:,None])[op>.5])):.1f} dB')
    wf.write('/tmp/tron-tho.wav',SR,(y*32000).astype(np.int16))
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/tron-tho.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),ra],check=True);return ra
