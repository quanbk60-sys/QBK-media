import base64,json,urllib.request,subprocess
subprocess.run('ffmpeg -v error -y -i voice.wav -b:a 64k voice.mp3',shell=True)
L=[l.strip() for l in open('/home/user/qbk-media/projects/hanh-trinh-cuu-nuoc/captions-phrases.txt')]
p='Audio tiếng Việt. Cho biết thời điểm bắt đầu và kết thúc (giây, 2 chữ số thập phân, tính từ đầu tệp) khi từng cụm sau được đọc. Trả về JSON mảng [{"i":số,"s":giây,"e":giây}], đủ mọi cụm.\n'+'\n'.join(f'{i}: {l}' for i,l in enumerate(L))
for m in ('gemini-3.8-flash','gemini-3.5-flash','gemini-2.5-flash'):
    try:
        b={"contents":[{"parts":[{"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open('voice.mp3','rb').read()).decode()}},{"text":p}]}],"generationConfig":{"responseMimeType":"application/json","temperature":0}}
        r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps(b).encode(),{'Content-Type':'application/json','x-goog-api-key':'x'}),timeout=100))
        j=json.loads(r['candidates'][0]['content']['parts'][-1]['text']); json.dump(j,open('asr.json','w')); print(m,len(j)); break
    except Exception as e: print(m,e, getattr(e,'read',lambda:b'')()[:200])
