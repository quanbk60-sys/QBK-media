"""Chuẩn bị ảnh người dùng: xóa dấu ngôi sao Gemini ở góc phải dưới (inpaint), đưa về 1080x1920 (9:16).
Ảnh PNG 1512x2688 đã đúng 9:16; ảnh JPG có viền xám hai bên thì cắt viền rồi cắt/đệm cho đủ 9:16."""
import cv2, numpy as np, sys, os, glob
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
names = sorted(glob.glob(os.path.join(src, '*')))
for i, p in enumerate(names, 1):
    im = cv2.imread(p)
    h, w = im.shape[:2]
    # ngôi sao Gemini: ảnh Gemini gốc 1512x2688 luôn đặt sao ở cùng chỗ (tâm 1397,2573, cánh ~50px)
    info = 'không có sao (ảnh chụp màn hình)'
    if (w, h) == (1512, 2688):
        mask = np.zeros((h, w), np.uint8)
        pts = np.array([[1397, 2509], [1461, 2573], [1397, 2637], [1333, 2573]], np.int32)
        cv2.fillPoly(mask, [pts], 255)
        mask = cv2.dilate(mask, np.ones((9, 9), np.uint8))
        im = cv2.inpaint(im, mask, 11, cv2.INPAINT_TELEA)
        info = 'đã xóa sao'
    # cắt viền xám đều (ảnh chụp màn hình)
    std = im.astype(np.float32).std(axis=2)
    colv = np.array([im[:, x].std(axis=0).mean() for x in range(w)])
    cols = np.where(colv > 6)[0]
    rowv = np.array([im[y].std(axis=0).mean() for y in range(h)])
    rows = np.where(rowv > 6)[0]
    x0, x1, y0, y1 = cols.min(), cols.max() + 1, rows.min(), rows.max() + 1
    if x0 > 4 or w - x1 > 4 or y0 > 4 or h - y1 > 4:
        im = im[y0 + 2:y1 - 2, x0 + 2:x1 - 2]
    h, w = im.shape[:2]
    # đưa về 9:16: cắt giữa nếu thừa ngang, đệm nền mờ nếu thiếu
    tw, th = 1080, 1920
    if w / h > tw / th:
        nw = int(h * tw / th); x = (w - nw) // 2; im = im[:, x:x + nw]
    elif w / h < tw / th - 0.01:
        nh = int(w * th / tw); y = (h - nh) // 2; im = im[y:y + nh]
    im = cv2.resize(im, (tw, th), interpolation=cv2.INTER_LANCZOS4)
    out = os.path.join(dst, f'{i:02d}.jpg')
    cv2.imwrite(out, im, [cv2.IMWRITE_JPEG_QUALITY, 93])
    print(os.path.basename(p), '->', os.path.basename(out), info)
