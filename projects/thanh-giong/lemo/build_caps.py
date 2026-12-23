"""captions-audio.json → lemo/caps.js (gộp tối đa 2 cụm, ngắt ở cuối câu) + in mốc đầu mỗi đoạn lời (CUTS)."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(H)
cap = json.load(open(f'{P}/captions-audio.json', encoding='utf8'))
for c in cap: c['text'] = c['text'].replace('hai nghìn không trăm mười', '2010')   # phụ đề ghi số, lời đọc bằng chữ
paras = [p.strip() for p in open(f'{P}/narration.txt', encoding='utf8').read().split('\n') if p.strip()]
# đầu đoạn: cụm đầu tiên khớp chữ đầu của mỗi đoạn, theo thứ tự
starts, i = [], 0
for p in paras:
    w = ' '.join(p.split()[:3])
    while i < len(cap) and not w.startswith(' '.join(cap[i]['text'].split()[:3])[:len(w)]) and not ' '.join(cap[i]['text'].split()[:3]).startswith(w[:12]): i += 1
    starts.append(cap[i]['start']); i += 1
out, k = [], 0
while k < len(cap):
    a = cap[k]; grp = [a]
    if not re.search(r'[.?!:;]$', a['text']) and k + 1 < len(cap) and cap[k + 1]['start'] not in starts[1:]:
        grp.append(cap[k + 1])
    out.append([grp[0]['start'], grp[-1]['end'], *[g['text'] for g in grp]]); k += len(grp)
open(f'{H}/caps.js', 'w', encoding='utf8').write('// sinh tự động từ captions-audio.json (gộp tối đa 2 cụm, ngắt ở cuối câu)\nexport const CAPS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print('CUTS', starts[1:]); print('end', cap[-1]['end'], 'caps', len(out))
