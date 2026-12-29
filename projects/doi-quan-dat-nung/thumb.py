import json
p=json.load(open('photos.json'))['face']
E=lambda **k:{"type":"sketch","from":0,**k}
json.dump({"style":"ty-phu","fps":30,"width":1080,"height":1920,"duration":10,"textFollowsCamera":True,"creditSize":23,"emblem":"none","sketches":"sketch.mjs","headline":{"text":"*ĐỘI QUÂN ĐẤT NUNG* AI LÀM?","size":70,"y":1190,"maxLines":1},"captions":{"lead":0.2,"y":1560,"size":62,"maxWidth":1020,"items":[]},"shots":[{"start":0,"end":10,"elements":[{"type":"panel","path":"photos/"+p['path'],"focus":[0.5,0.45],"kenburns":1.0,"credit":p['credit']},E(name="big",text="NGƯỜI THỢ",y=1370,size=120),E(name="big",text="ĐỂ LẠI TÊN",y=1530,size=120,color="#FFFFFF"),E(name="emblem",enter="none")]}]},open('thumb.json','w'),ensure_ascii=False)
