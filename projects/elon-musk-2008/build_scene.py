#!/usr/bin/env python3
"""Dựng scene.json cho phim "Elon Musk năm 2008 → 2026" (phong cách ty-phu, vòng 2). Chạy: python3 build_scene.py
Mỗi câu một ảnh thật (script.md), cắt theo captions-audio.json (+ LEAD). Vòng 2: bỏ hết cảnh vẽ "Minh họa",
3 lần phóng hỏng dùng ảnh thật Commons; kéo dài tới 28/9/2026. Không sfx (boom/rocket của gói là nhiễu lọc)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.2
cap = json.load(open(os.path.join(HERE, 'captions-audio.json')))
B = [round(c['start'] + LEAD, 2) for c in cap] + [round(cap[-1]['end'] + LEAD, 2)]
B[0] = 0.0
END = round(B[-1] + 2.2, 2)  # khung kết có bài học

# phụ đề: từ khóa vàng (một từ trong *...*)
KEY = ['Muốn *bỏ* cuộc, hãy nhớ năm 2008 của Elon Musk.',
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
       'Và đó mới chỉ là *khởi* đầu.',
       'Ngày 4 tháng 6 năm 2010, tên lửa lớn hơn, *Falcon* 9, bay lần đầu.',
       'Ngày 8 tháng 12, tàu *Dragon* bay hai vòng quanh Trái Đất rồi trở về an toàn.',
       'Ngày 25 tháng 5 năm 2012, Dragon cập Trạm Vũ trụ Quốc tế, tàu tư nhân *đầu* tiên làm được.',
       'Ngày 21 tháng 12 năm 2015, tầng một Falcon 9 lần đầu bay về, hạ cánh *thẳng* đứng.',
       'Ngày 30 tháng 3 năm 2017, lần đầu một tầng tên lửa đã qua sử dụng được phóng *lại*.',
       'Ngày 6 tháng 2 năm 2018, Falcon *Heavy* bay lần đầu, chở theo chiếc xe Tesla của Musk.',
       'Hai tầng đẩy bên hông quay về, hạ cánh gần như *cùng* lúc.',
       'Ngày 30 tháng 5 năm 2020, Crew Dragon chở hai *phi* hành gia NASA lên quỹ đạo.',
       'Lần đầu tiên, tàu của một công ty *tư* nhân đưa người lên quỹ đạo.',
       'Nhưng *thất* bại chưa bao giờ biến mất.',
       'Tháng 12 năm 2020, Starship SN8 *nổ* tung khi hạ cánh.',
       'Ngày 20 tháng 4 năm 2023, Starship bay thử lần đầu, rồi *nổ* sau chưa đầy bốn phút.',
       'Ngày 13 tháng 10 năm 2024, tháp phóng dùng hai cánh tay *bắt* gọn tầng đẩy khổng lồ.',
       'Ngày 28 tháng 9 năm 2026, đúng mười tám năm sau Falcon 1, Starship cũng lần đầu vào *quỹ* đạo.',
       'Ba lần thất bại chưa phải là hết, nếu còn dám *thử*.']
assert len(KEY) == len(cap), (len(KEY), len(cap))
for k, c in zip(KEY, cap): assert k.replace('*', '') == c['text'], (k, c['text'])

P = 'photos/'
# dòng ghi nguồn dưới ảnh: mô tả + ngày chụp thật · tác giả · giấy phép (đã đọc trang File: trên Commons)
CR = {
    'mars': 'Elon Musk, 16/8/2008 · Chris Radcliff · CC BY-SA 2.0',
    'lasica1': 'Elon Musk, 7/11/2008 · JD Lasica · CC BY 2.0',
    'lasica2': 'Elon Musk, 7/11/2008 · JD Lasica · CC BY 2.0',
    'rocks': 'Falcon 1 lần 1 cất cánh, 24/3/2006 (chụp màn hình webcast) · Steve Jurvetson · CC BY 2.0',
    'darpa': 'Falcon 1 trên bệ Kwajalein, ảnh trong kế hoạch DARPA 2007 · DARPA · PD',
    'adastra': 'Falcon 1 lần 3 trên bệ, Omelek 29/7/2008 · Steve Jurvetson · CC BY 2.0',
    'tesla08': 'Tesla Roadster, London 4/11/2008 · Mark Hillary · CC BY 2.0',
    'prelaunch': 'Falcon 1 trên bệ Omelek, 26/11/2005 · Steve Jurvetson · CC BY 2.0',
    'teslafront': 'Tesla Roadster đời 2008, ảnh 3/4/2009 · Rutger van der Maar · CC BY 2.0',
    'zubrin': 'Mars Society, 16/8/2008 · Chris Radcliff · CC BY-SA 2.0',
    'f4': 'Falcon 1 lần 4, 28/9/2008 · SpaceX · CC0',
    'f4lift': 'Falcon 1 lần 4, 28/9/2008 · SpaceX · GFDL',
    'shield': 'Musk ở nhà máy SpaceX, 15/10/2008 · Steve Jurvetson · CC BY 2.0',
    'carspy': 'Tesla Roadster, ảnh 18/4/2009 · The Car Spy · CC BY 2.0',
    'tank': 'Thùng nhiên liệu Falcon 9 ở nhà máy, 15/10/2008 · Steve Jurvetson · CC BY 2.0',
    'f9': 'Falcon 9 bay lần đầu, 4/6/2010 · SpaceX · CC0',
    'cots1': 'Dragon sau khi về từ quỹ đạo, 8/12/2010 · SpaceX · CC0',
    'iss': 'Dragon được tay máy ISS bắt, 25/5/2012 · NASA · PD',
    'orbcomm': 'Tầng một Falcon 9 hạ cánh, 21/12/2015 · SpaceX · CC0',
    'ses10': 'Phóng SES-10 bằng tầng đã bay, 30/3/2017 · Steve Jurvetson · CC BY 2.0',
    'fh': 'Falcon Heavy cất cánh, 6/2/2018 · Steve Jurvetson · CC BY 2.0',
    'starman': 'Xe Tesla Roadster trong không gian, 6/2/2018 · SpaceX · CC0',
    'sideboost': 'Hai tầng đẩy Falcon Heavy hạ cánh, 6/2/2018 · SpaceX · CC0',
    'demo2': 'Crew Dragon Demo-2 cất cánh, 30/5/2020 · NASA/Kim Shiflett · PD',
    'muskdemo2': 'Musk sau khi phóng Demo-2, 30/5/2020 · NASA/Joel Kowsky · PD',
    'sn8': 'Musk bên xác Starship SN8, 10/12/2020 · Steve Jurvetson · CC BY 2.0',
    'sn8b': 'Xác Starship SN8, 10/12/2020 · Steve Jurvetson · CC BY 2.0',
    'ift1': 'Starship bay thử lần đầu, 20/4/2023 · Osunpokeh · CC BY-SA 4.0',
    'catch': 'Tháp bắt tầng đẩy Super Heavy, 13/10/2024 · Steve Jurvetson · CC BY 2.0',
    'ft11': 'Starship cất cánh chuyến bay 11, 13/10/2025 · Shujianyang · CC BY-SA 4.0',
}
F = {  # tên file ảnh
    'mars': 'elon-musk-2779423491.jpg', 'lasica1': 'elon-musk-3017880199.jpg', 'lasica2': 'elon-musk-3017880307.jpg',
    'rocks': 'spacex-rocks-117363190-webcast.jpg', 'darpa': 'darpa-falcon-1-kwajalein-2-comp.jpg', 'adastra': 'spacex-ad-astra-2725865469.jpg',
    'tesla08': 'tesla-roadster-portman-square-2008-11-04.jpg', 'prelaunch': 'falcon-1-prelaunch-67235805.jpg', 'teslafront': '2008-tesla-roadster-front.jpg',
    'zubrin': 'zubrin-introduces-elon-musk-2780278670.jpg', 'f4': 'falcon-1-flight-4-launch.jpg', 'f4lift': 'falcon-1-flight-4-liftoff.jpg',
    'shield': 'spacex-factory-musk-heat-shield.jpg', 'carspy': 'tesla-roadster-flickr-the-car-spy.jpg', 'tank': 'spacex-factory-falcon-9-booster-tank.jpg',
    'f9': 'falcon-9-flight-1.jpg', 'cots1': 'cots-1-dragon-after-return-from-orbit.jpg', 'iss': 'iss-31-spacex-dragon-commercial-cargo-craft-is-grappled-by-c.jpg',
    'orbcomm': 'orbcomm-2-first-stage-landing-23271687254.jpg', 'ses10': 'spacex-ses-10-launch-32902656904.jpg', 'fh': 'spacex-falcon-heavy-blastoff-2-of-7.jpg',
    'starman': 'elon-musk-s-tesla-roadster-40110297852.jpg', 'sideboost': 'falcon-heavy-side-boosters-landing-on-lz1-and-lz2-2018-25254.jpg',
    'demo2': 'liftoff-of-spacex-demo-2.jpg', 'muskdemo2': 'spacex-demo-2-launch-nhq202005300026.jpg', 'sn8': 'elon-the-starship-50710186528.jpg', 'sn8b': 'elon-the-starship-50710186528.jpg',
    'ift1': 'starshiplaunch-crop-2-3.jpg', 'catch': 'starship-booster-landing-on-mechzilla-54064036815.jpg', 'ft11': 'starship-lifted-off-from-starbase-during-flight-test-11.jpg',
}
YEARS3 = {'type': 'timeline', 'years': [2006, 2007, 2008, '?'], 'labels': ['24/3 · rơi', '21/3 · hỏng', '3/8 · va chạm', 'lần 4']}
YEARS4 = {'type': 'timeline', 'years': [2006, 2007, 2008, 2008], 'labels': ['24/3 · rơi', '21/3 · hỏng', '3/8 · va chạm', '28/9 · quỹ đạo']}
YN = {'type': 'timeline', 'years': [2010, 2012, 2015, 2018, 2020, 2026], 'labels': ['Falcon 9', 'ISS', 'hạ cánh', 'Heavy', 'chở người', 'Starship']}
DATE = lambda txt, y=50, frm=0.2, bg='gold', size=30: {'type': 'chip', 'text': txt, 'x': 40, 'y': y, 'from': frm, 'bg': bg, 'size': size}
NOTE = lambda txt, y=50, frm=0.4, size=26: {'type': 'chip', 'text': txt, 'align': 'right', 'x': 1040, 'y': y, 'from': frm, 'bg': 'dark', 'size': size}
HL2 = 'TỪ *3 LẦN THẤT BẠI*\nĐẾN *QUỸ ĐẠO* NĂM 2026'


def photo(key, focus, kb=1.12, **kw):
    return {'type': 'panel', 'path': P + F[key], 'focus': focus, 'kenburns': kb, 'credit': CR[key], **kw}


def split(a, b, fa, fb, **kw):
    return {'type': 'panel', 'split': 'v', 'kenburns': 1.06, 'paths': [
        {'path': P + F[a], 'focus': fa, 'credit': CR[a]}, {'path': P + F[b], 'focus': fb, 'credit': CR[b]}], **kw}


shots = [
    # 1 móc
    [photo('mars', [0.47, 0.3], 1.3), DATE('2008', frm=0.3)],
    # 2 tương phản: tài sản (Forbes 1/11/2026) trên ảnh 2008
    [photo('lasica1', [0.62, 0.3]), DATE('ảnh năm 2008', size=26),
     {'type': 'counter', 'value': 869, 'prefix': '≈ ', 'suffix': ' TỶ USD', 'label': 'Theo Forbes, 1/11/2026', 'from': 1.4, 'dur': 1.6, 'size': 110}],
    # 3 lần 1: ảnh thật lúc cất cánh (webcast 24/3/2006)
    [photo('rocks', [0.55, 0.45], 1.18), DATE('24/3/2006 · lần 1', frm=0.1), {**YEARS3, 'at': 0, 'dur': 0.6}],
    # 4 lần 2: Falcon 1 trên bệ Kwajalein (DARPA, 2007)
    [photo('darpa', [0.5, 0.2], 1.1), DATE('21/3/2007 · lần 2', frm=0.1), {**YEARS3, 'at': 1, 'dur': 0.8}],
    # 5 lần 3: chính tên lửa lần 3 trên bệ, 29/7/2008
    [photo('adastra', [0.5, 0.75], 1.15), DATE('3/8/2008 · lần 3', frm=0.1), {**YEARS3, 'at': 2, 'dur': 1.0}],
    # 6 Tesla cạn tiền
    [photo('tesla08', [0.5, 0.55], 1.1), DATE('Tesla · cuối 2008', frm=0)],
    # 7 lời Musk kể (gián tiếp, có nguồn)
    [photo('lasica2', [0.55, 0.3], 1.15), DATE('Musk kể, phỏng vấn 6/2022', bg='dark', size=26)],
    # 8 chia tiền cho cả hai: SpaceX (trên) + Tesla (dưới)
    [split('prelaunch', 'teslafront', [0.5, 0.3], [0.5, 0.6]),
     {'type': 'chip', 'text': 'SpaceX', 'align': 'right', 'x': 1040, 'y': 40, 'bg': 'gold', 'size': 30, 'from': 0.1},
     {'type': 'chip', 'text': 'Tesla', 'align': 'right', 'x': 1040, 'y': 583, 'bg': 'gold', 'size': 30, 'from': 0.45}],
    # 9 chưa đầy hai tháng: 56 ngày
    [photo('zubrin', [0.3, 0.5]), DATE('16/8/2008'),
     {'type': 'counter', 'value': 56, 'suffix': ' NGÀY', 'label': 'Từ 3/8 đến 28/9/2008', 'from': 0.6, 'dur': 1.3}],
    # 10 lần 4 vào quỹ đạo
    [photo('f4', [0.47, 0.25], 1.25), DATE('28/9/2008 · lần 4', frm=0.1), {**YEARS4, 'at': 3, 'dur': 1.2}],
    # 11 tư nhân, nhiên liệu lỏng, đầu tiên
    [photo('f4lift', [0.5, 0.35], 1.15), DATE('Tư nhân · nhiên liệu lỏng · đầu tiên', size=26),
     {'type': 'counter', 'value': 1, 'prefix': 'SỐ ', 'label': 'Tên lửa nhiên liệu lỏng tư nhân vào quỹ đạo', 'from': 0.3, 'dur': 0.5}],
    # 12 NASA 1,6 tỷ USD
    [photo('shield', [0.35, 0.5]), DATE('NASA · 23/12/2008', frm=0.3),
     {'type': 'counter', 'value': 1.6, 'decimals': 1, 'suffix': ' TỶ USD', 'label': 'Hợp đồng NASA · 12 chuyến chở hàng', 'from': 1.6, 'dur': 1.4}],
    # 13 Tesla gọi được vốn
    [photo('carspy', [0.5, 0.55], 1.1), DATE('24/12/2008', frm=0)],
    # 14 khởi đầu: Falcon 9 đang chế tạo, cuối 2008
    [photo('tank', [0.5, 0.5], 1.15), {**YN, 'at': 0, 'dur': 0.01, 'from': 0.2}],
    # 15 Falcon 9 bay lần đầu
    [photo('f9', [0.5, 0.4], 1.15), DATE('4/6/2010'), {**YN, 'at': 0, 'dur': 0.6}],
    # 16 Dragon về từ quỹ đạo
    [photo('cots1', [0.5, 0.5], 1.12), DATE('8/12/2010'), {**YN, 'at': 0, 'dur': 0.01}],
    # 17 Dragon cập ISS
    [photo('iss', [0.45, 0.5], 1.12), DATE('25/5/2012'), NOTE('Tàu tư nhân đầu tiên cập ISS', y=130), {**YN, 'at': 1, 'dur': 0.8}],
    # 18 hạ cánh thẳng đứng
    [photo('orbcomm', [0.5, 0.5], 1.15), DATE('21/12/2015'), {**YN, 'at': 2, 'dur': 0.8}],
    # 19 phóng lại tầng đã bay
    [photo('ses10', [0.5, 0.45], 1.12), DATE('30/3/2017'), NOTE('Tầng tên lửa bay lần 2', y=130), {**YN, 'at': 2, 'dur': 0.01}],
    # 20 Falcon Heavy + Tesla Roadster
    [split('fh', 'starman', [0.5, 0.35], [0.5, 0.5]), DATE('6/2/2018', frm=0.1), {**YN, 'at': 3, 'dur': 0.8}],
    # 21 hai tầng đẩy hạ cánh
    [photo('sideboost', [0.5, 0.5], 1.15), DATE('6/2/2018'), {**YN, 'at': 3, 'dur': 0.01}],
    # 22 Demo-2
    [photo('demo2', [0.5, 0.3], 1.12), DATE('30/5/2020'), {**YN, 'at': 4, 'dur': 0.8}],
    # 23 công ty tư nhân đầu tiên chở người
    [photo('muskdemo2', [0.4, 0.4], 1.12), NOTE('Lần đầu tiên', y=50, frm=0.2, size=30), {**YN, 'at': 4, 'dur': 0.01}],
    # 24–25 thất bại vẫn còn: Musk bên xác SN8
    [photo('sn8', [1.0, 0.6], 1.06), {'type': 'chip', 'text': 'Thất bại vẫn còn', 'x': 40, 'y': 50, 'from': 0.1, 'bg': 'red', 'size': 30}],
    [photo('sn8b', [0.15, 0.35], 1.25), DATE('9/12/2020 · Starship SN8', bg='red', size=28)],
    # 26 Starship bay thử lần đầu
    [photo('ift1', [0.5, 0.3], 1.15), DATE('20/4/2023', bg='red')],
    # 27 tháp bắt tầng đẩy
    [photo('catch', [0.5, 0.25], 1.15), DATE('13/10/2024')],
    # 28 Starship vào quỹ đạo, 28/9/2026 (ảnh minh họa là chuyến bay 11, ghi rõ trên dòng nguồn)
    [photo('ft11', [0.5, 0.35], 1.2), DATE('28/9/2026'), NOTE('Ảnh: chuyến bay 11, 2025', y=130, frm=0.3, size=24),
     {'type': 'counter', 'value': 18, 'suffix': ' NĂM', 'label': '28/9/2008 → 28/9/2026', 'from': 2.2, 'dur': 1.4}],
    # 29 bài học: cận ngọn lửa lần 4 + dòng thời gian trọn vẹn
    [photo('f4', [0.5, 0.2], 1.5), {**YEARS4, 'at': 3, 'dur': 1.6}],
    # 30 kết
    [photo('mars', [0.47, 0.3], 1.35),
     {'type': 'prop', 'name': 'labelBox', 'x': 540, 'y': 860, 'enter': 'pop', 'params': {'text': 'DÁM THỬ THÊM MỘT LẦN', 'size': 60, 'fill': '#F5C842', 'color': '#111111', 'stroke': '#111111'}},
     {**YEARS4, 'at': 3, 'dur': 0.01}],
]
assert len(shots) == len(B), (len(shots), len(B))  # 29 câu + khung kết
out = []
for i, els in enumerate(shots):
    st, en = B[i], (B[i + 1] if i + 1 < len(B) else END)
    sh = {'start': st, 'end': en, 'elements': els}
    if i >= 13: sh['headline'] = HL2
    out.append(sh)

scene = {
    'style': 'ty-phu', 'fps': 30, 'width': 1080, 'height': 1920, 'duration': END,
    'textFollowsCamera': True, 'creditSize': 23,
    'headline': 'MUỐN *BỎ CUỘC*?\nNHỚ *NĂM 2008* CỦA ELON MUSK',
    'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
    'captions': {'lead': LEAD, 'items': [{'start': c['start'], 'end': c['end'], 'text': k} for c, k in zip(cap, KEY)]},
    'shots': out,
}
json.dump(scene, open(os.path.join(HERE, 'scene.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(out), 'duration', END, [round(s['end'] - s['start'], 2) for s in out])
