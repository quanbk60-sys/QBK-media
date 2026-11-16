#!/usr/bin/env python3
"""Dựng scene.json cho phim "Cuộc đời Henry Ford (1863–1947)" (phong cách ty-phu, vòng 2). Chạy: python3 build_scene.py
Mỗi câu một hình (narration.txt), cắt theo captions-audio.json (+ LEAD). Không sfx (lessons: không tiếng sẹt sẹt).
Hầu hết là ảnh thật Commons (credit dưới ảnh). Chỉ một cảnh vẽ bằng đạo cụ chữ (Edison Illuminating, không có ảnh tự do), gắn chip Minh họa. Không người que."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.2, 2)  # khung kết

# phụ đề: từ khóa vàng (một từ trong *...*)
KEY = ['Ngày 30 tháng 7 năm 1863, Henry Ford chào đời ở một *trang* trại tại Michigan, nước Mỹ.',
       'Năm 1879, mười sáu tuổi, ông rời nhà lên *Detroit* học nghề thợ máy.',
       'Tháng 4 năm 1888, ông *cưới* Clara Bryant, con gái một nhà nông trong vùng.',
       'Năm 1891, ông vào làm *kỹ* sư ở Edison Illuminating Company, công ty điện tại Detroit.',
       'Năm 1893, ông lên kỹ sư trưởng; cùng năm, con trai duy nhất *Edsel* chào đời.',
       'Ngoài giờ làm, ông tự *chế* một chiếc xe trong nhà kho sau căn nhà thuê ở phố Bagley.',
       'Ngày 4 tháng 6 năm 1896, chiếc *Quadricycle* dùng bốn bánh xe đạp lần đầu chạy thử trên phố Detroit.',
       'Tháng 8 năm 1899, ông cùng các nhà đầu tư lập *Detroit* Automobile Company.',
       'Công ty làm ra khoảng hai *mươi* chiếc xe, rồi đầu năm 1901 thì ngừng hoạt động.',
       'Tháng 11 năm 1901, ông lập Henry Ford Company, nhưng tháng 3 năm 1902 đã *rời* đi.',
       'Công ty ấy sau đổi tên thành *Cadillac*.',
       'Ngày 16 tháng 6 năm 1903, ở tuổi 39, ông lập *Ford* Motor Company.',
       'Ngày 1 tháng 10 năm 1908, Model *T* ra đời.',
       'Từ năm 1910, xe được làm tại nhà máy mới *Highland* Park.',
       'Năm 1913, dây *chuyền* lắp ráp di động bắt đầu chạy ở đây.',
       'Thời gian lắp một chiếc xe giảm từ hơn mười hai tiếng xuống chín mươi ba *phút*.',
       'Ngày 5 tháng 1 năm 1914, công ty trả công nhân *năm* đô la một ngày, hơn gấp đôi mức cũ.',
       'Năm 1917, ông bắt đầu xây khu nhà máy *River* Rouge ở Dearborn.',
       'Năm 1919, con trai Edsel lên làm *chủ* tịch, và gia đình Ford mua lại toàn bộ cổ phần của các cổ đông khác.',
       'Từ năm 1920, tờ báo Dearborn Independent của ông đăng loạt bài *bài* Do Thái.',
       'Năm 1927, ông công khai *xin* lỗi, và cuối năm đó tờ báo đóng cửa.',
       'Tháng 5 năm 1927, chiếc Model T thứ mười lăm *triệu* xuất xưởng, khép lại dòng xe này.',
       'Tháng 12 năm 1927, Model *A* mới ra mắt; năm 1928, khu River Rouge hoàn thành.',
       'Ông phản đối *công* đoàn. Ngày 26 tháng 5 năm 1937, lực lượng an ninh của Ford tấn công những người vận động công đoàn UAW ở River Rouge.',
       'Sau cuộc đình công tháng 4 năm 1941, ngày 20 tháng 6, Ford ký *hợp* đồng đầu tiên với công đoàn UAW.',
       'Tháng 5 năm 1943, Edsel *qua* đời; Henry, khi ấy 79 tuổi, trở lại ghế chủ tịch.',
       'Tháng 9 năm 1945, ông trao ghế chủ tịch cho cháu nội Henry Ford *II*.',
       'Ngày 7 tháng 4 năm 1947, Henry Ford *qua* đời tại dinh thự Fair Lane ở Dearborn, thọ 83 tuổi.',
       'Chiếc Quadricycle năm 1896 của ông nay được *trưng* bày ở bảo tàng The Henry Ford tại Dearborn.']
assert len(KEY) == len(cap), (len(KEY), len(cap))
for k, c in zip(KEY, cap): assert k.replace('*', '') == c['text'], (k, c['text'])

P = 'photos/'
CR = {
    'birth': 'Nơi Henry Ford chào đời, Dearborn (sách 1934) · R. H. Graves · PD',
    'youth': 'Henry Ford thời trẻ (sách 1934) · R. H. Graves · PD',
    'y1888': 'Henry Ford, 1888 · khuyết danh · PD',
    'edsel': 'Edsel Ford, 1921 · Frank Moore Studio (LOC) · PD',
    'first': 'Ford và chiếc xe đầu tiên (sách 1934) · R. H. Graves · PD',
    'quad': 'Henry Ford trên Quadricycle (ảnh khoảng 1910) · Spooner & Wells · PD',
    'dac': 'Xe giao hàng Detroit Automobile Co., 1900 · khuyết danh · PD',
    'y1902': 'Henry Ford, 1902 · khuyết danh · PD',
    'r999': 'Ford (đứng) và xe đua 999, 1902 · khuyết danh · PD',
    'cadillac': 'Cadillac Model A 1903 (ảnh bảo tàng 2014) · James Case · CC BY 2.0',
    'modela': 'Ford Model A 1903 (ảnh 2013) · Charles01 · CC BY-SA 3.0',
    'ad': 'Quảng cáo Model T, tạp chí Life 10/1908 · The Henry Ford · CC BY-SA 2.0',
    'hpext': 'Nhà máy Ford Highland Park, 1910–1920 · Detroit Publishing Co. · PD',
    'hp': 'Nhà máy Highland Park, 1913 · Library of Congress · PD',
    'mag': 'Dây chuyền lắp magneto, 1913 · NARA · PD',
    'shift': 'Đổi ca ở nhà máy Ford, thập niên 1910 · Detroit Publishing Co. · PD',
    'rouge': 'Bưu thiếp River Rouge, khoảng 1930–1945 · Tichnor Brothers · PD',
    'y1919': 'Henry Ford, khoảng 1919 · Fred Hartsook · PD',
    'di': 'Bìa Dearborn Independent, 11/6/1927 · khuyết danh · PD',
    'y1927': 'Henry Ford, 9/2/1927 · National Photo Co. (LOC) · PD',
    't15m': 'Model T số 15.000.000, 5/1927 (ảnh 2017) · Jackdude101 · CC BY-SA 4.0',
    'a1928': 'Ford Model A 1928 (ảnh 2018) · Vauxford · CC BY-SA 4.0',
    'overpass': 'Người của UAW ở River Rouge, 26/5/1937 · James R. Kilpatrick (NARA) · PD',
    'wr1941': 'Henry Ford, 1941 · The Henry Ford · CC BY-SA 4.0',
    'he1928': 'Henry Ford và Edsel, 1928 · Pacific & Atlantic (BnF) · PD',
    'hf2': 'Henry Ford II, 1940 · Associated Press · PD',
    'fair': 'Dinh thự Fair Lane, Dearborn (ảnh 2024) · w_lemay · CC BY-SA 2.0',
    'quadm': 'Quadricycle 1896 ở bảo tàng The Henry Ford (ảnh 2014) · Sicnag · CC BY 2.0',
    'tenm': 'Ford với Model T thứ 10 triệu và Quadricycle, 4/6/1924 · Detroit Publishing Co. · PD',
}
YRS = {'type': 'timeline', 'years': [1863, 1896, 1903, 1908, 1913, 1927, 1947],
       'labels': ['sinh', 'xe đầu', 'Ford Co.', 'Model T', 'dây chuyền', 'Model A', 'mất']}
TL = lambda at, dur=0.8: {**YRS, 'at': at, 'dur': dur}
MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
LABEL = lambda txt, y=930, frm=0.5, size=46, **kw: {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': txt, 'size': size, **kw}}
DARK = '#0B111C'
GOLDBOX = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}


def photo(key, file, focus, kb=1.12, **kw):
    return {'type': 'panel', 'path': P + file, 'focus': focus, 'kenburns': kb, 'credit': CR[key], **kw}


def pair(a, b, split='h'):
    """a, b = (key, file, focus)"""
    return {'type': 'panel', 'split': split, 'paths': [{'path': P + f, 'focus': fc, 'credit': CR[k]} for k, f, fc in (a, b)]}


shots = [
    # 1 sinh 30/7/1863
    [photo('birth', 'the-triumph-of-an-idea-birthplace-of-henry-ford.jpg', [0.5, 0.5], 1.2), DATE('30/7/1863'), TL(0, 0.01)],
    # 2 1879 lên Detroit
    [photo('youth', 'the-triumph-of-an-idea-henry-ford-as-a-youth.png', [0.5, 0.3], 1.2), DATE('1879 · 16 tuổi')],
    # 3 cưới Clara 1888
    [photo('y1888', 'henry-ford-1888.jpg', [0.5, 0.3], 1.25), DATE('11/4/1888'), LABEL('CƯỚI CLARA BRYANT', size=44)],
    # 4 Edison Illuminating 1891 (không có ảnh tự do → thẻ chữ, Minh họa)
    [{'type': 'panel', 'bg': DARK},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 380, 'from': 0.1, 'enter': 'pop', 'params': {'text': 'EDISON ILLUMINATING CO.', 'size': 50, **GOLDBOX}},
     {'type': 'chip', 'text': 'Công ty điện · Detroit', 'x': 540, 'y': 500, 'align': 'center', 'bg': 'dark', 'size': 32, 'from': 0.5},
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 720, 'from': 1.0, 'enter': 'pop', 'params': {'text': '1891 · KỸ SƯ', 'size': 54}},
     DATE('1891'), MH()],
    # 5 1893 kỹ sư trưởng, Edsel ra đời
    [photo('edsel', 'edsel-bryant-ford.jpg', [0.5, 0.3], 1.15), DATE('1893'),
     {'type': 'chip', 'text': 'Kỹ sư trưởng', 'x': 1040, 'y': 50, 'align': 'right', 'bg': 'dark', 'size': 30, 'from': 0.3},
     LABEL('EDSEL FORD (1893–1943)', y=940, frm=2.0, size=42)],
    # 6 tự chế xe sau nhà, phố Bagley
    [photo('first', 'the-triumph-of-an-idea-ford-s-first-car.jpg', [0.5, 0.55], 1.15), DATE('58 Bagley Avenue', size=28)],
    # 7 Quadricycle 4/6/1896
    [photo('quad', 'fordquadricycle.jpg', [0.45, 0.55], 1.15), DATE('4/6/1896'), TL(1)],
    # 8 Detroit Automobile Company 8/1899
    [photo('dac', 'detroit-automobile-company-delivery-truck-1900.jpg', [0.5, 0.45], 1.1), DATE('8/1899'),
     LABEL('DETROIT AUTOMOBILE CO.', size=44)],
    # 9 ≈20 xe, ngừng đầu 1901 (cùng ảnh, máy tiến sát)
    [photo('dac', 'detroit-automobile-company-delivery-truck-1900.jpg', [0.55, 0.55], 1.3), DATE('1/1901'),
     {'type': 'counter', 'value': 20, 'prefix': '≈ ', 'suffix': ' CHIẾC', 'label': 'Detroit Automobile Company, 1899–1901', 'from': 0.2, 'dur': 2.0, 'size': 110}],
    # 10 Henry Ford Company 11/1901, rời đi 3/1902
    [pair(('y1902', 'henry-ford-1902-full-cropped.jpg', [0.5, 0.1]), ('r999', 'henry-ford-and-barney-oldfield-with-old-999-1902.jpg', [0.72, 0.5])),
     DATE('11/1901 → 3/1902', size=28), LABEL('HENRY FORD COMPANY', size=46)],
    # 11 thành Cadillac
    [photo('cadillac', '1903-cadillac-model-a-01.jpg', [0.3, 0.6], 1.12), DATE('Cadillac · 1902')],
    # 12 Ford Motor Company 16/6/1903
    [photo('modela', 'ford-model-a-10hp-1903.jpg', [0.45, 0.6], 1.12), DATE('16/6/1903'),
     LABEL('FORD MOTOR COMPANY', size=52, **GOLDBOX), {'type': 'chip', 'text': '39 tuổi', 'x': 540, 'y': 1030, 'align': 'center', 'bg': 'dark', 'size': 28, 'from': 1.2}, TL(2)],
    # 13 Model T 1/10/1908
    [photo('ad', 'ford-model-t-advertisement.jpg', [0.5, 0.22], 1.1), DATE('1/10/1908'), TL(3)],
    # 14 Highland Park 1910
    [photo('hpext', 'ford-motor-company-detroit-michigan.jpg', [0.62, 0.6], 1.12), DATE('Highland Park · 1910', size=28)],
    # 15 dây chuyền 1913
    [photo('hp', 'assembly-line-at-the-ford-motor-company-s-highland-park-plan.jpg', [0.45, 0.5], 1.15), DATE('1913'), TL(4)],
    # 16 hơn 12 giờ → 93 phút
    [photo('mag', 'ford-assembly-line-1913.jpg', [0.4, 0.5], 1.12), DATE('Hơn 12 giờ → 93 phút', size=28),
     {'type': 'counter', 'start': 720, 'value': 93, 'suffix': ' PHÚT', 'label': 'Lắp một chiếc xe · 1913–1914', 'from': 0.3, 'dur': 2.6, 'size': 110}],
    # 17 lương 5 USD/ngày 5/1/1914
    [photo('shift', 'change-of-work-shift-at-ford-motor-company.jpg', [0.5, 0.55], 1.12), DATE('5/1/1914'),
     {'type': 'counter', 'value': 5, 'suffix': ' USD / NGÀY', 'label': 'Hơn gấp đôi mức cũ (2,34 USD)', 'from': 1.0, 'dur': 1.0, 'size': 104}],
    # 18 River Rouge khởi công 1917
    [photo('rouge', 'ford-industries-river-rouge-mich-62380.jpg', [0.5, 0.8], 1.15), DATE('Khởi công 1917', size=28)],
    # 19 1919 Edsel chủ tịch, mua lại cổ phần
    [pair(('y1919', 'henry-ford-1919.jpg', [0.5, 0.3]), ('edsel', 'edsel-bryant-ford.jpg', [0.5, 0.3])), DATE('1919'),
     LABEL('EDSEL LÀM CHỦ TỊCH', y=900, frm=0.6, size=44), {'type': 'chip', 'text': 'Gia đình Ford nắm toàn bộ cổ phần', 'x': 540, 'y': 1010, 'align': 'center', 'bg': 'dark', 'size': 28, 'from': 2.4}],
    # 20 Dearborn Independent 1920–1927
    [photo('di', 'dearborn-independent-1927-06-11-a.jpg', [0.5, 0.1], 1.08), DATE('1920–1927')],
    # 21 xin lỗi 1927, báo đóng cửa
    [photo('y1927', 'henry-ford-2-9-27-lccn2016842846.jpg', [0.5, 0.45], 1.15), DATE('1927'),
     LABEL('CÔNG KHAI XIN LỖI', y=900, frm=0.4, size=44), {'type': 'chip', 'text': 'Báo đóng cửa cuối 1927', 'x': 540, 'y': 1010, 'align': 'center', 'bg': 'dark', 'size': 28, 'from': 1.8}],
    # 22 Model T thứ 15 triệu 5/1927
    [photo('t15m', 'ford-model-t-serial-no-15-000-000-built-may-1927.jpg', [0.5, 0.55], 1.12), DATE('5/1927'),
     {'type': 'counter', 'value': 15, 'suffix': ' TRIỆU', 'label': 'Chiếc Model T, 1908–1927', 'from': 0.6, 'dur': 1.4, 'size': 110}],
    # 23 Model A 12/1927, River Rouge xong 1928
    [pair(('a1928', '1928-ford-model-a-tudor-55-a.jpg', [0.5, 0.55]), ('rouge', 'ford-industries-river-rouge-mich-62380.jpg', [0.5, 0.8]), split='v'),
     DATE('12/1927'), {'type': 'chip', 'text': 'River Rouge · 1928', 'x': 40, 'y': 590, 'from': 3.0, 'bg': 'gold', 'size': 28}, TL(5)],
    # 24 1937 Battle of the Overpass
    [photo('overpass', 'labor-strike-ford-motor-company-walter-reuther-fifth-from-th.jpg', [0.5, 0.5], 1.1), DATE('26/5/1937')],
    # 25 hợp đồng UAW 20/6/1941
    [photo('wr1941', 'henry-ford-at-the-construction-site-for-the-willow-run-bombe.jpg', [0.5, 0.35], 1.1), DATE('20/6/1941'),
     LABEL('HỢP ĐỒNG ĐẦU TIÊN VỚI UAW', y=930, frm=1.5, size=40)],
    # 26 Edsel mất 5/1943
    [photo('he1928', 'henry-ford-et-son-fils-edsel-pacific-btv1b531952268.jpg', [0.55, 0.4], 1.15), DATE('5/1943')],
    # 27 Henry Ford II 9/1945
    [photo('hf2', 'henry-ford-ii-yale-race-cropped.jpg', [0.5, 0.3], 1.12), DATE('9/1945'), LABEL('HENRY FORD II', y=940, frm=1.2, size=46)],
    # 28 mất 7/4/1947 tại Fair Lane
    [photo('fair', 'fair-lane.jpg', [0.62, 0.45], 1.12), DATE('7/4/1947'), TL(6)],
    # 29 Quadricycle ở bảo tàng
    [photo('quadm', '1896-ford-quadricycle-runabout-14454150721.jpg', [0.5, 0.55], 1.15), DATE('The Henry Ford · Dearborn', size=28)],
    # 30 khung kết
    [photo('tenm', 'first-and-ten-millionth-ford.jpg', [0.6, 0.5], 1.15), LABEL('HENRY FORD · 1863–1947', y=930, frm=0.0, size=52, **GOLDBOX), TL(6, 0.01)],
]
assert len(shots) == len(B), (len(shots), len(B))  # 29 câu + khung kết
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(B) else END)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'CUỘC ĐỜI *HENRY FORD*\nTỪ TRANG TRẠI ĐẾN *MODEL T*',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
