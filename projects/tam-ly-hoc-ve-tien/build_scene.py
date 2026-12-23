#!/usr/bin/env python3
"""Dựng scene.json cho phim "Tâm lý học về tiền: những câu đáng nhớ" (phong cách ty-phu). Chạy: python3 build_scene.py
Khuôn như projects/bill-gates/build_scene.py: mỗi câu (narration.txt) một hình, cắt theo captions-audio.json (+ LEAD).
captions-audio.json ở đây là 93 cụm (captions-phrases.txt), gom lại thành 22 câu để cắt cảnh. Không sfx.
Ảnh thật Commons (credit dưới ảnh). 6 câu trích Housel hiện bằng thẻ chữ `quote` (bản dịch QBK + dòng nguyên văn tiếng Anh),
luôn gắn chip Minh họa. Không ảnh bìa sách, không ảnh Housel, không người que, không ảnh AI."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
SENT = [l.strip() for l in open(os.path.join(HERE, 'narration.txt'), encoding='utf8') if l.strip()]
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
GROUP, i = [], 0  # chỉ số cụm của từng câu
for s in SENT:
    g = []
    while norm(' '.join(cap[j]['text'] for j in g)) != norm(s): g.append(i); i += 1
    GROUP.append(g)
assert i == len(cap)
B = [round(cap[g[0]]['start'] + LEAD, 2) for g in GROUP] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.0, 2)  # khung kết
T = lambda n, k: round(cap[GROUP[n - 1][k]]['start'] + LEAD - B[n - 1], 2)  # giây (trong cảnh n) bắt đầu cụm thứ k

# từ khóa vàng trong phụ đề: tìm lần lượt, mỗi từ khóa gắn vào cụm đầu tiên (từ vị trí hiện tại) có chứa nó
KW = ['lao công', 'tám triệu', 'phá sản', 'The Psychology of Money', 'Tâm lý học về tiền', 'Morgan Housel', '2020', 'mười chín',
      'Ronald Read', 'Vermont', 'trạm xăng', 'hai mươi lăm', 'giản dị', 'cổ phiếu', 'rất lâu', '2014', 'chín mươi hai', 'tám triệu',
      'bệnh viện', 'thư viện', 'Merrill Lynch', 'phá sản', 'đầu tiên', 'thông minh', 'hành xử', 'thứ hai', 'khoe',
      'nhanh nhất', 'ít tiền hơn', 'không nhìn thấy', 'không mua', 'không đeo', 'thời gian', 'Warren Buffett', 'tám mươi tư phẩy năm tỉ',
      'tám mươi tư phẩy hai tỉ', 'năm mươi', 'tám mươi mốt phẩy năm tỉ', 'lương hưu', 'đầu tư', 'thời gian', 'làm gì', 'mình muốn',
      'cổ tức cao nhất', 'khó làm theo nhất', 'cột gôn', 'chưa thấy đủ', 'nhanh hơn thu nhập', 'kiếm nhiều', 'giữ được tiền',
      'kiên nhẫn', 'biết thế nào là đủ', 'bình luận']
KEY = [c['text'] for c in cap]; pos = 0
for k in KW:
    while k not in KEY[pos] or '*' in KEY[pos]: pos += 1
    t = KEY[pos]; a = t.find(k); KEY[pos] = t[:a] + ' '.join('*' + w + '*' for w in k.split()) + t[a + len(k):]

PH = {v['key']: v for v in json.load(open(os.path.join(HERE, 'photos', 'commons.json'))).values()}
P = 'photos/'
ph = lambda k: (P + PH[k]['path'], PH[k]['credit'])

MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
CHIP = lambda txt, y=1010, frm=1.0, size=28, bg='dark', x=540: {'type': 'chip', 'text': txt, 'x': x, 'y': y, 'align': 'center', 'bg': bg, 'size': size, 'from': frm}
LABEL = lambda txt, y=930, frm=0.5, size=46, x=540, **kw: {'type': 'prop', 'name': 'labelBox', 'x': x, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': txt, 'size': size, **kw}}
COUNT = lambda value, suffix='', label='', frm=0.4, dur=1.4, **kw: {'type': 'counter', 'value': value, 'suffix': suffix, 'label': label, 'from': frm, 'dur': dur, 'size': kw.pop('size', 110), **kw}
DARK = '#0B111C'
GOLDBOX = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}
REDBOX = {'fill': '#FF5A4E', 'color': '#FFFFFF', 'stroke': '#111111'}
BY = 'Morgan Housel · bản dịch: QBK'


def photo(key, focus, kb=1.12, **kw):
    path, cr = ph(key)
    return {'type': 'panel', 'path': path, 'focus': focus, 'kenburns': kb, 'credit': cr, **kw}


def pair(a, b, split='h'):
    out = []
    for k, fc in (a, b):
        path, cr = ph(k); out.append({'path': path, 'focus': fc, 'credit': cr})
    return {'type': 'panel', 'split': split, 'paths': out}


def card(title, sub=None, big=None, box=GOLDBOX, date=None, tsize=52):
    """Ô tối + thẻ chữ, luôn gắn chip Minh họa."""
    els = [{'type': 'panel', 'bg': DARK},
           {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 380, 'from': 0.1, 'enter': 'pop', 'params': {'text': title, 'size': tsize, **box}}]
    if sub: els.append({'type': 'chip', 'text': sub, 'x': 540, 'y': 500, 'align': 'center', 'bg': 'dark', 'size': 32, 'from': 0.5})
    if big: els.append({'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 720, 'from': 1.0, 'enter': 'pop', 'params': {'text': big, 'size': 54}})
    if date: els.append(DATE(date))
    els.append(MH())
    return els


def quote(text, en, bg=None, size=50, y=520, lesson=None, frm=0.15):
    """Thẻ chữ trích dẫn Housel (bản dịch QBK, dòng nhỏ nguyên văn), trên ô tối hoặc ảnh làm tối; gắn Minh họa."""
    els = [bg or {'type': 'panel', 'bg': DARK},
           {'type': 'quote', 'text': text, 'en': en, 'by': BY, 'size': size, 'y': y, 'from': frm}]
    if lesson: els.append(DATE(lesson, frm=0.0))
    els.append(MH())
    return els


shots = [
    # 1 lao công để lại gần 8 triệu / cựu lãnh đạo phố Wall phá sản
    [pair(('main', [0.5, 0.62]), ('wall', [0.5, 0.5]), split='v'),
     LABEL('≈ 8 TRIỆU USD', y=420, frm=T(1, 1), size=46, **GOLDBOX), LABEL('PHÁ SẢN', y=960, frm=T(1, 3), size=50, **REDBOX)],
    # 2 tên sách (thẻ chữ, không dùng ảnh bìa)
    card('THE PSYCHOLOGY OF MONEY', 'Bản tiếng Việt', 'TÂM LÝ HỌC VỀ TIỀN'),
    # 3 tác giả
    card('MORGAN HOUSEL', 'Harriman House · 2020', None, date='2020') +
    [CHIP('The Motley Fool · The Wall Street Journal', y=640, frm=T(3, 2), size=30, bg='gold')],
    # 4 19 câu chuyện ngắn
    [photo('money', [0.5, 0.5], 1.15), LABEL('19 CÂU CHUYỆN NGẮN', y=900, frm=0.6, size=50, **GOLDBOX),
     CHIP('Về cách con người nghĩ về tiền', y=990, frm=T(4, 1))],
    # 5 Ronald Read, Vermont, trạm xăng ~25 năm, rồi lao công
    [photo('gas', [0.5, 0.5], 1.15), CHIP('Ronald Read · Brattleboro, Vermont', y=50, frm=0.3, bg='gold', size=30, x=520),
     LABEL('≈ 25 NĂM Ở TRẠM XĂNG', y=880, frm=T(5, 2), size=44), CHIP('Rồi đi làm lao công', y=990, frm=T(5, 4), bg='gold')],
    # 6 sống giản dị, mua cổ phiếu, giữ rất lâu
    [photo('stock', [0.5, 0.5], 1.15), LABEL('MUA CỔ PHIẾU · GIỮ RẤT LÂU', y=920, frm=T(6, 1), size=44, **GOLDBOX)],
    # 7 2014, 92 tuổi, gần 8 triệu, tặng bệnh viện và thư viện
    [pair(('lib', [0.5, 0.5]), ('hosp', [0.5, 0.5]), split='v'), DATE('2014'),
     COUNT(8, ' TRIỆU USD', 'Ronald Read để lại · mất ở tuổi 92', frm=T(7, 3), dur=1.4, prefix='≈ ')],
    # 8 cựu lãnh đạo Merrill Lynch phá sản 2010
    [photo('ml', [0.5, 0.4], 1.12), DATE('2010'), CHIP('Cựu lãnh đạo Merrill Lynch', y=780, frm=0.6, size=30),
     LABEL('PHÁ SẢN CÁ NHÂN', y=900, frm=T(8, 3), size=48, **REDBOX)],
    # 9 trích 1
    quote('Làm tốt với tiền bạc ít liên quan tới việc bạn *thông minh* đến đâu, mà liên quan nhiều tới cách bạn *hành xử*.',
          '“Doing well with money has little to do with how smart you are and a lot to do with how you behave.”', lesson='Bài học 1', size=48, frm=T(9, 2) - 0.3),
    # 10 bài học thứ hai nghe hơi đau
    [photo('shop', [0.5, 0.5], 1.12), DATE('Bài học 2', frm=0.0)],
    # 11 trích 2 (trên ảnh tủ kính làm tối)
    quote('Tiêu tiền để *khoe* với người khác rằng mình có bao nhiêu tiền là cách nhanh nhất để có *ít tiền hơn*.',
          '“Spending money to show people how much money you have is the fastest way to have less money.”',
          bg=photo('shop', [0.5, 0.5], 1.06, dim=0.78), lesson='Bài học 2', size=50),
    # 12 trích 3: xe đẹp không mua, đồng hồ không đeo
    [pair(('car', [0.5, 0.6]), ('watch', [0.5, 0.5])),
     LABEL('GIÀU CÓ LÀ THỨ BẠN KHÔNG NHÌN THẤY', y=420, frm=0.3, size=38, **GOLDBOX),
     CHIP('Xe không mua', x=270, y=760, frm=T(12, 3), bg='red', size=30), CHIP('Đồng hồ không đeo', x=810, y=760, frm=T(12, 4), bg='red', size=30),
     CHIP(BY, y=500, frm=0.8, size=24), MH()],
    # 13 bài học thứ ba: thời gian
    [photo('hour', [0.5, 0.45], 1.15), DATE('Bài học 3', frm=0.0), LABEL('THỜI GIAN', y=900, frm=0.5, size=56, **GOLDBOX)],
    # 14 Buffett 84,5 tỉ (theo sách)
    [photo('wb15', [0.5, 0.3], 1.1), DATE('Theo sách · lúc tác giả viết', size=28),
     COUNT(84.5, ' TỈ USD', 'Tài sản Warren Buffett · theo sách', frm=T(14, 1), dur=1.4, decimals=1)],
    # 15 84,2 tỉ sau 50 tuổi, 81,5 tỉ sau ~65 tuổi
    [photo('wb05', [0.5, 0.25], 1.1), DATE('Theo sách', size=28),
     COUNT(84.2, ' TỈ', 'Có sau tuổi 50', frm=T(15, 1), dur=1.2, decimals=1, size=84, x=280, y=1370),
     COUNT(81.5, ' TỈ', 'Có sau tuổi ~65', frm=T(15, 4), dur=1.2, decimals=1, size=84, x=800, y=1370)],
    # 16 trích 4 (trên ảnh Buffett làm tối)
    quote('Kỹ năng của ông là *đầu tư*, nhưng bí mật của ông là *thời gian*.',
          '“His skill is investing, but his secret is time.”', bg=photo('wb10', [0.5, 0.3], 1.06, dim=0.72), lesson='Bài học 3', size=58),
    # 17 tiền để làm gì?
    [photo('beach', [0.5, 0.6], 1.12), LABEL('TIỀN ĐỂ LÀM GÌ?', y=900, frm=0.3, size=56, **GOLDBOX)],
    # 18 trích 5 (trên ảnh biển làm tối)
    quote('Được làm điều mình muốn, lúc mình muốn, với người mình muốn, bao lâu tùy thích, là khoản *cổ tức cao nhất* trong tài chính.',
          '“The ability to do what you want, when you want, with who you want, for as long as you want, pays the highest dividend that exists in finance.”',
          bg=photo('beach', [0.5, 0.6], 1.06, dim=0.78), size=46, frm=T(18, 1) - 0.3),
    # 19 trích 6: cột gôn (trên ảnh khung thành làm tối)
    quote('Kỹ năng tài chính khó nhất là khiến *cột gôn* thôi dời đi.',
          '“The hardest financial skill is getting the goalpost to stop moving.”',
          bg=photo('goal', [0.4, 0.5], 1.1, dim=0.55), size=58, frm=T(19, 1) - 0.3),
    # 20 mong muốn chạy nhanh hơn thu nhập
    card('KIẾM THÊM BAO NHIÊU CŨNG CHƯA ĐỦ', None, None, tsize=40) +
    [LABEL('MONG MUỐN ↑↑', y=600, frm=T(20, 2), size=60, **REDBOX), LABEL('THU NHẬP ↑', y=780, frm=T(20, 3), size=48)],
    # 21 giữ tiền, kiên nhẫn, biết đủ
    [photo('grow', [0.5, 0.5], 1.12),
     CHIP('Giữ tiền', y=860, x=230, frm=T(21, 1), bg='gold', size=34), CHIP('Kiên nhẫn', y=860, x=540, frm=T(21, 2), bg='gold', size=34),
     CHIP('Biết đủ', y=860, x=850, frm=T(21, 3), bg='gold', size=34)],
    # 22 câu nào chạm vào bạn nhất? (+ khung kết 2 s)
    card('CÂU NÀO CHẠM VÀO BẠN NHẤT?', None, 'ĐỂ LẠI DƯỚI BÌNH LUẬN', tsize=46) +
    [CHIP('Không phải lời khuyên đầu tư', y=930, frm=0.6, size=26)],
]
assert len(shots) == len(SENT), (len(shots), len(SENT))
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(SENT) else END)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'CUỐN SÁCH *TÂM LÝ HỌC VỀ TIỀN*\nNHỮNG CÂU *ĐÁNG NHỚ NHẤT*',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
