import sys,numpy as np,soundfile as sf
for f in sys.argv[1:]:
    x,sr=sf.read(f); o=[]
    for i in range(0,len(x)-1024,480):
        y=x[i:i+1024]-x[i:i+1024].mean()
        if y.std()<.02: continue
        r=np.correlate(y,y,'full')[1023:]; a,b=sr//450,sr//110; k=a+r[a:b].argmax()
        if r[k]>.6*r[0]: o.append(sr/k)
    print(f.split('/')[-1],'F0 giữa',round(np.median(o)),'p10-90',np.percentile(o,[10,90]).round())
