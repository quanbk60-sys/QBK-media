"""Kẻ lưới tọa độ lên ảnh mẫu để đọc vị trí khớp, đường viền, bố cục.
Cách dùng: python3 -I luoi.py ANH.webp RA.png [--buoc 50] [--vung x0,y0,x1,y1] [--rong 1000]
  --vung: chỉ cắt một vùng (tọa độ theo ảnh gốc) để soi chi tiết.
  Nhãn trên lưới luôn là tọa độ ảnh gốc, nên đọc được số đo thật."""
import argparse
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('anh'); ap.add_argument('ra')
ap.add_argument('--buoc', type=int, default=100)
ap.add_argument('--vung', default=None)
ap.add_argument('--rong', type=int, default=1000)
a = ap.parse_args()

im = Image.open(a.anh).convert('RGB')
x0, y0, x1, y1 = (0, 0, im.width, im.height)
if a.vung:
    x0, y0, x1, y1 = [int(v) for v in a.vung.split(',')]
im = im.crop((x0, y0, x1, y1))
k = a.rong / im.width
im = im.resize((a.rong, round(im.height * k)), Image.LANCZOS)
d = ImageDraw.Draw(im)
s = a.buoc
gx = (x0 // s + 1) * s if x0 % s else x0
while gx < x1:
    X = (gx - x0) * k
    d.line([(X, 0), (X, im.height)], fill=(255, 0, 90) if gx % (s * 5) == 0 else (0, 150, 255), width=1)
    d.text((X + 2, 2), str(gx), fill=(200, 0, 60))
    gx += s
gy = (y0 // s + 1) * s if y0 % s else y0
while gy < y1:
    Y = (gy - y0) * k
    d.line([(0, Y), (im.width, Y)], fill=(255, 0, 90) if gy % (s * 5) == 0 else (0, 150, 255), width=1)
    d.text((2, Y + 2), str(gy), fill=(200, 0, 60))
    gy += s
im.save(a.ra)
print(a.ra, im.size)
