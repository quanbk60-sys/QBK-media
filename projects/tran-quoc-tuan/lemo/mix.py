"""Trần Quốc Tuấn · âm thanh (theo mẫu Lâm Xung): giọng Bodi + cổ cầm (guqin mô hình vật lý) ngũ cung Rê + sáo tổng hợp + trống trầm có cao độ + nền trầm sin.
Giọt mực, ấn son: chỉ tiếng có cao độ. KHÔNG có tiếng làm từ nhiễu (bút lông, giấy, gió, lửa, sẹt sẹt).
Chạy:  LIB=~/lemo-opuscar $LIB/.venv/bin/python mix.py   (dựa trên mix.py của phim lich-su-cay-thuong)"""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, f'{LIB}/core/audio')
from sfx import SR, t_, env_exp, norm, add, compress, limit
import pluck as P

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 182.5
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
def drone(f, d, v=.03):   # nền trầm: hai sin lệch nhẹ, lên xuống chậm
    tt = t_(d); return v * fade(np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.5 * tt + .3) * (.6 + .4 * np.sin(2 * np.pi * .08 * tt)), 2.0, 2.0)
def gq(p, at, d=4, v=.6, pan=0, g=1, **kw):
    if at < DUR - .5: add(mus, P.pluck('guqin', p, d, v, **kw), at, g, pan)
def fl(n, at, d, v=.04, pan=.1): add(mus, flute(HZ[n], d, v), at, 1, pan)

HZ = {'A3': 220.0, 'B3': 246.9, 'D4': 293.7, 'E4': 329.6, 'F#4': 370.0, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9, 'D5': 587.3, 'E5': 659.3}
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

# nhạc nền: ngũ cung Rê (D E G A B); cảnh bi tráng hạ xuống Si/La; mỗi đoạn một màu
def ost(notes, t0, t1, step, v=.34, pan=.2, d=1.4):
    i = 0; t = t0
    while t < t1: gq(notes[i % len(notes)], t, d, v, pan * (1 if i % 2 else -1)); i += 1; t += step
def drums(t0, t1, step, v=.35, f=58, acc=0):
    i = 0; t = t0
    while t < t1: add(mus, drum(v + (acc if i % 4 == 0 else 0), f), t, 1); i += 1; t += step
# 1 · sông Bạch Đằng (0–14.2): bồi âm lấp lánh, dây trầm buông, sáo xa
for i, p in enumerate(['A4', 'D5', 'E5', 'B4', 'A4', 'D5']): gq(p, .3 + i * 1.0, 4, .3, -.3 + .12 * i, .8, harmonic=True)
gq('D3', .2, 6, .55); gq('A3', 3.6, 5, .45, -.2); gq('D3', 7.4, 5, .55); gq('E4', 8.2, 3, .4, .2); gq('A3', 10.1, 4, .5); gq('D3', 12.6, 5, .5)
fl('A4', 4.2, 3.0, .034); fl('D5', 8.4, 2.6, .036); fl('B4', 11.2, 2.4, .032)
add(mus, drum(.45, 52), 8.1, 1)
# 2 · chân dung (14.2–33.04): trang trọng, trống ở tên và tước Đại Vương
for at, p in [(14.3, 'D3'), (16.2, 'A3'), (18.0, 'D3'), (20.3, 'G3'), (22.0, 'D3'), (24.0, 'A3'), (26.0, 'D3'), (28.5, 'D3'), (30.4, 'B2')]: gq(p, at, 5, .45, -.25)
for at, n, d in [(14.8, 'D5', 2.4), (17.4, 'B4', 1.6), (19.2, 'A4', 2.2), (21.8, 'D5', 1.6), (23.6, 'E5', 1.4), (25.0, 'D5', 1.8), (27.0, 'A4', 1.6), (28.8, 'D5', 2.4), (31.4, 'B4', 1.6)]: fl(n, at, d, .036)
add(mus, drum(.5, 55), 14.25, 1); add(mus, drum(.6, 50), 28.5, 1); add(mus, drum(.4, 56), 29.4, 1)
gq('A4', 28.6, 4, .38, .2, .8, harmonic=True)
# 3 · tương truyền, Trần Quốc Tảng (33.04–49.12): nền trầm, dây thưa, một nhát trống ở rút gươm
add(mus, drone(55, 16.0, .022), 33.1, 1)
for i, p in enumerate(['B3', 'A3', 'F#3', 'E3', 'B2', 'D3', 'E3', 'A2']): gq(p, 33.3 + i * 1.3, 3, .36, -.3 + .1 * i, .9)
add(mus, drum(.75, 46), 39.2, 1); gq('B2', 39.25, 5, .6); gq('F#3', 39.3, 4, .45, .2)
for at, n, d in [(40.6, 'B4', 2.4), (43.4, 'A4', 2.0), (45.2, 'F#4', 2.0), (47.4, 'E4', 1.6)]: fl(n, at, d, .033)
gq('D3', 44.8, 5, .45); gq('A3', 46.4, 3, .4, .2)
# 4 · tắm nước thơm, gác hiềm khích (49.12–65.74): cổ cầm chảy ấm, sáo sáng
ost(['D3', 'A3', 'D4', 'E4', 'A4', 'E4', 'D4', 'A3'], 49.3, 65.4, .78, .3, .35, 3)
for at, n, d in [(50.4, 'A4', 2.4), (53.4, 'B4', 1.8), (55.6, 'D5', 2.2), (58.4, 'E5', 1.6), (60.4, 'D5', 2.0), (62.6, 'B4', 1.6), (64.2, 'A4', 1.4)]: fl(n, at, d, .034)
# 5 · Diên Hồng (65.74–76.77): trống dồn lên, tiếng "đánh"
drums(65.9, 71.6, .95 - .0, .3, 58, .12)
for i, p in enumerate(['D3', 'E3', 'G3', 'A3', 'B3', 'D4']): gq(p, 66.4 + i * .85, 2, .38, .2 - .08 * i)
add(mus, drum(1.0, 44), 71.8, 1); add(mus, drum(.6, 66), 71.83, 1); gq('D3', 71.85, 6, .62); gq('A3', 71.9, 5, .5, .25); gq('D5', 72.0, 4, .42, 0, .8, harmonic=True)
drums(73.0, 76.4, .9, .32, 60, .1); fl('D5', 73.2, 2.4, .04); fl('E5', 75.0, 1.6, .038)
# 6 · Hịch tướng sĩ (76.77–91.42): trống hành quân chậm, sáo bi tráng
drums(77.0, 91.0, 1.5, .34, 58, .1)
gq('B2', 76.9, 6, .5); gq('A2', 82.4, 6, .5); gq('D3', 86.0, 5, .5); gq('B2', 89.2, 4, .5)
for at, n, d in [(77.6, 'F#4', 2.4), (80.2, 'A4', 2.0), (82.4, 'B4', 2.4), (84.6, 'D5', 2.0), (86.6, 'B4', 1.6), (88.2, 'A4', 2.0), (90.2, 'F#4', 1.2)]: fl(n, at, d, .037)
# 7 · Sát Thát (91.42–104.43): nhịp tim trầm, dây thưa
for i in range(16): add(mus, drum(.32 if i % 2 else .4, 54), 91.6 + i * .8, 1)
for i, p in enumerate(['E3', 'B2', 'D3', 'A2', 'E3', 'G3', 'A3', 'B3']): gq(p, 91.8 + i * 1.5, 3, .38, -.2 + .05 * i)
add(mus, drum(.6, 48), 93.0, 1); fl('B4', 95.8, 2.6, .034); fl('A4', 99.6, 2.4, .034); fl('D5', 102.4, 1.8, .036)
# 8 · đêm mưa trên thuyền (104.43–120.74): thưa, trầm; "chém đầu thần trước" một nhát; rồi thắng lại
add(mus, drone(49, 9.0, .024), 104.5, 1)
gq('B2', 104.6, 5, .5); gq('F#3', 106.8, 3, .4, .2); gq('E3', 108.2, 4, .42); gq('B3', 109.6, 3, .32, 0, .8, harmonic=True)
add(mus, drum(.95, 44), 111.0, 1); gq('B2', 111.05, 6, .62); gq('F#3', 111.1, 4, .45, .25)
drums(113.7, 118.0, .55, .3, 60, .12)
for i, p in enumerate(['D3', 'E3', 'A3', 'D4', 'E4', 'A4']): gq(p, 113.8 + i * .65, 2, .38, .2 - .08 * i)
fl('D5', 116.6, 2.0, .04); gq('D3', 118.1, 5, .5); fl('A4', 118.9, 1.6, .036)
# 9 · đóng cọc Bạch Đằng (120.74–135.75): ostinato như nhịp búa, nước dâng
ost(['B2', 'E3', 'B2', 'F#3'], 120.9, 135.4, .6, .32, .25, 1.2)
drums(121.2, 135.4, 1.2, .3, 56, .12)
for at, n, d in [(122.4, 'B4', 2.0), (124.8, 'A4', 2.0), (128.2, 'D5', 2.2), (131.0, 'B4', 1.8), (133.2, 'A4', 2.2)]: fl(n, at, d, .034)
# 10 · trận Bạch Đằng (135.75–148.77): dồn dập, cao trào ở thuyền va cọc
ost(['E3', 'B2', 'E3', 'A3', 'B3', 'A3'], 135.9, 142.0, .4, .34, .3, 1.0)
drums(136.0, 142.0, .5, .34, 56, .15)
add(mus, drum(1.0, 42), 142.15, 1); add(mus, drum(.7, 64), 142.2, 1); gq('B2', 142.2, 6, .66); gq('F#3', 142.25, 5, .5, .25); gq('B4', 142.4, 4, .4, 0, .8, harmonic=True)
drums(143.2, 146.2, .45, .32, 58, .14); ost(['B3', 'A3', 'F#3', 'E3'], 143.2, 146.2, .3, .3, .3, 1.0)
add(mus, drum(.7, 48), 146.4, 1); gq('D3', 146.4, 5, .55); fl('D5', 146.8, 1.8, .042)
# 11 · bắt sống tướng giặc, toàn thắng (148.77–163.21): khúc hùng tráng rộng
for at, p in [(148.9, 'D3'), (151.0, 'A3'), (153.4, 'G3'), (155.8, 'D3'), (158.0, 'A3'), (159.2, 'D3'), (161.0, 'G3')]: gq(p, at, 5, .48, -.2)
for at, n, d in [(149.2, 'D5', 2.0), (151.6, 'E5', 1.6), (153.6, 'D5', 1.8), (155.8, 'B4', 1.6), (157.4, 'A4', 1.6), (159.2, 'D5', 2.0), (161.2, 'E5', 2.0)]: fl(n, at, d, .038)
drums(149.0, 162.8, 1.8, .3, 58, .12); add(mus, drum(.6, 50), 149.4, 1)
ost(['D4', 'E4', 'A4', 'B4', 'A4', 'E4'], 159.2, 163.0, .5, .3, .25, 2)
# 12 · lời dặn (163.21–179): rất thưa, bồi âm, sáo trầm
gq('A4', 163.4, 4, .3, -.2, .8, harmonic=True); gq('D3', 163.5, 6, .42); fl('F#4', 164.6, 2.8, .03); gq('B3', 166.4, 4, .32, .2)
gq('E4', 168.4, 4, .3, 0, .8, harmonic=True); gq('B2', 168.4, 6, .45); fl('A4', 170.0, 2.6, .032); gq('F#3', 172.0, 4, .4, -.1)
gq('D3', 173.8, 5, .45); fl('B4', 174.2, 2.4, .034); gq('A3', 175.4, 4, .4, .2); fl('A4', 177.2, 1.6, .032)
# 13 · thẻ kết (179–182.5): buông về Rê
gq('D3', 179.2, 5, .55); add(mus, drum(.5, 50), 179.25, 1); gq('A3', 179.6, 4, .42, -.2); gq('D4', 180.1, 3, .38, .2); gq('A4', 180.6, 3, .34, 0, .8, harmonic=True); fl('D5', 179.8, 2.2, .04)
mus *= .72

# giọng: nén, cao hơn nền ~10 dB; nền nhún khi có giọng
v, sr = sf.read(f'{HERE}/../audio/narration.wav')
if v.ndim > 1: v = v.mean(1)
v = soxr.resample(v, sr, SR); v = compress(norm(v, .9), .25, 3.5)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
kw_ = int(.25 * SR); cs = np.concatenate([[0], np.cumsum(np.abs(voice))]); idx = np.arange(N); lo = np.clip(idx - kw_ // 2, 0, N); hi = np.clip(idx + kw_ // 2, 0, N); envv = (cs[hi] - cs[lo]) / kw_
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
