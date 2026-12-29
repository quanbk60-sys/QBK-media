"""Chỉnh tay mốc đầu dòng sau khi nghe-dong.py báo lệch."""
import json
C=json.load(open('captions-audio.json'))
for i,t in {2:3.02,16:20.28,18:23.99,19:25.12,27:36.42,29:39.80,52:69.66,54:71.72}.items(): C[i]['start']=t
for a,b in zip(C,C[1:]): a['end']=b['start']
json.dump(C,open('captions-audio.json','w'),ensure_ascii=False,indent=1)
