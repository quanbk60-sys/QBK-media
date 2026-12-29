import sys; sys.path.insert(0,'tools'); from nghelai import *; import numpy as np,soundfile as sf; from concurrent.futures import ThreadPoolExecutor
a,sr=sf.read('audio/thu/ke_Aoede_p5.wav'); a=a[:int(12*sr)]
def g(k):
    b,_=sf.read(f'audio/thu/be_{k}.wav'); f=f'/tmp/_ss_{k}.wav'; sf.write(f,np.r_[a,np.zeros(sr),b],sr)
    return k,hoi(f,'Người A kể chuyện, nghỉ 1 giây, rồi người B nói. 1) B có nghe rõ là một người KHÁC A không, khác ở đâu (0-10)? 2) B khoảng bao nhiêu tuổi? 3) Câu "Mà ở dưới đó… mình vẫn lớn" có thì thầm không? 4) Độ tự nhiên, lễ phép, không diễn giọng ma (0-10)? 5) B có đọc "vẫy" rõ không? 6) Có chỗ nào méo, vấp? Dưới 70 từ.')
with ThreadPoolExecutor(6) as ex:
    for r in ex.map(g,['Autonoe_q1','Zephyr_p3','Zephyr_p4','Zephyr_q1','Leda_q2','Autonoe_q2']): print(*r,'\n',flush=True)
