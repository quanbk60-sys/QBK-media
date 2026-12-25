import json,numpy as np,soundfile as sf,subprocess
al=json.load(open('/home/user/work/align2.json')); P='/home/user/qbk-media/projects/hanh-trinh-cuu-nuoc/'
x,sr=sf.read('/home/user/work/voice.wav')
subprocess.run('ffmpeg -v error -y -i congo2.wav -af "atempo=1.2,silenceremove=start_periods=1:start_threshold=-42dB" -ar 48000 -ac 1 congo.wav',shell=True)
c,_=sf.read('congo.wav'); e=np.where(np.abs(c)>.01)[0][-1]; c=c[:e+int(.08*sr)]
v=x[int(30.54*sr):int(33.5*sr)]; c*=np.sqrt((v**2).mean())/np.sqrt((c**2).mean())
al[16][2]='Tàu ghé Congo, ghé đảo Réunion.'
extra={1:.9,3:.5,9:.5,11:.6,16:.5,17:.6,19:.5,21:.4,25:.5,27:.5,29:1.0,31:.6,36:.9,38:.4,40:.4,42:.5,44:.5,46:.5,48:.6,50:.7,52:.7,54:.7,56:.7,58:.5,60:.6,62:1.4,64:1.0,65:.3}
# kéo dài khoảng nghỉ ở các chặng bay xa để máy quay đi chậm lại
add={3:.2,9:.4,11:.6,15:1.0,17:.8,19:1.0,21:.5,23:.3,33:.3,36:.3,40:.3,44:.4,48:.6,50:.4,52:.8,56:.8,58:.5,60:.8,62:.9}; To=.35; warp=[[0,0]]
out=np.zeros(int(190*sr)); T=.35; cues=[]; prev=None
for i,(a,b,t) in enumerate(al):
    if prev is not None:
        g=(a-prev)+(extra.get(i-1,.25) if al[i-1][2][-1] in '.!”?' else 0)
        if i-1 in add: warp.append([round(To,3),round(T,3)]); warp.append([round(To+g,3),round(T+g+add[i-1],3)])
        To+=g; T+=g+add.get(i-1,0)
    a0=max(0,a-.04); seg=c.copy() if i==16 else x[int(a0*sr):int((b+.09)*sr)].copy()
    f=int(.012*sr); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
    s=int((T-(a-a0))*sr); out[s:s+len(seg)]+=seg
    d=len(c)/sr if i==16 else b-a; cues.append({'s':round(T,2),'e':round(T+d,2),'t':t}); T+=d; To+=d; prev=b
warp.append([round(To+20,3),round(T+20,3)]); DUR=round(T+3.2,1); out=out[:int(DUR*sr)]; sf.write(P+'audio/narration.wav',out,sr); json.dump({'dur':DUR,'warp':warp,'cues':cues},open(P+'lemo/cues.json','w'),ensure_ascii=False,indent=0)
json.dump([{'start':c['s'],'end':c['e'],'text':c['t']} for c in cues],open(P+'captions-audio.json','w'),ensure_ascii=False,indent=0)
print(DUR); print('\n'.join(f"{i} {c['s']} {c['e']} {c['t'][:26]}" for i,c in enumerate(cues)))
