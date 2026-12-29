"""Thu cả vai trong MỘT lượt: thu.py ke:Aoede:q1 ... Kiểu: p=lời trơn, q=thẻ giọng tiếng Anh ở đầu, d=câu dặn tiếng Việt (bị đọc, cắt bỏ)."""
import os,sys; D=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,D+'/tools')
from voice import say; from nghelai import *; from catcau import *; from loi import *; from concurrent.futures import ThreadPoolExecutor
MODEL='gemini-3.8-flash-lite-tts'; syl=lambda s:len(chu(s))
TAG={'ke':'[quiet, calm, unhurried storytelling, close to the microphone] ','be':'[teenage girl, polite, soft, ordinary] ','me':'[middle-aged mother, frightened, low voice] '}
DAN={'ke':'Kể nhỏ, tỉnh, chậm vừa, như kể cho một người ngồi sát bên:\n\n','be':'Cô bé mười lăm tuổi, lễ phép, nói nhỏ nhẹ, bình thường:\n\n','me':'Người mẹ trung niên, sợ, nói nhỏ:\n\n'}
def xep(seg,w):
    n,m=len(seg),len(w)
    if n<m: return None
    tot=sum(b-a for a,b in seg); r=tot/sum(w); INF=1e9; C=[[INF]*(n+1) for _ in range(m+1)]; B=[[0]*(n+1) for _ in range(m+1)]; C[0][0]=0
    for i in range(1,m+1):
        for j in range(i,n+1):
            for k in range(i-1,j):
                if C[i-1][k]>=INF: continue
                sp=sum(b-a for a,b in seg[k:j]); g=seg[j][0]-seg[j-1][1] if j<n else 1.2; c=C[i-1][k]+((sp-w[i-1]*r)/(.12+.12*w[i-1]*r))**2-2.2*min(g,1.2)
                if c<C[i][j]: C[i][j]=c; B[i][j]=k
    o=[]; j=n
    for i in range(m,0,-1): k=B[i][j]; o.append((seg[k][0],seg[j-1][1])); j=k
    return o[::-1]
def lam(a):
    c,v,n=a.split(':'); f=f'{D}/audio/thu/{c}_{v}_{n}.wav'; ids=CUM[c]; k=n[0]; dan=DAN[c] if k=='d' else ''
    if not os.path.exists(f):
        open(D+'/audio/luot.log','a').write(a+'\n')
        t='\n\n'.join(('[whispering] ' if i=='5h' and k!='p' else '')+L[i]['text'] for i in ids); say(dan+(TAG[c] if k=='q' else '')+t,'',v,f,MODEL)
    x,sr=sf.read(f); s=xep(doan(x,sr,.10,.02),([syl(dan)] if dan else [])+[syl(L[i]['text']) for i in ids])
    if not s: return a,len(x)/sr,'KHÔNG TÁCH',chep(f)
    pre=s.pop(0)[1] if dan else 0; r=[]
    for q,i in enumerate(ids):
        lo=s[q-1][1] if q else pre; hi=s[q+1][0] if q+1<len(s) else len(x)/sr; A=max(s[q][0]-.06,(lo+s[q][0])/2); E=min(s[q][1]+.22,(s[q][1]+hi)/2); g=f'{D}/audio/cau/{i}.{v}.{n}.wav'
        sf.write(g,np.r_[np.zeros(int(.25*sr)),x[int(A*sr):int(E*sr)],np.zeros(int(.35*sr))],sr); r.append((i,g,round(E-A,2)))
    with ThreadPoolExecutor(8) as ex: h=list(ex.map(lambda q:chep(q[1]),r)); h2=list(ex.map(lambda q:chep(q[1],2),r))
    ok=[chu(t)==chu(L[i]['text'])==chu(u) for (i,_,_),t,u in zip(r,h,h2)]
    return a,round(len(x)/sr,1),f'{sum(ok)}/{len(ok)}',' '.join(f'{i}({d})'+('' if o else f'✗[{t} / {u}]') for (i,_,d),t,u,o in zip(r,h,h2,ok))
if __name__=='__main__':
    def an(a):
        try: return lam(a)
        except BaseException as e: return a,'LỖI',str(e)[:300]
    with ThreadPoolExecutor(8) as ex:
        for r in ex.map(an,sys.argv[1:]): print(*r,sep=' ',flush=True)
