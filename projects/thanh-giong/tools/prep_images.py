"""Chuẩn bị 6 ảnh người dùng (1530x2720, đã đúng 9:16): xóa dấu ngôi sao Gemini ở góc phải dưới (inpaint), giữ nguyên
kích thước gốc để cắt cận (crop) nét hơn. Không sửa nội dung nào khác. Dựa trên tools/prep_images.py của phim tran-quoc-tuan.
python3 tools/prep_images.py inputs/anh lemo/img"""
import cv2, numpy as np, sys, os, glob
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for i, p in enumerate(sorted(glob.glob(os.path.join(src, '*.png'))), 1):
    im = cv2.imread(p); h, w = im.shape[:2]
    # sao Gemini: cùng chỗ như ảnh 1512x2688 của mẫu, theo tỉ lệ (tâm ~1414,2604; cánh ~30px, mặt nạ rộng 66px cho chắc)
    cx, cy, r = round(1397 * w / 1512), round(2573 * h / 2688), 40
    mask = np.zeros((h, w), np.uint8)
    cv2.fillPoly(mask, [np.array([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], np.int32)], 255)
    mask = cv2.dilate(mask, np.ones((7, 7), np.uint8))
    # vá bằng mảng giấy/nét lân cận (giữ vân giấy), chọn độ dời khớp nhất ở vành quanh dấu; mép mềm
    ring = cv2.dilate(mask, np.ones((71, 71), np.uint8)) - mask
    f = im.astype(np.float32); best = None
    for dx in range(-200, 201, 20):
        for dy in range(-200, 101, 20):
            if abs(dx) < 90 and abs(dy) < 90: continue
            sh = np.roll(f, (dy, dx), (0, 1)); e = np.abs(sh - f)[ring > 0].mean()
            if best is None or e < best[0]: best = (e, dx, dy)
    sh = np.roll(f, (best[2], best[1]), (0, 1))
    a = cv2.GaussianBlur(cv2.dilate(mask, np.ones((15, 15), np.uint8)).astype(np.float32) / 255, (0, 0), 6)[..., None]
    im = (f * (1 - a) + sh * a).clip(0, 255).astype(np.uint8)
    out = os.path.join(dst, f'{i:02d}.jpg'); cv2.imwrite(out, im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(os.path.basename(p), '->', os.path.basename(out), w, 'x', h, 'đã xóa sao')
