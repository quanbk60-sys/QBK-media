import json
PH=json.load(open('photos.json')); used=json.load(open('scene.json')); 
paths=set()
for s in used['shots']:
    for e in s['elements']:
        for p in e.get('paths',[e] if 'path' in e else []): paths.add(p.get('path'))
cr=[]
for v in PH.values():
    if 'photos/'+v['path'] in paths and v['credit'] not in cr: cr.append(v['credit'])
P={"titles":["Stonehenge: ai xây? Những bằng chứng thật","Phiến đá 6 tấn đi xa 700 km bằng cách nào?","50 trên 52 khối đá đến từ cùng một nơi","Người xưa kéo đá tới Stonehenge ra sao?","Đá Bàn Thờ: bí ẩn nhất ở Stonehenge"],
"tiktok":"Một phiến đá khoảng 6 tấn ở Stonehenge rất có thể đến từ đông bắc Scotland, xa ít nhất 700 km. Làm sao biết được, và người xưa chở nó bằng cách nào? Ảnh thật, nguồn ghi ngay trên hình.\n\nTheo bạn, họ kéo đá trên bộ, hay chở bằng thuyền?\n\n#stonehenge #khaoco #lichsu #bian #khampha",
"facebook":"Hơn 4.000 năm trước, chưa có xe tải, chưa có cần cẩu. Vậy mà một phiến đá khoảng 6 tấn rất có thể đã đi từ đông bắc Scotland xuống tận Stonehenge, xa ít nhất 700 km.\n\nCác nhà khoa học đã lần ra vùng rất có thể là quê của nó. Còn đường nó đi thì đến nay chưa ai biết chắc. Bạn nghiêng về bên nào: kéo trên bộ, hay chở bằng thuyền?\n\n#stonehenge #khaoco #lichsu #bian",
"youtube":"Đá ở Stonehenge đến từ đâu, và người xưa đưa chúng tới bằng cách nào? Phim kể những bằng chứng đã công bố: 50 trên 52 khối đá lớn khớp với West Woods, đá xanh từ đồi Preseli, thí nghiệm kéo đá năm 2016, Đá Bàn Thờ rất có thể từ đông bắc Scotland, và nghiên cứu năm 2026 về băng hà.\n\nNguồn: Nash và cộng sự, Science Advances (2020); English Heritage, Building Stonehenge; Live Science (thí nghiệm UCL 2016); UCL và Nature (2024); Journal of Quaternary Science (2026), DOI 10.1002/jqs.70080.\n\nẢnh (Wikimedia Commons): "+"; ".join(cr)+". Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics. Sơ đồ ghi \"Minh họa\" do QBK vẽ.\n\n#Shorts #stonehenge #lichsu #khaoco",
"pinned":"Theo bạn, họ kéo đá trên bộ, hay chở bằng thuyền? Nguồn của từng dữ kiện hiện ngay trên hình.",
"when":"20:00 ngày 1/1/2027 theo kế hoạch của bạn. Tự đăng thủ công."}
json.dump(P,open('publish.json','w'),ensure_ascii=False,indent=1); print('\n'.join(cr))
