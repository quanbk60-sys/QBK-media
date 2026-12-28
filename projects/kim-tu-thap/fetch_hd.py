"""Tải lại ảnh Commons cỡ 1920 vào hd/ và wikitext trang File vào wt/ (đọc tác giả, giấy phép)."""
import json,hashlib,urllib.parse,subprocess,os,time
from concurrent.futures import ThreadPoolExecutor
d=json.load(open('photos/commons.json'))
def go(kv):
    f,v=kv; n=f[5:].replace(' ','_'); n=n[0].upper()+n[1:]; h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n); b=os.path.splitext(v['path'])[0]
    base='https://upload.wikimedia.org/wikipedia/commons'; r=''
    for u in (f'{base}/thumb/{h[0]}/{h[:2]}/{q}/1920px-{q}',f'{base}/{h[0]}/{h[:2]}/{q}'):
        if os.path.exists(f'hd/{b}.jpg'): break
        for _ in range(4):
            r=subprocess.run(['curl','-sL','-m','25','-A','MediaFetch/1.0','-o',f'hd/{b}.tmp','-w','%{http_code}',u],capture_output=True,text=True).stdout
            if r!='429': break
            time.sleep(8)
        if r=='200': os.rename(f'hd/{b}.tmp',f'hd/{b}.jpg'); break
    if not os.path.exists(f'wt/{b}.txt') or os.path.getsize(f'wt/{b}.txt')<40:
        subprocess.run(['curl','-sL','-m','20','-A','MediaFetch/1.0','-o',f'wt/{b}.txt','https://commons.wikimedia.org/w/index.php?action=raw&title='+urllib.parse.quote(f.replace(' ','_'))])
    time.sleep(3); return b,r
with ThreadPoolExecutor(1) as ex:
    for x in ex.map(go,d.items()): print(*x)
