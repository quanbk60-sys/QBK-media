#!/usr/bin/env python3
"""Thu từng câu của phim: python3 tools/voice.py [id ...]. Lời lấy nguyên văn từ lines.json; lời dặn giọng tách khỏi lời đọc."""
import base64, json, os, re, sys, urllib.request, urllib.error, wave, time
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def call(model, body):
    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"})
    for k in range(9):
        try: return json.load(urllib.request.urlopen(r, timeout=200))
        except urllib.error.HTTPError as e:
            m = e.read(); q = re.findall(rb'"quotaId": "([^"]+)"|"quotaValue": "([^"]+)"|"retryDelay": "([^"]+)"', m); m = str(q).encode() if q else m[:300]
            if e.code in (429, 500, 503) and k < 8: print("..", model, e.code, m[:260], file=sys.stderr, flush=True); time.sleep(min(60, 12 + 14 * k)); continue
            raise SystemExit(f"{model} HTTP {e.code} {m}")
def say(text, note, voice, out, model='gemini-3.8-flash-tts'):
    p = f"### DIRECTOR'S NOTES (do not read aloud)\n{note}\n\n### TRANSCRIPT (read only this, in Vietnamese)\n{text}" if note else text
    d = call(model, {"contents": [{"role": "user", "parts": [{"text": p}]}], "generationConfig": {"responseModalities": ["AUDIO"],
        "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}})
    raw = base64.b64decode(next(q['inlineData'] for q in d['candidates'][0]['content']['parts'] if 'inlineData' in q)['data'])
    if raw[:4] == b'RIFF': open(out, 'wb').write(raw)
    else:
        with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(raw)
def hear(f, model='gemini-3.8-flash'):
    b = base64.b64encode(open(f, 'rb').read()).decode()
    d = call(model, {"contents": [{"role": "user", "parts": [{"inlineData": {"mimeType": "audio/wav", "data": b}},
        {"text": "Chép lại đúng từng chữ nghe được (tiếng Việt), rồi sau dấu | ghi: giọng miền nào, già hay trẻ, tốc độ, cảm xúc (tối đa 15 từ). Một dòng."}]}]})
    return d['candidates'][0]['content']['parts'][-1].get('text', '').strip()
def dur(f):
    with wave.open(f) as w: return w.getnframes() / w.getframerate()
import re, unicodedata
def norm(s, loose=False):
    w = re.sub(r'[^\w ]', ' ', unicodedata.normalize('NFC', s.lower())).split()
    return [{'tôi': 'tui', 'tía': 'tí', '40': 'bốn mươi'}.get(x, x) for x in w] if loose else w
M, M2 = 'gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'
def vowel(f):
    b = base64.b64encode(open(f, 'rb').read()).decode()
    d = call('gemini-3.8-flash', {"contents": [{"role": "user", "parts": [{"inlineData": {"mimeType": "audio/wav", "data": b}}, {"text": "Nghe thật kỹ nguyên âm. Người nói xưng là 'tui' (vần ui) hay 'tôi' (vần ôi)? Trả lời đúng một chữ cho mỗi lần xuất hiện."}]}]})
    return d['candidates'][0]['content']['parts'][-1].get('text', '').strip().lower()
if __name__ == '__main__':
    L = json.load(open(f'{D}/lines.json', encoding='utf8'))
    a = sys.argv[1:]; m = M2 if '--lite' in a else M; a = [x for x in a if x != '--lite']
    ids = a or [i for i in L['lines'] if not os.path.exists(f'{D}/audio/take/{i}.wav')]
    def one(i):
        l = L['lines'][i]; v = L['voices'][l['who']]; o = f'{D}/audio/take/{i}.wav'; t = l['text']; log = []; tag = l.get('tag', v['tag']); lim = len(norm(t)) * .6 + t.count('…') * 1.4 + t.count('.') * .9 + 3
        for k, p in enumerate([f'[{tag}] {t}', f'[{tag}] ' + t.replace('Tui', 'tui'), f'[slow, quiet, Mekong Delta accent] {t}']):
            tmp = f'{D}/audio/bad/{i}.{k}.wav'; say(p, '', v['voice'], tmp, m); d = dur(tmp); h = hear(tmp)
            ok = norm(h.split('|')[0], 1) == norm(t, 1) and d < lim
            if ok and 'tui' in t.lower() and 'tôi' in vowel(tmp): ok = False; h = 'TÔI ' + h
            if ok: os.replace(tmp, o); return f"OK {i} {d:.2f}s k{k} | {h.split('|')[-1].strip()} {log}"
            log.append(f'{k}:{d:.1f}s {h[:80]}')
        return f"HỎNG {i} {log}"
    def safe(i):
        try: return one(i)
        except BaseException as e: return f'LỖI {i} {str(e)[:200]}'
    with ThreadPoolExecutor(5) as ex:
        for f in [ex.submit(safe, i) for i in ids]: f.add_done_callback(lambda f: print(f.result(), flush=True))
