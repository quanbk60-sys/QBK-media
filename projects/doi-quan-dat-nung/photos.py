"""photos.json: khóa ảnh -> tệp + dòng ghi tác giả, giấy phép. Thiếu ảnh lớn thì tạm dùng ảnh nhỏ cand/ (chỉ để soát)."""
import json,os
P={
'hall':('2023_10_08_Terracotta_Army_Pit_1_','Hầm số 1'),
'front':('2010_CHINE_4565942475','Hầm số 1'),
'face':('2016_Qin_Shihuang_Terracotta_Warriors_Pit_1','Tượng ở hầm số 1'),
'general':('view_of_a_section','Hầm số 1'),
'row':('2015_09_22_081415','Hầm số 1'),
'rank':('A_rank_of','Tượng ở hầm số 1'),
'face2':('Qin_Terracotta_Army_Pit_1_05','Tượng ở hầm số 1'),
'broken':('Broken_Warriors','Tượng vỡ ở hầm số 1'),
'armor':('CN_Xi_an_0806_34','Tượng ở Tây An'),
'painted':('Kneeling_Archer_Painted','Tượng bắn cung quỳ'),
'ear':('2011_Qin_Terracotta_Warrior_Pit_1_01','Tượng ở hầm số 1'),
'earzoom':('earzoom','Tượng ở hầm số 1'),
'tomb':('Tomb_of_Emperor_Qin','Gò mộ Tần Thủy Hoàng'),
'tomb2':('The_burial_pyramid','Gò mộ Tần Thủy Hoàng'),
'field':('_JPG.jpg','Gò mộ Tần Thủy Hoàng')}
A=json.load(open('authors.json')) if os.path.exists('authors.json') else {}
O={}
for k,(f,c) in P.items():
    m=[x for x in os.listdir('photos') if f in x and not x.endswith('.t')] if f[0]!='_' else [x for x in os.listdir('photos') if x==f]
    s=[x for x in os.listdir('cand') if f in x and not x.endswith('.t')] if f[0]!='_' else [f]
    p=m[0] if m else '../cand/'+s[0] if s else None
    if not m: print('chưa có ảnh lớn',k)
    O[k]={'path':p or '../cand/2010_CHINE_4565942475_jpg.jpg','credit':c+' · '+A.get(k,'?')}
json.dump(O,open('photos.json','w'),ensure_ascii=False,indent=1)
