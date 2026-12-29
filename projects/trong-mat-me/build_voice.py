# Chèn khoảng lặng giữa 13 câu, tạo audio/voice.wav + captions-audio.json (mốc giờ phim)
import json,re,subprocess,wave
import numpy as np
src='audio/narration.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-ar','48000','-ac','1','-c:a','pcm_s16le','/tmp/n48.wav'],check=True)
w=wave.open('/tmp/n48.wav');sr=48000;x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)
log=subprocess.run(['ffmpeg','-v','info','-i',src,'-af','silencedetect=noise=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
sil=list(zip([float(v) for v in re.findall(r'silence_start: ([0-9.]+)',log)],[float(v) for v in re.findall(r'silence_end: ([0-9.]+)',log)]))
ends=[4.22,6.42,12.04,16.84,21.81,24.34,27.73,32.66,37.26,41.82,46.53,51.27]   # hết khoảng lặng sau câu 1..12
extra=[.3,.2,.7,.5,.9,.5,.5,1.0,.7,.9,.7,.9]; LEAD,TAIL=.9,3.2
cuts=[]
for e in ends:
    a,b=min(sil,key=lambda s:abs(s[1]-e)); assert abs(b-e)<.1,(e,a,b); cuts.append((a+b)/2)
out=[np.zeros(int(LEAD*sr),np.int16)];p=0
for c,g in zip(cuts,extra):
    out+= [x[int(p*sr):int(c*sr)],np.zeros(int(g*sr),np.int16)];p=c
out+=[x[int(p*sr):],np.zeros(int(TAIL*sr),np.int16)]
y=np.concatenate(out)
o=wave.open('audio/voice.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(y.tobytes());o.close()
f=lambda t:round(t+LEAD+sum(g for c,g in zip(cuts,extra) if t>c),2)
caps=[]
for i,c in enumerate(json.load(open('captions-raw.json'))):
    a,b=c['start'],c['end']
    for s,e in sil:
        if s-.06<=a<e: a=e
        if s<b<=e+.06: b=s
    caps.append({'start':f(a),'end':f(b),'text':c['text'],'line':1+sum(a>c2 for c2 in cuts)})
json.dump(caps,open('captions-audio.json','w'),ensure_ascii=False,indent=1)
print(len(y)/sr); [print(c) for c in caps]
