import sys,os; sys.path.insert(0,'tools'); from nghelai import *; from concurrent.futures import ThreadPoolExecutor
Q="Chép lại đúng từng chữ nghe được trong tệp tiếng Việt này. Không sửa, không thêm. Mỗi câu một dòng."
J=[(f,m) for f in sys.argv[1:] for m in('gemini-3.8-flash','gemini-3.7-flash','gemini-3.6-flash')]
with ThreadPoolExecutor(9) as ex:
    for (f,m),r in zip(J,ex.map(lambda j:hoi(j[0],Q,j[1]),J)): print(os.path.basename(f),m[7:],'|',r,flush=True)
