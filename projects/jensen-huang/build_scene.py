#!/usr/bin/env python3
"""Dựng scene.json cho phim "Cuộc đời Jensen Huang" (phong cách ty-phu). Chạy: python3 build_scene.py
Mỗi câu một hình (narration.txt), cắt theo captions-audio.json (+ LEAD). Không sfx (lessons: không tiếng sẹt sẹt).
Ảnh thật Commons (credit dưới ảnh) + 3 clip thật CC BY (clips/, cắt từ video Commons, xem notes.md).
Khoảnh khắc không có ảnh tự do: thẻ chữ có chip Minh họa. Không người que."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
META = json.load(open(os.path.join(HERE, 'photos/commons.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.6, 2)  # khung kết

# phụ đề: từ khóa vàng (một từ trong *...*)
KEY = ['Ngày 17 tháng 2 năm 1963, Jensen Huang chào đời ở Đài *Loan*.',
       'Năm tuổi, cả nhà sang Thái Lan; chín tuổi, cậu cùng anh trai được gửi sang *Mỹ*.',
       'Họ hàng tưởng chọn được trường nội trú xịn ở Kentucky, nào ngờ đó là trường cho thiếu niên *cá* biệt.',
       'Việc đầu tiên của cậu ở Mỹ: *cọ* nhà vệ sinh mỗi ngày, bù lại học được bóng bàn.',
       'Cậu dạy bạn cùng phòng đọc chữ, đổi lại được dạy tập tạ. Thương vụ đầu tiên, quá *sòng* phẳng.',
       "Cả nhà đoàn tụ ở Oregon; mười lăm tuổi, cậu đi làm ở quán *Denny's*: rửa bát, dọn bàn, chạy bàn.",
       'Năm 1978, cậu giành hạng *ba* đôi trẻ ở giải bóng bàn Mỹ Mở rộng.',
       'Học vượt, cậu tốt nghiệp trung học năm mười *sáu* tuổi.',
       'Ở Đại học bang Oregon, bạn cùng nhóm thí nghiệm Lori Mills sau này thành *vợ* ông.',
       'Năm 1984 ra trường, ông thiết kế *chip* cho AMD, rồi LSI Logic.',
       'Vừa làm vừa học buổi tối, năm 1992 ông lấy bằng thạc sĩ ở *Stanford*.',
       "Năm 1993, ông cùng hai kỹ sư Chris Malachowsky và Curtis Priem bàn chuyện lập công ty ở đâu? Lại là một quán *Denny's*.",
       'Ngày 5 tháng 4 năm 1993, *NVIDIA* ra đời; Jensen ba mươi tuổi, làm giám đốc điều hành.',
       'Tên công ty lấy từ chữ Latin invidia, nghĩa là *ghen* tị. Tự tin chưa!',
       'Năm 1995, chip đầu tay NV1 đi khác số đông, và bán *ế*.',
       'Công ty cắt giảm mạnh, có lúc chỉ còn tiền trả lương khoảng một *tháng*.',
       'Dù hợp đồng chip cho máy chơi game đổ bể, *Sega* vẫn đầu tư năm triệu đô để NVIDIA sống tiếp.',
       'Năm 1997, RIVA 128 bán khoảng một *triệu* chiếc trong bốn tháng.',
       'Tháng 1 năm 1999, NVIDIA lên *sàn* với giá mười hai đô một cổ phiếu.',
       'Tháng 10, GeForce 256 ra mắt, được quảng bá là *GPU* đầu tiên trên thế giới.',
       'Năm 2006, NVIDIA công bố *CUDA*, để GPU không chỉ vẽ game mà còn làm toán cho nhà khoa học.',
       'Năm 2012, mạng nơ-ron *AlexNet* chạy trên hai card GTX 580 thắng lớn ở cuộc thi nhận dạng ảnh ImageNet.',
       'Năm 2016, Jensen tự tay mang chiếc DGX-1 đầu tiên đến OpenAI. Giám đốc kiêm luôn *giao* hàng.',
       'Ngày 30 tháng 5 năm 2023, giá trị NVIDIA lần đầu chạm một *nghìn* tỷ đô.',
       'Năm 2024, ông ra mắt chip *Blackwell*, nối tiếp H100.',
       'Tháng 9 năm 2024 ở New York, ông dự cuộc gặp các lãnh đạo công nghệ với Thủ tướng Ấn Độ Narendra *Modi*.',
       'Năm 2025, NVIDIA là công ty đầu tiên đạt bốn nghìn tỷ, rồi *năm* nghìn tỷ đô.',
       'Áo khoác da đen thành đồng phục của ông; năm 2026, một chiếc được bán *đấu* giá 960 nghìn đô.',
       'Đầu tháng 11 năm 2026, báo chí Mỹ đưa tin ông là mục tiêu của một chiến dịch *tình* báo nước ngoài.',
       'Ngày 8 tháng 11, Jensen gửi *thư* cho nhân viên, thừa nhận đã không chung thủy với vợ và xin lỗi.',
       'Cùng ngày, hội đồng quản trị mở cuộc *điều* tra độc lập, cho biết chưa thấy dấu hiệu bí mật quốc gia hay bí mật của NVIDIA bị lộ.',
       'Ngày 11 tháng 11, báo Wall Street Journal dẫn *nguồn* tin cho biết ông có hai mối quan hệ ngoài hôn nhân, trong đó một người bị quan chức Mỹ nghi có liên hệ với tình báo Trung Quốc; NVIDIA không xác nhận.',
       'Ngày 12 tháng 11, NVIDIA thông báo ông *từ* chức sau 33 năm, không nêu lý do.',
       'Giám đốc tài chính Colette *Kress* tạm thời điều hành công ty.',
       'Theo *Forbes*, cuối ngày hôm đó, tài sản của ông khoảng 143 tỷ đô.',
       "Còn quán Denny's ở San Jose giờ có tấm *biển* ghi: NVIDIA ra đời ở đây."]
assert len(KEY) == len(cap), (len(KEY), len(cap))
for k, c in zip(KEY, cap): assert k.replace('*', '') == c['text'], (k, c['text'])

# (tệp Commons, nhãn nguồn hiện dưới ảnh). Nhãn: mô tả, ngày chụp · tác giả · giấy phép
CR = {
    'head': ('File:Jen-Hsun Huang Headshot (15313247387).jpg', 'Jensen Huang, ảnh 2014 · NVIDIA Corporation · CC BY-SA 2.0'),
    'obi': ('File:OBI Sign 01.jpg', 'Biển trường Oneida Baptist Institute (ảnh 2010) · Principal01 · PD'),
    'dennys_or': ("File:Denny's Restaurant Sign in Ontario, Oregon.jpg", "Một quán Denny's ở Oregon (ảnh 2024) · Rick Obst · CC BY 4.0"),
    'aloha': ('File:Aloha High School.JPG', 'Trường trung học Aloha, Oregon (ảnh 2009) · M.O. Stevens · PD'),
    'osu': ('File:Kelley Engineering Center, Oregon State University, Corvallis - DPLA - 7d62bbb8efa766fe8182058af5c5f85a.jpg',
            'Đại học bang Oregon (ảnh 2019) · Gary Halvorson, Oregon State Archives · CC BY 4.0'),
    'stanford': ('File:Jen-Hsun Huang Engineering Center in 2016.jpg', 'Tòa Jen-Hsun Huang, Đại học Stanford (ảnh 2016) · Frank Schulenburg · CC BY-SA 4.0'),
    'berryessa': ('File:2484 Berryessa Road.jpg', "Quán Denny's 2484 Berryessa Road, San Jose (ảnh 2023) · Coolcaesar · CC BY-SA 4.0"),
    'hq2005': ('File:Nvidia HQ.jpg', 'Trụ sở NVIDIA (ảnh 2005) · Kevin McCarthy · CC BY 2.0'),
    'hq2008': ('File:Nvidiaheadquarters.jpg', 'Trụ sở NVIDIA, Santa Clara (ảnh 2008) · Coolcaesar · CC BY-SA 3.0'),
    'nv1card': ('File:Diamond Edge 3D 3400.jpg', 'Card Diamond Edge 3D dùng chip NV1 · Hyins · PD'),
    'nv1chip': ('File:NV1 GPU (SGS-Thomson STG2000).jpg', 'Chip NV1 (STG2000) · Trio3D · CC BY-SA 3.0'),
    'nv1scan': ('File:Dedge3d.jpg', 'Card Diamond Edge 3D 2120 (NV1) · Swaaye · CC BY-SA 3.0'),
    'riva': ('File:Graphics Card Diamond Viper 330 with Nvidia (RIVA 128) GPU.jpg', 'Card Diamond Viper 330, chip RIVA 128 (1997) · Timothy Borkowski · CC BY-SA 3.0'),
    'gf256': ('File:VisionTek GeForce 256.jpg', 'Card VisionTek GeForce 256 DDR · Hyins · PD'),
    'j2006': ('File:NVidiaMobileMediaPress JensenHuang.jpg', 'Jensen Huang, năm 2006 · Rico Shen · CC BY-SA 3.0'),
    'gtx580': ('File:EVGAGeforceGTX580.jpg', 'Card GeForce GTX 580 (cuối 2010) · TheStriker · CC BY-SA 4.0'),
    'j2016': ('File:Jensen Huang at GTC Japan 20161005.jpg', 'Jensen Huang tại GTC Japan, 5/10/2016 · Masaru Kamikura · CC BY 2.0'),
    'gb200': ('File:Nvidia DGX GB200.jpg', 'Tủ máy GB200 dùng chip Blackwell (ảnh 2025) · Pokiiri · CC BY-SA 4.0'),
    'ces2017': ('File:Nvidia CEO Jensen Huang gestikuliert.jpg', 'Jensen Huang, CES 5/1/2017 · Maurizio Pesce · CC BY 2.0'),
    'j2024': ('File:Jensen Huang (cropped) (2024).jpg', 'Jensen Huang, 13/5/2024 · Peter Dasilva (EU) · CC BY 4.0'),
    'kress': ('File:Colette Kress (1).png', 'Colette Kress, 2017 (ảnh từ video) · SiliconANGLE theCUBE · CC BY 4.0'),
    'wh2025': ('File:P20250430JB-0891.jpg', 'Jensen Huang phát biểu tại Nhà Trắng, 30/4/2025 · The White House · PD'),
    'ktli': ('File:11.09 總統出席「第一屆李國鼎獎頒獎典禮」 - 53319959776.jpg', 'Jensen Huang tại lễ trao giải Lý Quốc Đỉnh, Đài Bắc, 9/11/2023 · Phủ Tổng thống Đài Loan · CC BY 2.0'),
}
CLIP = {
    'gh2023': ('clips/gh2023.mp4', 'Clip: bo mạch Grace Hopper có chữ ký Jensen, Computex 6/2023 · Charbax · CC BY 3.0'),
    'ny2024': ('clips/ny2024.mp4', 'Clip: Jensen Huang ở New York, 22/9/2024 · Narendra Modi (YouTube) · CC BY 3.0'),
    'cx2025': ('clips/computex2025sq.mp4', 'Clip: Jensen Huang tại Computex, 5/2025 · kênh Nunjaengi · CC BY 3.0'),
}
YRS = {'type': 'timeline', 'years': [1963, 1984, 1993, 1999, 2006, 2016, 2026],
       'labels': ['sinh', 'tốt nghiệp', 'NVIDIA', 'lên sàn', 'CUDA', 'DGX-1', 'từ chức']}
TL = lambda at, dur=0.8: {**YRS, 'at': at, 'dur': dur}
MH = lambda y=50: {'type': 'chip', 'text': 'Minh họa', 'bg': 'dark', 'align': 'right', 'x': 1040, 'y': y, 'size': 26}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
LABEL = lambda txt, y=930, frm=0.5, size=46, **kw: {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': y, 'from': frm, 'enter': 'pop', 'params': {'text': txt, 'size': size, **kw}}
SUB = lambda txt, y=965, frm=1.2, size=28: {'type': 'chip', 'text': txt, 'x': 540, 'y': y, 'align': 'center', 'bg': 'dark', 'size': size, 'from': frm}
CNT = lambda value, suffix, label, frm=0.4, dur=1.4, **kw: {'type': 'counter', 'value': value, 'suffix': suffix, 'label': label, 'from': frm, 'dur': dur, 'size': 104, **kw}
DARK = '#0B111C'
GOLDBOX = {'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}


def path(key):
    f = CR[key][0]
    return 'photos/' + META[f]['path']


def photo(key, focus, kb=1.12, **kw):
    return {'type': 'panel', 'path': path(key), 'focus': focus, 'kenburns': kb, 'credit': CR[key][1], **kw}


def clip(key, focus=(0.5, 0.5), seek=0, kb=1.04, speed=1):
    return {'type': 'panel', 'path': CLIP[key][0], 'focus': list(focus), 'seek': seek, 'speed': speed, 'kenburns': kb, 'credit': CLIP[key][1]}


def card(*els):
    return [{'type': 'panel', 'bg': DARK}, *els, MH()]


shots = [
    # 0 sinh 17/2/1963
    [photo('head', [0.5, 0.35], 1.18), DATE('17/2/1963 · Đài Loan'), TL(0, 0.01)],
    # 1 Thái Lan → Mỹ (không có ảnh tự do → thẻ chữ)
    card({'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 300, 'from': 0.1, 'enter': 'pop', 'params': {'text': '1963 · ĐÀI LOAN', 'size': 52}},
         {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 520, 'from': 0.9, 'enter': 'pop', 'params': {'text': '≈ 5 TUỔI · THÁI LAN', 'size': 52}},
         {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 740, 'from': 2.0, 'enter': 'pop', 'params': {'text': '9 TUỔI · SANG MỸ', 'size': 56, **GOLDBOX}}),
    # 2 Oneida Baptist Institute
    [photo('obi', [0.5, 0.5], 1.15), DATE('Kentucky · 1973'), LABEL('ONEIDA BAPTIST INSTITUTE', y=940, frm=1.6, size=40)],
    # 3 cọ nhà vệ sinh, bóng bàn
    [photo('obi', [0.4, 0.45], 1.35), LABEL('VIỆC ĐẦU TIÊN: CỌ NHÀ VỆ SINH', y=850, frm=0.3, size=40, **GOLDBOX), SUB('Bù lại: học được bóng bàn', frm=2.0)],
    # 4 đổi chác với bạn cùng phòng
    card({'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 360, 'from': 0.1, 'enter': 'pop', 'params': {'text': 'JENSEN: DẠY ĐỌC CHỮ', 'size': 50}},
         {'type': 'chip', 'text': 'đổi lại', 'x': 540, 'y': 500, 'align': 'center', 'bg': 'dark', 'size': 34, 'from': 0.8},
         {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 640, 'from': 1.2, 'enter': 'pop', 'params': {'text': 'BẠN: DẠY TẬP TẠ', 'size': 50}},
         {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 860, 'from': 2.6, 'enter': 'pop', 'params': {'text': 'THƯƠNG VỤ ĐẦU TIÊN', 'size': 46, **GOLDBOX}}),
    # 5 Oregon, Denny's 15 tuổi
    [photo('dennys_or', [0.5, 0.45], 1.15), DATE('Oregon · 15 tuổi'), LABEL('RỬA BÁT → DỌN BÀN → CHẠY BÀN', y=930, frm=1.6, size=38)],
    # 6 1978 hạng ba bóng bàn (không có ảnh tự do → thẻ chữ)
    card({'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 380, 'from': 0.1, 'enter': 'pop', 'params': {'text': 'GIẢI BÓNG BÀN MỸ MỞ RỘNG', 'size': 46}},
         {'type': 'chip', 'text': 'Nội dung đôi trẻ · 1978', 'x': 540, 'y': 510, 'align': 'center', 'bg': 'dark', 'size': 32, 'from': 0.5},
         {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 720, 'from': 1.2, 'enter': 'pop', 'params': {'text': 'HẠNG 3', 'size': 96, **GOLDBOX}}),
    # 7 tốt nghiệp trung học 16 tuổi
    [photo('aloha', [0.5, 0.5], 1.12), DATE('16 tuổi · tốt nghiệp sớm', size=28)],
    # 8 Oregon State, Lori Mills
    [photo('osu', [0.5, 0.5], 1.12), DATE('Đại học bang Oregon', size=28), LABEL('BẠN CÙNG NHÓM: LORI MILLS', y=930, frm=1.4, size=40)],
    # 9 1984 tốt nghiệp, AMD → LSI Logic
    [photo('osu', [0.35, 0.6], 1.3), DATE('1984 · kỹ sư điện', size=28), LABEL('AMD → LSI LOGIC', y=930, frm=1.2, size=52, **GOLDBOX), TL(1)],
    # 10 Stanford 1992
    [photo('stanford', [0.5, 0.5], 1.12), DATE('1992 · thạc sĩ Stanford', size=28)],
    # 11 Denny's San Jose 1993
    [photo('berryessa', [0.5, 0.5], 1.12), DATE('1993 · San Jose'), LABEL("LẠI LÀ DENNY'S", y=930, frm=3.6, size=52, **GOLDBOX)],
    # 12 NVIDIA 5/4/1993
    [photo('hq2005', [0.5, 0.5], 1.12), DATE('5/4/1993'), LABEL('NVIDIA RA ĐỜI', y=850, frm=0.6, size=54, **GOLDBOX), SUB('Jensen 30 tuổi · CEO', frm=1.8), TL(2)],
    # 13 tên invidia
    [photo('hq2008', [0.5, 0.5], 1.15), LABEL('INVIDIA = GHEN TỊ', y=930, frm=0.6, size=54, **GOLDBOX)],
    # 14 NV1 1995
    [photo('nv1card', [0.5, 0.5], 1.15), DATE('NV1 · 1995'), LABEL('BÁN Ế', y=930, frm=2.6, size=60, fill='#C0392B', color='#FFFFFF')],
    # 15 cắt giảm, còn lương ≈ 1 tháng
    [photo('nv1chip', [0.5, 0.5], 1.2), CNT(1, ' THÁNG', 'Tiền trả lương còn lại (khoảng)', prefix='≈ ', frm=1.0, dur=0.8, color='red')],
    # 16 Sega 5 triệu USD
    [photo('nv1scan', [0.5, 0.5], 1.12), DATE('Sega đầu tư'), CNT(5, ' TRIỆU USD', 'Giúp NVIDIA sống tiếp', frm=1.6)],
    # 17 RIVA 128 1997
    [photo('riva', [0.5, 0.5], 1.15), DATE('RIVA 128 · 1997', size=28), CNT(1, ' TRIỆU CHIẾC', 'Trong khoảng 4 tháng', prefix='≈ ', frm=1.2, dur=1.0)],
    # 18 IPO 22/1/1999 (không có ảnh tự do → thẻ chữ)
    card({'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 360, 'from': 0.1, 'enter': 'pop', 'params': {'text': 'NVIDIA LÊN SÀN NASDAQ', 'size': 50}},
         {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 600, 'from': 0.8, 'enter': 'pop', 'params': {'text': '22/1/1999', 'size': 60, **GOLDBOX}},
         CNT(12, ' USD / CỔ PHIẾU', 'Giá chào sàn', frm=1.4, dur=1.0)),
    # 19 GeForce 256 10/1999
    [photo('gf256', [0.5, 0.5], 1.12), DATE('10/1999'), LABEL('"GPU ĐẦU TIÊN"', y=930, frm=1.4, size=52, **GOLDBOX), TL(3)],
    # 20 CUDA 2006
    [photo('j2006', [0.5, 0.35], 1.15), DATE('11/2006'), LABEL('CUDA', y=845, frm=0.6, size=64, **GOLDBOX), SUB('GPU làm toán, không chỉ vẽ game', frm=2.4), TL(4)],
    # 21 AlexNet 2012
    [photo('gtx580', [0.5, 0.5], 1.12), DATE('2012 · ImageNet', size=28), LABEL('ALEXNET · 2 × GTX 580', y=930, frm=1.4, size=46, **GOLDBOX)],
    # 22 DGX-1 cho OpenAI 2016
    [photo('j2016', [0.5, 0.4], 1.15), DATE('8/2016'), LABEL('DGX-1 → OPENAI', y=850, frm=0.8, size=52, **GOLDBOX), SUB('CEO kiêm giao hàng', frm=3.2), TL(5)],
    # 23 1.000 tỷ USD 30/5/2023 (clip thật)
    [clip('gh2023', (0.5, 0.5), seek=0.0), DATE('30/5/2023'), CNT(1000, ' TỶ USD', 'Giá trị NVIDIA lần đầu chạm mốc', frm=1.0, dur=1.6)],
    # 24 Blackwell 3/2024
    [photo('gb200', [0.5, 0.3], 1.15), DATE('3/2024 · Blackwell', size=28)],
    # 25 New York 9/2024 (clip thật)
    [clip('ny2024', (0.62, 0.4), seek=0.0, kb=1.02), DATE('New York · 9/2024', size=28)],
    # 26 4.000 → 5.000 tỷ USD 2025 (clip thật)
    [clip('cx2025', (0.5, 0.5), seek=0.0, kb=1.06, speed=0.6), DATE('2025'), CNT(5000, ' TỶ USD', '9/7/2025: 4.000 tỷ · 29/10/2025: 5.000 tỷ', start=4000, frm=1.2, dur=2.2)],
    # 27 áo khoác da, đấu giá 960.000 USD
    [photo('ces2017', [0.5, 0.4], 1.15), CNT(960000, ' USD', "Một chiếc áo khoác của ông · Sotheby's, 7/2026", frm=2.6, dur=1.6)],
    # câu 29a–29e (góp ý vòng 1): giọng trung tính, mỗi ý ghi ai nói/ai đưa tin; chỉ ảnh Jensen một mình (không ảnh Nhà Trắng có người khác), không nêu tên ai khác
    # 29a đầu 11/2026 báo chí Mỹ đưa tin
    [photo('j2016', [0.5, 0.4], 1.08), DATE('Đầu 11/2026'), LABEL('THEO BÁO CHÍ MỸ', y=850, frm=0.6, size=44), SUB('Mục tiêu của tình báo nước ngoài', frm=2.0)],
    # 29b 8/11 thư gửi nhân viên
    [photo('ces2017', [0.35, 0.3], 1.2), LABEL('8/11 · THƯ GỬI NHÂN VIÊN', y=850, frm=0.4, size=44), SUB('Thừa nhận không chung thủy, xin lỗi', frm=2.2)],
    # 29c HĐQT điều tra độc lập
    [photo('head', [0.5, 0.35], 1.08), DATE('8/11/2026'), LABEL('HĐQT ĐIỀU TRA ĐỘC LẬP', y=850, frm=0.6, size=44), SUB('Chưa thấy dấu hiệu lộ bí mật', frm=3.0)],
    # 29d WSJ dẫn nguồn tin, NVIDIA không xác nhận
    [photo('j2006', [0.5, 0.35], 1.08), DATE('11/11/2026'), LABEL('THEO WSJ · NVIDIA KHÔNG XÁC NHẬN', y=850, frm=0.6, size=38), SUB('WSJ dẫn nguồn tin, chưa được xác nhận', frm=2.4)],
    # 29e từ chức 12/11/2026
    [photo('j2024', [0.5, 0.3], 1.08), DATE('12/11/2026'), LABEL('TỪ CHỨC SAU 33 NĂM', y=850, frm=0.6, size=46), SUB('NVIDIA không nêu lý do', frm=2.0), TL(6)],
    # 30 Colette Kress CEO tạm thời
    [photo('kress', [0.5, 0.35], 1.1), LABEL('COLETTE KRESS · CEO TẠM THỜI', y=930, frm=0.6, size=40)],
    # 31 Forbes 143 tỷ USD
    [photo('wh2025', [0.45, 0.4], 1.12), CNT(143, ' TỶ USD', 'Theo Forbes, cuối ngày 12/11/2026 (khoảng)', prefix='≈ ', frm=1.0, dur=1.2)],
    # 32 biển ở quán Denny's
    [photo('berryessa', [0.6, 0.55], 1.3), LABEL('NƠI NVIDIA RA ĐỜI', y=860, frm=1.4, size=50, **GOLDBOX), SUB('Biển gắn tháng 9/2023', frm=2.4)],
    # khung kết
    [photo('ktli', [0.5, 0.4], 1.1), LABEL('JENSEN HUANG · NVIDIA 1993–2026', y=930, frm=0.0, size=44, **GOLDBOX), TL(6, 0.01)],
]
assert len(shots) == len(B), (len(shots), len(B))
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(B) else END)
    out.append({'start': st, 'end': en, 'elements': els})

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True,
    'headline': 'CUỘC ĐỜI *JENSEN HUANG*\nTỪ RỬA BÁT ĐẾN *NVIDIA*',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
