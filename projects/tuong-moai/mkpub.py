import json
PH=json.load(open('photos.json')); used=json.load(open('scene.json')); 
paths=set()
for s in used['shots']:
    for e in s['elements']:
        for p in e.get('paths',[e] if 'path' in e else []): paths.add(p.get('path'))
cr=[]
for v in PH.values():
    if 'photos/'+v['path'] in paths and v['credit'] not in cr: cr.append(v['credit'])
P={"titles":["Tượng đá biết đi? Những bằng chứng thật","Tượng moai rời khỏi mỏ đá bằng cách nào?","18 người, 40 phút, một bức tượng đi 100 mét","Đảo Phục Sinh: truyền thuyết tượng tự bước đi","962 bức tượng và một giả thuyết còn tranh cãi"],
"tiktok":"Tượng moai ở đảo Phục Sinh nặng hàng chục tấn. Người xưa đưa chúng ra khỏi mỏ bằng cách nào? Một nghiên cứu năm 2025 cho rằng tượng được kéo dây cho \"đi bộ\", nhưng chuyện này vẫn còn tranh cãi. Ảnh thật, nguồn ghi ngay trên hình.\n\nTheo bạn, tượng đã đi bộ, hay được kéo nằm trên gỗ?\n\n#moai #daophucsinh #khaoco #lichsu #khampha",
"facebook":"Tượng đá nặng hàng chục tấn mà có thể đã đi bộ? Nghe như chuyện cổ tích, nhưng có nhà khảo cổ đã làm thử: 18 người, 100 mét, 40 phút.\n\nĐây vẫn là giả thuyết còn tranh luận. Bạn nghiêng về bên nào: đi bộ, hay kéo nằm trên gỗ?\n\n#moai #daophucsinh #khaoco #lichsu",
"youtube":"Tượng moai trên đảo Phục Sinh được đưa ra khỏi mỏ đá Rano Raraku bằng cách nào? Phim kể giả thuyết tượng \"đi bộ\" của Carl Lipo và Terry Hunt, thí nghiệm với bản sao 4,35 tấn, và lý do chuyện này vẫn còn tranh cãi.\n\nNguồn: Lipo và Hunt, Journal of Archaeological Science 183 (2025), 106383; Đại học Binghamton; Sci.News; Guinness World Records; Wikipedia, mục Moai.\n\nẢnh (Wikimedia Commons): "+"; ".join(cr)+". Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics. Sơ đồ ghi \"Minh họa\" do QBK vẽ.\n\n#Shorts #moai #daophucsinh #lichsu #khaoco",
"pinned":"Theo bạn, tượng đã đi bộ, hay được kéo nằm trên gỗ? Nguồn của từng dữ kiện hiện ngay trên hình.",
"when":"20:00 ngày 30/12/2026 theo kế hoạch của bạn. Tự đăng thủ công."}
json.dump(P,open('publish.json','w'),ensure_ascii=False,indent=1); print('\n'.join(cr))
