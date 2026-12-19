"""Học bảng màu và chất liệu từ ảnh mẫu.
Cách dùng: python3 -I hoc_hinh.py ANH RA.json [--diem ten:x,y ...] [--vung ten:x0,y0,x1,y1 ...] [--o 9]
  Toàn ảnh: k-means 10 màu, màu giấy (góc trên sáng nhất), màu mực (1% điểm tối nhất).
  --diem: lấy màu trung vị quanh một điểm (ô vuông --o px), ví dụ da:800,900.
  --vung: k-means 4 màu trong một vùng, ví dụ khoi_da:600,800,1000,1400 để thấy sáng, trung gian, tối.
Ghi kèm ảnh ô màu RA.png để mở xem."""
import argparse, json
import numpy as np
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('anh'); ap.add_argument('ra')
ap.add_argument('--diem', nargs='*', default=[])
ap.add_argument('--vung', nargs='*', default=[])
ap.add_argument('--o', type=int, default=9)
a = ap.parse_args()

im = np.asarray(Image.open(a.anh).convert('RGB')).astype(np.float32)
H, W, _ = im.shape
hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(v)) for v in c)

def kmeans(px, k, it=25, seed=1):
    rng = np.random.default_rng(seed)
    if len(px) > 60000: px = px[rng.choice(len(px), 60000, replace=False)]
    c = px[rng.choice(len(px), k, replace=False)]
    for _ in range(it):
        lab = ((px[:, None, :] - c[None]) ** 2).sum(-1).argmin(1)
        c = np.array([px[lab == i].mean(0) if (lab == i).any() else c[i] for i in range(k)])
    n = np.bincount(lab, minlength=k) / len(lab)
    order = np.argsort(-n)
    return [{'mau': hexc(c[i]), 'ti_le': round(float(n[i]), 3)} for i in order]

px = im.reshape(-1, 3)
lum = px @ np.array([0.299, 0.587, 0.114])
top = im[: H // 8].reshape(-1, 3)
out = {
    'anh': a.anh, 'kich_thuoc': [W, H],
    'giay': hexc(np.median(top[(top @ np.array([0.299, 0.587, 0.114])) > np.percentile(top @ np.array([0.299, 0.587, 0.114]), 50)], 0)),
    'muc': hexc(np.median(px[lum < np.percentile(lum, 1)], 0)),
    'do_sang_tb': round(float(lum.mean() / 255), 3),
    'do_ruc_tb': round(float(((px.max(1) - px.min(1)) / 255).mean()), 3),
    'bang_mau': kmeans(px, 10), 'diem': {}, 'vung': {},
}
r = a.o // 2
for d in a.diem:
    ten, xy = d.split(':'); x, y = [int(v) for v in xy.split(',')]
    out['diem'][ten] = hexc(np.median(im[max(0, y - r): y + r + 1, max(0, x - r): x + r + 1].reshape(-1, 3), 0))
for v in a.vung:
    ten, b = v.split(':'); x0, y0, x1, y1 = [int(t) for t in b.split(',')]
    out['vung'][ten] = kmeans(im[y0:y1, x0:x1].reshape(-1, 3), 4)

json.dump(out, open(a.ra, 'w'), ensure_ascii=False, indent=1)
# ô màu để xem
items = [('giay', out['giay']), ('muc', out['muc'])] + [(f'k{i}', m['mau']) for i, m in enumerate(out['bang_mau'])] \
    + list(out['diem'].items()) + [(f'{t}{i}', m['mau']) for t, ms in out['vung'].items() for i, m in enumerate(ms)]
cols = 6; sw = 170
img = Image.new('RGB', (cols * sw, ((len(items) + cols - 1) // cols) * 110), 'white')
dr = ImageDraw.Draw(img)
for i, (t, c) in enumerate(items):
    x, y = (i % cols) * sw, (i // cols) * 110
    dr.rectangle([x + 5, y + 5, x + sw - 5, y + 80], fill=c)
    dr.text((x + 8, y + 84), f'{t} {c}', fill='black')
img.save(a.ra.replace('.json', '.png'))
print(json.dumps(out, ensure_ascii=False)[:3000])
