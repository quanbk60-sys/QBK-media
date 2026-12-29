"""Cắt giọng từ lượt đã chọn, giữ khoảng nghỉ thật trong lượt, xếp mốc -> dung/timeline.json, audio/cut/*.wav"""
import os,sys,json,numpy as np,soundfile as sf; D=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,D+'/tools')
from thu import xep,doan,syl; from loi import *
CH={'ke':'ke_Aoede_p5','be':'be_Autonoe_q1','me':'me_Gacrux_q1'}; os.makedirs(D+'/audio/cut',exist_ok=True); os.makedirs(D+'/dung',exist_ok=True); R={}
for c,n in CH.items():
    x,sr=sf.read(f'{D}/audio/thu/{n}.wav'); s=xep(doan(x,sr,.10,.02),[syl(L[i]['text']) for i in CUM[c]])
    for q,i in enumerate(CUM[c]):
        lo=s[q-1][1] if q else 0; hi=s[q+1][0] if q+1<len(s) else len(x)/sr; A=max(s[q][0]-.08,(lo+s[q][0])/2); E=min(s[q][1]+.25,(s[q][1]+hi)/2); y=x[int(A*sr):int(E*sr)].copy(); k=int(.012*sr); y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k); sf.write(f'{D}/audio/cut/{i}.wav',y,sr)
        R[i]=dict(c=c,q=q,pre=s[q][0]-A,sp=s[q][1]-s[q][0],gap=s[q][0]-lo if q else None,seg=[(round(a-s[q][0],3),round(b-s[q][0],3)) for a,b in doan(x,sr,.10,.02) if a>=s[q][0]-.01 and b<=s[q][1]+.01])
# khoảng lặng TRƯỚC câu (giây); không ghi thì dùng khoảng nghỉ thật của lượt thu, giới hạn .28–.62
P={'1a':1.7,'1b':.5,'1c':.45,'1d':.9,'1e':.5,'2a':1.35,'2b':.45,'2c':1.3,'2d':.4,'3a':1.5,'3b':.5,'4a':1.9,'4b':.6,'4c':1.0,'4d':.45,'4e':.6,'5a':1.2,'5b':.45,'5c':.6,'5d':.8,'5e':.8,'5f':.5,'5g':.8,'5h':.7,'6a':2.1,'6b':.7,'6c':.6,'6d':.75,'6e':.65,'7a':1.7,'7b':.75,'7c':.75,'7d':4.0,'7e':1.6}
t=0; Q={}
for i,w,tx in K:
    r=R[i]; t+=P[i]; Q[i]=dict(t=round(t,3),d=round(r['sp'],3),pre=round(r['pre'],3),who=w,text=tx,seg=r['seg']); t+=r['sp']
off=t+.42; json.dump(dict(cues=Q,off=round(off,3),dur=round(off+.4,3)),open(D+'/dung/timeline.json','w'),ensure_ascii=False,indent=0)
for i in Q: print(i,Q[i]['t'],Q[i]['d'],round(R[i]['gap'] or 0,2),end=' | ')
print('\ndur',off+.4)
