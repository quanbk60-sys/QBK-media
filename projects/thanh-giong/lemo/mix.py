"""Thánh Gióng · âm thanh (theo mẫu tran-quoc-tuan): giọng Bodi + cổ cầm (guqin mô hình vật lý) ngũ cung Rê + sáo tổng hợp + trống trầm có cao độ + nền trầm sin.
Giọt mực, ấn son: chỉ tiếng có cao độ. KHÔNG có tiếng làm từ nhiễu (bút lông, giấy, gió, lửa, sẹt sẹt).
Chạy:  LIB=~/lemo-opuscar $LIB/.venv/bin/python mix.py   (dựa trên mix.py của phim lich-su-cay-thuong)"""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, f'{LIB}/core/audio')
from sfx import SR, t_, env_exp, norm, add, compress, limit
import pluck as P

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 146.5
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

HZ = {'D4b': 293.7, 'A3': 220.0, 'B3': 246.9, 'D4': 293.7, 'E4': 329.6, 'F#4': 370.0, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9, 'D5': 587.3, 'E5': 659.3}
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

# nhạc nền tự sáng tác: ngũ cung Rê (D E G A B), cổ cầm + sáo + trống trầm có cao độ; mỗi đoạn truyện một màu
def ost(notes, t0, t1, step, v=.34, pan=.2, d=1.4):
    i = 0; t = t0
    while t < t1: gq(notes[i % len(notes)], t, d, v, pan * (1 if i % 2 else -1)); i += 1; t += step
def drums(t0, t1, step, v=.35, f=58, acc=0):
    i = 0; t = t0
    while t < t1: add(mus, drum(v + (acc if i % 4 == 0 else 0), f), t, 1); i += 1; t += step
def hit(at, v=.9, f=44, p='D3'): add(mus, drum(v, f), at, 1); add(mus, drum(v * .6, f * 1.5), at + .03, 1); gq(p, at + .02, 6, .6)
# 1 · móc mở (0–8.09): trống trận xa, dây trầm, sáo bi tráng
gq('D3', .2, 6, .55); hit(.25, .7, 46); drums(1.2, 6.0, .9, .28, 58, .1)
for at, n, d in [(.6, 'A4', 2.4), (3.4, 'D5', 2.0), (5.6, 'B4', 1.6)]: fl(n, at, d, .036)
gq('A3', 3.6, 4, .45, -.2); hit(6.15, .8, 44, 'D3'); gq('A4', 6.3, 4, .36, .2, .8, harmonic=True); gq('D4', 6.8, 3, .38)
# 2 · làng Gióng (8.09–15.34): cổ cầm chảy êm, sáo sáng
ost(['D3', 'A3', 'D4', 'E4', 'A4', 'E4', 'D4', 'A3'], 8.3, 15.0, .8, .3, .35, 3)
for at, n, d in [(8.9, 'A4', 2.4), (11.6, 'B4', 1.8), (13.4, 'D5', 1.8)]: fl(n, at, d, .034)
# 3 · vết chân lạ (15.34–26.62): bồi âm lấp lánh, nền trầm huyền bí
add(mus, drone(55, 11.5, .02), 15.4, 1)
for i, p in enumerate(['A4', 'D5', 'E5', 'B4', 'A4', 'D5', 'E5', 'A4']): gq(p, 15.6 + i * 1.3, 4, .28, -.3 + .08 * i, .8, harmonic=True)
gq('D3', 15.5, 6, .5); gq('B2', 19.8, 6, .5); add(mus, drum(.5, 50), 22.8, 1); gq('E3', 22.8, 5, .45)
for i, p in enumerate(['D4', 'E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4', 'G4', 'E4']): gq(p, 23.5 + i * .09, 1.5, .2, -.3 + .05 * i)   # mười hai vầng trăng
fl('D5', 24.6, 2.0, .036)
# 4 · ba năm không nói (26.62–32.69): thưa, lặng
gq('B2', 26.7, 6, .45); gq('F#3', 28.6, 4, .32, .2); fl('B4', 29.0, 2.4, .03); gq('E3', 30.6, 4, .36, -.2)
# 5 · giặc Ân, sứ giả rao (32.69–40.33): trống dồn, ngũ cung Si
hit(32.75, .85, 44, 'B2'); drums(33.6, 40.0, .6, .3, 56, .14)
ost(['B2', 'E3', 'B2', 'F#3'], 33.7, 40.0, .6, .3, .25, 1.2)
fl('F#4', 36.4, 2.0, .034); fl('A4', 38.4, 1.6, .034)
# 6 · tiếng nói đầu tiên (40.33–52.59): sáng dần, cao trào ở "phá tan lũ giặc"
gq('A4', 40.4, 4, .34, 0, .8, harmonic=True); gq('D3', 40.5, 5, .45)
gq('D4', 43.3, 3, .45, .1); fl('D5', 43.4, 1.8, .04)
for i, p in enumerate(['D3', 'E3', 'G3', 'A3', 'B3', 'D4', 'E4']): gq(p, 46.4 + i * .7, 2, .36, .2 - .06 * i)
add(mus, drum(.45, 56), 47.7, 1); add(mus, drum(.45, 58), 48.9, 1); add(mus, drum(.5, 60), 50.1, 1)
hit(51.4, 1.0, 42, 'D3'); gq('A3', 51.5, 5, .5, .25); fl('D5', 51.6, 1.8, .042); fl('E5', 52.0, 1.2, .04)
# 7 · thợ làm gấp (52.59–59.16): nhịp búa rèn có cao độ (trống + dây)
for i in range(12): add(mus, drum(.42 if i % 2 == 0 else .3, 70 if i % 2 == 0 else 62), 52.8 + i * .5, 1)
ost(['D3', 'A3', 'D3', 'E3'], 52.8, 58.9, .5, .3, .25, 1.0); gq('A4', 55.4, 3, .3, .2, .8, harmonic=True)
# 8 · lớn nhanh như thổi, làng góp gạo (59.16–74.38): ấm, vui
ost(['D4', 'E4', 'A4', 'B4', 'A4', 'E4', 'D4', 'B3'], 59.3, 74.0, .55, .28, .3, 1.6)
for at, p in [(59.3, 'D3'), (62.0, 'G3'), (64.7, 'A3'), (68.9, 'D3'), (71.6, 'G3')]: gq(p, at, 5, .45, -.2)
for at, n, d in [(60.2, 'D5', 2.0), (63.0, 'E5', 1.6), (66.4, 'D5', 1.8), (69.4, 'B4', 2.0), (72.0, 'D5', 2.0)]: fl(n, at, d, .036)
drums(68.9, 74.0, 1.0, .22, 60, .08)
# 9 · giặc đến núi Trâu (74.38–81.29): căng, trầm
add(mus, drone(49, 7.0, .026), 74.4, 1); hit(74.45, .9, 42, 'B2'); drums(75.4, 81.0, .5, .3, 56, .15)
gq('F#3', 76.8, 3, .4); fl('B4', 78.2, 1.8, .036); gq('E3', 78.1, 3, .45); gq('D3', 80.0, 3, .45)
# 9c · vươn vai thành tráng sĩ (81.29–87.56): trống lớn, dây đi lên
for i, p in enumerate(['D3', 'E3', 'G3', 'A3', 'B3', 'D4']): gq(p, 81.4 + i * .22, 2, .36)
hit(82.7, 1.0, 40, 'D3'); gq('A3', 82.8, 5, .5, .25); gq('D5', 82.9, 4, .4, 0, .8, harmonic=True)
fl('D5', 83.4, 2.2, .044); fl('E5', 85.8, 1.6, .042); drums(84.0, 87.4, .5, .3, 58, .12)
# 10–11 · ra trận, roi gãy, nhổ tre (87.56–106.36): dồn dập, các nhát trống ở hí ngựa, "đánh giết", roi gãy, quật
ost(['D3', 'A3', 'D3', 'E3', 'A3', 'B3'], 87.6, 98.4, .4, .32, .3, 1.0)
drums(87.7, 98.4, .4, .32, 56, .16)
hit(88.8, .8, 46, 'A2'); fl('A4', 88.9, 1.4, .04); fl('D5', 89.6, 1.2, .04)
hit(93.2, .9, 44, 'D3'); hit(95.45, 1.0, 40, 'D3'); fl('E5', 95.6, 1.6, .042)
hit(98.6, .9, 52, 'B2')
ost(['B2', 'E3', 'B2', 'F#3', 'A3', 'B3'], 99.0, 106.2, .38, .32, .3, 1.0); drums(99.3, 106.2, .38, .3, 56, .16)
hit(103.0, 1.0, 40, 'B2'); gq('F#3', 103.1, 4, .5, .2); fl('B4', 103.4, 1.8, .04)
# 12 · núi Sóc, cởi giáp, bay về trời (106.36–114.79): mở rộng, bồi âm, sáo cao
hit(106.4, .6, 48, 'D3'); add(mus, drone(55, 8.0, .02), 106.4, 1)
for at, p in [(106.6, 'A3'), (108.9, 'G3'), (111.0, 'D3'), (112.3, 'A3')]: gq(p, at, 5, .42, -.2)
for i, p in enumerate(['A4', 'D5', 'E5', 'A4', 'B4', 'D5', 'E5', 'A4']): gq(p, 112.3 + i * .32, 3, .26, -.3 + .08 * i, .8, harmonic=True)
for at, n, d in [(107.2, 'B4', 1.8), (109.4, 'A4', 1.8), (112.4, 'D5', 2.4), (114.0, 'E5', 1.2)]: fl(n, at, d, .038)
# 13 · Phù Đổng Thiên Vương (114.79–118.74): trang trọng
hit(114.85, .7, 46, 'D3'); gq('A3', 115.4, 4, .45, -.2); gq('D4', 115.9, 4, .42, .2); fl('A4', 116.0, 2.6, .038); gq('D3', 117.4, 4, .45)
# 14 · dấu tích (118.74–130.83): cổ cầm chậm, sáo trầm; làng Cháy hạ xuống Si
ost(['D3', 'A3', 'B3', 'E4', 'D4', 'A3'], 118.9, 126.3, .9, .28, .3, 2.5)
for at, n, d in [(119.6, 'B4', 2.2), (122.4, 'A4', 2.0), (124.4, 'D5', 1.8)]: fl(n, at, d, .032)
for i in range(5): gq(['A4', 'D5', 'E5', 'B4', 'A4'][i], 124.1 + i * .3, 3, .26, -.2 + .1 * i, .8, harmonic=True)
gq('B2', 126.5, 6, .5); gq('F#3', 127.6, 4, .4, .2); add(mus, drum(.5, 48), 128.9, 1); fl('F#4', 128.0, 2.2, .032)
# 15 · hội Gióng, UNESCO (130.83–143.2): ấm, trống hội nhẹ
ost(['D4', 'E4', 'A4', 'B4', 'D5', 'B4', 'A4', 'E4'], 130.9, 143.0, .5, .28, .3, 1.6)
drums(131.0, 143.0, 1.0, .24, 60, .1)
for at, p in [(130.9, 'D3'), (133.2, 'G3'), (135.3, 'A3'), (137.6, 'D3'), (140.0, 'G3')]: gq(p, at, 5, .45, -.2)
for at, n, d in [(131.6, 'D5', 2.0), (134.2, 'E5', 1.6), (136.6, 'D5', 2.0), (139.0, 'B4', 1.8), (141.0, 'A4', 1.8)]: fl(n, at, d, .036)
# 16 · thẻ kết (143.2–146.5): buông về Rê
hit(143.3, .6, 50, 'D3'); gq('A3', 143.7, 4, .42, -.2); gq('D4', 144.1, 3, .38, .2); gq('A4', 144.5, 3, .34, 0, .8, harmonic=True); fl('D5', 143.8, 2.2, .04)
mus *= .58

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
