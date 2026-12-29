# Ghep 180 khung + nhac thanh phim, do do muot. python ghep.py <thu_muc> <nhac.wav> <phim.mp4> [buoc]
import cv2,sys,numpy as np,subprocess
import os;d,au,o=sys.argv[1:4];THU='g' if os.path.isdir(d+'/g') and len(os.listdir(d+'/g'))==180 else 'f';K=int(sys.argv[4]) if len(sys.argv)>4 else 1;W,H=720,1280;fs=list(range(0,180,K))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(30/K),'-i','-','-i',au,'-vf','scale=out_color_matrix=bt709:out_range=tv,noise=alls=2:allf=t','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-ar','48000','-b:a','192k','-t','6','-movflags','+faststart',o],stdin=subprocess.PIPE)
y,x=np.mgrid[-1:1:H*1j,-1:1:W*1j].astype(np.float32);v=(1-.22*np.clip((x*x*.6+y*y*.8)-.35,0,1))[...,None];D=[];l=None
for i in fs:
    im=cv2.imread(f'{d}/{THU}/{i:04d}.png',-1)[...,:3].astype(np.float32)/65535;s=cv2.resize(np.clip(im-.78,0,1),(W//4,H//4),interpolation=3)
    b=cv2.GaussianBlur(s,(0,0),4)*.3+cv2.GaussianBlur(s,(0,0),14)*.35;im=np.clip((im+cv2.resize(b,(W,H))*(1-im))*v,0,1)
    p.stdin.write((im*255+.5).astype(np.uint8).tobytes());g=cv2.resize(im,(W//4,H//4),interpolation=3)
    if l is not None:D.append(float(np.abs(g-l).mean()*255))
    l=g
p.stdin.close();p.wait();D=np.array(D);j=np.abs(np.diff(D))/D[1:]
print('chenh giua khung: min %.2f max %.2f; nhay lon nhat %.0f%% tai %d'%(D.min(),D.max(),j.max()*100,j.argmax()));print(D.round(2)[::6])
