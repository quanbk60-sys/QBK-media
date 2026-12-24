#!/usr/bin/env python3
"""Dựng quảng cáo sản phẩm 3D (một kiểu dựng của phong cách quang-cao-25d).

  python3 studio/quangcao3d/dung.py --kiem                                   # máy có đủ đồ chưa (thiếu thì chạy cai-dat.sh)
  python3 studio/quangcao3d/dung.py projects/<slug>/quangcao.json --soat     # tờ khung mẫu, khoảng 1 phút: LUÔN xem trước khi dựng
  python3 studio/quangcao3d/dung.py projects/<slug>/quangcao.json [--fps 60] # bản cuối -> output/final.mp4, output/thumb.jpg

Mã thoát 3: máy không dựng được 3D -> dựng kiểu đèn rọi bằng studio/engine3d và ghi rõ trong report.
"""
import sys,os,subprocess,time,glob,shutil
A=sys.argv[1:];HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
def opt(k,d):return A[A.index(k)+1] if k in A[:-1] else d
def kiem():
    thieu=[]
    for m,p in(('numpy','numpy'),('PIL','pillow'),('cv2','opencv-python-headless'),('scipy','scipy'),('moderngl','moderngl')):
        try:__import__(m)
        except Exception as e:thieu.append(f'{p} ({type(e).__name__})')
    if not thieu:
        try:
            from eng import gl;c=gl()
            if c.version_code<330:thieu.append(f'OpenGL {c.version_code}, cần 330')
        except Exception as e:thieu.append(f'libegl1 ({e})')
    if not shutil.which('ffmpeg'):thieu.append('ffmpeg')
    if thieu:
        print('MÁY CHƯA DỰNG ĐƯỢC 3D, thiếu: '+', '.join(thieu)+'\nChạy: sh studio/quangcao3d/cai-dat.sh rồi thử lại. Vẫn thiếu thì dùng kiểu đèn rọi (studio/engine3d, "style": "quang-cao-25d").',file=sys.stderr);sys.exit(3)
def main():
    if '--kiem' in A:kiem();print('Đủ đồ, dựng được 3D.');return
    f=next((a for a in A if a.endswith('.json')),None)
    if not f:raise SystemExit(__doc__)
    kiem();import cv2,numpy as np
    from phim import Phim,doc
    out=os.path.join(os.path.dirname(os.path.abspath(f)),'output');os.makedirs(out,exist_ok=True)
    if '--phan' in A:                                                     # tiến trình con: vẽ khung k, k+n, k+2n...
        k,n,fps,d=int(opt('--phan',0)),int(opt('--so',3)),int(opt('--fps',60)),opt('--thu-muc','');p=Phim(f,1080,1920)
        for i in range(k,round(p.dur*fps),n):
            g=os.path.join(d,f'{i:05d}.jpg')
            if os.path.exists(g):continue                                 # chạy lại thì làm tiếp chỗ dở
            cv2.imwrite(g+'.tmp.jpg',p.frame(i/fps,10)[...,::-1],[1,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,0x111111]);os.replace(g+'.tmp.jpg',g)
        return
    if '--soat' in A:
        p=Phim(f,540,960);s=opt('--soat','');T=[float(x) for x in s.split(',')] if s[:1] in '0123456789.' and s else []
        if not T:
            for c in p.C:
                a,d=c['a'],c['b']-c['a'];T+=[a+d*q for q in(.12,.36,.62,.86)]
        I=[]
        for t in T:
            im=p.frame(t,8)[...,::-1].copy();cv2.putText(im,f'{t:.2f}s',(8,950),0,.7,(0,255,255),2);I.append(im)
        while len(I)%4:I.append(I[-1]*0)
        g=os.path.join(out,'soat.jpg');cv2.imwrite(g,np.vstack([np.hstack(I[i:i+4]) for i in range(0,len(I),4)]),[1,88]);print(g);return
    P=doc(f);fps=int(opt('--fps',60));N=round(P['dur']*fps);d=os.path.join(out,'.khung-'+str(fps))
    if '--moi' in A or (os.path.isdir(d) and max(os.path.getmtime(x) for x in[f,os.path.join(P['_dir'],P['san_pham']['anh'])]+glob.glob(HERE+'/*.*'))>os.path.getmtime(d)):shutil.rmtree(d,ignore_errors=True)
    os.makedirs(d,exist_ok=True);n=max(1,(os.cpu_count() or 2)-1);t0=time.time();print(f'Dựng {N} khung, {n} tiến trình',flush=True)
    W=[subprocess.Popen([sys.executable,'-B',__file__,f,'--phan',str(k),'--so',str(n),'--fps',str(fps),'--thu-muc',d]) for k in range(n)]
    try:
        while any(w.poll() is None for w in W):
            time.sleep(20);x=len([g for g in os.listdir(d) if len(g)==9]);print(f'  {x}/{N} khung, {time.time()-t0:.0f} giây',flush=True)
            if any(w.poll() for w in W):raise SystemExit('một tiến trình dựng bị lỗi, xem dòng lỗi ở trên; chạy lại lệnh này để làm tiếp')
    finally:
        for w in W:
            if w.poll() is None:w.terminate()
    if any(w.returncode for w in W):raise SystemExit('một tiến trình dựng bị lỗi; chạy lại lệnh này để làm tiếp')
    import nhac;from chu_de import CHU_DE
    am=nhac.tron(P,CHU_DE[P['chu_de']],os.path.join(out,'am.wav'));g=os.path.join(out,'final.mp4')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(fps),'-i',d+'/%05d.jpg','-i',am,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-t',f'{P["dur"]:.3f}','-movflags','+faststart',g],check=True)
    c=next((c for c in P['canh'] if c['kieu']=='gioi-thieu'),P['canh'][0]);tb=float(P.get('bia',c['a']+(c['b']-c['a'])*.62));shutil.copy(os.path.join(d,f'{min(N-1,round(tb*fps)):05d}.jpg'),os.path.join(out,'thumb.jpg'))
    shutil.rmtree(d);print(f'{g} · {P["dur"]:.1f} giây · dựng {time.time()-t0:.0f} giây')
if __name__=='__main__':main()
