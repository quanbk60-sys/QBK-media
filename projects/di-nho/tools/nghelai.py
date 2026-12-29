"""Máy nghe chép lại, không đưa kịch bản. chep(file) -> chữ; hoi(file, câu hỏi)"""
import base64, os, re, subprocess, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voice import call
# Hai lượt nghe độc lập: hai máy khác nhau, cùng không được đưa kịch bản, không gợi ý chữ nào. Câu "không đổi" chặn máy tự sửa phương ngữ theo cả hai chiều.
Q1 = "Người nói là dân miền Tây Nam Bộ. Chép lại đúng từng chữ nghe được, giữ nguyên từ địa phương theo đúng âm, không đổi sang từ phổ thông, cũng không đổi từ phổ thông thành từ địa phương. Có tiếng nước ngoài hay lời thừa cũng chép. Bỏ qua tiếng động. Chỉ ghi lời chép."
Q2 = Q1; MAY = {1: 'gemini-3.8-flash', 2: 'gemini-3.7-flash'}
def hoi(f, q, model='gemini-3.8-flash'):
    b = base64.b64encode(open(f, 'rb').read()).decode()
    d = call(model, {"contents": [{"role": "user", "parts": [{"inlineData": {"mimeType": "audio/wav", "data": b}}, {"text": q}]}], "generationConfig": {"temperature": 0}})
    return ' '.join(p.get('text', '') for p in d['candidates'][0]['content'].get('parts', [])).strip().replace('\n', ' ')
def chep(f, luot=1): return hoi(f, Q1, MAY[luot])
def chu(s): # chỉ gộp cách viết cùng một âm (tý/tí, số viết bằng chữ số); KHÔNG đổi tôi thành tui
    s = unicodedata.normalize('NFC', s.lower())
    for a, b in (('15', 'mười lăm'), ('30', 'ba mươi'), ('10', 'mười')): s = re.sub(r'\b' + a + r'\b', b, s)
    w = re.sub(r'[^\w ]', ' ', s).split()
    return [{'tý': 'tí', '2': 'hai', '3': 'ba', '4': 'bốn', '1': 'một', '7': 'bảy', 'bẩy': 'bảy', 'thuở': 'thủa'}.get(x, x) for x in w]
