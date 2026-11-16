#!/usr/bin/env python3
"""Dựng scene.json cho phim "Henry Ford: hai lần thất bại" (phong cách ty-phu). Chạy: python3 build_scene.py
Mỗi câu một hình (script.md), cắt theo captions-audio.json (+ LEAD). Không sfx (lessons: không tiếng sẹt sẹt).
Cảnh vẽ chỉ dùng đạo cụ (oldCar, carGrid, stampText, conveyor, clock, money, labelBox), gắn chip Minh họa. Không người que."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.0, 2)  # khung kết có bài học

# phụ đề: từ khóa vàng (một từ trong *...*)
KEY = ['Muốn *bỏ* cuộc, hãy nhớ hai lần thất bại của Henry Ford.',
       'Sau này, hơn mười lăm *triệu* chiếc Model T của ông đã lăn bánh.',
       'Nhưng tháng 8 năm 1899, công ty ô tô *đầu* tiên của ông ra đời ở Detroit.',
       'Chỉ làm được khoảng hai mươi chiếc xe, đầu năm 1901 công ty *giải* thể.',
       'Tháng 11 năm 1901, ông lập công ty thứ *hai*, mang chính tên mình.',
       'Tháng 3 năm 1902, bất đồng với nhà đầu tư, ông *rời* đi.',
       'Công ty ấy đổi tên, trở thành *Cadillac*.',
       'Ngày 16 tháng 6 năm 1903, ở tuổi 39, ông thử lần thứ *ba*: Ford Motor Company.',
       'Vốn tiền mặt ban đầu chỉ hai mươi tám *nghìn* đô la.',
       'Ngày 1 tháng 10 năm 1908, Model *T* ra đời.',
       'Năm 1913, *dây* chuyền lắp ráp di động chạy ở nhà máy Highland Park.',
       'Thời gian lắp một chiếc xe giảm từ hơn mười hai tiếng xuống chín mươi ba *phút*.',
       'Ngày 5 tháng 1 năm 1914, ông trả công nhân *năm* đô la một ngày, hơn gấp đôi mức cũ.',
       'Năm 1925, một chiếc Model T Runabout chỉ còn hai trăm sáu *mươi* đô la.',
       'Hai lần thất bại chưa phải là hết, nếu còn dám *thử* lần thứ ba.']
assert len(KEY) == len(cap)
for k, c in zip(KEY, cap): assert k.replace('*', '') == c['text'], (k, c['text'])

P = 'photos/'
CR = {
    'y1888': 'Henry Ford, 1888 · khuyết danh · PD',
    'tenm': 'Model T thứ 10 triệu và Quadricycle, 4/6/1924 · Detroit Publishing Co. · PD',
    'dac': 'Xe giao hàng Detroit Automobile Co., 1900 · khuyết danh · PD',
    'y1902': 'Henry Ford, 1902 · khuyết danh · PD',
    'r999': 'Ford (đứng) và Barney Oldfield, xe đua 999, 1902 · PD',
    'cadillac': 'Cadillac Model A 1903 (ảnh bảo tàng 2014) · James Case · CC BY 2.0',
    'modela': 'Ford Model A 1903 (ảnh 2013) · Charles01 · CC BY-SA 3.0',
    'ad': 'Quảng cáo Model T, tạp chí Life 10/1908 · The Henry Ford · CC BY-SA 2.0',
    'hp': 'Nhà máy Highland Park, 1913 · Library of Congress · PD',
    'mag': 'Dây chuyền lắp magneto, 1913 · NARA · PD',
    'y1919': 'Henry Ford, khoảng 1919 · Fred Hartsook · PD',
}
YRS = {'type': 'timeline', 'years': [1899, 1902, 1903, 1908], 'labels': ['giải thể', 'rời đi', 'Ford Motor Co.', 'Model T']}
MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
DARK = '#0B111C'
GOLDBOX = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}


def photo(key, file, focus, kb=1.12, **kw):
    return {'type': 'panel', 'path': P + file, 'focus': focus, 'kenburns': kb, 'credit': CR[key], **kw}


shots = [
    # 1 móc: Ford năm 1888, zoom chậm vào mặt
    [photo('y1888', 'henry-ford-1888.jpg', [0.5, 0.32], 1.3), DATE('1888', frm=0.3)],
    # 2 tương phản: Ford giữa Model T thứ 10 triệu và Quadricycle + hơn 15 triệu chiếc
    [photo('tenm', 'first-and-ten-millionth-ford.jpg', [0.62, 0.5], 1.12), DATE('4/6/1924', size=26),
     {'type': 'counter', 'value': 15, 'prefix': 'HƠN ', 'suffix': ' TRIỆU', 'label': 'Chiếc Model T, 1908–1927', 'from': 0.5, 'dur': 1.4, 'size': 110}],
    # 3 công ty 1: xe giao hàng của Detroit Automobile Company
    [photo('dac', 'detroit-automobile-company-delivery-truck-1900.jpg', [0.5, 0.45], 1.15), DATE('8/1899'), {**YRS, 'at': 0, 'dur': 0.6}],
    # 4 khoảng 20 xe rồi giải thể (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'carGrid', 'x': 65, 'y': 140, 'params': {'n': 20, 'cols': 5, 'dx': 190, 'dy': 160, 'size': 0.42}, 'ptrack': [{'t': 0.2, 'shown': 0}, {'t': 2.4, 'shown': 20}]},
     {'type': 'prop', 'name': 'stampText', 'x': 540, 'y': 520, 'params': {'text': 'GIẢI THỂ', 'size': 96}, 'ptrack': [{'t': 0, 'progress': 0}, {'t': 2.6, 'progress': 0}, {'t': 2.95, 'progress': 1}]},
     {'type': 'counter', 'value': 20, 'prefix': '≈ ', 'suffix': ' CHIẾC', 'label': 'Detroit Automobile Company, 1899–1901', 'from': 0.2, 'dur': 2.2, 'size': 110},
     DATE('1/1901', frm=2.6), MH()],
    # 5 công ty 2 mang tên ông: Ford năm 1902
    [photo('y1902', 'henry-ford-1902-full-cropped.jpg', [0.5, 0.12], 1.15), DATE('11/1901'),
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 930, 'from': 0.5, 'enter': 'pop', 'params': {'text': 'HENRY FORD COMPANY', 'size': 48}}],
    # 6 rời đi 3/1902: Ford và xe đua 999 (1902)
    [photo('r999', 'henry-ford-and-barney-oldfield-with-old-999-1902.jpg', [0.72, 0.5], 1.14), DATE('3/1902'), {**YRS, 'at': 1, 'dur': 0.8}],
    # 7 thành Cadillac
    [photo('cadillac', '1903-cadillac-model-a-01.jpg', [0.3, 0.6], 1.12), DATE('Cadillac · 1902')],
    # 8 lần thứ ba: ba thẻ công ty (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 300, 'params': {'text': 'DETROIT AUTOMOBILE CO.', 'size': 46}, 'ptrack': [{'t': 0.3, 'strike': 0}, {'t': 0.8, 'strike': 1}]},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 520, 'params': {'text': 'HENRY FORD COMPANY', 'size': 46}, 'ptrack': [{'t': 0.9, 'strike': 0}, {'t': 1.4, 'strike': 1}]},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 780, 'from': 1.7, 'enter': 'pop', 'params': {'text': 'FORD MOTOR COMPANY', 'size': 56, **GOLDBOX}},
     {'type': 'chip', 'text': 'Lần thứ 3 · 39 tuổi', 'x': 540, 'y': 900, 'align': 'center', 'bg': 'dark', 'size': 28, 'from': 2.0},
     DATE('16/6/1903'), MH(), {**YRS, 'at': 2, 'dur': 1.0}],
    # 9 vốn 28.000 USD: chiếc Ford đầu tiên (Model A 1903)
    [photo('modela', 'ford-model-a-10hp-1903.jpg', [0.45, 0.6], 1.12), DATE('Ford Model A · 1903', size=26),
     {'type': 'counter', 'value': 28000, 'suffix': ' USD', 'label': 'Vốn tiền mặt ban đầu, 1903', 'from': 0.4, 'dur': 1.6, 'size': 110}],
    # 10 Model T 1/10/1908: quảng cáo đầu tiên
    [photo('ad', 'ford-model-t-advertisement.jpg', [0.5, 0.22], 1.1), DATE('1/10/1908'), {**YRS, 'at': 3, 'dur': 1.0}],
    # 11 dây chuyền di động 1913, Highland Park
    [photo('hp', 'assembly-line-at-the-ford-motor-company-s-highland-park-plan.jpg', [0.45, 0.5], 1.15), DATE('Highland Park · 1913', size=28)],
    # 12 hơn 12 giờ → 93 phút: ảnh thật (trên) + băng chuyền, đồng hồ vẽ (dưới)
    [photo('mag', 'ford-assembly-line-1913.jpg', [0.4, 0.5], 1.1, h=540),
     {'type': 'prop', 'name': 'box', 'x': 540, 'y': 540},
     {'type': 'prop', 'name': 'conveyor', 'x': 540, 'y': 960, 'params': {'w': 1000, 'speed': 260, 'gap': 380}},
     {'type': 'prop', 'name': 'clock', 'x': 900, 'y': 730, 'params': {'r': 82, 'turns': 12}, 'ptrack': [{'t': 0, 'progress': 0}, {'t': 3.6, 'progress': 1}]},
     DATE('Hơn 12 giờ → 93 phút', y=568, frm=0.1, size=26), MH(568),
     {'type': 'counter', 'start': 720, 'value': 93, 'suffix': ' PHÚT', 'label': 'Lắp một chiếc xe · 1913–1914', 'from': 0.3, 'dur': 2.8, 'size': 110}],
    # 13 lương 5 USD/ngày (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'money', 'x': 290, 'y': 760, 'params': {'n': 4, 'w': 220}},
     {'type': 'prop', 'name': 'labelBox', 'x': 290, 'y': 860, 'params': {'text': '2,34 USD · 9 GIỜ', 'size': 34}},
     {'type': 'prop', 'name': 'money', 'x': 790, 'y': 760, 'from': 1.0, 'enter': 'pop', 'params': {'n': 10, 'w': 250}},
     {'type': 'prop', 'name': 'labelBox', 'x': 790, 'y': 860, 'from': 1.0, 'enter': 'pop', 'params': {'text': '5 USD · 8 GIỜ', 'size': 34, **GOLDBOX}},
     {'type': 'chip', 'text': 'Trước', 'x': 290, 'y': 200, 'align': 'center', 'bg': 'dark', 'size': 30, 'from': 0.2},
     {'type': 'chip', 'text': 'Từ 5/1/1914', 'x': 790, 'y': 200, 'align': 'center', 'bg': 'gold', 'size': 30, 'from': 1.0},
     MH(), {'type': 'counter', 'value': 5, 'suffix': ' USD / NGÀY', 'label': 'Hơn gấp đôi mức cũ', 'from': 1.2, 'dur': 1.0, 'size': 104}],
    # 14 Model T Runabout 260 USD năm 1925 (vẽ)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 300, 'params': {'text': 'MODEL T RUNABOUT', 'size': 50}},
     {'type': 'prop', 'name': 'oldCar', 'x': 540, 'y': 900, 'params': {'size': 1.45, 'spin': 7, 'color': '#1E2328'},
      'track': [{'t': 0, 'x': -360, 'y': 900}, {'t': 1.6, 'x': 540, 'y': 900, 'ease': 'out'}]},
     DATE('1925'), MH(),
     {'type': 'counter', 'value': 260, 'suffix': ' USD', 'label': 'Giá Model T Runabout, 1925', 'from': 0.8, 'dur': 1.4, 'size': 110}],
    # 15 bài học: Ford khoảng 1919 + dòng thời gian trọn vẹn
    [photo('y1919', 'henry-ford-1919.jpg', [0.5, 0.3], 1.2), {**YRS, 'at': 3, 'dur': 1.6}],
    # 16 kết
    [photo('y1919', 'henry-ford-1919.jpg', [0.5, 0.3], 1.3),
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 900, 'enter': 'pop', 'params': {'text': 'DÁM THỬ LẦN THỨ BA', 'size': 60, **GOLDBOX}},
     {**YRS, 'at': 3, 'dur': 0.01}],
]
assert len(shots) == len(B)  # 15 câu + khung kết
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(B) else END)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'MUỐN *BỎ CUỘC*?\nNHỚ *2 LẦN THẤT BẠI* CỦA HENRY FORD',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
