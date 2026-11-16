#!/usr/bin/env python3
"""Dựng scene.json cho phim "Elon Musk năm 2008" (phong cách ty-phu). Chạy: python3 build_scene.py
Mỗi câu một hình (script.md), cắt theo captions-audio.json (+ LEAD). Không sfx (boom/rocket của gói là nhiễu lọc)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 1.9, 2)  # khung kết có bài học

# phụ đề: từ khóa vàng (một từ trong *...*)
KEY = ['*bỏ* cuộc, hãy nhớ năm 2008 của Elon Musk.',
       'Theo Forbes, ngày 1 tháng 11 năm 2026, ông có khoảng *tám* trăm sáu mươi chín tỷ đô la.',
       'Nhưng ngày 24 tháng 3 năm 2006, Falcon 1 bốc *cháy* và rơi.',
       'Ngày 21 tháng 3 năm 2007, lần hai không vào được *quỹ* đạo.',
       'Ngày 3 tháng 8 năm 2008, lần ba, hai tầng *va* vào nhau.',
       'Cuối năm, Tesla cũng gần *cạn* tiền.',
       'Musk kể, dồn hết cho một công ty thì công ty kia chắc chắn *chết*.',
       'Ông *chia* số tiền còn lại cho cả hai.',
       'Chưa đầy hai tháng sau, SpaceX phóng lần *bốn*.',
       'Ngày 28 tháng 9 năm 2008, Falcon 1 vào *quỹ* đạo.',
       'Tên lửa nhiên liệu lỏng tư nhân *đầu* tiên làm được.',
       'Ngày 23 tháng 12, NASA ký hợp đồng một phẩy sáu tỷ đô la, *cứu* SpaceX.',
       'Đêm Giáng sinh, Tesla gọi được *vốn*.',
       'Ba lần thất bại chưa phải là hết, nếu còn dám *thử*.']
KEY[0] = 'Muốn ' + KEY[0]
assert len(KEY) == len(cap)
for k, c in zip(KEY, cap): assert k.replace('*', '') == c['text'], (k, c['text'])

P = 'photos/'
CR = {
    'mars': 'Elon Musk, 16/8/2008 · Chris Radcliff · CC BY-SA 2.0',
    'lasica1': 'Elon Musk, 7/11/2008 · JD Lasica · CC BY 2.0',
    'lasica2': 'Elon Musk, 7/11/2008 · JD Lasica · CC BY 2.0',
    'prelaunch': 'Falcon 1 trên bệ, 26/11/2005 (lần bị hoãn) · Steve Jurvetson · CC BY 2.0',
    'adastra': 'Omelek, 29/7/2008 (trước lần 3) · Steve Jurvetson · CC BY 2.0',
    'zubrin': 'Mars Society, 16/8/2008 · Chris Radcliff · CC BY-SA 2.0',
    'f4': 'Falcon 1 lần 4, 28/9/2008 · SpaceX · CC0',
    'f4lift': 'Falcon 1 lần 4, 28/9/2008 · SpaceX · GFDL',
    'shield': 'Nhà máy SpaceX, 15/10/2008 · Steve Jurvetson · CC BY 2.0',
}
YEARS3 = {'type': 'timeline', 'years': [2006, 2007, 2008, '?'], 'labels': ['24/3 · rơi', '21/3 · hỏng', '3/8 · va chạm', 'lần 4']}
YEARS4 = {'type': 'timeline', 'years': [2006, 2007, 2008, 2008], 'labels': ['24/3 · rơi', '21/3 · hỏng', '3/8 · va chạm', '28/9 · quỹ đạo']}
MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
DARK = '#0B111C'


def photo(key, file, focus, kb=1.12, **kw):
    return {'type': 'panel', 'path': P + file, 'focus': focus, 'kenburns': kb, 'credit': CR[key], **kw}


shots = [
    # 1 móc: Musk tại Mars Society 2008, zoom chậm
    [photo('mars', 'elon-musk-2779423491.jpg', [0.47, 0.3], 1.3), DATE('2008', frm=0.3)],
    # 2 tương phản: tài sản hôm nay (Forbes 1/11/2026) trên ảnh 2008
    [photo('lasica1', 'elon-musk-3017880199.jpg', [0.62, 0.3], 1.12), DATE('ảnh năm 2008', size=26),
     {'type': 'counter', 'value': 869, 'prefix': '≈ ', 'suffix': ' TỶ USD', 'label': 'Theo Forbes, 1/11/2026', 'from': 1.4, 'dur': 1.6, 'size': 110}],
    # 3 lần 1: ảnh bệ phóng 2005 (trên) + cảnh vẽ tên lửa cháy, rơi (dưới)
    [photo('prelaunch', 'falcon-1-prelaunch-67235805.jpg', [0.5, 0.28], 1.1, h=540),
     {'type': 'prop', 'name': 'box', 'x': 540, 'y': 540},
     {'type': 'prop', 'name': 'rocket', 'x': 470, 'y': 1050, 'scale': 0.8, 'params': {'flame': 1},
      'track': [{'t': 0, 'x': 470, 'y': 1050, 'rotate': 0}, {'t': 1.4, 'x': 470, 'y': 930, 'rotate': 0.05, 'ease': 'out'}, {'t': 2.6, 'x': 380, 'y': 1030, 'rotate': 1.45, 'ease': 'ease'}],
      'ptrack': [{'t': 0, 'flame': 1}, {'t': 1.5, 'flame': 0.6}, {'t': 2.4, 'flame': 0}]},
     {'type': 'prop', 'name': 'fireball', 'x': 520, 'y': 760, 'from': 1.0, 'to': 1.9, 'params': {'size': 0.22}, 'ptrack': [{'t': 1.0, 'progress': 0}, {'t': 1.6, 'progress': 1}]},
     {'type': 'prop', 'name': 'fireball', 'x': 640, 'y': 930, 'from': 2.5, 'params': {'size': 0.62}, 'ptrack': [{'t': 2.5, 'progress': 0}, {'t': 3.1, 'progress': 1}]},
     DATE('24/3/2006', y=568, frm=0.1), MH(568), {**YEARS3, 'at': 0, 'dur': 0.6}],
    # 4 lần 2: không vào quỹ đạo (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'orbitTry', 'x': 540, 'y': 600, 'params': {'fail': True}, 'ptrack': [{'t': 0.2, 'progress': 0}, {'t': 3.6, 'progress': 1}]},
     DATE('21/3/2007'), MH(), {**YEARS3, 'at': 1, 'dur': 0.8}],
    # 5 lần 3: ảnh Omelek trước lần 3 (trên) + cảnh vẽ hai tầng va nhau (dưới)
    [photo('adastra', 'spacex-ad-astra-2725865469.jpg', [0.3, 0.78], 1.1, h=540),
     {'type': 'prop', 'name': 'box', 'x': 540, 'y': 540},
     {'type': 'prop', 'name': 'stages', 'x': 540, 'y': 985, 'params': {'size': 0.62}, 'ptrack': [{'t': 0.3, 'sep': 0}, {'t': 4.2, 'sep': 1}]},
     DATE('3/8/2008', y=568, frm=0.1), MH(568), {**YEARS3, 'at': 2, 'dur': 1.0}],
    # 6 Tesla cạn tiền (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 290, 'params': {'text': 'TESLA', 'size': 64}},
     {'type': 'prop', 'name': 'cashChart', 'x': 140, 'y': 930, 'params': {'mode': 'down', 'w': 800, 'h': 400, 'label': 'TIỀN MẶT'}, 'ptrack': [{'t': 0, 'progress': 0.1}, {'t': 1.1, 'progress': 1}]},
     DATE('cuối 2008', frm=0), MH()],
    # 7 lời Musk kể (gián tiếp, có nguồn)
    [photo('lasica2', 'elon-musk-3017880307.jpg', [0.55, 0.3], 1.15), DATE('Musk kể, phỏng vấn 6/2022', bg='dark', size=26)],
    # 8 chia tiền cho cả hai (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'rocket', 'x': 220, 'y': 1010, 'scale': 0.72},
     {'type': 'prop', 'name': 'labelBox', 'x': 830, 'y': 930, 'params': {'text': 'TESLA', 'size': 56}},
     {'type': 'prop', 'name': 'money', 'x': 540, 'y': 560, 'to': 0.7, 'params': {'n': 8, 'w': 260}},
     {'type': 'prop', 'name': 'money', 'x': 540, 'y': 560, 'from': 0.7, 'params': {'n': 4, 'w': 220}, 'track': [{'t': 0.7, 'x': 520, 'y': 560}, {'t': 1.6, 'x': 400, 'y': 1010, 'ease': 'ease'}]},
     {'type': 'prop', 'name': 'money', 'x': 540, 'y': 560, 'from': 0.7, 'params': {'n': 4, 'w': 220}, 'track': [{'t': 0.7, 'x': 560, 'y': 560}, {'t': 1.6, 'x': 830, 'y': 860, 'ease': 'ease'}]},
     {'type': 'chip', 'text': 'SpaceX', 'x': 220, 'y': 300, 'align': 'center', 'bg': 'dark', 'size': 30, 'from': 0.2},
     MH()],
    # 9 chưa đầy hai tháng sau: 56 ngày
    [photo('zubrin', 'zubrin-introduces-elon-musk-2780278670.jpg', [0.3, 0.5], 1.12), DATE('16/8/2008'),
     {'type': 'counter', 'value': 56, 'suffix': ' NGÀY', 'label': 'Từ 3/8 đến 28/9/2008', 'from': 0.6, 'dur': 1.3}],
    # 10 lần 4 vào quỹ đạo
    [photo('f4', 'falcon-1-flight-4-launch.jpg', [0.47, 0.25], 1.25), DATE('28/9/2008', frm=0.1), {**YEARS4, 'at': 3, 'dur': 1.2}],
    # 11 tư nhân, nhiên liệu lỏng, đầu tiên
    [photo('f4lift', 'falcon-1-flight-4-liftoff.jpg', [0.5, 0.35], 1.15), DATE('Tư nhân · nhiên liệu lỏng · đầu tiên', size=26),
     {'type': 'counter', 'value': 1, 'prefix': 'SỐ ', 'label': 'Tên lửa nhiên liệu lỏng tư nhân vào quỹ đạo', 'from': 0.3, 'dur': 0.5}],
    # 12 NASA 1,6 tỷ USD
    [photo('shield', 'spacex-factory-musk-heat-shield.jpg', [0.35, 0.5], 1.12), DATE('NASA · 23/12/2008', frm=0.3),
     {'type': 'counter', 'value': 1.6, 'decimals': 1, 'suffix': ' TỶ USD', 'label': 'Hợp đồng NASA · 12 chuyến chở hàng', 'from': 1.6, 'dur': 1.4}],
    # 13 Tesla gọi được vốn (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 290, 'params': {'text': 'TESLA', 'size': 64}},
     {'type': 'prop', 'name': 'cashChart', 'x': 140, 'y': 930, 'params': {'mode': 'up', 'w': 800, 'h': 400, 'label': 'TIỀN MẶT'}, 'ptrack': [{'t': 0, 'progress': 0.35}, {'t': 1.5, 'progress': 1}]},
     DATE('24/12/2008', frm=0), MH()],
    # 14 bài học: cận ngọn lửa lần 4 + dòng thời gian trọn vẹn
    [photo('f4', 'falcon-1-flight-4-launch.jpg', [0.5, 0.2], 1.5), {**YEARS4, 'at': 3, 'dur': 1.6}],
    # 15 kết
    [photo('mars', 'elon-musk-2779423491.jpg', [0.47, 0.3], 1.35, kenburns_start=1.3),
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 860, 'enter': 'pop', 'params': {'text': 'DÁM THỬ THÊM MỘT LẦN', 'size': 60, 'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}},
     {**YEARS4, 'at': 3, 'dur': 0.01}],
]
assert len(shots) == len(B)  # 14 câu + khung kết
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(B) else END)
    for e in els: e.pop('kenburns_start', None)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'MUỐN *BỎ CUỘC*?\nNHỚ *NĂM 2008* CỦA ELON MUSK',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
