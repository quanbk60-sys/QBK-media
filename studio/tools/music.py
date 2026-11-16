#!/usr/bin/env python3
"""Sáng tác nhạc nền bằng code (không bản quyền, miễn phí): nhạc nhẹ kiểu lo-fi / chill cho video nhà đẹp, du lịch, đời sống.

  python3 studio/tools/music.py OUT.wav --dur 40 [--bpm 78] [--key 0] [--mood chill|warm|bright|cinematic] [--rise S] [--seed 1]

Gồm: pad hợp âm ấm, piano điện rải nốt, bass trầm, trống nhẹ (kick, snare chổi, hi-hat), tiếng đĩa than rất nhỏ.
Tự mở dần 2 s đầu và tắt dần 3 s cuối. Ra WAV stereo 44,1 kHz, đỉnh -1 dB.
"""
import argparse, math, wave
import numpy as np

SR = 44100
PROG = {  # bậc hợp âm (nửa cung so với chủ âm) — 4 ô nhịp lặp
    'chill': [[5, 9, 12, 16], [4, 7, 11, 14], [2, 5, 9, 12], [0, 4, 7, 11]],      # Fmaj7 Em7 Dm7 Cmaj7
    'warm': [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]],    # Cmaj7 Am7 Fmaj7 G7
    'bright': [[0, 4, 7, 14], [7, 11, 14, 21], [9, 12, 16, 19], [5, 9, 12, 19]],  # Cadd9 G Am7 Fmaj9
}


def hz(n): return 440 * 2 ** ((n - 69) / 12)


def lp(x, a):  # lọc thông thấp một cực
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y


def env(n, a, d, s, r, sus_len):
    t = np.arange(n) / SR; e = np.zeros(n)
    e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    rel = t > sus_len; e[rel] *= np.exp(-(t[rel] - sus_len) / r)
    return e


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--dur', type=float, default=40)
    ap.add_argument('--bpm', type=float, default=78); ap.add_argument('--key', type=int, default=0); ap.add_argument('--mood', default='chill'); ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--rise', type=float, default=None, help='cinematic: giây nhạc bắt đầu dâng (mặc định 60%% thời lượng)')
    a = ap.parse_args(); rng = np.random.default_rng(a.seed)
    if a.mood == 'cinematic': return cinematic(a, rng)
    N = int((a.dur + 1) * SR); L = np.zeros(N); R = np.zeros(N)
    beat = 60 / a.bpm; bar = 4 * beat; prog = PROG.get(a.mood, PROG['chill']); root = 48 + a.key
    def add(sig, start, pan=0.0, gain=1.0):
        i = max(0, int(start * SR)); j = min(N, i + len(sig))
        if i >= N or j <= i: return
        s = sig[:j - i] * gain; L[i:j] += s * math.cos((pan + 1) * math.pi / 4); R[i:j] += s * math.sin((pan + 1) * math.pi / 4)
    nbars = int(a.dur / bar) + 2
    for b in range(nbars):
        ch = prog[b % 4]; t0 = b * bar
        # pad: 3 sóng răng cưa lệch nhẹ, lọc ấm
        n = int(bar * SR * 1.05); t = np.arange(n) / SR; pad = np.zeros(n)
        for k in ch:
            f = hz(root + 12 + k)
            for det in (-0.12, 0.0, 0.11):
                ph = 2 * np.pi * f * (1 + det / 100) * t; pad += (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.06
        pad = lp(pad, 0.035) * env(n, 0.6, 0.5, 0.85, 0.4, bar)
        add(pad, t0, pan=0, gain=0.55)
        # bass
        n = int(bar * SR); t = np.arange(n) / SR; f = hz(root - 12 + ch[0])
        bass = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.02, 0.4, 0.6, 0.3, bar * 0.9)
        add(bass, t0, gain=0.32)
        # piano điện rải 8 nốt mỗi ô nhịp
        pat = [0, 2, 1, 3, 2, 1, 3, 2] if b % 2 == 0 else [0, 1, 2, 3, 2, 3, 1, 0]
        for s_i, idx in enumerate(pat):
            if rng.random() < 0.18: continue
            st = t0 + s_i * beat / 2 + rng.normal(0, 0.008); note = root + 24 + ch[idx % len(ch)]
            n = int(1.4 * SR); t = np.arange(n) / SR; f = hz(note)
            ep = (np.sin(2 * np.pi * f * t + 0.9 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6)) * np.exp(-t * 2.6))
            add(ep, st, pan=rng.uniform(-0.35, 0.35), gain=0.16 * rng.uniform(0.75, 1.0))
        # trống nhẹ
        for q in range(4):
            st = t0 + q * beat
            if q in (0, 2):
                n = int(0.35 * SR); t = np.arange(n) / SR; kick = np.sin(2 * np.pi * (50 + 70 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
                add(kick, st, gain=0.42)
            if q in (1, 3):
                n = int(0.3 * SR); t = np.arange(n) / SR; sn = lp(rng.normal(0, 1, n), 0.25) * np.exp(-t * 14)
                add(sn, st, gain=0.07)
            for h in (0, 0.5):
                n = int(0.08 * SR); t = np.arange(n) / SR; hh = np.diff(rng.normal(0, 1, n + 1)) * np.exp(-t * 60)
                add(hh, st + h * beat + (0.03 if h else 0), pan=0.25, gain=0.025 * (1.0 if h == 0 else 0.7))
    vin = lp(rng.normal(0, 1, N), 0.3) * 0.004; L += vin; R += vin
    T = np.arange(N) / SR; fade = np.clip(T / 2.0, 0, 1) * np.clip((a.dur - T) / 3.0, 0, 1)
    L *= fade; R *= fade; L, R = L[:int(a.dur * SR)], R[:int(a.dur * SR)]
    pk = max(np.abs(L).max(), np.abs(R).max(), 1e-9); g = 10 ** (-1 / 20) / pk
    data = (np.stack([L, R], 1) * g * 32767).astype(np.int16)
    with wave.open(a.out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
    print({'out': a.out, 'dur': a.dur, 'bpm': a.bpm, 'mood': a.mood})


def cinematic(a, rng):
    """Nhạc phim: nửa đầu trầm căng (drone, ostinato dây thấp, trống timpani mềm), từ --rise dâng lên (hợp âm sáng hơn,
    dây cao, kèn đồng, trống dồn). Toàn bộ tổng hợp từ sóng sin/răng cưa lọc, KHÔNG dùng tiếng nhiễu (không snare, hi-hat, whoosh)."""
    dur = a.dur; rise = a.rise if a.rise is not None else dur * 0.6
    N = int((dur + 1) * SR); L = np.zeros(N); R = np.zeros(N)
    beat = 60 / a.bpm; bar = 4 * beat; root = 38 + a.key  # D2
    tense = [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]]          # Dm Dm Bb C (thấp, lặp)
    epic = [[-4, 0, 3, 7], [-2, 2, 5, 9], [0, 3, 7, 10], [-5, -1, 2, 7]]  # Bb C Dm7 Gsus-ish → hào hùng
    def add(sig, start, pan=0.0, gain=1.0):
        i = max(0, int(start * SR)); j = min(N, i + len(sig))
        if i >= N or j <= i: return
        s = sig[:j - i] * gain; L[i:j] += s * math.cos((pan + 1) * math.pi / 4); R[i:j] += s * math.sin((pan + 1) * math.pi / 4)
    def saw(f, n, dets=(-0.15, 0, 0.13)):
        t = np.arange(n) / SR; x = np.zeros(n)
        for d in dets: x += 2 * ((f * (1 + d / 100) * t) % 1) - 1
        return x / len(dets)
    nbars = int(dur / bar) + 2
    for b in range(nbars):
        t0 = b * bar; up = t0 >= rise - 0.01; lvl = min(1.0, max(0.0, (t0 - rise) / (3 * bar))) if up else 0.0
        build = min(1.0, t0 / max(1, rise))  # căng dần trước điểm dâng
        ch = (epic if up else tense)[b % 4]
        # drone + pad dây
        n = int(bar * SR * 1.08); pad = np.zeros(n)
        for k in ch: pad += saw(hz(root + 12 + k), n) * 0.5
        if up:
            for k in ch: pad += saw(hz(root + 24 + k), n) * 0.35 * (0.5 + 0.5 * lvl)
        pad = lp(pad, 0.02 + 0.03 * lvl) * env(n, 0.8, 0.4, 0.9, 0.5, bar)
        add(pad, t0, gain=0.22 + 0.18 * lvl)
        n = int(bar * SR); t = np.arange(n) / SR; f = hz(root - 12 + ch[0])
        sub = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(n, 0.3, 0.3, 0.9, 0.3, bar * 0.95)
        add(sub, t0, gain=0.35 + 0.1 * lvl)
        # ostinato dây thấp (móc 8 nốt, lọc kín: căng)
        for i in range(8):
            note = root + 12 + (ch[0] if i % 4 != 3 else ch[1]) + (12 if up and i % 2 else 0)
            n = int(beat / 2 * SR * 0.95); x = lp(saw(hz(note), n), 0.06 + 0.06 * build + 0.08 * lvl) * env(n, 0.005, 0.08, 0.5, 0.05, beat / 2 * 0.7)
            add(x, t0 + i * beat / 2, pan=0.3 if i % 2 else -0.3, gain=(0.10 + 0.08 * build) * (1.15 if i % 4 == 0 else 1))
        # timpani mềm (sin trượt cao độ, không nhiễu)
        hits = [0, 2.5] if not up else [0, 1, 2, 2.5, 3, 3.5]
        if not up and b % 4 == 3: hits = [0, 2, 3, 3.5]
        for q in hits:
            n = int(0.9 * SR); t = np.arange(n) / SR; ff = hz(root - 12 + ch[0]) * (1 + 0.5 * np.exp(-t * 20))
            tim = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * (4.5 if up else 3.2))
            add(tim, t0 + q * beat, gain=(0.30 + 0.15 * build) if not up else 0.38 + 0.1 * lvl)
        # kèn đồng sau điểm dâng: nốt dài, mở lọc dần
        if up:
            mel = [7, 5, 3, 2] if b % 2 == 0 else [3, 5, 7, 10]
            for i, m in enumerate(mel):
                n = int(beat * SR * 1.1); x = saw(hz(root + 24 + m), n, (-0.2, 0.2)); x = lp(x, 0.05 + 0.1 * lvl) * env(n, 0.08, 0.2, 0.8, 0.15, beat)
                add(x, t0 + i * beat, pan=0.1, gain=0.10 + 0.08 * lvl)
            # chuông cao lấp lánh
            for i in range(4):
                n = int(1.5 * SR); t = np.arange(n) / SR; f = hz(root + 36 + ch[(i + b) % len(ch)])
                add(np.sin(2 * np.pi * f * t) * np.exp(-t * 3), t0 + i * beat + beat / 2, pan=rng.uniform(-0.5, 0.5), gain=0.04 * lvl)
    # điểm dâng: cú trống lớn + hợp âm vang
    n = int(3 * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 12)) * t) * np.exp(-t * 1.6)
    add(boom, rise, gain=0.7)
    T = np.arange(N) / SR; fade = np.clip(T / 1.5, 0, 1) * np.clip((dur - T) / 2.5, 0, 1)
    L *= fade; R *= fade; L, R = L[:int(dur * SR)], R[:int(dur * SR)]
    # reverb đơn giản (vài tiếng vọng lọc)
    for d, g in ((0.11, 0.25), (0.23, 0.18), (0.37, 0.12)):
        k = int(d * SR); L[k:] += lp(R[:-k].copy(), 0.2) * g; R[k:] += lp(L[:-k].copy(), 0.2) * g
    pk = max(np.abs(L).max(), np.abs(R).max(), 1e-9); g = 10 ** (-1 / 20) / pk
    data = (np.stack([L, R], 1) * g * 32767).astype(np.int16)
    with wave.open(a.out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
    print({'out': a.out, 'dur': dur, 'bpm': a.bpm, 'mood': 'cinematic', 'rise': rise})


if __name__ == '__main__':
    main()
