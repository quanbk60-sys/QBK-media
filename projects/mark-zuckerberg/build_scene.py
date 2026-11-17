#!/usr/bin/env python3
"""Dựng scene.json cho phim "Cuộc đời Mark Zuckerberg" (phong cách ty-phu). Chạy: python3 build_scene.py
Mỗi câu một hình (narration.txt), cắt theo captions-audio.json (+ LEAD). Không sfx (lessons: không tiếng sẹt sẹt).
Yêu cầu người dùng: mở đầu nói về việc lướt Facebook mỗi ngày; kết hỏi nhân vật tiếp theo; KHÔNG dùng thang năm
(`timeline`) ở bất kỳ cảnh nào; có dùng clip video thật (5 cảnh clip, Nhà Trắng, phạm vi công cộng, Commons).
Ảnh thật Commons (credit dưới ảnh). Khoảnh khắc không có ảnh tự do: thẻ chữ trên ô tối, gắn chip Minh họa. Không người que."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.0, 2)  # khung kết (kéo dài cảnh cuối)

# từ khóa vàng trong phụ đề (chuỗi con xuất hiện lần đầu trong câu)
KW = ['Facebook', '3,64', 'Mark', '1984', 'Harvard', 'Facemash', 'TheFacebook', 'nửa', 'Palo', 'từ',
      'Bảng', '65', 'Time', 'Obama', 'Instagram', 'Nasdaq', 'Priscilla', 'WhatsApp', '99%', 'Stanford',
      'danh', '87', 'điều', '5', 'Meta', '26%', '217', 'ký', 'bình']
assert len(KW) == len(cap), (len(KW), len(cap))
KEY = []
for k, c in zip(KW, cap):
    t = c['text']; i = t.find(k); assert i >= 0, (k, t)
    j = i + len(k)
    while j < len(t) and t[j] not in ' ,.;:?': j += 1
    KEY.append(t[:i] + '*' + t[i:j] + '*' + t[j:])

P, CL = 'photos/', 'clips/'
CR = {
    'y2005': 'Mark Zuckerberg, 23/11/2005 · Elaine Chan & Priscilla Chan · CC BY 2.5',
    'yard14': 'Harvard Yard (ảnh 2014) · Gunnar Klack · CC BY-SA 4.0',
    'kirk': 'Kirkland House, Harvard (ảnh 2013) · Bostonian13 · CC BY-SA 3.0',
    'yard09': 'Harvard Yard (ảnh 2009) · Tim Sackton · CC BY-SA 2.0',
    'pa': 'Văn phòng Facebook, Palo Alto (ảnh 2009) · Coolcaesar · CC BY-SA 3.0',
    'f8_07': 'Zuckerberg tại f8, 24/5/2007 · Morgan Sherwood · CC BY 2.0',
    'f8_08': 'Zuckerberg tại f8, 23/7/2008 · Brian Solis · CC BY 2.0',
    'pc10': 'Zuckerberg họp báo, 15/11/2010 · Robert Scoble · CC BY 2.0',
    'tc12': 'Zuckerberg tại TechCrunch Disrupt, 11/9/2012 · TechCrunch · CC BY 2.0',
    'nasdaq': 'Bảng điện chào Facebook lên Nasdaq, 17/5/2012 · ProducerMatthew · CC BY-SA 3.0',
    'prague': 'Priscilla Chan và Mark Zuckerberg, Praha, 23/5/2013 · Lukasz Porwol · CC BY 2.0',
    'mwc14': 'Zuckerberg tại MWC Barcelona, 24/2/2014 · Dan Taylor / Tech.eu · CC BY 2.0',
    'f8_15': 'Zuckerberg tại F8, 25/3/2015 · Maurizio Pesce · CC BY 2.0',
    'f8_17': 'Zuckerberg tại F8, 18/4/2017 · Anthony Quintano · CC BY 2.0',
    'ca': 'Cambridge Analytica + Facebook (ảnh 12/2018) · Book Catalog · CC BY 2.0',
    'metasign': 'Biển Meta, 1 Hacker Way (ảnh 5/2022) · Nokia621 · CC BY-SA 4.0',
    'metahq': 'Trụ sở Meta, Menlo Park (ảnh 3/2022) · LPS.1 · CC0',
    'wh26': 'Zuckerberg tại Nhà Trắng, 29/9/2026 · Daniel Torok (Nhà Trắng) · PD',
    'y2025': 'Mark Zuckerberg, 23/9/2025 · Jeff Sainlar (Meta) · CC BY-SA 4.0',
}
CLIPS = {c['file']: c['credit'] for c in json.load(open(os.path.join(HERE, 'clips', 'clips.json')))}

MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
CHIP = lambda txt, y=1010, frm=1.0, size=28, bg='dark': {'type': 'chip', 'text': txt, 'x': 540, 'y': y, 'align': 'center', 'bg': bg, 'size': size, 'from': frm}
LABEL = lambda txt, y=930, frm=0.5, size=46, **kw: {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': txt, 'size': size, **kw}}
COUNT = lambda value, suffix='', label='', frm=0.4, dur=1.4, **kw: {'type': 'counter', 'value': value, 'suffix': suffix, 'label': label, 'from': frm, 'dur': dur, 'size': kw.pop('size', 110), **kw}
DARK = '#0B111C'
GOLDBOX = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}
REDBOX = {'fill': '#FF5A4E', 'color': '#FFFFFF', 'stroke': '#111111'}


def photo(key, file, focus, kb=1.12, **kw):
    return {'type': 'panel', 'path': P + file, 'focus': focus, 'kenburns': kb, 'credit': CR[key], **kw}


def clip(file, focus=(0.5, 0.5), seek=0.0):
    return {'type': 'panel', 'path': CL + file, 'focus': list(focus), 'seek': seek, 'credit': CLIPS[file]}


def pair(a, b, split='h'):
    return {'type': 'panel', 'split': split, 'paths': [{'path': P + f, 'focus': fc, 'credit': CR[k]} for k, f, fc in (a, b)]}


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
    # 1 Mỗi ngày, bạn mở Facebook… (clip thật: hội trường Facebook, 2011)
    [clip('townhall-logo-a.mp4', (0.66, 0.4))],
    # 2 3,64 tỉ người mỗi ngày (9/2026)
    [clip('townhall-crowd.mp4', (0.5, 0.5)), DATE('9/2026'),
     COUNT(3.64, ' TỈ', 'Người dùng ứng dụng Meta mỗi ngày', frm=1.4, dur=1.8, decimals=2, size=120)],
    # 3 cậu sinh viên 19 tuổi
    [photo('y2005', 'markzuckerberg.jpg', [0.5, 0.35], 1.15), DATE('2005'), LABEL('MARK ZUCKERBERG', y=940, frm=1.0, size=50, **GOLDBOX)],
    # 4 sinh 14/5/1984, White Plains (không có ảnh tự do → thẻ chữ)
    card('14/5/1984', 'White Plains · New York', 'BỐ NHA SĨ · MẸ BÁC SĨ TÂM THẦN'),
    # 5 vào Harvard 2002
    [photo('yard14', '2014-04-03-harvard-yard-cambridge-ma.jpg', [0.5, 0.5], 1.15), DATE('2002'), LABEL('ĐẠI HỌC HARVARD', y=930, frm=0.6)],
    # 6 Facemash 10/2003
    card('FACEMASH', 'Trang web so ảnh sinh viên', 'ĐÓNG SAU VÀI NGÀY', box=REDBOX, date='10/2003'),
    # 7 TheFacebook 4/2/2004, Kirkland House
    [photo('kirk', 'kirkland-house.jpg', [0.5, 0.45], 1.15), DATE('4/2/2004'), LABEL('THEFACEBOOK', y=930, frm=1.6, size=56, **GOLDBOX)],
    # 8 hơn một nửa sinh viên trong một tháng
    [photo('yard09', 'autumn-days-in-harvard-yard-4092139642.jpg', [0.5, 0.6], 1.15), DATE('3/2004'),
     COUNT(50, '%', 'Sinh viên đại học Harvard · sau 1 tháng', frm=0.3, dur=1.4, prefix='> ')],
    # 9 Palo Alto, Peter Thiel 500.000 USD, bỏ học
    [photo('pa', 'facebook-headquarters-building.jpg', [0.45, 0.5], 1.12), DATE('Hè 2004'),
     COUNT(500, ' NGHÌN USD', 'Peter Thiel đầu tư', frm=1.6, dur=1.4), CHIP('Palo Alto · California', y=960, frm=0.4)],
    # 10 Yahoo 2006 ≈ 1 tỉ, từ chối
    [photo('f8_07', 'mark-zuckerberg-513645424.jpg', [0.55, 0.45], 1.15), DATE('2006'),
     LABEL('YAHOO: ≈ 1 TỈ USD', y=860, frm=0.8, size=46), LABEL('TỪ CHỐI', y=960, frm=3.4, size=50, **REDBOX)],
    # 11 Bảng tin 9/2006, mở cho mọi người từ 13 tuổi
    card('NEWS FEED · BẢNG TIN', 'Facebook, tháng 9/2006', 'MỞ CHO MỌI NGƯỜI TỪ 13 TUỔI', date='9/2006'),
    # 12 dàn xếp ConnectU 2008, 65 triệu USD
    [photo('f8_08', 'mark-zuckerberg-f8-keynote-2696181147.jpg', [0.55, 0.55], 1.12), DATE('2008'),
     COUNT(65, ' TRIỆU USD', 'Dàn xếp vụ kiện ConnectU', frm=2.6, dur=1.4)],
    # 13 Time Nhân vật của năm 2010
    [photo('pc10', 'facebook-press-conference-1.jpg', [0.15, 0.5], 1.15), DATE('2010'), LABEL('TIME · NHÂN VẬT CỦA NĂM', y=930, frm=0.6, size=46, **GOLDBOX)],
    # 14 Obama tới trụ sở Facebook 20/4/2011 (clip thật)
    [clip('townhall-close.mp4', (0.47, 0.5)), DATE('20/4/2011')],
    # 15 Instagram 4/2012, ≈ 1 tỉ USD
    [photo('tc12', 'mark-zuckerberg-techcrunch-2012.jpg', [0.42, 0.4], 1.15), DATE('4/2012'),
     COUNT(1, ' TỈ USD', 'Facebook mua Instagram', frm=1.0, dur=0.8, prefix='≈ ')],
    # 16 IPO 18/5/2012
    [photo('nasdaq', 'facebook-on-nasdaq.jpg', [0.6, 0.4], 1.12), DATE('18/5/2012'),
     COUNT(104, ' TỈ USD', 'Định giá khi lên sàn · 38 USD/cổ phiếu', frm=2.2, dur=1.6)],
    # 17 cưới Priscilla Chan 19/5/2012
    [photo('prague', 'mark-zuckerberg-in-prague-2013.jpg', [0.5, 0.5], 1.12), DATE('19/5/2012'), LABEL('KẾT HÔN', y=940, frm=1.0, size=50, **GOLDBOX)],
    # 18 WhatsApp 19 tỉ, Oculus 2 tỉ (2014)
    [photo('mwc14', 'mark-zuckerberg-mobile-world-congress-day-1-tech-eu-83-12751.jpg', [0.35, 0.45], 1.12), DATE('2014'),
     COUNT(19, ' TỈ USD', 'Mua WhatsApp', frm=0.9, dur=1.4), CHIP('Oculus: 2 tỉ USD', y=990, frm=3.6, size=30, bg='gold')],
    # 19 Sáng kiến Chan Zuckerberg 1/12/2015, 99%
    [photo('f8_15', 'mark-zuckerberg-on-stage-at-facebook-s-f8-developers-confere.jpg', [0.6, 0.6], 1.35), DATE('1/12/2015'),
     COUNT(99, '%', 'Cổ phần Facebook cam kết cho CZI', frm=1.4, dur=1.4), CHIP('Khi đó ≈ 45 tỉ USD', y=990, frm=4.4)],
    # 20 GES 2016 Stanford cùng Obama (clip thật, lia từ Obama sang Zuckerberg)
    [clip('ges-pan.mp4', (0.5, 0.5)), DATE('24/6/2016')],
    # 21 Harvard 25/5/2017, tiến sĩ danh dự
    [pair(('f8_17', 'facebook-f8-2017-san-jose-mark-zuckerberg-33740309650.jpg', [0.5, 0.3]), ('yard14', '2014-04-03-harvard-yard-cambridge-ma.jpg', [0.5, 0.5])),
     DATE('25/5/2017'), LABEL('TIẾN SĨ LUẬT DANH DỰ', y=930, frm=2.4, size=46, **GOLDBOX)],
    # 22 Cambridge Analytica 2018, tới 87 triệu người dùng
    [photo('ca', 'cambridge-analytica-facebook-27162719108.jpg', [0.55, 0.45], 1.12), DATE('2018'),
     COUNT(87, ' TRIỆU', 'Người dùng bị thu thập dữ liệu (tối đa)', frm=2.4, dur=1.4, color='red')],
    # 23 điều trần 10–11/4/2018 (không có ảnh tự do → thẻ chữ)
    card('ĐIỀU TRẦN', 'Quốc hội Mỹ · lần đầu', 'THƯỢNG VIỆN 10/4 · HẠ VIỆN 11/4', date='4/2018'),
    # 24 FTC phạt 5 tỉ USD (7/2019)
    card('FTC PHẠT FACEBOOK', 'Ủy ban Thương mại Liên bang Mỹ', None, box=REDBOX, date='7/2019') +
    [COUNT(5, ' TỈ USD', 'Vi phạm quyền riêng tư', frm=0.8, dur=1.0, color='red')],
    # 25 đổi tên Meta 28/10/2021
    [photo('metasign', 'meta-headquarters-sign.jpg', [0.5, 0.45], 1.12), DATE('28/10/2021'), LABEL('FACEBOOK → META', y=950, frm=1.6, size=50, **GOLDBOX)],
    # 26 cổ phiếu −26% ngày 3/2/2022
    [photo('metahq', 'meta-platforms-headquarters-menlo-park-california.jpg', [0.9, 0.72], 1.4), DATE('3/2/2022'),
     COUNT(26, '%', 'Một phiên · mất hơn 230 tỉ USD giá trị', frm=1.4, dur=1.2, prefix='−', color='red')],
    # 27 hôm nay + tài sản theo Forbes 13/11/2026
    [photo('wh26', 'p20260929dt-1655-55561811540-cropped.jpg', [0.5, 0.3], 1.12), DATE('Forbes · 13/11/2026', size=28),
     COUNT(217, ' TỈ USD', 'Theo Forbes, 13/11/2026 · giàu thứ 5 thế giới', frm=2.2, dur=1.6, prefix='≈ ')],
    # 28 lần tới khi lướt Facebook… (clip thật)
    [clip('townhall-logo-b.mp4', (0.66, 0.4)), DATE('Từ 2004 đến hôm nay', size=28)],
    # 29 Bạn muốn video tiếp theo về ai? Bình luận (+ khung kết 2 s)
    [photo('y2025', 'mark-zuckerberg-2025.jpg', [0.5, 0.3], 1.1),
     LABEL('VIDEO TIẾP THEO LÀ AI?', y=860, frm=0.3, size=50, **GOLDBOX), LABEL('ĐỂ LẠI DƯỚI BÌNH LUẬN', y=965, frm=1.8, size=44)],
]
assert len(shots) == len(cap), (len(shots), len(cap))
for els in shots:
    assert not any(e.get('type') == 'timeline' for e in els), 'người dùng yêu cầu bỏ thang năm'
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(cap) else END)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'CUỘC ĐỜI *MARK ZUCKERBERG*\nTỪ KÝ TÚC XÁ ĐẾN *META*',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
