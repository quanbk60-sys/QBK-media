import json
PH=json.load(open('photos.json')); used=json.dumps(json.load(open('scene.json')),ensure_ascii=False)
cr=list(dict.fromkeys(v['credit'] for v in PH.values() if '"photos/'+v['path']+'"' in used))
P={"titles":["Đội quân đất nung: ai làm? Những bằng chứng thật","Người thợ để lại tên trên tượng 2.200 năm tuổi","283 pho tượng mang dấu của người thợ","So tai 30 tượng: không hai chiếc nào giống hệt","Có nên mở lăng mộ Tần Thủy Hoàng?"],
"tiktok":"Hơn 2.200 năm trước, ai đã làm ra cả một đội quân bằng đất? Một số người thợ đã để lại tên ngay trên tượng. Ảnh thật, nguồn ghi ngay trên hình.\n\nTheo bạn, có nên mở ngôi mộ chính ra không?\n\n#doiquandatnung #tanthuyhoang #khaoco #lichsu #khampha",
"facebook":"Trong hầm số 1 ở gần Tây An, các nhà nghiên cứu xem xét 1.087 tượng lính. 283 tượng có dấu đóng, tên khắc hoặc số khắc, nhờ vậy đọc được 66 tên người.\n\nCòn ngôi mộ chính của Tần Thủy Hoàng thì đến nay vẫn chưa được mở. Theo bạn, có nên mở ra không?\n\n#doiquandatnung #tanthuyhoang #khaoco #lichsu",
"youtube":"Ai đã làm ra đội quân đất nung? Phim kể những bằng chứng đã công bố: dấu và tên người thợ trên tượng, cách đắp thân bằng vòng đất, so tai trái của 30 tượng, và số đo thủy ngân trên gò mộ Tần Thủy Hoàng năm 2016.\n\nNguồn: Li, Bevan, Martinón-Torres và cộng sự, \"Marking practices and the making of the Qin Terracotta Army\" (UCL, 2016); Live Science; National Geographic (11/2014); Scientific Reports (2020), PMC7319949; UNESCO.\n\nẢnh (Wikimedia Commons): "+"; ".join(cr)+". Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics. Sơ đồ ghi \"Minh họa\" do QBK vẽ.\n\n#Shorts #doiquandatnung #lichsu #khaoco",
"pinned":"Theo bạn, có nên mở lăng mộ Tần Thủy Hoàng ra không? Nguồn của từng dữ kiện hiện ngay trên hình.",
"when":"20:00 ngày 3/1/2027 theo kế hoạch của bạn. Tự đăng thủ công."}
json.dump(P,open('publish.json','w'),ensure_ascii=False,indent=1); print('\n'.join(cr))
