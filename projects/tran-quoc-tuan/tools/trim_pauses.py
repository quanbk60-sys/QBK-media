"""Rút khoảng lặng dài của giọng TTS (như phim Lâm Xung): lặng >= 0.35 s còn 0.35 + K * phần dư. Không cắt chữ nào.
python trim_pauses.py in.wav out.wav [K=0.45]"""
import re, subprocess, sys
import numpy as np, soundfile as sf
src, dst = sys.argv[1], sys.argv[2]; K = float(sys.argv[3]) if len(sys.argv) > 3 else .45
x, sr = sf.read(src)
log = subprocess.run(['ffmpeg', '-v', 'info', '-i', src, '-af', 'silencedetect=noise=-38dB:d=0.35', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r'silence_start: ([0-9.]+)', log)]; en = [float(v) for v in re.findall(r'silence_end: ([0-9.]+)', log)]
out, pos = [], 0
for s, e in zip(st, en):
    if s < .05: continue
    keep = .35 + K * (e - s - .35)
    a, b = int(s * sr), int(e * sr); mid = a + int(keep * sr / 2)
    out.append(x[pos:mid]); pos = b - int(keep * sr / 2)
out.append(x[pos:])
y = np.concatenate(out); sf.write(dst, y, sr)
print(round(len(x) / sr, 2), '->', round(len(y) / sr, 2), 'pauses', len(st))
