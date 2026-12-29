import subprocess,sys,numpy as np
w,h=135,240; b=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout; a=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(float); d=np.abs(np.diff(a,axis=0)).mean((1,2)); m=np.array([np.median(d[max(0,i-8):i+9]) for i in range(len(d))])
print('nhảy:',[(round((i+1)/30,2),round(d[i],1),round(m[i],1)) for i in np.where(d>m*2.2+.6)[0]]); print('đứng hình:',(d<.02).sum())
