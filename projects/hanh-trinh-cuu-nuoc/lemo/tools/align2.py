import re,subprocess,json
L=[l.strip() for l in open('/home/user/qbk-media/projects/hanh-trinh-cuu-nuoc/captions-phrases.txt')]
F={'Amiral':3,'Latouche-Tréville':4,'Marseille':2,'Dakar':2,'Congo,':2,'Réunion.':3,'Argentina':4,'Uruguay.':3,'London,':2,'Paris.':2,'Paris':2,'Versailles.':2,"L'Humanité.":4,'Lênin':2,'Hamburg,':2,'Petrograd,':3,'Moskva.':2,'Siberia,':4,'Vladivostok.':4,'Tours,':1,'York,':1,'108,':4,'50.':2,'21':3,'28':3}
def syl(p): return sum(F.get(w, 6.5 if re.match(r'\d{4}',w) else 1) for w in p.split())
log=subprocess.run('ffmpeg -i voice.wav -af silencedetect=n=-38dB:d=0.12 -f null -',shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
S=[(0,0)]+[(a,b) for a,b in zip(st,en) if a>.2 and b<139.3]+[(139.41,139.41)]
# speech time between silence i and j
sp=[0]
for i in range(1,len(S)): sp.append(sp[-1]+S[i][0]-S[i-1][1])
sy=[syl(p) for p in L]; rate=sp[-1]/sum(sy); n=len(L); INF=1e9
C=[[INF]*len(S) for _ in range(n+1)];B=[[0]*len(S) for _ in range(n+1)];C[0][0]=0
for k in range(1,n+1):
    end=L[k-1][-1] in '.!”?'
    for j in range(k,len(S)):
        g=S[j][1]-S[j][0]; pen=0 if j==len(S)-1 else (max(0,.6-g)*4 if end else abs(g-.3)*1.2)
        for i in range(k-1,j):
            if C[k-1][i]<INF:
                d=sp[j]-sp[i]; e=sy[k-1]*rate; c=C[k-1][i]+((d-e)**2)/(e*.12)+pen
                if c<C[k][j]: C[k][j]=c;B[k][j]=i
j=len(S)-1; out=[]
for k in range(n,0,-1): i=B[k][j]; out.append((S[i][1],S[j][0],L[k-1])); j=i
out=out[::-1]; json.dump(out,open('align2.json','w'),ensure_ascii=False)
try: A={x['i']:x for x in json.load(open('asr.json'))}
except Exception: A={}
for i,(a,b,t) in enumerate(out): x=A.get(i,{}); print(i,f'{a:.2f} {b:.2f}',x.get('s'),x.get('e'),t[:40])
