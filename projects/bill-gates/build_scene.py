#!/usr/bin/env python3
"""Dựng scene.json cho phim "Cuộc đời Bill Gates" (phong cách ty-phu). Chạy: python3 build_scene.py
Mỗi câu một hình (narration.txt), cắt theo captions-audio.json (+ LEAD). Không sfx (lessons: không tiếng sẹt sẹt).
Yêu cầu người dùng: "Tỉ phú billgate, có video, làm thật chi tiết" → kể theo dòng đời 1955 – 2026, 5 cảnh clip video thật
(Nhà Trắng 2016 PD; ITU 2015, Stanford 2018, Modi 2024 CC BY) từ Commons.
Không dùng thang năm (`timeline`), như mẫu Zuckerberg. Ảnh thật Commons (credit dưới ảnh). Khoảnh khắc không có ảnh
tự do: thẻ chữ trên ô tối, gắn chip Minh họa. Không người que, không ảnh AI."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.0, 2)  # khung kết (kéo dài cảnh cuối)

# từ khóa vàng trong phụ đề (chuỗi con xuất hiện lần đầu trong câu)
KW = ['Windows', '1,4', 'Bill', '1955', 'teletype', 'Paul', 'Traf-O-Data', 'Harvard', 'Altair', 'BASIC',
      'Micro-Soft', 'Bellevue', 'IBM', 'MS-DOS', 'IBM', 'Windows', '21', '31', 'Melinda', 'giàu',
      'độc', 'Steve', 'chia', 'Quỹ', '2008', 'Giving', 'Huân', 'Paul', 'hội', 'ly',
      'toàn', '121', 'teletype', 'bình']
assert len(KW) == len(cap), (len(KW), len(cap))
KEY = []
for k, c in zip(KW, cap):
    t = c['text']; i = t.find(k); assert i >= 0, (k, t)
    j = i + len(k)
    while j < len(t) and t[j] not in ' ,.;:?': j += 1
    KEY.append(t[:i] + '*' + t[i:j] + '*' + t[j:])

PH = json.load(open(os.path.join(HERE, 'photos', 'commons.json')))
P, CL = 'photos/', 'clips/'
# khóa ngắn → (tên File: trên Commons, dòng credit hiện dưới ảnh)
CR = {
    'b92': ('File:Building92microsoft.jpg', 'Tòa 92, trụ sở Microsoft, Redmond (ảnh 2016) · Coolcaesar · CC BY-SA 4.0'),
    'lake70': ('File:Paul Allen and Bill Gates at Lakeside School in 1970.jpg', 'Paul Allen (trái) và Bill Gates ở Lakeside, 1970 · Bruce Burgess · PD'),
    'lakecamp': ('File:Lakeside School (Seattle) Upper Campus, Red Square.jpg', 'Trường Lakeside, Seattle (ảnh 2020) · Ragesoss · CC BY-SA 4.0'),
    'tty': ('File:Teletype Model 33 - 48930224272.jpg', 'Máy Teletype Model 33 (ảnh 2019) · stiefkind · CC0'),
    'traf': ('File:Traf-O-Data Computer.jpg', 'Máy Traf-O-Data (ảnh 2007) · Michael Holley · PD'),
    'harvard': ('File:2014-04-03-Harvard-Yard-Cambridge-MA.jpg', 'Harvard Yard (ảnh 2014) · Gunnar Klack · CC BY-SA 4.0'),
    'altair': ('File:Altair 8800, Smithsonian Museum.jpg', 'Altair 8800, Bảo tàng Smithsonian (ảnh 2003) · Ed Uthman · CC BY-SA 2.0'),
    'basic': ('File:Altair Basic Sign.jpg', 'Mã nguồn Altair BASIC, 1975 (ảnh 2007) · Michael Holley · PD'),
    'tape': ('File:Micro-soft Altair BASIC Interpreter Source Tape (1975) - Computer History Museums.jpg', 'Băng giấy BASIC của Micro-soft, 1975 (ảnh 2013) · Michael Hicks · CC BY 2.0'),
    'ibmpc': ("File:183 MNACTEC (Terrassa), exposició L'Enigma de l'Ordinador, IBM PC 5150 (1981).jpg", 'IBM PC 5150 (1981), bảo tàng MNACTEC (ảnh 2026) · Enric · CC BY-SA 4.0'),
    'ibmms': ("File:192 MNACTEC (Terrassa), exposició L'Enigma de l'Ordinador, l'univers IBM-Microsoft.jpg", 'Máy IBM PC và phần mềm Microsoft, bảo tàng MNACTEC (ảnh 2026) · Enric · CC BY-SA 4.0'),
    'dos': ('File:86-DOS running assembler and HEX2BIN (screenshot).png', 'Màn hình 86-DOS, bản 1981 (chạy giả lập) · Retron · PD'),
    'tandy': ('File:Bill Gates with Tandy 2000 running Windows 1.0 (1984).jpg', 'Bill Gates với bản thử Windows 1.0, 11/1984 · Tandy (quảng cáo Byte) · PD'),
    'davos09': ('File:Remy Steinegger - World Economic Forum - Melinda French Gates, Bill Gates - World Economic Forum Annual Meeting Davos 2009 (by-sa).jpg', 'Melinda và Bill Gates, Davos (ảnh 30/1/2009) · Remy Steinegger / WEF · CC BY-SA 2.0'),
    'davos97': ('File:Bill Gates - World Economic Forum Annual Meeting Davos 1997.jpg', 'Bill Gates tại Davos, 1997 · World Economic Forum · CC BY-SA 2.0'),
    'usvms': ('File:Bill Gates - United States v. Microsoft.jpg', 'Bill Gates khai trong vụ kiện, 27/8/1998 · Bộ Tư pháp Mỹ · PD'),
    'g2001': ('File:Bill Gates (cropped).jpg', 'Bill Gates ở Belgrade, 6/8/2001 · Demokratska Stranka · GFDL'),
    'ballmer': ('File:Ballmer Ponders Windows 7 (3952644038).jpg', 'Steve Ballmer (ảnh 2009) · Steve Jurvetson · CC BY 2.0'),
    'gfvc': ('File:Bill & Melinda Gates Foundation Visitor Center, Seattle, Washington, USA - 20150811-01.JPG', 'Quỹ Gates, Seattle (ảnh 2015) · Jacklee · CC BY-SA 4.0'),
    'davos08': ('File:Bill Gates - World Economic Forum Annual Meeting Davos 2008.jpg', 'Bill Gates tại Davos, 24/1/2008 · Remy Steinegger / WEF · CC BY-SA 2.0'),
    'g2010': ('File:Bill Gates in 2010.jpg', 'Bill Gates, 22/4/2010 · Bộ Tài chính Mỹ · PD'),
    'allen': ('File:Paul G. Allen (cropped).jpg', 'Paul Allen · Miles Harris · CC BY-SA 3.0'),
    'g2020': ('File:Bill Gates (2020) 01.jpg', 'Bill Gates, 14/9/2020 · The Times of India · CC BY 3.0'),
    'ec25': ('File:Bill Gates at the European Commission - 2025 - P067383-987995 (cropped).jpg', 'Bill Gates ở Brussels, 25/6/2025 · Bogdan Hoyaux / © EU (dùng lại, ghi nguồn)'),
    'ec26': ('File:Visit of Bill Gates, Chair of the Gates Foundation and Founder of Breakthrough Energy, to the EC (P-070758-00-02).jpg', 'Bill Gates ở Brussels, 21/10/2026 · Lukasz Kobus / © EU (dùng lại, ghi nguồn)'),
}
CREDIT_OVERRIDE = json.load(open(os.path.join(HERE, 'photos', 'credits.json'))) if os.path.exists(os.path.join(HERE, 'photos', 'credits.json')) else {}
CLIPS = {c['file']: c['credit'] for c in json.load(open(os.path.join(HERE, 'clips', 'clips.json')))}


def ph(key):
    f, cr = CR[key]
    return P + PH[f]['path'], CREDIT_OVERRIDE.get(key, cr)


MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
CHIP = lambda txt, y=1010, frm=1.0, size=28, bg='dark': {'type': 'chip', 'text': txt, 'x': 540, 'y': y, 'align': 'center', 'bg': bg, 'size': size, 'from': frm}
LABEL = lambda txt, y=930, frm=0.5, size=46, **kw: {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': txt, 'size': size, **kw}}
COUNT = lambda value, suffix='', label='', frm=0.4, dur=1.4, **kw: {'type': 'counter', 'value': value, 'suffix': suffix, 'label': label, 'from': frm, 'dur': dur, 'size': kw.pop('size', 110), **kw}
DARK = '#0B111C'
GOLDBOX = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}
REDBOX = {'fill': '#FF5A4E', 'color': '#FFFFFF', 'stroke': '#111111'}


def photo(key, focus, kb=1.12, **kw):
    path, cr = ph(key)
    return {'type': 'panel', 'path': path, 'focus': focus, 'kenburns': kb, 'credit': cr, **kw}


def clip(file, focus=(0.5, 0.5), seek=0.0, **kw):
    return {'type': 'panel', 'path': CL + file, 'focus': list(focus), 'seek': seek, 'credit': CLIPS[file], **kw}


def pair(a, b, split='h'):
    out = []
    for k, fc in (a, b):
        path, cr = ph(k); out.append({'path': path, 'focus': fc, 'credit': cr})
    return {'type': 'panel', 'split': split, 'paths': out}


def card(title, sub=None, big=None, box=GOLDBOX, date=None):
    """Ô tối + thẻ chữ (khoảnh khắc không có ảnh tự do), luôn gắn chip Minh họa."""
    els = [{'type': 'panel', 'bg': DARK},
           {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 380, 'from': 0.1, 'enter': 'pop', 'params': {'text': title, 'size': 52, **box}}]
    if sub: els.append({'type': 'chip', 'text': sub, 'x': 540, 'y': 500, 'align': 'center', 'bg': 'dark', 'size': 32, 'from': 0.5})
    if big: els.append({'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 720, 'from': 1.0, 'enter': 'pop', 'params': {'text': big, 'size': 54}})
    if date: els.append(DATE(date))
    els.append(MH())
    return els


shots = [
    # 1 Mỗi ngày bạn bật máy tính, thấy logo Windows… (trụ sở Microsoft)
    [photo('b92', [0.5, 0.5], 1.15), LABEL('WINDOWS · WORD · EXCEL', y=930, frm=1.8, size=46, **GOLDBOX)],
    # 2 1,4 tỉ thiết bị Windows 10/11 mỗi tháng (2022) (clip thật ITU 2015)
    [clip('itu-mid.mp4', (0.5, 0.4)), DATE('2022'),
     COUNT(1.4, ' TỈ', 'Thiết bị chạy Windows 10/11 mỗi tháng', frm=1.6, dur=1.6, decimals=1, prefix='> ', size=120)],
    # 3 cậu bé mê máy tính tên Bill Gates (clip thật Stanford 2018)
    [clip('stanford-close.mp4', (0.45, 0.4)), LABEL('BILL GATES', y=940, frm=1.6, size=56, **GOLDBOX)],
    # 4 sinh 28/10/1955 ở Seattle (không có ảnh tự do → thẻ chữ)
    card('28/10/1955', 'Seattle · bang Washington', 'WILLIAM HENRY GATES III'),
    # 5 1968 Lakeside, máy teletype mua bằng tiền hội các bà mẹ bán đồ cũ
    [pair(('lakecamp', [0.5, 0.5]), ('tty', [0.5, 0.5])), DATE('1968'),
     LABEL('MÁY TELETYPE Ở TRƯỜNG LAKESIDE', y=930, frm=2.0, size=40, **GOLDBOX), CHIP('Gates 13 tuổi', y=1010, frm=4.0, bg='gold')],
    # 6 cùng Paul Allen lập nhóm lập trình
    [photo('lake70', [0.5, 0.4], 1.12), DATE('1968 – 1970'), LABEL('PAUL ALLEN & BILL GATES', y=940, frm=0.8, size=44)],
    # 7 Traf-O-Data 1972
    [photo('traf', [0.5, 0.5], 1.15), DATE('1972'), LABEL('TRAF-O-DATA', y=880, frm=0.8, size=52, **GOLDBOX),
     CHIP('Thất bại · bài học đầu tiên', y=990, frm=4.2, bg='dark')],
    # 8 Harvard 1973
    [photo('harvard', [0.5, 0.5], 1.15), DATE('1973'), LABEL('ĐẠI HỌC HARVARD', y=930, frm=0.6)],
    # 9 Popular Electronics 1/1975, Altair 8800
    [photo('altair', [0.5, 0.5], 1.18), DATE('1/1975'), LABEL('ALTAIR 8800', y=930, frm=2.6, size=52, **GOLDBOX)],
    # 10 BASIC cho Altair, bán cho MITS
    [photo('basic', [0.5, 0.35], 1.2), DATE('1975'), LABEL('ALTAIR BASIC → MITS', y=930, frm=1.4, size=46)],
    # 11 4/4/1975 Micro-Soft, bỏ học Harvard
    [photo('tape', [0.5, 0.5], 1.15), DATE('4/4/1975'), LABEL('MICRO-SOFT', y=880, frm=1.2, size=56, **GOLDBOX),
     CHIP('Bỏ học Harvard', y=990, frm=3.8, bg='dark')],
    # 12 1/1/1979 chuyển về Bellevue
    card('ALBUQUERQUE → BELLEVUE', 'Microsoft về gần quê nhà Seattle', None, date='1/1/1979'),
    # 13 1980 IBM cần hệ điều hành
    [photo('ibmpc', [0.5, 0.5], 1.15), DATE('1980'), LABEL('IBM CẦN HỆ ĐIỀU HÀNH', y=930, frm=0.8, size=46)],
    # 14 86-DOS → MS-DOS, cấp phép cho IBM, giữ quyền bán cho hãng khác
    [photo('dos', [0.5, 0.5], 1.08), DATE('1981'), LABEL('86-DOS → MS-DOS', y=860, frm=1.2, size=50, **GOLDBOX),
     CHIP('Giữ quyền bán cho hãng khác', y=980, frm=3.8, bg='gold')],
    # 15 12/8/1981 IBM PC ra mắt, máy tương thích mua giấy phép Microsoft
    [photo('ibmms', [0.5, 0.5], 1.15), DATE('12/8/1981'), LABEL('IBM PC RA MẮT', y=880, frm=0.8, size=50, **GOLDBOX),
     CHIP('Máy tương thích cũng mua giấy phép Microsoft', y=990, frm=3.6, size=26)],
    # 16 20/11/1985 Windows 1.0, 100 USD
    [photo('tandy', [0.5, 0.45], 1.12), DATE('20/11/1985'), COUNT(100, ' USD', 'Giá Windows 1.0', frm=2.8, dur=1.2)],
    # 17 13/3/1986 IPO 21 USD (không có ảnh tự do → thẻ chữ)
    card('MICROSOFT LÊN SÀN', 'Ngày 13/3/1986', None, date='13/3/1986') +
    [COUNT(21, ' USD', 'Giá mỗi cổ phiếu khi IPO', frm=1.6, dur=1.2)],
    # 18 1987 tỉ phú 31 tuổi
    card('TỈ PHÚ Ở TUỔI 31', 'Trẻ nhất thời bấy giờ', None, date='1987') +
    [COUNT(31, ' TUỔI', 'Tỉ phú trẻ nhất khi đó', frm=0.8, dur=1.0)],
    # 19 1994 cưới Melinda French
    [photo('davos09', [0.5, 0.35], 1.12), DATE('1994'), LABEL('KẾT HÔN · HAWAII', y=940, frm=1.6, size=48, **GOLDBOX)],
    # 20 1995 Forbes giàu nhất thế giới 12,9 tỉ; Windows 95
    [photo('davos97', [0.5, 0.35], 1.12), DATE('1995'),
     COUNT(12.9, ' TỈ USD', 'Forbes: người giàu nhất thế giới', frm=1.2, dur=1.4, decimals=1),
     CHIP('Windows 95: hơn 1 triệu bản trong 4 ngày', y=990, frm=5.0, bg='gold', size=26)],
    # 21 18/5/1998 Bộ Tư pháp kiện độc quyền
    [photo('usvms', [0.5, 0.4], 1.12), DATE('18/5/1998'), LABEL('MỸ KIỆN MICROSOFT ĐỘC QUYỀN', y=930, frm=1.0, size=42, **REDBOX)],
    # 22 1/2000 nhường ghế CEO cho Steve Ballmer
    [pair(('g2001', [0.5, 0.3]), ('ballmer', [0.5, 0.35])), DATE('1/2000'), LABEL('CEO MỚI: STEVE BALLMER', y=930, frm=1.6, size=44, **GOLDBOX)],
    # 23 6/2000 lệnh chia đôi, 2001 phúc thẩm hủy, dàn xếp (không có ảnh tự do → thẻ chữ)
    card('LỆNH CHIA ĐÔI MICROSOFT', 'Tòa sơ thẩm · tháng 6/2000', '2001: PHÚC THẨM HỦY LỆNH', box=REDBOX, date='2000 – 2001') +
    [CHIP('Hai bên dàn xếp', y=850, frm=3.8, bg='gold', size=30)],
    # 24 2000 lập Quỹ Bill & Melinda Gates
    [photo('gfvc', [0.5, 0.5], 1.15), DATE('2000'), LABEL('QUỸ BILL & MELINDA GATES', y=880, frm=1.0, size=44, **GOLDBOX),
     CHIP('Y tế toàn cầu', y=990, frm=2.8, bg='dark')],
    # 25 6/2008 thôi toàn thời gian ở Microsoft
    [photo('davos08', [0.5, 0.4], 1.04), DATE('6/2008'), LABEL('RỜI TOÀN THỜI GIAN', y=930, frm=1.2, size=46)],
    # 26 2010 Giving Pledge
    [photo('g2010', [0.5, 0.35], 1.12), DATE('2010'), LABEL('GIVING PLEDGE', y=880, frm=1.6, size=52, **GOLDBOX),
     CHIP('Cùng Melinda Gates và Warren Buffett', y=990, frm=3.0, size=26)],
    # 27 22/11/2016 Huân chương Tự do (clip thật Nhà Trắng)
    [clip('pmf-medal.mp4', (0.5, 0.45)), DATE('22/11/2016'), LABEL('HUÂN CHƯƠNG TỰ DO', y=940, frm=2.4, size=46, **GOLDBOX)],
    # 28 2018 Paul Allen qua đời
    [photo('allen', [0.5, 0.35], 1.1), DATE('15/10/2018'), LABEL('PAUL ALLEN · 1953 – 2018', y=940, frm=0.8, size=44)],
    # 29 3/2020 rời HĐQT Microsoft
    [photo('g2020', [0.5, 0.35], 1.12), DATE('3/2020'), LABEL('RỜI HĐQT MICROSOFT', y=940, frm=0.8, size=46, **GOLDBOX)],
    # 30 2021 ly hôn (không dùng ảnh riêng tư → thẻ chữ)
    card('LY HÔN', 'Sau 27 năm chung sống', None, date='2021'),
    # 31 8/5/2025 cho đi gần hết tài sản, quỹ đóng cửa 2045
    [photo('ec25', [0.5, 0.35], 1.12), DATE('8/5/2025'), LABEL('CHO ĐI GẦN NHƯ TOÀN BỘ TÀI SẢN', y=880, frm=1.0, size=38, **GOLDBOX),
     CHIP('Quỹ Gates đóng cửa: 31/12/2045', y=990, frm=4.4, bg='gold', size=30)],
    # 32 tài sản theo Bloomberg 18/11/2026
    [photo('ec26', [0.3, 0.0], 1.06), DATE('Bloomberg · 18/11/2026', size=28),
     COUNT(121, ' TỈ USD', 'Theo Bloomberg, 18/11/2026 · hạng 17 thế giới', frm=2.0, dur=1.6, prefix='≈ ')],
    # 33 Lần tới khi bật máy tính… (clip thật 2024)
    [clip('modi-garden.mp4', (0.3, 0.5)), DATE('Từ 1968 đến hôm nay', size=28)],
    # 34 Bạn muốn video tiếp theo về ai? Bình luận (+ khung kết 2 s) (clip thật ITU 2015)
    [clip('itu-close.mp4', (0.5, 0.35)),
     LABEL('VIDEO TIẾP THEO LÀ AI?', y=860, frm=0.3, size=50, **GOLDBOX), LABEL('ĐỂ LẠI DƯỚI BÌNH LUẬN', y=965, frm=1.6, size=44)],
]
assert len(shots) == len(cap), (len(shots), len(cap))
for els in shots:
    assert not any(e.get('type') == 'timeline' for e in els), 'không dùng thang năm (như mẫu Zuckerberg)'
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(cap) else END)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'CUỘC ĐỜI *BILL GATES*\nTỪ CẬU HỌC SINH ĐẾN *MICROSOFT*',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
