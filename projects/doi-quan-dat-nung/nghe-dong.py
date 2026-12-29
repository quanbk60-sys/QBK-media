"""Cắt tiếng đúng khoảng từng dòng phụ đề, cho Gemini chép lại (không đưa kịch bản) để soát dòng nào lệch. nghe-dong.py [số dòng...]"""
import sys,json,base64,urllib.request,subprocess,re,difflib
from concurrent.futures import ThreadPoolExecutor
C=json.load(open('captions-audio.json')); n=lambda s:re.sub(r'[^\w ]','',s.lower()).replace('ngàn','nghìn')
def f(i):
    c=C[i]; a=subprocess.run(['ffmpeg','-v','error','-ss',str(c['start']),'-t',str(c['end']-c['start']),'-i','audio/narration.wav','-af','apad=pad_dur=0.3','-ac','1','-ar','16000','-f','wav','-'],capture_output=True).stdout
    b={"contents":[{"parts":[{"inlineData":{"mimeType":"audio/wav","data":base64.b64encode(a).decode()}},{"text":"Chép đúng những chữ tiếng Việt nghe được trong đoạn ngắn này, chỉ trả về lời, số viết bằng chữ. Không đoán thêm."}]}]}
    for k in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',json.dumps(b).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-injected'}),timeout=40))['candidates'][0]['content']['parts'][-1]['text'].strip()
        except Exception as e: r='LỖI '+str(e)
    return r
I=[int(x) for x in sys.argv[1:]] or range(len(C))
for i,r in zip(I,ThreadPoolExecutor(8).map(f,I)):
    if n(r)!=n(C[i]['text']): print(i,C[i]['start'],C[i]['end'],'|',C[i]['text'],'|',r)
