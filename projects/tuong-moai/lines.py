"""Tờ khung giữa mỗi dòng phụ đề của output/final.mp4 -> q0..q2.jpg"""
import json,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
I=json.load(open('scene.json'))['captions']['items']
def g(i):
    t=(I[i]['start']+I[i]['end'])/2+.2;f=f'/tmp/k{i}.png';subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i','output/final.mp4','-frames:v','1','-vf','scale=270:-1',f]);return f
F=list(ThreadPoolExecutor(4).map(g,range(len(I))))
for p in range(3):
    W=Image.new('RGB',(11*272,2*482))
    for k,f in enumerate(F[p*22:p*22+22]): W.paste(Image.open(f),(k%11*272,k//11*482))
    W.save(f'q{p}.jpg',quality=88)
print(len(F))
