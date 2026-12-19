#!/usr/bin/env python3
"""Họa sĩ vẽ theo mẫu: nhìn một ảnh mẫu rồi vẽ lại bằng nét cọ trên Bảng vẽ QBK, như họa sĩ thật.

python3 studio/tools/ve_theo_mau.py MAU.jpg RA.json [--style mau-nuoc|son-dau|thuy-mac] [--detail 1.0] [--seed 1]
Sau đó: cd studio/engine && node bangve/ve.mjs RA.json --out ve.png --stages buoc/ --timelapse ve.mp4 --secs 40

Cách vẽ (giống người): ảnh mẫu được cắt về khổ 9:16 1080x1920 rồi
  1. Phác nét: nét chì mảnh theo các đường bao chính (Canny trên ảnh đã làm mờ).
  2. Mảng màu lớn: nheo mắt nhìn, chỉ còn vài khối lớn (8 màu theo sắc), tô phẳng, khối lớn trước, rồi đi lại nét phác, tô phẳng mỗi mảng một màu, mảng lớn trước.
  3. Khối sáng tối: cọ vừa, chỉ dùng khay 24 màu của mẫu, chỉ tô chỗ còn khác mẫu nhiều.
  4. Chi tiết: cọ nhỏ rồi rất nhỏ, tập trung ở chỗ nhiều chi tiết như mặt, tay, lá.
  5. Viền mực, nét sáng: nét mực theo các đường tối mảnh của mẫu, rồi vệt sáng mảnh (mưa, ánh nước).
Mỗi nét cọ đi dọc theo hướng vân màu (vuông góc với gradient), dừng khi màu nét không còn hợp với mẫu.
Đây là kỹ thuật vẽ nhiều lớp từ thô đến mịn (Hertzmann 1998), mỗi nét đều có trong file nên phát lại được thành timelapse.
Cần: pip install opencv-python-headless numpy
"""
import argparse, json, math, random
import cv2
import numpy as np

W, H = 1080, 1920
STYLES = {  # paper, cách tô mảng lớn, độ đậm nét cọ, màu và độ đậm viền mực
    'mau-nuoc': dict(paper={'color': '#EFE9DC', 'grain': 0.5, 'fiber': 0.2, 'vignette': 0.08}, alpha=0.86, ink=0.6),
    'son-dau':  dict(paper={'color': '#E9E2D2', 'grain': 0.4, 'fiber': 0, 'vignette': 0.1}, alpha=0.97, ink=0.25),
    'thuy-mac': dict(paper='giay-do', alpha=0.8, ink=0.85, gray=True),
}


def load(path):
    im = cv2.imread(path, cv2.IMREAD_COLOR)
    if im is None:  # webp hoặc định dạng OpenCV không đọc được: thử Pillow
        from PIL import Image
        im = cv2.cvtColor(np.array(Image.open(path).convert('RGB')), cv2.COLOR_RGB2BGR)
    h, w = im.shape[:2]
    s = max(W / w, H / h)  # phủ kín khung rồi cắt giữa
    im = cv2.resize(im, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
    y0, x0 = (im.shape[0] - H) // 2, (im.shape[1] - W) // 2
    return cv2.cvtColor(im[y0:y0 + H, x0:x0 + W], cv2.COLOR_BGR2RGB)


hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(v)) for v in c)
to_lab = lambda rgb: cv2.cvtColor(rgb.astype(np.float32) / 255.0, cv2.COLOR_RGB2LAB)


def sketch_lines(ref, n_max=160):
    g = cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY)
    small = cv2.GaussianBlur(cv2.resize(g, (W // 2, H // 2), interpolation=cv2.INTER_AREA), (0, 0), 2.2)
    med = float(np.median(small))
    e = cv2.Canny(small, int(max(10, 0.5 * med)), int(min(255, 1.1 * med)))
    cs, _ = cv2.findContours(e, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    cs = sorted((c for c in cs if cv2.arcLength(c, False) > 90), key=lambda c: -cv2.arcLength(c, False))[:n_max]
    out = []
    for c in cs:
        p = cv2.approxPolyDP(c, 1.5, False)[:, 0, :].astype(float) * 2
        if len(p) >= 2:
            out.append({'t': 'line', 'w': 2, 'c': '#6B6258', 'a': 0.22, 'jit': 1.2, 'p': [[round(x), round(y)] for x, y in p]})
    return out


def paint_layer(ref, canvas, R, thresh, max_len, rnd, st, kind, cap=None, mask=None, palette=None):
    """Một lớp cọ bán kính R. canvas (float RGB) được cập nhật để lớp sau biết chỗ nào còn thiếu.
    palette: bảng màu giới hạn (RGB, Lab). Có thì mỗi nét lấy màu gần nhất trong bảng, như họa sĩ chỉ pha vài màu trên khay."""
    blur = cv2.GaussianBlur(ref.astype(np.float32), (0, 0), max(1.0, R * 0.5))
    lum = cv2.cvtColor(blur.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    gx, gy = cv2.Sobel(lum, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(lum, cv2.CV_32F, 0, 1, ksize=3)
    lab_ref = to_lab(blur)
    diff = np.linalg.norm(to_lab(canvas) - lab_ref, axis=2)
    cells = []
    for y in range(0, H, R):
        for x in range(0, W, R):
            d = diff[y:y + R, x:x + R]
            m = float(d.mean()) if mask is None else float(d.mean()) * (0.35 + float(mask[y:y + R, x:x + R].mean()))
            if m > thresh:
                iy, ix = np.unravel_index(int(np.argmax(d)), d.shape)
                cells.append((m, x + ix, y + iy))
    if cap and len(cells) > cap:  # giữ những chỗ sai nhiều nhất
        cells = sorted(cells, key=lambda c: -c[0])[:cap]
    rnd.shuffle(cells)
    strokes = []
    for _, x0, y0 in cells:
        col = blur[y0, x0]
        if palette is not None:
            col = palette[0][int(np.argmin(np.linalg.norm(palette[1] - lab_ref[y0, x0], axis=1)))]
        pts, x, y, dx, dy = [(x0, y0)], float(x0), float(y0), 0.0, 0.0
        for i in range(max_len):
            ix, iy = int(min(W - 1, max(0, x))), int(min(H - 1, max(0, y)))
            if i > 1 and np.linalg.norm(lab_ref[iy, ix] - to_lab(np.array([[canvas[iy, ix]]]))[0, 0]) < np.linalg.norm(lab_ref[iy, ix] - to_lab(np.array([[col]]))[0, 0]):
                break
            gxv, gyv = gx[iy, ix], gy[iy, ix]
            if math.hypot(gxv, gyv) < 1.0:
                if i > 0:
                    break
                gxv, gyv = 1.0, 0.0  # vùng phẳng: nét ngang
            ndx, ndy = -gyv, gxv
            if dx * ndx + dy * ndy < 0:
                ndx, ndy = -ndx, -ndy
            if i:  # nét cong mượt: giữ quán tính hướng cũ
                ndx, ndy = 0.55 * ndx / math.hypot(ndx, ndy) + 0.45 * dx, 0.55 * ndy / math.hypot(ndx, ndy) + 0.45 * dy
            n = math.hypot(ndx, ndy) or 1.0
            dx, dy = ndx / n, ndy / n
            x, y = x + R * dx, y + R * dy
            if not (0 <= x < W and 0 <= y < H):
                break
            pts.append((x, y))
        arr = np.array([[round(p[0]), round(p[1])] for p in pts], np.int32)
        cv2.polylines(canvas, [arr], False, tuple(float(v) for v in col), thickness=max(1, int(2 * R)), lineType=cv2.LINE_AA)
        if len(pts) == 1:
            cv2.circle(canvas, (int(x0), int(y0)), max(1, R), tuple(float(v) for v in col), -1, cv2.LINE_AA)
        s = {'t': kind, 'w': round(2 * R * (1.25 if kind == 'wash' else 1.0), 1), 'c': hexc(col), 'a': st['alpha'],
             'p': [[round(p[0]), round(p[1])] for p in pts]}
        if kind == 'brush':  # cọ nhỏ gần như không để vệt lông, đỡ rối mắt
            s.update(taper=False, dry=0.05 if R > 4 else 0, rough=0.08, vary=0.12 if R > 4 else 0.05)
        else:
            s.update(soft=0.1, core=0.7, rough=0.15)
        strokes.append(s)
    return strokes


def make_palette(ref, k, seed=1):
    """Bảng màu k màu của mẫu (k-means trên ảnh đã làm mờ), trả về (RGB, Lab)."""
    small = cv2.GaussianBlur(cv2.resize(ref, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 1.5)
    lab = to_lab(small).reshape(-1, 3).astype(np.float32)
    cv2.setRNGSeed(seed)
    _, lbl, cen = cv2.kmeans(lab, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.2), 3, cv2.KMEANS_PP_CENTERS)
    rgb = np.clip(cv2.cvtColor(cen.reshape(1, -1, 3), cv2.COLOR_LAB2RGB).reshape(-1, 3) * 255, 0, 255)
    return rgb, cen, lbl.reshape(H // 4, W // 4)


def block_in(ref, canvas, k, st, seed=1, scale=8, min_area=60):
    """Bước mảng màu lớn: nheo mắt nhìn mẫu ở khổ rất nhỏ (1/scale) để chỉ còn vài khối lớn
    (trời, tán cây, thân cây, ruộng, áo, váy, bùn), gộp còn k màu, rồi tô phẳng từng khối:
    khối lớn trước, khối nhỏ đè lên sau. Mỗi khối nới mép vài điểm ảnh để gối lên khối bên cạnh, không hở giấy."""
    sw, sh = W // scale, H // scale
    small = cv2.resize(ref, (sw, sh), interpolation=cv2.INTER_AREA)
    small = cv2.pyrMeanShiftFiltering(cv2.GaussianBlur(small, (0, 0), 1.0), 6, 24)
    lab = to_lab(small).reshape(-1, 3).astype(np.float32)
    CH = np.array([1.0, 2.5, 2.5], np.float32)  # sắc màu (a, b) nặng hơn độ sáng: áo tím không bị gộp với đất nâu
    cv2.setRNGSeed(seed)
    _, lbl, cen = cv2.kmeans(lab * CH, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.2), 5, cv2.KMEANS_PP_CENTERS)
    lbl = lbl.ravel()
    cen = np.array([lab[lbl == i].mean(axis=0) if np.any(lbl == i) else cen[i] / CH for i in range(k)], np.float32)
    rgb = np.clip(cv2.cvtColor(cen.reshape(1, -1, 3), cv2.COLOR_LAB2RGB).reshape(-1, 3) * 255, 0, 255)
    labels = lbl.reshape(sh, sw).astype(np.uint8)
    for _ in range(2):
        labels = cv2.medianBlur(labels, 5)
    comps = []
    for li in range(k):
        n, cc, stats, _ = cv2.connectedComponentsWithStats((labels == li).astype(np.uint8), connectivity=8)
        comps += [(int(stats[ci, cv2.CC_STAT_AREA]), li, (cc == ci).astype(np.float32)) for ci in range(1, n) if stats[ci, cv2.CC_STAT_AREA] >= min_area]
    comps.sort(key=lambda c: -c[0])
    grow = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))
    out = []
    for i, (_, li, m) in enumerate(comps):
        big = (cv2.GaussianBlur(cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR), (0, 0), scale * 0.6) > 0.5).astype(np.uint8)
        if i:  # khối đầu tiên (lớn nhất) phủ nền; các khối sau gối mép
            big = cv2.dilate(big, grow)
        else:
            big[:] = 1
        cs, _ = cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            if cv2.contourArea(c) < min_area * scale * scale * 0.5:
                continue
            p = cv2.approxPolyDP(c, 3.0, True)[:, 0, :]
            if len(p) < 3:
                continue
            cv2.fillPoly(canvas, [p.astype(np.int32)], tuple(float(v) for v in rgb[li]), cv2.LINE_AA)
            out.append({'t': 'fill', 'c': hexc(rgb[li]), 'a': 0.9, 'soft': 2.5, 'p': [[int(x), int(y)] for x, y in p]})
    return out


def ink_lines(ref, st, n_max=1400):
    g = cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY)
    bh = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    m = (cv2.GaussianBlur(bh, (3, 3), 0) > 20).astype(np.uint8) * 255
    cs, _ = cv2.findContours(m, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    cs = sorted((c for c in cs if cv2.arcLength(c, True) > 30), key=lambda c: -cv2.arcLength(c, True))[:n_max]
    out = []
    for c in cs:
        p = cv2.approxPolyDP(c, 1.0, True)[:, 0, :]
        if len(p) < 2:
            continue
        # một đường tối mảnh cho đường bao kín 2 phía: chỉ lấy nửa đường bao, đi dọc nét
        half = p[: max(2, len(p) // 2 + 1)]
        ys, xs = np.clip(half[:, 1], 0, H - 1), np.clip(half[:, 0], 0, W - 1)
        col = ref[ys, xs].mean(axis=0) * 0.55
        out.append({'t': 'ink', 'w': 2.8, 'c': hexc(col), 'a': st['ink'], 'dry': 0.1, 'bleed': 0.25, 'rough': 0.1,
                    'p': [[int(x), int(y), 1] for x, y in half]})
    return out


def light_lines(ref, n_max=600):
    """Nét sáng mảnh và dài (vệt mưa, ánh nước, sợi tóc bạc): tìm bằng top-hat, chỉ giữ vệt thuôn dài."""
    g = cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY)
    th = cv2.morphologyEx(g, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    m = (th > 14).astype(np.uint8) * 255
    cs, _ = cv2.findContours(m, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in cs:
        (cx, cy), (rw, rh), ang = cv2.minAreaRect(c)
        L, T = max(rw, rh), max(1.0, min(rw, rh))
        if L < 20 or L / T < 5:
            continue
        a_ = math.radians(ang if rw >= rh else ang + 90)
        dx, dy = math.cos(a_) * L / 2, math.sin(a_) * L / 2
        ys, xs = np.clip(c[:, 0, 1], 0, H - 1), np.clip(c[:, 0, 0], 0, W - 1)
        col = np.minimum(255, ref[ys, xs].mean(axis=0) * 1.08)
        out.append((L, {'t': 'line', 'w': 1.8, 'c': hexc(col), 'a': 0.7, 'p': [[round(cx - dx), round(cy - dy)], [round(cx + dx), round(cy + dy)]]}))
    out.sort(key=lambda x: -x[0])
    return [x[1] for x in out[:n_max]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mau'); ap.add_argument('ra')
    ap.add_argument('--style', default='mau-nuoc', choices=list(STYLES))
    ap.add_argument('--detail', type=float, default=1.0, help='>1 vẽ kỹ hơn (nhiều nét hơn)')
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--title', default='Vẽ theo mẫu')
    a = ap.parse_args()
    st, rnd = STYLES[a.style], random.Random(a.seed)
    ref = load(a.mau)
    if st.get('gray'):
        ref = cv2.cvtColor(cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY), cv2.COLOR_GRAY2RGB)
    paper = np.array([0xEF, 0xE9, 0xDC], np.float32)
    canvas = np.ones((H, W, 3), np.float32) * paper
    # bản đồ chi tiết: nơi nhiều cạnh (mặt, tay, lá) được cọ nhỏ ưu tiên
    edges = cv2.Canny(cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY), 60, 140).astype(np.float32) / 255
    detail = cv2.GaussianBlur(edges, (0, 0), 14); detail /= max(1e-6, float(detail.max()))
    k = a.detail
    pal = make_palette(ref, 24, a.seed)[:2]  # khay màu cho bước khối
    sk = sketch_lines(ref)
    # nét phác vẫn hiện qua lớp màu nền như tranh mẫu Mona Lisa: tô mảng xong thì đi lại nét phác cho rõ
    reink = [{**x, 'a': 0.38, 'jit': 0, 'w': 2.2, 'c': '#4E443A'} for x in sk]
    steps = [
        {'name': 'Phác nét', 'strokes': sk},
        {'name': 'Mảng màu lớn', 'strokes': block_in(ref, canvas, 8, st, a.seed) + reink},
        {'name': 'Khối sáng tối', 'strokes': paint_layer(ref, canvas, 22, 3, 8, rnd, st, 'brush', cap=int(4000 * k), palette=pal)
                                        + paint_layer(ref, canvas, 12, 9, 10, rnd, st, 'brush', cap=int(5000 * k), palette=pal)},
        {'name': 'Chi tiết', 'strokes': paint_layer(ref, canvas, 6, 9, 12, rnd, st, 'brush', cap=int(9000 * k), mask=detail)
                                   + paint_layer(ref, canvas, 3, 12, 10, rnd, st, 'brush', cap=int(9000 * k), mask=detail)
                                   + paint_layer(ref, canvas, 2, 14, 8, rnd, st, 'brush', cap=int(7000 * k), mask=detail ** 2)},
        {'name': 'Viền mực, nét sáng', 'strokes': ink_lines(ref, st) + light_lines(ref)},
    ]
    doc = {'title': a.title, 'style': a.style, 'w': W, 'h': H, 'paper': st['paper'], 'steps': steps}
    with open(a.ra, 'w') as f:
        json.dump(doc, f, separators=(',', ':'))
    for s in steps:
        print(f"{s['name']}: {len(s['strokes'])} nét")
    cv2.imwrite(a.ra.rsplit('.', 1)[0] + '-mophong.jpg', cv2.cvtColor(np.clip(canvas, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR))


if __name__ == '__main__':
    main()
