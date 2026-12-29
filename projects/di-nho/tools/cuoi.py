import sys; sys.path.insert(0,'tools'); from voice import say; from nghelai import hoi; from concurrent.futures import ThreadPoolExecutor
T={'a':'[soft giggle, very quiet, close] Hi hi hi hi…','b':'[giggles quietly to herself] Hí hí… hí hí hí…','c':'[a teenage girl giggling softly, breathy] hihihihi'}
def g(k):
    f=f'audio/thu/cuoi_{k}.wav'
    try: say(T[k],'','Autonoe',f,'gemini-3.8-flash-tts'); return k,hoi(f,'Mô tả âm thanh này dưới 40 từ: có phải tiếng con gái cười khúc khích tự nhiên không (0-10), hay là đọc chữ "hi hi"? Có lời thừa không? Cười từ giây nào tới giây nào?')
    except BaseException as e: return k,str(e)[:200]
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(g,T): print(*r,flush=True)
