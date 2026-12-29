"""Căn phụ đề theo từ nghe được (audio/asr.json) -> captions-audio.json. Khớp chuỗi từ với lời chuẩn, từ không khớp thì nội suy."""
import json,re,difflib,subprocess
A=json.load(open('audio/asr.json')); L=[l.strip() for l in open('captions-lines.txt') if l.strip()]
n=lambda s:re.sub(r'[^\w]','',s.lower())
W=[w for l in L for w in l.split()]
T=[None]*len(W)
for a,b,k in difflib.SequenceMatcher(None,[n(w) for w in W],[n(x[1]) for x in A],autojunk=False).get_matching_blocks():
    for i in range(k): T[a+i]=A[b+i][0]
D=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','audio/narration.wav']))
print('khớp',sum(t is not None for t in T),'/',len(T))
T.append(D); T[0]=T[0] if T[0] is not None else 0
i=0
while i<len(T):
    if T[i] is None:
        j=i
        while T[j] is None: j+=1
        for k in range(i,j): T[k]=T[i-1]+(T[j]-T[i-1])*(k-i+1)/(j-i+1)
        i=j
    i+=1
C=[];p=0
for l in L:
    m=len(l.split()); C.append({'start':round(max(0,T[p]-0.06),2),'text':l}); p+=m
C[0]['start']=0; C[1]['start']=1.1
for a,b in zip(C,C[1:]): a['end']=b['start']
C[-1]['end']=round(D,2)
json.dump(C,open('captions-audio.json','w'),ensure_ascii=False,indent=1)
for c in C: print(c['start'],round((c['end']-c['start'])/len(c['text'].split()),2),c['text'])
