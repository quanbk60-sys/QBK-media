"""Tải ảnh nhỏ để chọn (cand/)."""
import sys,hashlib,urllib.parse,subprocess,time,os,re
from concurrent.futures import ThreadPoolExecutor
def g(n):
    n=n.strip().replace(' ','_')
    if not n: return
    h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n); o='cand/'+re.sub(r'[^A-Za-z0-9]+','_',n)[-60:]+'.jpg'
    if os.path.exists(o): return
    if '/' in n: return
    for k in range(3):
        r=subprocess.run(['curl','-sL','-m','20','-A','MediaFetch/1.0','-o',o+'.t','-w','%{http_code}',f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/330px-{q}'],capture_output=True,text=True).stdout
        if r=='200': os.rename(o+".t",o); time.sleep(2); return
        time.sleep(9)
    print(n,r)
list(ThreadPoolExecutor(1).map(g,open(sys.argv[1])))
