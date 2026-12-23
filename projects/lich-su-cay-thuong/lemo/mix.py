"""Lịch sử cây thương · âm thanh: giọng Bodi + cổ cầm (guqin mô hình vật lý) ngũ cung + sáo tổng hợp + trống trầm có cao độ.
Tiếng giọt mực, ấn son: chỉ tiếng có cao độ. KHÔNG có tiếng làm từ nhiễu (bút lông, giấy, sẹt sẹt).
Chạy:  LIB=~/lemo-opuscar $LIB/.venv/bin/python mix.py"""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, f'{LIB}/core/audio')
from sfx import SR, t_, env_exp, norm, add, compress, limit
import pluck as P

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 118.4
N = int(DUR * SR)
fx, mus = np.zeros((N, 2)), np.zeros((N, 2))

def tone(f, d, v=1.0, harm=(1, .5, .25)):
    tt = t_(d); return v * sum(a * np.sin(2 * np.pi * f * (k + 1) * tt) for k, a in enumerate(harm))
def fade(x, a=.05, b=.3):
    n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.linspace(1, 0, ib); return x * e
def flute(f, d, v=.05):   # sáo: sin + bồi âm nhẹ, rung chậm; không nhiễu hơi thở
    tt = t_(d); vib = 1 + .006 * np.sin(2 * np.pi * 5.0 * tt) * np.clip(tt / .6, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    return v * fade(np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph), .35, min(.8, d * .5))
def drum(v=.5, f=62):     # trống trầm: sin hạ cao độ, có cao độ rõ, không nhiễu
    tt = t_(1.2); fr = f * (1 + .6 * np.exp(-tt / .05)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return v * np.sin(ph) * np.exp(-tt / .35)
def gq(p, at, d=4, v=.6, pan=0, g=1, **kw):
    if at < DUR - .5: add(mus, P.pluck('guqin', p, d, v, **kw), at, g, pan)

HZ = {'D4': 293.7, 'E4': 329.6, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9, 'D5': 587.3, 'E5': 659.3, 'A3': 220.0}
# sự kiện của trang (window.EV)
ev = json.load(open(f'{HERE}/out/ev.json'))['ev'] if os.path.exists(f'{HERE}/out/ev.json') else []
NOISY = {'brush', 'wash', 'paper', 'peel', 'scratch'}
for e in ev:
    at, ty, v = e['t'], e['type'], e.get('v', 1)
    if ty in NOISY: continue
    if ty == 'drop':
        add(fx, tone(1760, .3, .2 * v, (1, .25)) * env_exp(.3, .05), at, 1)
        add(fx, tone(96, .4, .3 * v, (1,)) * env_exp(.4, .08), at + .02, 1)
    elif ty == 'seal':
        add(fx, tone(210, .35, .3, (1, .4, .1)) * env_exp(.35, .06), at, 1, .1)

# nhạc nền: ngũ cung Rê (D E G A B), mỗi đoạn một màu, không lặp nguyên
CUT = [0, 6.91, 23.65, 36.44, 47.44, 56.95, 67.29, 75.76, 89.54, 93.81, 103.2, 110.24, DUR]
# 1 · câu hỏi: bồi âm, rồi dây buông khi nét mực chạy
gq('D5', .25, 4, .4, 0, .8, harmonic=True); gq('A3', 1.6, 4, .5, -.2); gq('D3', 3.45, 5, .6, 0); gq('E4', 4.75, 3, .45, .2); gq('A4', 5.85, 3, .45, -.1)
# 2 · Schöningen: thưa, rộng, sáo dài trên hồ
for at, p in [(7.0, 'D3'), (9.2, 'A3'), (11.4, 'G3'), (13.9, 'D3'), (16.0, 'E3'), (18.6, 'A3'), (21.2, 'D3')]: gq(p, at, 5, .45, -.25)
for at, f, d in [(8.0, 'A4', 3.5), (12.3, 'B4', 3.0), (15.6, 'D5', 3.0), (19.2, 'A4', 3.6)]: add(mus, flute(HZ[f], d, .04), at, 1, .15)
# 3 · Kathu Pan: nốt gảy ngắn như ghè đá
for i, p in enumerate(['E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'E4', 'A3', 'D4', 'E4', 'G4', 'E4']): gq(p, 23.8 + i * 1.05, 2.2, .4, -.3 + .6 * (i % 2))
gq('D3', 23.7, 5, .5); gq('A3', 30.2, 5, .45); gq('D3', 34.3, 4, .45)
# 4 · đồng: trống trầm + dây đi lên
for at in [36.5, 38.5, 41.8, 45.6]: add(mus, drum(.45), at, 1)
for i, p in enumerate(['D3', 'A3', 'D4', 'E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'A3']): gq(p, 37.0 + i * 1.0, 2.6, .42, -.3 + .6 * (i % 2))
# 5 · Đông Sơn: trống nhịp đều, sáo vui
for i in range(9): add(mus, drum(.38 if i % 2 else .48, 70), 47.5 + i * 1.05, 1)
for at, f, d in [(48.6, 'D5', 1.6), (50.7, 'E5', 1.4), (52.4, 'D5', 1.2), (53.6, 'B4', 1.4), (55.0, 'A4', 1.8)]: add(mus, flute(HZ[f], d, .04), at, 1, -.1)
gq('D3', 47.5, 5, .5); gq('G3', 52.4, 4, .45)
# 6 · phalanx: nhịp hành quân, trống hai nhịp
for i in range(10): add(mus, drum(.5 if i % 2 == 0 else .32, 58), 57.0 + i * 1.0, 1)
for i, p in enumerate(['A3', 'D4', 'E4', 'A3', 'D4', 'G4', 'A4', 'G4', 'E4', 'D4']): gq(p, 57.5 + i * 1.0, 2.2, .4, .3 - .6 * (i % 2))
# 7 · Hán: nghiêm, dây trầm
gq('D3', 67.4, 5, .55); gq('A3', 68.6, 4, .5, .2); gq('G3', 71.0, 4, .45, -.2); gq('B3', 71.6, 3, .4); gq('E4', 72.2, 3, .4, .2); gq('D4', 73.7, 4, .45)
# 8 · vua trăm binh khí: bồi âm, sáo câu dài, đâm thẳng bằng trống
gq('D5', 79.3, 4, .45, 0, .8, harmonic=True)
for at, f, d in [(76.0, 'A4', 3.0), (79.4, 'D5', 2.6), (82.4, 'B4', 2.4), (85.0, 'A4', 1.6), (87.9, 'D5', 2.4)]: add(mus, flute(HZ[f], d, .042), at, 1, .1)
for at, p in [(75.9, 'D3'), (78.0, 'A3'), (81.0, 'G3'), (83.6, 'E3'), (85.0, 'D3')]: gq(p, at, 4, .45, -.25)
add(mus, drum(.6, 55), 86.7, 1)
# 9 · trường thương, hỏa mai: trống dày
for i in range(4): add(mus, drum(.45, 60), 89.7 + i * 1.0, 1)
gq('A3', 89.6, 4, .5); gq('E4', 92.0, 3, .45, .3)
# 10 · lưỡi lê: dây đi xuống, rồi tan
for i, p in enumerate(['A4', 'G4', 'E4', 'D4', 'B3', 'A3', 'G3', 'E3']): gq(p, 94.0 + i * 1.1, 2.6, .4, -.2 + .4 * (i % 2))
add(mus, flute(HZ['A3'] * 2, 3.0, .035), 100.8, 1)
# 11 · sân tập: chuỗi lướt nhanh theo đường thương múa
gq('D3', 103.3, 5, .5)
for i, p in enumerate(['D4', 'E4', 'G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4', 'A4', 'D5']): gq(p, 106.0 + i * .2, 2, .45 - .02 * (i % 3), -.4 + .08 * i)
add(mus, flute(HZ['D5'], 1.8, .04), 108.3, 1)
# 12 · kết: dây buông, bồi âm cuối
gq('D3', 110.4, 5, .5); gq('A3', 112.4, 4, .45); gq('E4', 113.5, 3, .4); gq('D5', 115.4, 4, .45, 0, .8, harmonic=True); gq('D3', 116.6, 2, .35)
mus *= .95

# giọng: nén, cao hơn nền ~10 dB; nền nhún khi có giọng
v, sr = sf.read(f'{HERE}/../audio/narration.wav')
if v.ndim > 1: v = v.mean(1)
v = soxr.resample(v, sr, SR); v = compress(norm(v, .9), .25, 3.5)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
kw_ = int(.25 * SR); cs = np.concatenate([[0], np.cumsum(np.abs(voice))]); idx = np.arange(N); lo = np.clip(idx - kw_ // 2, 0, N); hi = np.clip(idx + kw_ // 2, 0, N); envv = (cs[hi] - cs[lo]) / kw_;   # trung bình trượt O(N) (np.convolve quá chậm với 118 s)
duck = 1 - .45 * np.clip(envv / (envv.max() * .25 + 1e-9), 0, 1)
bed = mus * duck[:, None] + fx * .8
mixd = voice[:, None] * .9 + bed
tail = np.ones(N); k = int(1.2 * SR); tail[-k:] = np.linspace(1, 0, k) ** 2; mixd *= tail[:, None]
mixd = np.stack([limit(mixd[:, 0]), limit(mixd[:, 1])], 1)
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mixd, SR)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
sp = np.abs(voice) > .02
print('mix.wav', round(N / SR, 2), 's | voice', round(rms_db(voice[sp] * .9), 1), 'dB, bed under voice', round(rms_db(bed[sp].mean(1)), 1), 'dB')
