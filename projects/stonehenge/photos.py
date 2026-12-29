"""photos.json: khóa ảnh -> tệp + dòng ghi tác giả, giấy phép (đọc từ trang File: của Commons, wt/*.txt)."""
import json,os
P={
'north':('Stonehenge_from_the_north_jpg','Stonehenge · {a} · {l}'),
'dawn':('Stonehenge_cloudy_sunset_jpg','Stonehenge lúc hoàng hôn · Jeffrey Pfau · CC BY-SA 3.0'),
'dd1':('DD_09','Stonehenge · Diego Delso · CC BY-SA 4.0'),
'dd2':('DD_14','Stonehenge · Diego Delso · CC BY-SA 4.0'),
'dd3':('Stone_Henge_Salisbury_Plain_jpg','Stonehenge nhìn từ trên không · Edwin Newman, SDASM · Phạm vi công cộng'),
's56':('Stone_56_Stonehenge_jpg','Khối 56, Stonehenge · TobyEditor · CC BY 4.0'),
'tenon':('tenon_crop','Chốt mộng trên khối 56 · TobyEditor · CC BY 4.0'),
'inside':('Stonehenge_Inside_Facing_NE_April_2005_jpg','Bên trong Stonehenge · Resk · Phạm vi công cộng'),
'blue':('Dressed_Welsh_bluestone_World_of_Stonehenge_jpg','Khối đá xanh, trưng bày ở Bảo tàng Anh · -JvL- · CC BY 2.0'),
'carn':('Carn_Menyn_bluestones_geograph_org_uk_1451509_jpg','Carn Menyn, đồi Preseli · ceridwen · CC BY-SA 2.0'),
'lane':('Lane_through_West_Woods_geograph_org_uk_1318966_jpg','Rừng West Woods · Rob Purvis · CC BY-SA 2.0'),
'hammer':('Large_Hammerstone_at_the_Stonehenge_Museum_jpg','Búa đá lớn · Ethan Doyle White · CC BY-SA 4.0'),
'sunset':('Sunset_at_Stonehenge_5231460648_jpg','Hoàng hôn ở Stonehenge · Peter Trimming · CC BY 2.0'),
'total':('Stonehenge_Total_jpg','Stonehenge · Stefan Kühn · CC BY-SA 3.0')}
E=json.load(open('extra.json')) if os.path.exists('extra.json') else {}
O={}
for k,(f,c) in P.items():
    m=[x for x in os.listdir('photos') if f in x]
    if not m: print('thiếu',k)
    O[k]={'path':m[0] if m else os.listdir('photos')[0],'credit':c.format(**E.get(k,{'a':'?','l':'?'}))}
json.dump(O,open('photos.json','w'),ensure_ascii=False,indent=1)
