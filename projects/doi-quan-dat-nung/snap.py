"""Sau align.py: dòng nào bắt đầu trong khoảng lặng thì dời tới lúc có tiếng (trừ 0,06 s)."""
import json,re,subprocess
L=subprocess.run(['ffmpeg','-i','audio/narration.wav','-af','silencedetect=noise=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
S=list(zip(map(float,re.findall(r'silence_start: ([\d.]+)',L)),map(float,re.findall(r'silence_end: ([\d.]+)',L))))
C=json.load(open('captions-audio.json'))
for c in C[1:]:
    for a,b in S:
        if a-0.05<=c['start']<b-0.06: c['start']=round(b-0.06,2); break
for a,b in zip(C,C[1:]): a['end']=b['start']
json.dump(C,open('captions-audio.json','w'),ensure_ascii=False,indent=1)
