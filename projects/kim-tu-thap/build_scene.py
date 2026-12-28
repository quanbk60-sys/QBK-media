#!/usr/bin/env python3
"""Dựng scene.json "Kim tự tháp Ai Cập" (ty-phu). Khuôn: projects/tam-ly-hoc-ve-tien/build_scene.py. Mỗi câu một hình,
ảnh thật Commons + ảnh vệ tinh Esri có ghim (fetch_sat.py). Mỗi dữ kiện chính có chip "Nguồn: ...". Không sfx."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); LEAD = 0.2
R = lambda f: open(os.path.join(HERE, f), encoding='utf8')
cap = json.load(R('captions-audio.json')); SENT = [l.strip() for l in R('narration.txt') if l.strip()]
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
# align.py có thể tách cụm dài làm hai, nên gom theo chuỗi ghép
GROUP, i = [], 0
for s in SENT:
    g = []
    while norm(' '.join(cap[j]['text'] for j in g)) != norm(s): g.append(i); i += 1
    GROUP.append(g)
assert i == len(cap)
B = [round(cap[g[0]]['start'] + LEAD, 2) for g in GROUP]; B[0] = 0.0
END = round(cap[-1]['end'] + LEAD + 2.2, 2); B.append(END)
def T(n, sub):  # giây (trong cảnh n) bắt đầu cụm chứa `sub`
    return max(0.1, round(next(cap[j]['start'] for j in GROUP[n - 1] if sub in cap[j]['text']) + LEAD - B[n - 1], 2))

CR = {v['key']: v for v in json.load(R('photos/commons.json')).values()}
ESRI = 'Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics'
def photo(key, focus=(0.5, 0.5), kb=1.12, **kw):
    if key.startswith('sat/'): return {'type': 'panel', 'path': key + '.jpg', 'focus': [0.5, 0.5], 'kenburns': kb, 'credit': ESRI, **kw}
    v = CR[key]
    return {'type': 'panel', 'path': 'photos/' + {'corridor': 'corridor-vn.png', 'graffiti': 'graffiti-pad.png', 'aerial': 'aerial-crop.jpg'}.get(key, v['path']), 'focus': list(focus), 'kenburns': kb, 'credit': v['credit'], **kw}
def pair(a, b, split='v'):
    ps = [photo(*a), photo(*b)]
    return {'type': 'panel', 'split': split, 'paths': [{k: p[k] for k in ('path', 'focus', 'credit', 'kenburns')} for p in ps]}
GOLD = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}; RED = {'fill': '#D7263D', 'color': '#FFFDF5', 'stroke': '#111111'}
TAG = lambda t, frm=0.2, bg='gold', y=170: {'type': 'chip', 'text': t, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': 32}
SRC = lambda t, frm=0.4: {'type': 'chip', 'text': 'Nguồn: ' + t, 'x': 540, 'y': 1392, 'align': 'center', 'from': frm, 'bg': 'dark', 'size': 34}
LABEL = lambda t, y=900, frm=0.4, size=52, **kw: {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': t, 'size': size, **kw}}
COUNT = lambda v, suf='', frm=0.2, dur=1.2, **kw: {'type': 'counter', 'value': v, 'suffix': suf, 'from': frm, 'dur': dur, 'size': 104, 'y': 1345, **kw}

KINGS = lambda at: {'type': 'timeline', 'years': ['DJOSER', 'SNEFERU', 'KHUFU'], 'at': at, 'dur': 0.6, 'y': 1335, 'x0': 200, 'x1': 880}

exec(R('shots.py').read())
for els in shots:  # không có số liệu ở giữa thì kéo chip nguồn lên
    if not any(e['type'] in ('counter', 'timeline') for e in els):
        for e in els:
            if e.get('text', '').startswith('Nguồn'): e['y'] = 1330
assert len(shots) == len(SENT), (len(shots), len(SENT))
# Phụ đề: captions-lines.txt là từng dòng hiện trên hình, cụm vàng đánh dấu *…* bằng tay (tối đa một cụm mỗi dòng, không vàng cả dòng).
# Giờ của từng từ nội suy trong cụm align.py; dòng số dài thu nhỏ chữ để không cắt đôi con số.
from PIL import ImageFont
SIZE, MAXW = 62, 1020
FT = lambda n: ImageFont.truetype(os.path.join(HERE, '../../studio/engine/fonts/InterDisplay-Black.otf'), n)
WT = []  # (từ, bắt đầu, kết thúc)
for c in cap:
    n, k = len(c['text']), (c['end'] - c['start']) / len(c['text'])
    for m in re.finditer(r'\S+', c['text']): WT.append((m.group(), c['start'] + m.start() * k, c['end'] if m.end() == n else c['start'] + (m.end() + 1) * k))
ITEMS, p = [], 0
for line in (l.strip() for l in R('captions-lines.txt') if l.strip()):
    plain = line.replace('*', ''); w = plain.split(); assert [x[0] for x in WT[p:p + len(w)]] == w, (line, WT[p:p + len(w)])
    it = {'start': round(WT[p][1], 2), 'end': round(WT[p + len(w) - 1][2], 2), 'text': line}; p += len(w)
    size = SIZE
    while FT(size).getlength(plain) > MAXW: size -= 1
    if size < SIZE: it['size'] = size
    ITEMS.append(it)
assert p == len(WT)
scene = {'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END, 'textFollowsCamera': True, 'creditSize': 23, 'emblem': 'pyramid',
         'headline': 'AI ĐÃ XÂY *KIM TỰ THÁP*?\nNHỮNG *BẰNG CHỨNG THẬT*',
         'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
         'captions': {'lead': LEAD, 'y': 1560, 'size': SIZE, 'maxWidth': MAXW, 'items': ITEMS},
         'shots': [{'start': B[n], 'end': B[n + 1], 'elements': e} for n, e in enumerate(shots)]}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(shots), 'END', END)
