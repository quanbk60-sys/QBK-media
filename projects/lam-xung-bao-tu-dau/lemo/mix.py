"""Lâm Xung · Báo Tử Đầu · âm thanh: giọng Bodi + cổ cầm (guqin mô hình vật lý) ngũ cung Rê + sáo tổng hợp + trống trầm có cao độ + nền trầm sin.
Giọt mực, ấn son: chỉ tiếng có cao độ. KHÔNG có tiếng làm từ nhiễu (bút lông, giấy, gió, lửa, sẹt sẹt).
Chạy:  LIB=~/lemo-opuscar $LIB/.venv/bin/python mix.py   (dựa trên mix.py của phim lich-su-cay-thuong)"""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, f'{LIB}/core/audio')
from sfx import SR, t_, env_exp, norm, add, compress, limit
import pluck as P

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 171.6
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

# nhạc nền: ngũ cung Rê (D E G A B), cảnh bi tráng hạ xuống La/Si; mỗi đoạn một màu
# 1 · 108 vì sao (0–9.33): bồi âm lấp lánh, dây buông
for i, p in enumerate(['A4', 'D5', 'E5', 'B4', 'A4', 'D5']): gq(p, .3 + i * .9, 4, .32, -.3 + .12 * i, .8, harmonic=True)
gq('D3', .2, 6, .55); gq('A3', 3.6, 5, .45, -.2); gq('D3', 5.8, 5, .55); gq('E4', 6.6, 3, .4, .2); gq('A3', 7.4, 4, .5)
fl('A4', 6.0, 3.2, .035)
# 2 · chân dung (9.33–28.92): giai điệu trang trọng, rồi trầm ở "bi kịch"
for at, p in [(9.4, 'D3'), (11.2, 'A3'), (13.0, 'D3'), (15.4, 'G3'), (17.0, 'D3'), (19.8, 'A3'), (21.9, 'D3')]: gq(p, at, 5, .45, -.25)
for at, n, d in [(9.8, 'D5', 2.4), (12.3, 'B4', 1.6), (14.0, 'A4', 2.4), (16.9, 'D5', 1.6), (18.6, 'E5', 1.4), (20.0, 'D5', 1.8), (22.0, 'A4', 2.0)]: fl(n, at, d, .038)
gq('B2', 23.1, 6, .55); gq('F#3', 24.5, 4, .42, .2); gq('A3', 25.6, 4, .4, -.2); gq('B3', 26.7, 4, .4); fl('F#4', 26.6, 2.6, .034)
# 3 · Cao Nha Nội (28.92–45.56): căng, dây trầm lặp, nắm đấm buông thì lặng
for i in range(5): gq('A2', 29.0 + i * .95, 2.2, .42, -.2)
add(mus, drone(55, 16.5, .022), 29.0, 1)
gq('E3', 33.8, 2, .5, .2); add(mus, drum(.45, 58), 33.8, 1); gq('D3', 35.4, 5, .45, -.1, bend=[(0.4, 0), (1.4, -2)])
for at, p in [(37.0, 'B3'), (38.8, 'A3'), (40.7, 'F#3'), (42.0, 'E3'), (43.9, 'B2')]: gq(p, at, 3.5, .42, .15)
fl('B4', 41.0, 3.0, .03)
# 4 · Bạch Hổ Đường (45.56–61.41): âm mưu: trống chậm, dây đi xuống, ấn son
for at in [45.7, 47.7, 49.7, 51.7, 53.7]: add(mus, drum(.35, 55), at, 1)
for i, p in enumerate(['A3', 'G3', 'E3', 'D3', 'A3', 'G3', 'E3', 'B2']): gq(p, 46.0 + i * 1.1, 2.5, .38, -.25 + .5 * (i % 2))
gq('D4', 49.1, 3, .42, .2); gq('A4', 50.1, 3, .38, harmonic=True)
gq('D3', 55.4, 5, .55); add(mus, drum(.6, 50), 55.4, 1); add(mus, drum(.55, 52), 57.3, 1); add(mus, drone(49, 6.5, .025), 55.4, 1)
gq('B2', 59.0, 4, .5); gq('F#3', 60.6, 2, .4)
# 5 · đi đày (61.41–75.7): trống như bước chân trong tuyết, sáo buồn
for i in range(9): add(mus, drum(.34 if i % 2 else .42, 60), 61.6 + i * 1.55, 1)
for at, n, d in [(62.0, 'A4', 2.8), (65.4, 'B4', 2.0), (67.6, 'A4', 1.4), (69.2, 'F#4', 2.4), (72.6, 'E4', 2.0), (74.4, 'D4', 1.6)]: fl(n, at, d, .036)
gq('B2', 61.5, 6, .45); gq('A2', 68.7, 6, .45)
# 6 · rừng Dã Trư (75.7–87.02): ostinato nhanh, giơ côn, thiền trượng chặn
for i in range(14): gq('E3' if i % 2 else 'B2', 75.8 + i * .5, 1.2, .34, -.2 + .4 * (i % 2))
add(mus, drum(.45, 58), 78.6, 1)
for i in range(6): gq(['B3', 'A3', 'F#3', 'E3', 'B2', 'A2'][i], 80.1 + i * .3, 1.4, .36, .2)
add(mus, drum(.85, 46), 83.0, 1); add(mus, drum(.5, 70), 83.05, 1); gq('D5', 83.1, 4, .45, 0, .8, harmonic=True)
gq('D3', 84.0, 5, .5); fl('D5', 84.3, 2.4, .04); gq('A3', 85.8, 3, .4)
# 7 · đêm tuyết, kho cháy (87.02–102.14): nền trầm, nốt rơi như tuyết, tăng dần khi lửa bùng
add(mus, drone(55, 15.5, .024), 87.0, 1)
for i, p in enumerate(['E4', 'B3', 'A3', 'E4', 'D4', 'B3', 'A3', 'F#3']): gq(p, 87.2 + i * .95, 3, .32, -.35 + .1 * i, .9)
for i in range(10): add(mus, drum(.25 + .04 * i, 56), 95.0 + i * (.75 - .03 * i), 1)
gq('B2', 97.8, 5, .55); gq('F#3', 99.5, 3, .45, .2); fl('B4', 98.0, 3.2, .036); fl('A4', 101.0, 1.4, .034)
# 8 · âm mưu sau cửa miếu, đâm thương (102.14–116.88): trống dồn, lặng, rồi một đòn
add(mus, drone(49, 7.5, .026), 102.2, 1)
for i in range(10): add(mus, drum(.3 + .03 * i, 52), 102.3 + i * .72, 1)
gq('A2', 103.1, 3, .45); gq('E3', 106.4, 2, .45, .2); gq('B2', 108.2, 3, .5)
gq('B4', 109.7, 3, .32, 0, .8, harmonic=True)
add(mus, drum(.95, 44), 113.55, 1); add(mus, drum(.6, 66), 113.58, 1); gq('B2', 113.6, 6, .65); gq('F#3', 113.62, 5, .5, .25)
fl('E5', 114.1, 2.6, .045); fl('D5', 116.0, 1.2, .04)
# 9 · một mình vào núi tuyết (116.88–122.45): sáo dài trên nền trầm
add(mus, drone(55, 6.0, .022), 116.9, 1); fl('A4', 117.4, 3.0, .04); fl('D5', 120.3, 2.2, .038); gq('D3', 116.9, 6, .45)
# 10 · Lương Sơn Bạc (122.45–137.34): nước mênh mông, cổ cầm chảy, nhát đao
for i, p in enumerate(['D3', 'A3', 'D4', 'E4', 'A4', 'E4', 'D4', 'A3', 'G3', 'D4', 'E4', 'G4', 'A4', 'G4', 'E4', 'D4']): gq(p, 122.6 + i * .78, 3, .34, -.4 + .05 * i, .9)
for at, n, d in [(123.0, 'A4', 2.6), (126.2, 'B4', 2.0), (128.4, 'A4', 1.6)]: fl(n, at, d, .035)
gq('B2', 131.1, 4, .5); add(mus, drum(.8, 48), 134.5, 1); gq('E3', 134.55, 3, .55, .2); gq('D5', 136.0, 4, .4, 0, .8, harmonic=True); gq('D3', 136.0, 4, .5)
# 11 · vợ mất (137.34–148.16): rất thưa, bồi âm và sáo trầm
gq('A4', 137.5, 4, .3, -.2, .8, harmonic=True); gq('D3', 138.3, 5, .4); fl('F#4', 139.4, 3.0, .03); gq('B3', 141.0, 4, .32, .2)
gq('E4', 143.0, 4, .3, 0, .8, harmonic=True); gq('B2', 143.0, 6, .45); fl('E4', 144.4, 2.4, .03); gq('F#3', 146.2, 4, .4, -.1); gq('B2', 147.0, 4, .42)
# 12 · cờ Thế thiên hành đạo, ngũ hổ (148.16–155.5): trống hiệu; chùa Lục Hòa (155.5–161.65): lặng
for i in range(6): add(mus, drum(.45 if i % 2 == 0 else .3, 58), 148.3 + i * .9, 1)
for i, p in enumerate(['D4', 'E4', 'A4', 'B4', 'A4', 'D5']): gq(p, 148.6 + i * .55, 2.4, .38, .2 - .08 * i)
fl('D5', 149.8, 2.2, .04); gq('B2', 151.3, 4, .45); gq('F#3', 153.7, 3, .4)
gq('D3', 155.6, 6, .45); gq('A3', 157.7, 4, .4, .2); fl('A4', 156.6, 3.2, .032); gq('E4', 158.8, 3, .32, 0, .8, harmonic=True); gq('B2', 160.3, 5, .42)
# 13 · kết (161.65–171.6): dây trầm, bồi âm, sáo câu cuối, buông về Rê
gq('B2', 161.7, 6, .5); fl('B4', 162.2, 3.0, .04); gq('F#3', 163.4, 4, .42, .2); gq('A3', 165.0, 4, .42, -.2)
fl('A4', 166.0, 2.2, .04); gq('E3', 167.4, 3, .45); fl('D5', 168.4, 2.4, .042); gq('D3', 169.4, 5, .55); gq('A4', 169.5, 4, .38, 0, .8, harmonic=True); gq('D4', 170.2, 3, .35, .2)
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
