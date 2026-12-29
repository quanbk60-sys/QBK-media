"""Cắt một lượt thu dài thành từng đoạn theo khoảng lặng. doan(x, sr, gap) -> [(đầu, cuối)] giây"""
import numpy as np, soundfile as sf
def doan(x, sr, gap=.35, th=.03):
    n = int(.02 * sr); e = np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same')); on = e > e.max() * th; ix = np.where(on)[0]; out = []; s = p = ix[0]
    for i in ix[1:]:
        if i - p > gap * sr: out.append((s / sr, p / sr)); s = i
        p = i
    out.append((s / sr, p / sr)); return [(a, b) for a, b in out if b - a > .08]
