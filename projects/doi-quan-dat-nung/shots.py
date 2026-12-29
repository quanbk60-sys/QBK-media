UCL = 'UCL · Li và cộng sự 2016'; LS = 'Live Science'; NG = 'National Geographic 2014'; SR = 'Scientific Reports 2020'; UN = 'UNESCO'
MAP = lambda key, frm=None: {'type': 'panel', 'path': f'sat/{key}.jpg', 'focus': [0.5, 0.5], 'kenburns': 1.0, 'credit': ESRI, **({'from': round(frm, 2), 'enter': 'none'} if frm else {})}
ROUTE = lambda m, pins, frm=0, **kw: {'type': 'sketch', 'name': 'route', 'map': m, 'pins': pins, 'from': round(frm, 2), **kw}
def late(e, frm): return {**e, 'from': round(frm, 2), 'enter': 'none', 'stagger': 0}
P1 = TAG('Hầm số 1 · Tây An')
t3 = T(3, 'ở gần'); t5 = T(5, 'nhưng'); t6 = T(6, 'lăng mộ'); t18 = T(18, 'thủy ngân')
shots = [
 [photo('hall', (0.5, 0.55), 1.12), P1, {**COUNT(2200, ' NĂM TRƯỚC', 0.1, 1.0, prefix='> ', size=92), 'y': 1335}, SK('army', 0.1), SRC(UN, 0.4, 940)],
 [photo('face', (0.5, 0.45), 1.12), P1, SK('stamp', 0.1), SRC(UCL, 0.4, 940)],
 [photo('general', (0.5, 0.5), 1.1), P1, SK('big', text='ĐỘI QUÂN ĐẤT NUNG', y=1335, size=84), SK('army', 0.1), late(MAP('china'), t3), ROUTE('china', [['xa', 'r', 0.1]], t3), SRC(UN, 0.3, 940)],
 [MAP('lang'), ROUTE('lang', [['h1', 'l', 0.3]], h1='NƠI TÌM THẤY (GẦN ĐÚNG)'), TAG('Vệ tinh ngày nay', bg='dark'), SK('well', 0.05, t1=T(4, 'những'), t2=T(4, 'tình cờ')), SRC(LS, 0.4, 940)],
 [photo('row', (0.5, 0.5), 1.12), P1, {**COUNT(8000, ' TƯỢNG', 0.1, 0.9, prefix='≈ ', size=54), 'x': 270, 'y': 1318}, {**COUNT(2000, ' KHAI QUẬT', t5, 0.4, prefix='≈ ', size=54), 'x': 790, 'y': 1318}, SK('crowd', 0, enter='none', t2=t5), SRC(LS, 0.4, 940)],
 [MAP('lang'), ROUTE('lang', [['h1', 't', 0.1], ['mo', 'b', t6]], legs=[{'a': 'h1', 'b': 'mo', 't0': t6 - 0.3, 'run': 0.9, 'bend': 0.12}]), TAG('Vệ tinh · đường minh họa', bg='dark'), {**SK('big', text='TẦN THỦY HOÀNG', sub='HOÀNG ĐẾ ĐẦU TIÊN CỦA TRUNG QUỐC', y=1355, size=94, frm=T(6, 'lăng mộ'))}, SK('big', text='CANH GIỮ LĂNG MỘ', y=1370, size=84, to=T(6, 'lăng mộ')), SRC(UN, 0.4, 940)],
 [photo('rank', (0.5, 0.42), 1.12), P1, LABEL('BẰNG CHỨNG ĐÂU?', 900, 0.3, 60, **GOLD), SK('big', text='AI LÀ NGƯỜI THỢ?', y=1335, size=84), SK('army', 0.1)],
 [photo('front', (0.5, 0.6), 1.14), P1, {**COUNT(1087, ' TƯỢNG LÍNH', 0.3, 1.2, size=88), 'y': 1335}, SK('army', 0.1), SRC(UCL, 0.4, 940)],
 [photo('face2', (0.5, 0.4), 1.12), P1, {**COUNT(283, ' TƯỢNG CÓ DẤU', 0.1, 1.0, size=84), 'y': 1316}, SK('marks', T(9, 'có dấu') - 0.2), SRC(UCL, 0.4, 940)],
 [photo('face', (0.5, 0.45), 1.12), P1, {**COUNT(66, ' TÊN NGƯỜI', 0.1, 0.8, size=100), 'y': 1345}, SK('tags', 0.2), SRC(UCL, 0.4, 940)],
 [photo('broken', (0.5, 0.45), 1.1), P1, SK('coil', 0, enter='none', t1=T(11, 'từng vòng'), t2=T(11, 'còn đầu')), SRC(UCL, 0.4, 940)],
 [photo('armor', (0.5, 0.45), 1.12), TAG('Áo giáp trên tượng gốc'), SK('armor', 0.05), SRC(UCL, 0.4, 940)],
 [photo('painted', (0.5, 0.4), 1.12), TAG('Tượng còn dấu màu'), SK('paint', 0, enter='none', t1=T(13, 'tượng'), t2=T(13, 'rồi')), SRC(UCL, 0.4, 940)],
 [photo('ear', (0.5, 0.5), 1.1), P1, SK('big', text='NĂM 2014', y=1330, size=88, to=T(14, 'các nhà')), {**COUNT(30, ' TAI TRÁI', T(14, 'các nhà'), 0.6, size=92), 'y': 1330}, SK('ears', 0.2), SRC(NG, 0.4, 940)],
 [photo('earzoom', (0.5, 0.5), 1.08), P1, SK('earDiff', 0.05), SRC(NG, 0.3, 940)],
 [photo('rank', (0.5, 0.42), 1.12), P1, LABEL('CHƯA THỂ KẾT LUẬN', 850, T(16, 'để nói'), 54, **RED), SK('sample', 0.1), SRC(NG, 0.4, 940)],
 [photo('tomb2', (0.5, 0.45), 1.12), TAG('Gò mộ Tần Thủy Hoàng'), SK('closed', 0.05, t1=T(17, 'đến nay') - 0.1), SRC(LS, 0.4, 940)],
 [MAP('go'), ROUTE('go', [['mo', 'c', 0.1]]), TAG('Gò mộ nhìn từ vệ tinh', bg='dark'), SK('mercury', 0.05, t1=0.3, t2=T(18, 'người ta')), SRC(SR + ' · đo năm 2016', 0.4, 940)],
 [photo('field', (0.5, 0.4), 1.12), TAG('Gò mộ Tần Thủy Hoàng'), SK('river', 0.05, t1=T(19, 'nhưng')), SRC(SR, 0.4, 940)],
 [photo('tomb', (0.5, 0.35), 1.12), TAG('Gò mộ Tần Thủy Hoàng'), LABEL('BẠN NGHĨ SAO?', 900, 0.3, 62, **GOLD), SK('choice', 0.1)],
]
for els in shots: els.append(SK('emblem', frm=0, enter='none'))
