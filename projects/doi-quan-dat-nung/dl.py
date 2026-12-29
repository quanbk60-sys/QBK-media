"""Tải ảnh Commons 1920px, xoay vòng, một lượt mỗi 15 giây (theo Retry-After của Wikimedia). dl.py danh_sách.txt"""
import sys,hashlib,urllib.parse,subprocess,time,os,re
L=[l.strip() for l in open(sys.argv[1]) if l.strip()]; C=['curl','-sL','-m','30','-A','MediaFetch/1.0']; B='https://upload.wikimedia.org/wikipedia/commons'
key=lambda n:re.sub(r'[^A-Za-z0-9]+','_',n)[-60:]
def get(u,o):
    r=subprocess.run(C+['-o',o+'.t','-w','%{http_code}',u],capture_output=True,text=True).stdout
    if r=='200': os.rename(o+'.t',o)
    elif os.path.exists(o+'.t'): os.remove(o+'.t')
    return r
for lap in range(12):
    for n in L:
        n=n.replace(' ','_'); h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n); k=key(n)
        o=f'photos/{k}.jpg'; w=f'wt/{k}.txt'
        if not os.path.exists(o):
            r=get(f'{B}/thumb/{h[0]}/{h[:2]}/{q}/1920px-{q}',o)
            if r not in('200','429'): time.sleep(12); r+='/'+get(f'{B}/{h[0]}/{h[:2]}/{q}',o)
            print(lap,k,r,flush=True); time.sleep(4 if r.endswith("200") else 12)
        if not os.path.exists(w): print('  wt',get('https://commons.wikimedia.org/w/index.php?action=raw&title=File:'+q,w),flush=True); time.sleep(4)
print('XONG')
