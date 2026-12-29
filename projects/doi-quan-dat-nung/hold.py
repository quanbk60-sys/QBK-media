"""Soát: mỗi số đếm chạy xong phải đứng yên ít nhất 1,5 giây."""
import json
for i,s in enumerate(json.load(open('scene.json'))['shots'],1):
    for e in s['elements']:
        if e['type']=='counter': h=min(s['end']-s['start'],e.get('to',99))-e['from']-e['dur']; print(i,e['value'],round(h,2),'' if h>=1.5 else 'NGẮN')
