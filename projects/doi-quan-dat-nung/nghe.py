"""Nghe lại bằng Gemini (chỉ chép lời, không đưa kịch bản). nghe.py a.wav"""
import sys,json,base64,urllib.request,subprocess
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-vn','-ac','1','-ar','16000','-b:a','48k','/tmp/n.mp3'],check=True)
b={"contents":[{"parts":[{"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open('/tmp/n.mp3','rb').read()).decode()}},{"text":"Chép lại nguyên văn từng chữ lời tiếng Việt trong đoạn tiếng này, mỗi câu một dòng, kèm mốc giây bắt đầu. Số viết bằng chữ đúng như nghe. Chỗ nào đọc sai, nuốt chữ hoặc nghe không rõ thì ghi [?] cạnh chữ đó. Không tự sửa."}]}]}
for m in ('gemini-3.8-flash','gemini-flash-latest'):
    try:
        r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps(b).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-injected'}),timeout=100)); print(m); print(r['candidates'][0]['content']['parts'][-1]['text']); break
    except urllib.error.HTTPError as e: print(m,e.code,e.read()[:200])
