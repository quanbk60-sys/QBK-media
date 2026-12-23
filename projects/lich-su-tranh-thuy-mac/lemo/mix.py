"""Lịch sử tranh thủy mặc · âm thanh: giọng đọc + cổ cầm (guqin mô hình vật lý) ngũ cung + sáo tổng hợp (không nhiễu) + tiếng giọt mực, tiếng ấn son có cao độ.
KHÔNG có tiếng làm từ nhiễu (bút lông, giấy, sẹt sẹt). Chạy:  LIB=~/lemo-opuscar $LIB/.venv/bin/python mix.py"""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, f'{LIB}/core/audio')
from sfx import SR, t_, env_exp, lp, norm, add, compress, limit
import pluck as P

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 49.2
N = int(DUR * SR)
fx, mus = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(3)

def tone(f, d, v=1.0, harm=(1, .5, .25)):
    tt = t_(d); return v * sum(a * np.sin(2 * np.pi * f * (k + 1) * tt) for k, a in enumerate(harm))
def fade(x, a=.05, b=.3):
    n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.linspace(1, 0, ib); return x * e
def flute(f, d, v=.05):   # sáo: sin + bồi âm nhẹ, rung chậm, vào ra mềm; không dùng nhiễu hơi thở
    tt = t_(d); vib = 1 + .006 * np.sin(2 * np.pi * 5.0 * tt) * np.clip(tt / .6, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    x = np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph)
    return v * fade(x, .35, min(.8, d * .5))
def gq(p, at, d=4, v=.6, pan=0, g=1, **kw): add(mus, P.pluck('guqin', p, d, v, **kw), at, g, pan)

# sự kiện của trang (window.EV): giọt mực, ấn son, chỉ tiếng có cao độ
ev = json.load(open(f'{HERE}/out/ev.json'))['ev'] if os.path.exists(f'{HERE}/out/ev.json') else []
NOISY = {'brush', 'wash', 'paper', 'peel', 'scratch'}
for e in ev:
    at, ty, v = e['t'], e['type'], e.get('v', 1)
    if ty in NOISY: continue
    if ty == 'drop':
        add(fx, tone(1760, .3, .22 * v, (1, .25)) * env_exp(.3, .05), at, 1)
        add(fx, tone(96, .4, .35 * v, (1,)) * env_exp(.4, .08), at + .02, 1)
    elif ty == 'seal':   # ấn son: tiếng gỗ trầm có cao độ, không nhiễu
        add(fx, tone(210, .35, .3, (1, .4, .1)) * env_exp(.35, .06), at, 1, .1)

# nền nhạc: ngũ cung Re (D E G A B), bám theo cảnh, không lặp
CUT = [0, 4.55, 7.85, 15.55, 23.15, 25.87, 29.85, 38.62, 44.4]
# 1 · giọt mực: khoảng lặng, một bồi âm khi mực chạm giấy, rồi dây buông khi núi hiện
gq('D5', 1.08, 4, .45, .1, .8, harmonic=True)
gq('D3', 2.45, 5, .6, -.2); gq('A3', 3.1, 4, .5, .2)
# 2 · thủy mặc: hai nốt theo hai chữ
gq('E3', 4.85, 4, .55, -.1); gq('B3', 5.35, 4, .5, .2); gq('D5', 6.3, 3, .4, 0, .7, harmonic=True)
# 3 · Đường → Tống: mạch đều nhẹ, đi lên
for i, p in enumerate(['D3', 'A3', 'D4', 'E4', 'G3', 'D4', 'G4', 'A4', 'B3', 'E4', 'A4', 'B4']):
    gq(p, 8.0 + i * .62, 2.5, .42 + .02 * (i % 4 == 0), -.3 + .6 * (i % 2))
# 4 · chất liệu: sáo dài trên nền dây thưa
add(mus, flute(587.3, 3.2, .045), 15.9, 1, .15); add(mus, flute(659.3, 2.4, .04), 19.2, 1, .15); add(mus, flute(587.3, 2.6, .04), 21.6, 1, .15)
for at, p in [(15.7, 'D3'), (17.5, 'A3'), (19.1, 'G3'), (20.9, 'E3'), (22.2, 'D3')]: gq(p, at, 4, .45, -.25)
# 5 · nét bút phóng khoáng: một chuỗi lướt nhanh theo thân trúc, rồi lá đậm nhạt
for i, p in enumerate(['D4', 'E4', 'G4', 'A4', 'B4', 'D5']): gq(p, 23.45 + i * .1, 2, .5 - .03 * i, -.4 + .16 * i)
gq('A3', 24.5, 3, .55, .1); gq('E4', 25.05, 3, .35, -.1)
# 6 · thần thái: tĩnh, cổ cầm trượt + bồi âm
gq('D3', 26.0, 5, .55, 0, vib=(4.5, .15, 1.6)); gq('A4', 28.3, 3, .4, .2, .8, harmonic=True)
# 7 · Vương Duy, Tô Thức: sáo hát câu, dây đệm
for at, f, d in [(30.3, 440, 2.6), (33.0, 493.9, 2.2), (34.2, 587.3, 2.0), (36.3, 659.3, 1.2), (37.55, 587.3, 1.5)]: add(mus, flute(f, d, .042), at, 1, -.1)
for at, p in [(30.2, 'D3'), (31.8, 'A3'), (34.1, 'G3'), (36.34, 'B3'), (37.56, 'A3')]: gq(p, at, 4, .45, .25)
# 8 · đi xa: ba nốt cho ba nơi
gq('D3', 38.9, 4, .5, 0); gq('E4', 40.32, 3, .5, .3); gq('A3', 42.75, 3, .5, -.3); gq('D4', 43.58, 4, .5, .2)
# 9 · một giọt mực: gần lặng, một bồi âm cuối
gq('D5', 45.35, 4, .4, 0, .8, harmonic=True); gq('D3', 47.4, 3, .35, 0, .7)
mus *= 1.75

# giọng: nén, cao hơn nền ~10 dB; nền nhún xuống khi có giọng
v, sr = sf.read(f'{HERE}/../audio/narration.wav')
if v.ndim > 1: v = v.mean(1)
v = soxr.resample(v, sr, SR); v = compress(norm(v, .9), .25, 3.5)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
envv = np.convolve(np.abs(voice), np.ones(int(.25 * SR)) / int(.25 * SR), 'same'); duck = 1 - .45 * np.clip(envv / (envv.max() * .25 + 1e-9), 0, 1)
bed = mus * duck[:, None] + fx * .8
mixd = voice[:, None] * .9 + bed
tail = np.ones(N); k = int(1.2 * SR); tail[-k:] = np.linspace(1, 0, k) ** 2; mixd *= tail[:, None]
mixd = np.stack([limit(mixd[:, 0]), limit(mixd[:, 1])], 1)
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mixd, SR)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
sp = np.abs(voice) > .02
print('mix.wav', round(N / SR, 2), 's | voice', round(rms_db(voice[sp] * .9), 1), 'dB, bed under voice', round(rms_db(bed[sp].mean(1)), 1), 'dB')
