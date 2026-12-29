NASH = 'Nash và cộng sự · Science Advances 2020'; EH = 'English Heritage'; LS = 'Live Science · thí nghiệm UCL 2016'; UCL = 'UCL · Nature 2024'; JQS = 'J. Quaternary Science 2026'
MAP = lambda key, frm=None, to=None: {'type': 'panel', 'path': f'sat/{key}.jpg', 'focus': [0.5, 0.5], 'kenburns': 1.0, 'credit': ESRI, **({'from': frm, 'enter': 'fade'} if frm else {})}
ROUTE = lambda m, legs, pins, frm=0, **kw: {'type': 'sketch', 'name': 'route', 'map': m, 'legs': legs, 'pins': pins, 'from': round(frm, 2), **kw}
NOTE = TAG('Đường minh họa', 0.2, 'dark')
def late(e, frm): return {**e, 'from': round(frm, 2), 'enter': 'none', 'stagger': 0}
t5 = T(7, 'khớp'); t8 = T(8, 'đến từ'); t13 = T(13, 'rồi ghép')
shots = [
 [photo('north', (0.5, 0.5), 1.1), LABEL('HƠN 4.000 NĂM TRƯỚC', 880, 0.15, 54, **GOLD), late(MAP('uk'), 1.45),
  ROUTE('uk', [{'a': 'sc', 'b': 'sh', 't0': 0.1, 'run': 1.2}], [['sc', 'r', 0], ['sh', 'r', 0.2]], 1.5), {**NOTE, 'from': 1.6},
  SK('big', text='6 TẤN', x=270, y=1370, size=100, frm=0.6), {**COUNT(700, ' KM', 1.7, 1.1, prefix='≥ ', size=100), 'x': 740, 'y': 1370}, SRC(UCL, 1.7, 1415)],
 [photo('dawn', (0.5, 0.5), 1.12), LABEL('BẰNG CHỨNG ĐÂU?', 900, T(2, 'Vậy'), 62, **GOLD), SK('big', text='THẬT KHÓ TIN', y=1385, size=92)],
 [pair(('sat/ukw',), ('sat/close',)), ROUTE('ukw', [], [['sh', 'r', 0.1]]), SK('big', text='STONEHENGE', sub='VÒNG ĐÁ CỔ · MIỀN NAM NƯỚC ANH', y=1350, size=104)],
 [photo('dd1', (0.5, 0.5), 1.14), TAG('Stonehenge · đá sarsen'), SK('big', text='≈ 2500 TCN', sub='CÁCH NAY KHOẢNG 4.500 NĂM', y=1345, size=108, frm=0.3), SRC(NASH, 0.6, 940)],
 [photo('s56', (0.5, 0.35), 1.1), TAG('Khối 56 · cao nhất'), SRC(NASH, 0.5, 940), SK('height', t2=T(5, 'nặng'))],
 [SK('big', text='NĂM 2020', y=1360, size=100, frm=0.05, to=0.95), photo('inside', (0.5, 0.5), 1.14), TAG('Năm 2020 · xét nghiệm đá'), COUNT(52, ' KHỐI ĐÁ LỚN', 1.0, 1.0, size=92, ), SK('grid', 1.0), SRC(NASH, 0.6, 940)],
 [photo('dd2', (0.5, 0.5), 1.1), {**COUNT(50, ' / 52 KHỐI', 0.1, 0.6, size=92), 'to': 2.35}, SK('grid', 0, gold=True, to=2.35), late(pair(('sat/nearw',), ('lane', (0.5, 0.6))), t5),
  ROUTE('nearw', [{'a': 'ww', 'b': 'sh', 't0': 0.35, 'run': 1.3, 'bend': 0.14}], [['ww', 'l', 0.05], ['sh', 'l', 0.3]], t5), {**TAG('Đường minh họa', t5 + 0.1, 'dark'), 'x': 1040, 'align': 'right'}, TAG('Rừng West Woods ngày nay', t5 + 0.4, y=580), {**COUNT(25, ' KM', 2.5, 0.8, prefix='≈ ', size=120), 'y': 1370}, SK('big', text='WEST WOODS → STONEHENGE', y=1440, size=44, color='#FFFFFF', frm=2.5), SRC(NASH, 0.3, 940)],
 [photo('blue', (0.5, 0.5), 1.1), TAG('Khối đá xanh xứ Wales đã đẽo'), {**SK('big', text='ĐÁ XANH', sub='TÊN GỌI: BLUESTONE · MỖI KHỐI 2–5 TẤN', y=1350, size=104), 'to': 2.3}, late(photo('carn', (0.5, 0.5), 1.08), t8), {**TAG('Đồi Preseli, xứ Wales', t8 + 0.1)},
  late(MAP('south'), t8 + 1.25), ROUTE('south', [{'a': 'pr', 'b': 'sh', 't0': 0.1, 'run': 1.1, 'bend': -0.16}], [['pr', 'r', 0], ['sh', 'l', 0.2]], t8 + 1.25), {**NOTE, 'from': t8 + 1.35}, {**COUNT(200, ' KM', 2.5, 0.9, prefix='> ', size=120), 'y': 1370}, SK('big', text='PRESELI → STONEHENGE', y=1440, size=44, color='#FFFFFF', frm=2.5), {**SRC(EH, 0.5, 940), 'to': 2.4}, SRC('English Heritage · Live Science', 2.5, 940)],
 [photo('dd3', (0.5, 0.5), 1.14), TAG('Ảnh máy bay xưa'), LABEL('BẰNG CÁCH NÀO?', 900, 0.5, 60, **GOLD), SK('quest')],
 [DRAW('haul'), TAG('Minh họa · thí nghiệm năm 2016', bg='dark'), SK('big', text='THÍ NGHIỆM 2016', y=1355, size=88, to=T(10, 'mười người')), {**SK('big', text='10 NGƯỜI', x=300, y=1355, size=92, frm=T(10, 'mười người'))}, SK('big', text='1 TẤN', x=790, y=1355, size=92, frm=T(10, 'khối')), SRC(LS, 0.6)],
 [DRAW('pace', run=1.0), TAG('Minh họa · tốc độ kéo thử', bg='dark'), {**COUNT(5, ' GIÂY', 0.05, 0.95, size=96), 'x': 290}, {**COUNT(3, ' MÉT', 0.05, 0.95, prefix='≈ ', size=96), 'x': 785}, SRC(LS, 0.3)],
 [MAP('south'), ROUTE('south', [{'a': 'pr', 'b': 'sh', 't0': 0.5, 'run': 1.2, 'bend': -0.16}], [['pr', 'r', 0], ['sh', 'l', 0]]), NOTE, LABEL('CHƯA THỂ KẾT LUẬN', 850, T(12, 'nên'), 54, **RED), SK('bars'), SRC('Live Science', 0.6, 940)],
 [photo('hammer', (0.5, 0.42), 1.1), TAG('Búa đá · bảo tàng Stonehenge'), {**SK('hammer', 0.1), 'to': t13}, late(photo('tenon', (0.5, 0.5), 1.1), t13), TAG('Chốt mộng trên đỉnh cột', t13 + 0.1, y=700), SK('joint', t13), SRC(EH, 0.4, 940)],
 [DRAW('plan', t1=0.75), TAG('Minh họa · mặt bằng giản lược', bg='dark'), SK('big', text='BÍ ẨN NHẤT', y=1345, size=100), SRC(UCL, 0.6)],
 [MAP('uk'), ROUTE('uk', [{'a': 'sh', 'b': 'sc', 't0': 1.6, 'run': 1.6, 'bend': -0.12, 'noStone': 1, 'dash': 1}], [['sh', 'r', 0], ['sc', 'r', T(15, 'nó rất')]]), NOTE, SK('grains', 0.3, t2=T(15, 'đông bắc')), {**LABEL('RẤT CÓ THỂ', 460, T(15, 'nó rất'), 54, **GOLD), 'x': 790}, SRC(UCL, 0.5, 940)],
 [MAP('uk'), ROUTE('uk', [{'a': 'sc', 'b': 'db', 't0': T(16, 'băng hà'), 'run': 1.3, 'bend': -0.16, 'ice': 1}], [['sh', 'r', 0], ['sc', 'r', 0], ['db', 'b', T(16, 'đã đưa')]]), TAG('Mô hình · minh họa', bg='dark'), SK('big', text='NGHIÊN CỨU 2026', y=1345, size=88, to=T(16, 'băng hà')), SK('big', text='BĂNG HÀ: CÓ THỂ', sub='CHỈ ĐƯA ĐI MỘT ĐOẠN', y=1335, size=88, color='#9FE3FF', frm=T(16, 'băng hà')), {**SRC(JQS, 0.5, 940)}],
 [MAP('uk'), ROUTE('uk', [{'a': 'sc', 'b': 'db', 't0': -3, 'run': 0.1, 'bend': -0.16, 'ice': 1, 'noStone': 1}, {'a': 'db', 'b': 'sh', 't0': T(17, 'nên'), 'run': 1.5, 'bend': -0.12, 'dash': 1}], [['sh', 'l', 0], ['sc', 'r', 0], ['db', 'b', 0]]), TAG('Đường minh họa', bg='dark'), SK('big', text='BĂNG KHÔNG TỚI STONEHENGE', y=1345, size=60, color='#FF5A4E', to=T(17, 'nên')), SK('big', text='NGƯỜI CHUYỂN', sub='HÀNG TRĂM KI LÔ MÉT', y=1340, size=96, frm=T(17, 'nên')), SRC(JQS, 0.4, 940)],
 [photo('sunset', (0.5, 0.5), 1.14), LABEL('CHƯA AI BIẾT CHẮC', 850, T(18, 'đến nay'), 58, **RED), SK('ways', 0.15), SRC(JQS, 0.5, 940)],
 [photo('total', (0.5, 0.5), 1.14), LABEL('BẠN NGHĨ SAO?', 900, 0.4, 62, **GOLD), SK('choice', t2=T(19, 'hay') - 0.35)],
]
for els in shots: els.append(SK('emblem', frm=0, enter='none'))
