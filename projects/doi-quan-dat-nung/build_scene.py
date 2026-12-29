#!/usr/bin/env python3
"""Dựng scene.json "Đội quân đất nung" (ty-phu), theo khuôn projects/kim-tu-thap. Mỗi câu một cảnh (shots.py), sơ đồ ở sketch.mjs. Không sfx."""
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

ESRI = 'Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics'
PH = json.load(R('photos.json'))  # key -> {path, credit}
def photo(key, focus=(0.5, 0.5), kb=1.12, **kw):
    if key.startswith('sat/'): return {'type': 'panel', 'path': key + '.jpg', 'focus': [0.5, 0.5], 'kenburns': 1.08, 'credit': ESRI, **kw}
    return {'type': 'panel', 'path': 'photos/' + PH[key]['path'], 'focus': list(focus), 'kenburns': kb, 'credit': PH[key]['credit'], **kw}
def pair(a, b, split='v'):
    ps = [photo(*a), photo(*b)]
    return {'type': 'panel', 'split': split, 'paths': [{k: p[k] for k in ('path', 'focus', 'credit', 'kenburns')} for p in ps]}
SK = lambda name, frm=0.15, **kw: {'type': 'sketch', 'name': name, 'from': round(max(0, frm), 2), **kw}
DRAW = lambda name, **kw: {'type': 'sketch', 'name': name, 'enter': 'none', **kw}
GOLD = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}; RED = {'fill': '#D7263D', 'color': '#FFFDF5', 'stroke': '#111111'}
TAG = lambda t, frm=0.2, bg='gold', y=170: {'type': 'chip', 'text': t, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': 32}
SRC = lambda t, frm=0.4, y=1392: {'type': 'chip', 'text': 'Nguồn: ' + t, 'x': 540, 'y': y, 'align': 'center', 'from': frm, 'bg': 'dark', 'size': 34}
LABEL = lambda t, y=900, frm=0.4, size=52, **kw: {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': t, 'size': size, **kw}}
COUNT = lambda v, suf='', frm=0.2, dur=1.2, **kw: {'type': 'counter', 'value': v, 'suffix': suf, 'from': frm, 'dur': dur, 'size': 104, 'y': 1345, **kw}

exec(R('shots.py').read())
assert len(shots) == len(SENT), (len(shots), len(SENT))
# Phụ đề trắng hết; captions-audio.json do align2.py căn theo từ nghe được. Dòng dài thì thu nhỏ chữ.
from PIL import ImageFont
SIZE, MAXW = 62, 1020
FT = lambda n: ImageFont.truetype(os.path.join(HERE, '../../studio/engine/fonts/InterDisplay-Black.otf'), n)
ITEMS = []
for c in cap:
    size = SIZE
    if FT(size).getlength(c['text']) > 960:  # chừa lề hai bên cho nút TikTok, không cắt đôi con số
        while FT(size).getlength(c['text']) > 900: size -= 1
    ITEMS.append({**c, **({'size': size} if size < SIZE else {})})
scene = {'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END, 'textFollowsCamera': True, 'creditSize': 26, 'emblem': 'none', 'sketches': 'sketch.mjs',
         'headline': '*ĐỘI QUÂN ĐẤT NUNG* AI LÀM?\nNHỮNG *BẰNG CHỨNG THẬT*',
         'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
         'captions': {'lead': LEAD, 'y': 1560, 'size': SIZE, 'maxWidth': MAXW, 'items': ITEMS},
         'shots': [{'start': B[n], 'end': B[n + 1], 'elements': e} for n, e in enumerate(shots)]}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(shots), 'END', END)
