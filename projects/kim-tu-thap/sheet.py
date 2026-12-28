import json,subprocess,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
S=json.load(open('scene.json'))['shots'];out=sys.argv[1]
def g(i):
    s=S[i];t=s['start']+(s['end']-s['start'])*0.86; f=f'/tmp/f{i}.png'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',sys.argv[2],'-frames:v','1','-vf','scale=360:-1',f]); return f
with ThreadPoolExecutor(4) as e: F=list(e.map(g,range(len(S))))
for p in range(2):
    W=Image.new('RGB',(6*362,2*642))
    for k,f in enumerate(F[p*11:p*11+11]): W.paste(Image.open(f),(k%6*362,k//6*642))
    W.save(f'{out}-{p+1}.jpg',quality=88)
