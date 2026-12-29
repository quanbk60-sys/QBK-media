"""Soát giọng trên chính tệp phim: cắt từng câu, hai máy chép mù; thêm nghe cả phim trong ngữ cảnh. soat.py phim.mp4"""
import json,os,subprocess,sys; sys.path.insert(0,'tools'); from nghelai import *; from concurrent.futures import ThreadPoolExecutor
m=sys.argv[1]; Q=json.load(open('dung/timeline.json'))['cues']; os.makedirs('audio/soat',exist_ok=True)
def cat(k,a,b): f=f'audio/soat/{k}.wav'; subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{a:.3f}','-t',f'{b-a:.3f}','-i',m,'-vn','-ac','1','-ar','24000',f],check=True); return f
J=[(k,cat(k,max(0,v['t']-.15),v['t']+v['d']+.3),v['text']) for k,v in Q.items()]
def one(j):
    try: return j[0],j[2],chep(j[1],1),chep(j[1],2)
    except BaseException as e: return j[0],j[2],'LỖI '+str(e)[:80],'LỖI'
def full(n):
    try: return hoi(cat('_ca',0,97) if n==1 else 'audio/soat/_ca.wav','Chép lại toàn bộ lời nói trong đoạn phim tiếng Việt này, đúng từng chữ nghe được, mỗi câu một dòng, không sửa, không thêm.',MAY[n])
    except BaseException as e: return 'LỖI '+str(e)[:200]
cat('_ca',0,97)
with ThreadPoolExecutor(12) as ex: C=[ex.submit(full,n) for n in(1,2)]; R=list(ex.map(one,J)); C=[c.result() for c in C]
cc=[' '.join(chu(c)) for c in C]; o=[]
for k,t,a,b in R:
    w=chu(t); s=' '.join(w); r=[chu(a)==w,chu(b)==w,s in cc[0],s in cc[1]]; o.append(f"{Q[k]['t']:.1f} | {Q[k]['who']} | {t} | {a} | {b} | cắt riêng {r[0]+r[1]}/2 | cả phim {r[2]+r[3]}/2")
    if sum(r)<4: print(o[-1])
open('bang-soat-giong.txt','w').write('\n'.join(o)+'\n\nMáy 1 nghe cả phim:\n'+C[0]+'\n\nMáy 2 nghe cả phim:\n'+C[1]+'\n'); print('cả phim đúng ở cả hai máy:',sum('cả phim 2/2' in x for x in o),'/',len(o))
