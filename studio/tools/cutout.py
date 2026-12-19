# White -> alpha (colour-to-alpha), trim, optional flood-fill tints. Usage: cutout.py SRC DST [x,y,r,g,b ...]
# Nền đen (ảnh sản phẩm chụp trên nền đen): cutout.py SRC DST --dark [--holes]
#   Xóa vùng gần đen nối với mép ảnh (và với --holes: cả lỗ đen kín lớn bên trong, ví dụ lỗ camera của ốp),
#   viền mềm 2-3px, giữ nguyên màu sản phẩm (không colour-to-alpha nên màu nhạt không bị trong suốt).
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, dst, *fills = args
dark, holes = '--dark' in sys.argv, '--holes' in sys.argv

def dark_cutout(im):
    from collections import deque
    a = np.asarray(im).astype(np.float32)
    mx = a.max(axis=2)
    H, W = mx.shape
    core = mx < 28                     # gần đen chắc chắn là nền
    lab = np.zeros((H, W), np.int32); sizes = [0]; touch = [False]; n = 0
    for y0 in range(H):                # gán nhãn vùng liên thông (BFS, 4 hướng)
        row = core[y0]
        for x0 in np.nonzero(row & (lab[y0] == 0))[0]:
            if lab[y0, x0]: continue
            n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; cnt = 0; t = False
            while q:
                y, x = q.popleft(); cnt += 1
                if y in (0, H - 1) or x in (0, W - 1): t = True
                for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= yy < H and 0 <= xx < W and core[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n; q.append((yy, xx))
            sizes.append(cnt); touch.append(t)
    keep = np.array([False] + [touch[i] or (holes and sizes[i] > H * W * 0.002) for i in range(1, n + 1)])
    bg = keep[lab]
    # dải viền: nới vùng nền 3px, trong dải alpha theo độ sáng (đen -> trong suốt)
    m = Image.fromarray((bg * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
    band = (np.asarray(m) > 0) & ~bg
    alpha = np.ones((H, W), np.float32); alpha[bg] = 0
    ab = np.clip((mx - 28) / 70.0, 0, 1)
    alpha[band] = ab[band]
    # khử viền đen: chia lại cho alpha (nền đen = premultiplied)
    rgb = a / 255.0
    safe = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.where(band[..., None], np.clip(rgb / safe, 0, 1), rgb)
    al = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    out = Image.fromarray((rgb * 255).astype(np.uint8), 'RGB'); out.putalpha(al)
    return out

im = Image.open(src).convert('RGB')
if dark:
    img = dark_cutout(im)
else:
    for f in fills:
        x, y, r, g, b = map(int, f.split(','))
        ImageDraw.floodfill(im, (x, y), (r, g, b), thresh=40)
    a = np.asarray(im).astype(np.float32) / 255.0
    # normalise paper: treat >= 0.94 as white
    alpha = np.clip((1.0 - a.min(axis=2) - 0.04) / 0.96, 0, 1)
    alpha = np.maximum(alpha, np.clip((1.0 - a).max(axis=2) * 1.0 - 0.04, 0, 1))
    alpha[alpha < 0.05] = 0
    safe = np.maximum(alpha, 1e-4)[..., None]
    rgb = np.clip((a - (1 - safe)) / safe, 0, 1)
    out = np.dstack([rgb, alpha]) * 255
    img = Image.fromarray(out.astype(np.uint8), 'RGBA')
bbox = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
pad = 24
bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(img.width, bbox[2]+pad), min(img.height, bbox[3]+pad))
img = img.crop(bbox)
img.save(dst)
print(dst, img.size)
