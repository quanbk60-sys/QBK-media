# đo độ lệch giữa các khung liền nhau của video thật: khung trùng, khung nhảy
import sys,subprocess,numpy as np
f=sys.argv[1]; w,h=180,320
b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(np.float32); d=np.abs(np.diff(a[:,95:235],axis=0)).mean((1,2))
r=d[1:-1]/((d[:-2]+d[2:])/2+.15); print('khung',len(a),'lệch TB %.2f lớn nhất %.2f'%(d.mean(),d.max()),'khung trùng',int((d<.02).sum()),'khung nhảy',[(round((i+1)/30,2),round(float(r[i]),2)) for i in np.where(r>2.2)[0]][:20])
