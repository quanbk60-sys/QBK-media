JAS = 'Lipo và Hunt · J. Archaeol. Sci. 2025'; BU = 'Đại học Binghamton'; WK = 'Wikipedia, mục Moai'
shots = [
 [photo('tongariki', (0.7, 0.5), 1.35), LABEL('NẶNG HÀNG CHỤC TẤN', 850, 0.5, 54, **GOLD), SK('walkers')],
 [photo('piro', (0.5, 0.5), 1.12), LABEL('BẰNG CHỨNG ĐÂU?', 900, T(2, 'Vậy'), 62, **GOLD), SK('big', text='CHUYỆN CỔ TÍCH?', y=1385, size=88)],
 [pair(('sat/pacific',), ('sat/island',)), SK('big', text='ĐẢO PHỤC SINH', sub='GIỮA THÁI BÌNH DƯƠNG · THUỘC CHILE', y=1350, size=92)],
 [photo('row', (0.55, 0.5), 1.3), TAG('Moai ở Ahu Tongariki'), SK('big', text='TƯỢNG ĐÁ MOAI', y=1345, size=88, to=T(4, 'hơn chín') - 0.2), COUNT(900, ' BỨC', T(4, 'hơn chín') - 0.2, 1.1, prefix='> '), SRC(WK, 1.0)],
 [photo('paro', (0.2, 0.6), 1.12), TAG('Tượng Paro · nay nằm đổ'), SRC(WK, 0.5, 940), SK('height', t2=T(5, 'nặng'))],
 [photo('crater', (0.75, 0.5), 1.12), LABEL('KHOẢNG NĂM 1250 – 1500', 900, T(6, 'năm một'), 50, **GOLD), {'type': 'timeline', 'years': [1250, 1500], 'at': 1, 'dur': 2.6, 'y': 1335, 'x0': 260, 'x1': 820}, SRC(WK)],
 [photo('south', (0.5, 0.5), 1.15), TAG('Sườn núi lửa Rano Raraku'), COUNT(53, ' BỨC TỪ ĐÁ NƠI KHÁC', 0.6, 0.9, prefix='CHỈ ', size=62), SRC(WK, 1.0)],
 [photo('piro', (0.5, 0.35), 1.2), TAG('Rano Raraku'), COUNT(394, ' BỨC CÒN Ở MỎ', T(8, 'Đến nay') + 0.1, 1.2, size=84), SRC(WK, 1.0)],
 [photo('giant', (0.5, 0.25), 1.12), TAG('Mỏ đá có bức Te Tokanga làm dở'), SK('big', text='BỨC LÀM DỞ', y=1345, size=88, to=T(9, 'nếu xong')), COUNT(21, ' MÉT', T(9, 'nếu xong'), 1.0, prefix='≈ '), SRC(WK, 0.8)],
 [photo('crater', (0.35, 0.5), 1.15), TAG('Rano Raraku'), LABEL('BẰNG CÁCH NÀO?', 900, T(10, 'ra khỏi'), 60, **GOLD), SK('quest')],
 [photo('night', (0.5, 0.6), 1.15), LABEL('TRUYỀN THUYẾT', 400, 0.3, 60, **RED), SRC('Truyền khẩu Rapa Nui · ' + WK, 0.6), SK('big', text='LỜI KỂ TRÊN ĐẢO', y=1335, size=84, color='#FFFFFF', to=T(11, 'và tượng')), SK('big', text='“TƯỢNG TỰ BƯỚC ĐI”', y=1335, size=78, frm=T(11, 'và tượng'))],
 [photo('tongariki', (0.35, 0.5), 1.16), TAG('Năm 2025 · Carl Lipo và Terry Hunt'), SK('big', text='HAI NHÀ KHẢO CỔ', y=1345, size=84, to=T(12, 'công bố') - 0.2), COUNT(962, ' BỨC TƯỢNG', T(12, 'công bố') - 0.2, 1.1, size=92), SRC(JAS, 0.8)],
 [photo('fallen', (0.08, 0.5), 1.08), TAG('Moai nằm trên đường cổ · 1914–1915'), SRC(JAS, 0.5, 940), COUNT(62, ' BỨC DỌC ĐƯỜNG', 0.15, 0.8, size=80, to=T(13, 'đế rộng') - 0.2), SK('dbase', frm=T(13, 'đế rộng') - 0.2, t2=T(13, 'thân') - T(13, 'đế rộng') + 0.2)],
 [DRAW('sway'), TAG('Minh họa', bg='dark'), SK('big', text='LẮC → NHÍCH TỚI', y=1330, size=84), SRC(BU, 0.6)],
 [DRAW('ropes'), TAG('Minh họa · dây kéo hai bên', bg='dark'), SK('big', text='BẢN SAO TƯỢNG', y=1345, size=84, to=T(15, 'nặng') - 0.2), COUNT(4.35, ' TẤN', T(15, 'nặng') - 0.2, 1.0, decimals=2), SRC(BU, 0.8)],
 [DRAW('trek', t0=T(16, 'tượng đi'), run=1.15), TAG('Minh họa · 18 người kéo', bg='dark'), SK('big', text='18 NGƯỜI', y=1345, size=100, to=T(16, 'tượng đi')), {**COUNT(100, ' MÉT', T(16, 'tượng đi'), 1.15, size=84), 'x': 300}, {**COUNT(40, ' PHÚT', T(16, 'trong') - 0.6, 0.7, size=84), 'x': 775}, SRC(BU, 0.6)],
 [photo('view', (0.55, 0.6), 1.12), TAG('Từ Rano Raraku nhìn ra Tongariki'), SRC(BU, 0.5, 940), SK('road', t2=T(17, 'lòng'))],
 [photo('south', (0.3, 0.5), 1.2), LABEL('CÒN TRANH CÃI', 900, 0.3, 64, **RED), SK('big', text='MỚI LÀ GIẢ THUYẾT', y=1345, size=84, color='#FFFFFF'), SRC(WK, 0.4)],
 [photo('avere', (0.05, 0.5), 1.12), {**TAG('Heyerdahl từng đem thử'), 'x': 1040, 'align': 'right'}, LABEL('NĂM 1986', 800, 0.4, 60, **GOLD), LABEL('ĐẾ TƯỢNG BỊ HƯ', 920, T(19, 'vì đế'), 54, **RED), SK('big', text='THỬ CHO TƯỢNG ĐI', y=1330, size=80, to=T(19, 'phải dừng')), SK('big', text='PHẢI DỪNG SỚM', y=1330, size=88, color='#FF5A4E', frm=T(19, 'phải dừng')), SRC(WK, 0.8)],
 [photo('sunrise', (0.35, 0.5), 1.15), LABEL('BẠN NGHĨ SAO?', 900, 0.4, 62, **GOLD), SK('choice', t2=T(20, 'hay'))],
]
for els in shots: els.append(SK('emblem', frm=0, enter='none'))
