#!/usr/bin/env python3
"""Sinh scene3d.json (engine3d, layout full 1080x1920) cho "ESP32: làm robot, drone, nhà thông minh".
Chạy: python3 build_scene3d.py   rồi   cd studio/engine3d && node render3d.mjs ../../projects/esp32-robot-3d/scene3d.json"""
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
LEAD = 0.15
caps = json.load(open('captions-audio.json'))
T = lambda i: round(caps[i]['start'] + LEAD, 2)
END = round(caps[-1]['end'] + LEAD + 0.8, 2)
shots = []
def shot(t0, t1, **kw):
    kw.setdefault('time', 'studio'); kw.setdefault('set', 'studio'); kw.setdefault('fov', 32)
    shots.append({'start': t0, 'end': t1, **kw})
def cam(*keys): return [{'t': round(t, 2), 'pos': [round(v, 3) for v in p], 'target': g} for t, p, g in keys]
import math
def orb(t, g, d, az, el):
    """keyframe camera quỹ đạo: az 0 = nhìn từ +x (trước mặt robot), 90 = từ +z (sườn phải), el = góc ngẩng (độ)"""
    a, e = math.radians(az), math.radians(el)
    return (t, [g[0] + d * math.cos(e) * math.cos(a), g[1] + d * math.sin(e), g[2] + d * math.cos(e) * math.sin(a)], g)
def label(text, at, frm=0.1, to=None, hot=False):
    d = {'type': 'label', 'text': text, 'at': [round(v, 3) for v in at], 'from': round(frm, 2)}
    if to is not None: d['to'] = round(to, 2)
    if hot: d['hot'] = True
    return d
def title(text, kicker=None, frm=0.1, to=None):
    d = {'type': 'title', 'text': text, 'from': round(frm, 2)}
    if kicker: d['kicker'] = kicker
    if to is not None: d['to'] = round(to, 2)
    return d
def sfx(t, kind, gain=0.18, **kw): return {'t': round(max(0, t), 2), 'kind': kind, 'gain': gain, **kw}
rel = lambda i, s: round(T(i) - s, 2)

# ---------- robot: toạ độ module (mét, at=0, scale 1, explode 0) + độ dời khi explode (mm, bảng EXP trong robo3d.js) ----------
MOD = {'esp': (0.10, 0.86, 0), 'cam': (0.51, 0.90, 0), 'mic': (0.37, 0.83, 0.23), 'tft': (0.49, 0.62, 0), 'tof': (0.51, 0.15, 0), 'sht': (0.51, 0.15, -0.21),
       'mx': (-0.08, 0.47, -0.31), 'amp': (0.01, 0.23, 0.33), 'spk': (-0.17, 0.47, 0.28), 'bat1': (-0.10, 0.20, 0.11), 'bat2': (-0.10, 0.20, -0.11),
       'motor1': (0.22, 0.37, 0.19), 'motor2': (0.22, 0.37, -0.19)}
EXP = {'esp': (0, 78, 0), 'cam': (48, 14, 0), 'mic': (0, 50, 24), 'tft': (62, 6, 0), 'tof': (56, -6, 10), 'sht': (56, 2, -18), 'mx': (-6, 16, -52), 'amp': (6, 14, 52),
       'spk': (-6, 22, 58), 'bat1': (0, -34, 30), 'bat2': (0, -34, -30), 'motor1': (34, -18, 40), 'motor2': (34, -18, -40)}
def mpos(i, ex=0.0, at=(0, 0, 0), dy=0.0):
    x, y, z = MOD[i]; e = EXP[i]
    return [at[0] + x + e[0] * ex * 0.01, at[1] + y + e[1] * ex * 0.01 + ex * 0.26 + dy, at[2] + z + e[2] * ex * 0.01]
def mid(*ps): return [sum(p[k] for p in ps) / len(ps) for k in range(3)]

# ---------- bo ESP32-S3 (scale 1: dài 0,69 m theo x, USB-C ở -x, anten ở +x) ----------
CHIP = [0.17, 0.045, 0]     # nắp kim loại WROOM (chip + flash + PSRAM)
ANT = [0.30, 0.03, 0]       # vùng anten PCB
PINS = [-0.02, 0.07, 0.114]  # hàng chân J3

sets = {'studio': [{'type': 'ground', 'material': '#cfd3d8', 'size': 60, 'tile': 8}],
        'desk': [{'type': 'ground', 'material': 'planks', 'size': 40, 'tile': 2.5}],
        'floor': [{'type': 'ground', 'material': 'stone', 'size': 60, 'tile': 2}]}

# ===== 0. HOOK: một bo ESP32 (0 - T1) =====
s0, s1 = 0, T(1)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0], 'cable': True, 'rgb': '#39d98a',
                                    'track': [{'t': 0, 'rot': [0, 60, 0]}, {'t': s1, 'rot': [0, 100, 0]}]}],
     fov=34, camera=cam((0, [0.25, 0.35, 1.05], [0, 0.03, 0.05]), (s1, [0.35, 1.25, 1.55], [0, 0.0, -0.05])),
     texts=[title('ESP32', 'Chỉ một bo mạch', 0.05)],
     sfx=[sfx(0.0, 'whoosh', 0.22)])

# ===== 1. robot, drone, nhà thông minh (T1 - T4) =====
s0, s1 = T(1), T(4)
HOUSE_AT = [0.2, 0, -2.6]
shot(s0, s1, objects=[{'type': 'house', 'at': HOUSE_AT, 'light': 1},
                      {'type': 'qbkrobo', 'at': [-0.2, 0, 0.6], 'rot': [0, 25, 0], 'face': 'vui', 'tracks': True},
                      {'type': 'drone', 'at': [0.9, 1.25, -0.4], 'rot': [0, -20, 0], 'spin': 1, 'bob': 0.05, 'tilt': [4, -3]}],
     camera=cam(orb(0, [-0.45, 0.6, 0.5], 6.8, 64, 10), orb(s1 - s0, [0.1, 0.85, -0.9], 9.4, 78, 14)),
     texts=[label('ROBOT', mpos('esp', at=(-0.2, 0, 0.6), dy=0.15), rel(2, s0)), label('DRONE', [0.9, 1.55, -0.4], rel(2, s0) + 0.3),
            label('NHÀ THÔNG MINH', [0.2, 1.85, -2.6], rel(3, s0) + 0.2)],
     sfx=[sfx(rel(2, s0) - 0.15, 'pop', 0.14), sfx(rel(2, s0) + 0.15, 'pop', 0.14), sfx(rel(3, s0) + 0.05, 'pop', 0.14)])

# ===== 2. Cùng mổ xẻ nhé: robot tách linh kiện (T4 - T5) =====
s0, s1 = T(4), T(5)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'face': 'nghi', 'track': [{'t': 0, 'explode': 0}, {'t': 0.25, 'explode': 0}, {'t': s1 - s0, 'explode': 1}]}],
     camera=cam(orb(0, [0, 0.55, 0], 4.8, 40, 14), orb(s1 - s0, [0, 0.8, 0], 5.6, 52, 22)),
     sfx=[sfx(0.15, 'whoosh', 0.22)])

# ===== 3. Đây là ESP32-S3 (T5 - T6) =====
s0, s1 = T(5), T(6)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0], 'cable': True}],
     fov=34, camera=cam((0, [-0.9, 1.3, 1.1], [0, 0, 0]), (s1 - s0, [0.6, 1.45, 1.2], [0, 0, -0.03])),
     texts=[label('ESP32-S3', [0, 0.06, -0.17], 0.35, hot=True)],
     sfx=[sfx(0.2, 'pop', 0.14)])
# bo xoay 90 độ: điểm (x, y, z) của bo -> thế giới (z, y, -x)
B = lambda p: [p[2], p[1] + 0.02, -p[0]]

# ===== 4. hai nhân 240 MHz (T6 - T7) =====
s0, s1 = T(6), T(7)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0]}],
     fov=30, camera=cam((0, [0.55, 0.75, 0.25], B(CHIP)), (s1 - s0, [0.42, 0.62, 0.05], B(CHIP))),
     texts=[label('2 nhân · 240 MHz', B(CHIP), 0.15)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 5. WiFi 2,4 GHz + Bluetooth 5 (T7 - T9) =====
s0, s1 = T(7), T(9)
ant = B(ANT)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0]},
                                  {'type': 'wave', 'from': ant, 'to': [ant[0], 0.34, ant[2]], 'loop': 1.1, 'rings': 4, 'r': 0.12, 'color': '#38e1ff',
                                   'track': [{'t': 0, 'visible': 1}, {'t': rel(8, s0), 'visible': 0}]},
                                  {'type': 'wave', 'from': ant, 'to': [ant[0], 0.34, ant[2]], 'loop': 1.1, 'rings': 4, 'r': 0.12, 'color': '#5b7cff',
                                   'track': [{'t': 0, 'visible': 0}, {'t': rel(8, s0), 'visible': 1}]}],
     fov=32, camera=cam((0, [1.15, 0.62, 0.2], [0, 0.2, -0.24]), (s1 - s0, [1.25, 0.66, -0.15], [0, 0.22, -0.26])),
     texts=[label('WiFi 2,4 GHz', [ant[0], 0.4, ant[2]], 0.1, rel(8, s0)), label('Bluetooth 5', [ant[0], 0.4, ant[2]], rel(8, s0))],
     sfx=[sfx(0.0, 'pop', 0.14), sfx(rel(8, s0) - 0.15, 'pop', 0.14)])

# ===== 6. 45 GPIO (T9 - T10) =====
s0, s1 = T(9), T(10)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0]}],
     fov=30, camera=cam((0, [0.75, 0.35, 0.5], [0.1, 0.05, 0.0]), (s1 - s0, [0.7, 0.32, -0.15], [0.1, 0.05, 0.0])),
     texts=[label('45 GPIO', [0.114, 0.12, 0.0], 0.1)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 7. Bản N16R8 (T10 - T11) =====
s0, s1 = T(10), T(11)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0], 'cable': True}],
     fov=32, camera=cam((0, [-0.6, 1.0, 0.6], [0, 0.02, -0.12]), (s1 - s0, [0.1, 0.95, 0.75], [0, 0.02, -0.15])),
     texts=[label('N16R8', mid(B(CHIP), [0, 0.05, 0]), 0.25, hot=True)],
     sfx=[sfx(0.1, 'pop', 0.14)])

# ===== 8. 16 MB flash + 8 MB PSRAM (T11 - T12) =====
s0, s1 = T(11), T(12)
c = B(CHIP)
shot(s0, s1, set='desk', objects=[{'type': 'esp32board', 'at': [0, 0.02, 0], 'rot': [0, 90, 0]}],
     fov=30, camera=cam((0, [0.05, 0.85, 0.35], [0, 0.03, -0.17]), (s1 - s0, [-0.1, 0.7, 0.2], [0, 0.03, -0.17])),
     texts=[label('16 MB flash', [c[0] - 0.06, 0.07, c[2] + 0.03], 0.05), label('8 MB PSRAM', [c[0] + 0.06, 0.07, c[2] - 0.06], 1.05)],
     sfx=[sfx(0.0, 'pop', 0.14), sfx(0.9, 'pop', 0.14)])

# ===== 9. Lắp robot bánh xích QBK (T12 - T13) =====
s0, s1 = T(12), T(13)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'face': 'normal', 'track': [{'t': 0, 'explode': 1}, {'t': 0.3, 'explode': 1}, {'t': s1 - s0 - 0.4, 'explode': 0}]}],
     camera=cam(orb(0, [0, 0.75, 0], 5.6, 45, 22), orb(s1 - s0, [0, 0.5, 0], 4.8, 35, 13)),
     texts=[title('Robot QBK', 'Lắp thử', 0.1)],
     sfx=[sfx(0.3, 'whoosh', 0.2), sfx(s1 - s0 - 0.45, 'thud', 0.22)])

# ===== 10. hai động cơ qua mạch cầu H MX1508 (T13 - T14): vách z âm =====
s0, s1 = T(13), T(14)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'highlight': ['mx', 'motor']}],
     camera=cam(orb(0, [0, 0.45, -0.1], 4.5, -70, 15), orb(s1 - s0, [0, 0.45, -0.1], 4.5, -100, 13)),
     texts=[label('MX1508 – cầu H', mpos('mx', dy=0.12), 0.15), label('2 động cơ', mpos('motor2', dy=-0.12), 0.6)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 11. TFT 1,8" SPI làm khuôn mặt (T14 - T16) =====
s0, s1 = T(14), T(16)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'highlight': 'tft', 'track': [{'t': 0, 'face': 'normal'}, {'t': rel(15, s0), 'face': 'vui'}]}],
     camera=cam(orb(0, [0.3, 0.55, 0], 3.9, 22, 8), orb(s1 - s0, [0.3, 0.55, 0], 3.6, -14, 7)),
     texts=[label('TFT 1,8" – SPI', mpos('tft', dy=0.16), 0.15)],
     sfx=[sfx(0.0, 'pop', 0.14), sfx(rel(15, s0) - 0.1, 'chime', 0.12)])

# ===== 12. TOF050C + SHT31 qua I2C (T16 - T18) =====
s0, s1 = T(16), T(18)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'face': 'quet', 'highlight': ['tof', 'sht']}],
     camera=cam(orb(0, [0.35, 0.35, -0.05], 3.8, -26, 6), orb(s1 - s0, [0.35, 0.35, -0.05], 3.8, 14, 8)),
     texts=[label('TOF050C + SHT31 – I2C', mid(mpos('tof'), mpos('sht')), 0.15)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 13. Mic + loa I2S (T18 - T19): bên z dương =====
s0, s1 = T(18), T(19)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'highlight': ['mic', 'amp', 'spk']}],
     camera=cam(orb(0, [0, 0.55, 0], 4.6, 72, 18), orb(s1 - s0, [0, 0.55, 0], 4.6, 100, 16)),
     texts=[label('Mic + loa – I2S', mpos('mic', dy=0.1), 0.15)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 14. Nguồn 2 pin 18650 (T19 - T20) =====
s0, s1 = T(19), T(20)
EXB = 0.7
shot(s0, s1, objects=[{'type': 'qbkrobo', 'highlight': 'pin', 'track': [{'t': 0, 'explode': 0}, {'t': 0.6, 'explode': EXB}]}],
     camera=cam(orb(0, [0, 0.6, 0], 5.2, 40, 24), orb(s1 - s0, [0, 0.6, 0], 5.0, 56, 20)),
     texts=[label('2× 18650', mid(mpos('bat1', EXB), mpos('bat2', EXB), [-0.1, 0.4, 0]), 0.5)],
     sfx=[sfx(0.0, 'whoosh', 0.16)])

# ===== 15. Tính năng 1: tự hành (T20 - T22) =====
OB = [1.75, 0, 0]
s0, s1 = T(20), T(22)
D1 = s1 - s0; V = 0.45  # drive 0,45 = 0,54 m/s
x0 = 0.6 - 0.54 * D1     # tới x = 0,6 lúc hết shot
box = {'type': 'obstacle', 'kind': 'box', 'at': OB, 'size': [0.6, 0.6, 0.8], 'rot': [0, 90, 0]}
shot(s0, s1, set='floor', objects=[box,
                                   {'type': 'qbkrobo', 'face': 'normal', 'track': [{'t': 0, 'at': [x0, 0, 0], 'drive': V}, {'t': D1, 'at': [0.6, 0, 0], 'drive': V, 'ease': 'linear'}]},
                                   {'type': 'wave', 'from': [0, 0, 0], 'to': [0, 0, 0], 'rings': 3, 'r': 0.22, 'loop': 0.6, 'color': '#ff5a3c',
                                    'track': [{'t': 0, 'visible': 0, 'from': [x0 + 0.53, 0.15, 0], 'to': [1.33, 0.2, 0]}, {'t': rel(21, s0), 'visible': 1},
                                              {'t': D1, 'from': [1.13, 0.15, 0], 'to': [1.33, 0.2, 0], 'ease': 'linear'}]}],
     camera=cam(orb(0, [x0 + 0.9, 0.4, 0], 7.2, 38, 12), orb(D1, [1.25, 0.4, 0], 7.0, 48, 14)),
     texts=[title('Tự hành', 'Tính năng 1', 0.1), label('Cảm biến khoảng cách', [1.3, 0.45, 0], rel(21, s0) + 0.1)],
     sfx=[sfx(rel(21, s0), 'tap', 0.12), sfx(rel(21, s0) + 0.5, 'tap', 0.12), sfx(rel(21, s0) + 1.0, 'tap', 0.12)])

# ===== 16. gặp vật cản thì rẽ (T22 - T23) =====
s0, s1 = T(22), T(23)
D = s1 - s0
shot(s0, s1, set='floor', objects=[box,
                                   {'type': 'qbkrobo', 'highlight': 'esp', 'track': [
                                       {'t': 0, 'at': [0.6, 0, 0], 'rot': [0, 0, 0], 'drive': 0.25, 'turn': 0, 'face': 'ngacnhien'},
                                       {'t': 0.3, 'at': [0.66, 0, 0], 'drive': 0, 'turn': 0},
                                       {'t': 0.45, 'turn': -0.6, 'rot': [0, 0, 0]},
                                       {'t': 1.25, 'turn': -0.6, 'rot': [0, -90, 0], 'at': [0.66, 0, 0], 'face': 'ngacnhien'},
                                       {'t': 1.35, 'turn': 0, 'drive': 0.45, 'face': 'vui'},
                                       {'t': D, 'at': [0.66, 0, 0.42], 'drive': 0.45, 'ease': 'linear'}]}],
     camera=cam(orb(0, [1.05, 0.45, 0], 6.6, 48, 16), orb(D, [0.95, 0.45, 0.2], 6.4, 62, 18)),
     texts=[label('ESP32 ra lệnh rẽ', mpos('esp', at=(0.66, 0, 0), dy=0.12), 0.35, 1.4)],
     sfx=[sfx(0.2, 'thud', 0.14), sfx(0.45, 'whoosh', 0.12)])

# ===== 17. Tính năng 2: điều khiển bằng điện thoại (T23 - T24) =====
PH = [-0.38, 0, 1.0]; RB = [0.22, 0, -1.0]
s0, s1 = T(23), T(24)
shot(s0, s1, set='floor', objects=[{'type': 'qbkrobo', 'at': RB, 'rot': [0, -70, 0], 'face': 'vui'},
                                   {'type': 'phone', 'at': PH, 'rot': [-6, 8, 0], 'screen': 'web'}],
     camera=cam(orb(0, [0.0, 0.6, 0], 6.2, 82, 10), orb(s1 - s0, [-0.05, 0.6, 0], 5.8, 92, 9)),
     texts=[title('Điện thoại', 'Tính năng 2', 0.1)],
     sfx=[sfx(0.0, 'whoosh', 0.16)])

# ===== 18. ESP32 tự chạy trang web qua WiFi (T24 - T25) =====
s0, s1 = T(24), T(25)
robo_esp = mpos('esp', at=RB)
shot(s0, s1, set='floor', objects=[{'type': 'qbkrobo', 'at': RB, 'rot': [0, -70, 0], 'face': 'vui', 'highlight': 'esp'},
                                   {'type': 'phone', 'at': PH, 'rot': [-6, 8, 0], 'screen': 'web'},
                                   {'type': 'wave', 'from': robo_esp, 'to': [PH[0], 0.85, PH[2]], 'loop': 1.0, 'rings': 4, 'r': 0.22, 'color': '#38e1ff'}],
     camera=cam(orb(0, [-0.05, 0.65, -0.1], 5.8, 96, 14), orb(s1 - s0, [-0.05, 0.65, -0.1], 5.8, 86, 12)),
     texts=[label('Web server · WiFi', mpos('esp', at=RB, dy=0.16), 0.15)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 19. mở trình duyệt là lái được (T25 - T26) =====
s0, s1 = T(25), T(26)
D = s1 - s0
shot(s0, s1, set='floor', objects=[{'type': 'phone', 'at': [0.0, 0, 0], 'rot': [-6, -6, 0], 'screen': 'web',
                                    'track': [{'t': 0, 'press': 'none'}, {'t': 0.3, 'press': 'up'}]},
                                   {'type': 'qbkrobo', 'rot': [0, 0, 0], 'face': 'vui', 'track': [{'t': 0, 'at': [-0.95, 0, -1.9], 'drive': 0}, {'t': 0.35, 'at': [-0.95, 0, -1.9], 'drive': 0.45}, {'t': D, 'at': [-0.95 + 0.54 * (D - 0.35), 0, -1.9], 'drive': 0.45, 'ease': 'linear'}]},
                                   {'type': 'packet', 'from': [0.0, 0.85, 0.05], 'to': [-0.75, 0.95, -1.9], 'loop': 0.7, 'count': 5, 'size': 0.07, 'arc': 0.15, 'color': '#ffd24a',
                                    'track': [{'t': 0, 'visible': 0}, {'t': 0.3, 'visible': 1}]}],
     fov=32, camera=cam((0, [-0.1, 1.4, 4.1], [-0.4, 0.62, -0.7]), (D, [0.0, 1.5, 4.3], [-0.4, 0.6, -0.9])),
     texts=[label('Trình duyệt', [0.0, 1.06, 0.03], 0.1)],
     sfx=[sfx(0.3, 'tap', 0.2)])

# ===== 20. Tính năng 3: drone (T26 - T27) =====
s0, s1 = T(26), T(27)
D = s1 - s0
shot(s0, s1, set='floor', objects=[{'type': 'drone', 'at': [0, 0, 0], 'track': [{'t': 0, 'spin': 0.1, 'lift': 0}, {'t': D, 'spin': 1, 'lift': 0.08}]}],
     camera=cam(orb(0, [0, 0.2, 0], 4.4, 30, 10), orb(D, [0, 0.3, 0], 4.6, 40, 14)),
     texts=[title('Drone', 'Tính năng 3', 0.1)],
     sfx=[sfx(0.1, 'wind', 0.12, dur=1.8)])

# ===== 21. ESP-Drone mã nguồn mở của Espressif (T27 - T29) =====
s0, s1 = T(27), T(29)
D = s1 - s0
shot(s0, s1, set='floor', objects=[{'type': 'drone', 'at': [0, 0, 0], 'spin': 1, 'bob': 0.03, 'track': [{'t': 0, 'lift': 0.08, 'tilt': [0, 0]}, {'t': D, 'lift': 1.0, 'tilt': [5, -3]}]}],
     camera=cam(orb(0, [0, 0.4, 0], 4.6, 40, 12), orb(D, [0, 1.0, 0], 5.0, 55, 6)),
     texts=[label('Espressif', [0, 0.6, 0], 0.2, rel(28, s0) - 0.1), label('ESP-Drone · mã nguồn mở', [0, 1.45, 0], rel(28, s0) - 0.1, hot=True)],
     sfx=[sfx(0, 'wind', 0.1, dur=D), sfx(rel(28, s0) - 0.25, 'pop', 0.14)])

# ===== 22. bay bằng app điện thoại qua WiFi (T29 - T30) =====
s0, s1 = T(29), T(30)
D = s1 - s0
DR = [-0.1, 1.3, -2.0]
shot(s0, s1, set='floor', objects=[{'type': 'phone', 'at': [-0.15, 0, 0], 'rot': [-6, 6, 0], 'screen': 'drone', 'track': [{'t': 0, 'alt': 1.0}, {'t': D, 'alt': 1.3}]},
                                   {'type': 'drone', 'at': [DR[0], 0, DR[2]], 'spin': 1, 'bob': 0.04, 'track': [{'t': 0, 'lift': 1.1, 'tilt': [6, 0]}, {'t': D, 'lift': 1.4, 'tilt': [-4, 5]}]},
                                   {'type': 'wave', 'from': [-0.15, 0.95, 0.05], 'to': [DR[0], 1.35, DR[2]], 'loop': 0.9, 'rings': 4, 'r': 0.2, 'color': '#38e1ff'}],
     fov=32, camera=cam((0, [0.1, 1.1, 3.1], [-0.1, 0.95, -0.7]), (D, [-0.1, 1.05, 3.0], [-0.1, 1.05, -0.8])),
     texts=[label('App · WiFi', [-0.15, 1.08, 0.03], 0.15)],
     sfx=[sfx(0, 'wind', 0.09, dur=D)])

# ===== 23. Tính năng 4: nhà thông minh (T30 - T31) =====
s0, s1 = T(30), T(31)
D = s1 - s0
shot(s0, s1, time='dusk', set='floor', objects=[{'type': 'house', 'at': [0, 0, 0], 'light': 0, 'temp': 26.5}],
     camera=cam(orb(0, [0, 0.8, 0], 10.5, 76, 16), orb(D, [0, 0.75, 0], 9.0, 84, 12)),
     texts=[title('Nhà thông minh', 'Tính năng 4', 0.1)],
     sfx=[sfx(0.0, 'whoosh', 0.16)])

# ===== 24. ESPHome, bật tắt đèn qua rơ-le (T31 - T33) =====
s0, s1 = T(31), T(33)
D = s1 - s0
on1 = rel(32, s0)
ESP_H = [-0.5, 0.5, 1.4]; RL = [0.45, 0.5, 1.4]
shot(s0, s1, time='dusk', set='floor', objects=[{'type': 'house', 'at': [0, 0, 0], 'temp': 26.5, 'track': [{'t': 0, 'light': 0}, {'t': on1 - 0.05, 'light': 0}, {'t': on1 + 0.1, 'light': 1}, {'t': on1 + 0.6, 'light': 1}, {'t': on1 + 0.7, 'light': 0}, {'t': on1 + 1.05, 'light': 0}, {'t': on1 + 1.15, 'light': 1}]},
                                                {'type': 'box', 'size': [2.0, 0.5, 0.6], 'material': 'wood', 'at': [0, 0, 1.4]},
                                                {'type': 'esp32board', 'at': ESP_H, 'scale': 0.8, 'rot': [0, 0, 0]},
                                                {'type': 'relay', 'at': RL, 'scale': 1.6, 'track': [{'t': 0, 'on': 0}, {'t': on1, 'on': 1}, {'t': on1 + 0.65, 'on': 0}, {'t': on1 + 1.1, 'on': 1}]},
                                                {'type': 'packet', 'from': [ESP_H[0] + 0.2, 0.58, ESP_H[2]], 'to': [RL[0], 0.62, RL[2]], 'loop': 0.6, 'count': 3, 'size': 0.06, 'arc': 0.3,
                                                 'track': [{'t': 0, 'visible': 0}, {'t': on1 - 0.5, 'visible': 1}]}],
     camera=cam(orb(0, [0, 0.75, 0.7], 6.6, 86, 9), orb(D, [0, 0.75, 0.7], 6.2, 94, 8)),
     texts=[label('ESPHome', [ESP_H[0], 0.62, ESP_H[2]], 0.1), label('Rơ-le', [RL[0], 0.75, RL[2]], on1 - 0.15)],
     sfx=[sfx(on1 - 0.02, 'tap', 0.22), sfx(on1 + 0.63, 'tap', 0.2), sfx(on1 + 1.08, 'tap', 0.2)])

# ===== 25. gửi nhiệt độ về Home Assistant (T33 - T34) =====
s0, s1 = T(33), T(34)
D = s1 - s0
PH2 = [0.15, 0, 1.7]
TH = [1.0, 0.8, -0.68]  # màn nhiệt độ trên tường (house at 0)
shot(s0, s1, time='dusk', set='floor', objects=[{'type': 'house', 'at': [0, 0, 0], 'light': 1, 'temp': 26.5},
                                                {'type': 'phone', 'at': PH2, 'rot': [-6, -10, 0], 'screen': 'ha', 'light': 1, 'temp': 26.5},
                                                {'type': 'packet', 'from': TH, 'to': [PH2[0], 0.9, PH2[2]], 'loop': 0.9, 'count': 4, 'size': 0.08, 'arc': 0.25, 'color': '#ff7a4a'}],
     camera=cam(orb(0, [0.35, 0.8, 0.6], 6.4, 96, 10), orb(D, [0.4, 0.8, 0.7], 6.0, 88, 9)),
     texts=[label('Nhiệt độ', [TH[0], TH[1] + 0.2, TH[2]], 0.05, 0.75), label('Home Assistant', [PH2[0], 1.12, PH2[2]], 0.6, hot=True)],
     sfx=[sfx(0.55, 'chime', 0.1)])

# ===== 26. Tính năng 5: camera (T34 - T35) =====
s0, s1 = T(34), T(35)
D = s1 - s0
shot(s0, s1, objects=[{'type': 'qbkrobo', 'face': 'quet', 'highlight': 'cam'}],
     camera=cam(orb(0, [0.3, 0.6, 0], 4.6, 28, 12), orb(D, [0.3, 0.65, 0], 4.2, 12, 10)),
     texts=[title('Camera', 'Tính năng 5', 0.1)],
     sfx=[sfx(0.0, 'whoosh', 0.16)])

# ===== 27. cổng camera DVP (T35 - T36) =====
s0, s1 = T(35), T(36)
D = s1 - s0
shot(s0, s1, objects=[{'type': 'qbkrobo', 'face': 'quet', 'highlight': 'cam'}],
     fov=28, camera=cam((0, [2.0, 1.25, -0.7], [0.45, 0.82, 0]), (D, [1.9, 1.2, 0.4], [0.45, 0.82, 0])),
     texts=[label('Cổng camera DVP', mpos('cam', dy=0.08), 0.15)],
     sfx=[sfx(0.0, 'pop', 0.14)])

# ===== 28. lệnh vector -> nhận diện khuôn mặt (T36 - T38) =====
s0, s1 = T(36), T(38)
D = s1 - s0
k = rel(37, s0)
RBF = (-0.4, 0, 0.35)
shot(s0, s1, objects=[{'type': 'qbkrobo', 'at': list(RBF), 'rot': [0, 50, 0], 'face': 'quet', 'highlight': 'cam',
                       'track': [{'t': 0, 'face': 'quet'}, {'t': k + 0.5, 'face': 'vui'}]},
                      {'type': 'facebox', 'at': [0.45, 0, -0.9], 'scale': 1.2, 'rot': [0, -20, 0], 'track': [{'t': 0, 'detect': 0, 'scan': 0, 'points': 0}, {'t': k - 0.3, 'detect': 0, 'scan': 1}, {'t': k + 0.3, 'detect': 1, 'points': 1}]}],
     camera=cam(orb(0, [-0.1, 0.75, 0.0], 7.4, 104, 12), orb(D, [-0.05, 0.8, -0.1], 7.0, 92, 10)),
     texts=[label('Lệnh vector', mpos('esp', at=RBF, dy=0.12), 0.1, k), label('Nhận diện khuôn mặt', [0.45, 1.4, -0.8], k + 0.2, hot=True)],
     sfx=[sfx(k + 0.25, 'chime', 0.12)])

# ===== 29. Cuối cùng: ESP-NOW (T38 - T39) =====
BOARDS = [[-0.2, 0.0, -0.55], [0.22, 0.0, 0.0], [-0.2, 0.0, 0.55]]
def boards(rgb=None):
    return [{'type': 'esp32board', 'at': b, 'rot': [0, 0, 0], 'scale': 0.6, **({'rgb': rgb} if rgb else {})} for b in BOARDS]
s0, s1 = T(38), T(39)
D = s1 - s0
shot(s0, s1, set='desk', objects=boards('#5b7cff'),
     camera=cam(orb(0, [0, 0, 0.12], 4.2, 80, 52), orb(D, [0, 0, 0.1], 3.9, 95, 56)),
     texts=[title('ESP-NOW', 'Tính năng 6', 0.1)],
     sfx=[sfx(0.0, 'whoosh', 0.16)])

# ===== 30. các bo nhắn thẳng cho nhau (T39 - T40) =====
s0, s1 = T(39), T(40)
D = s1 - s0
P = [[b[0], 0.08, b[2]] for b in BOARDS]
pk = lambda a, b, ph, col: {'type': 'packet', 'from': P[a], 'to': P[b], 'loop': 1.2, 'count': 6, 'size': 0.07, 'arc': 0.3, 'color': col,
                            'track': [{'t': 0, 'visible': 0}, {'t': ph, 'visible': 1}]}
shot(s0, s1, set='desk', objects=boards('#39d98a') + [pk(0, 1, 0.0, '#ffd24a'), pk(1, 2, 0.4, '#38e1ff'), pk(2, 0, 0.8, '#ff7a4a')],
     camera=cam(orb(0, [0, 0, 0.25], 3.9, 95, 56), orb(D, [0, 0, 0.25], 3.7, 100, 50)),
     texts=[label('Nhắn thẳng', [0.26, 0.12, 0.0], 0.4)],
     sfx=[sfx(0.1, 'pop', 0.12), sfx(0.5, 'pop', 0.12), sfx(0.9, 'pop', 0.12)])

# ===== 31. không cần router (T40 - T41) =====
s0, s1 = T(40), T(41)
D = s1 - s0
shot(s0, s1, set='desk', objects=boards('#39d98a')[1:] + [pk(1, 2, 0.0, '#ffd24a'), pk(2, 1, 0.6, '#38e1ff'),
                                                     {'type': 'router', 'at': [0.05, 0, -1.25], 'scale': 0.55, 'track': [{'t': 0, 'cross': 0}, {'t': 0.25, 'cross': 0}, {'t': 0.75, 'cross': 1}]}],
     camera=cam(orb(0, [0, 0.35, -0.35], 4.9, 92, 36), orb(D, [0, 0.37, -0.4], 4.6, 88, 32)),
     texts=[label('Không cần router', [0.05, 0.95, -1.25], 0.35, hot=True)],
     sfx=[sfx(0.3, 'crack', 0.14)])

# ===== 32. Kết: bạn muốn xem lắp con nào trước? (T41 - END) =====
s0 = T(41)
D = END - s0
wig = [{'t': 0, 'rot': [0, 0, 0], 'face': 'vui', 'turn': 0}] + [{'t': 0.35 + 0.35 * i, 'rot': [0, 18 if i % 2 == 0 else -18, 0], 'turn': 0.8 if i % 2 == 0 else -0.8} for i in range(5)] + \
      [{'t': 2.15, 'rot': [0, 0, 0], 'turn': 0, 'face': 'yeu'}]
shot(s0, END, objects=[{'type': 'qbkrobo', 'at': [0, 0, 0], 'track': wig},
                       {'type': 'drone', 'at': [-1.6, 0, -0.35], 'spin': 1, 'lift': 1.05, 'bob': 0.05},
                       {'type': 'house', 'at': [-3.4, 0, 0.5], 'rot': [0, 90, 0], 'light': 1, 'scale': 0.8}],
     camera=cam(orb(0, [-0.5, 0.85, -0.15], 7.4, 8, 7), orb(D, [-0.5, 0.9, -0.2], 7.8, 16, 9)),
     texts=[title('Lắp con nào trước?', 'Bình luận cho mình nhé', 0.1)],
     sfx=[sfx(0.1, 'chime', 0.12), sfx(rel(42, s0) - 0.15, 'pop', 0.12)])

scene = {'fps': 30, 'layout': 'full', 'duration': END, 'narration': {'path': 'audio/narration.wav', 'lead': LEAD},
         'captions': {'path': 'captions-audio.json', 'lead': LEAD}, 'sets': sets, 'shots': shots}
json.dump(scene, open('scene3d.json', 'w'), ensure_ascii=False, indent=1)
print(len(shots), 'shots', END, 's')
