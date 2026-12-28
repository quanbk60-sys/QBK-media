"""photos.json: khóa ảnh -> tệp + dòng ghi tác giả, giấy phép (đọc từ trang File: của Commons, wt/*.txt)."""
import json,os,sys
P={ # khóa: (tệp, dòng ghi)
'tongariki':('Ahu_Tongariki_2013_jpg','Ahu Tongariki · Bjørn Christian Tørrissen · CC BY-SA 3.0'),
'row':('Ahu_Tongariki_Rapa_Nui_Easter_Island_jpg','Ahu Tongariki · {a} · {l}'),
'piro':('Moai_at_Rano_Raraku_Easter_Island_jpg','Moai ở Rano Raraku · Mc vc · CC BY-SA 4.0'),
'paro':('Moai_Paro_1_jpg','Moai Paro, Ahu Te Pito Kura · Jorge Morales Piderit · CC0'),
'crater':('Moai_in_various_stages_of_completion_in_the_crater','Moai làm dở, Rano Raraku · Docrgd · CC BY 4.0'),
'south':('Rano_Raraku_from_South_jpg','Rano Raraku nhìn từ phía nam · {a} · {l}'),
'giant':('Chile_03091_Mass_Production_49073126492_jpg','Mỏ đá Rano Raraku · Dennis G. Jarvis · CC BY-SA 2.0'),
'quarry':('Rano_Raraku_quarry_jpg','Mỏ đá Rano Raraku · {a} · {l}'),
'night':('Moai_Under_the_Milky_Way_Ahu_Tongariki_Easter_Isla','Ahu Tongariki ban đêm · {a} · {l}'),
'fallen':('Fallen_Moai_Easter_Island_5955841177_jpg','Moai nằm đổ · TravelingOtter · CC BY 2.0'),
'view':('Vista_desde_el_Rano_Raraku_a_Tongariki_jpg','Nhìn từ Rano Raraku · {a} · {l}'),
'avere':('Ahu_Tongariki_and_Traveling_Moai_jpg','Moai A Vere, Ahu Tongariki · Bjørn Christian Tørrissen · CC BY-SA 3.0'),
'sunrise':('Sunrise_at_Ahu_Tongariki_HDR_jpg','Bình minh Ahu Tongariki · {a} · {l}')}
EXTRA=json.load(open('extra.json')) if os.path.exists('extra.json') else {}
O={}
for k,(f,c) in P.items():
    ok=os.path.exists(f'photos/{f}.jpg'); m=EXTRA.get(k,{'a':'?','l':'?'})
    if not ok: print('thiếu',k)
    O[k]={'path':(f if ok else 'Ahu_Tongariki_2013_jpg')+'.jpg','credit':c.format(**m)}
json.dump(O,open('photos.json','w'),ensure_ascii=False,indent=1)
