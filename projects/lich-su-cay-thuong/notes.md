# Ghi chú sản xuất · Lịch sử ra đời của cây thương

Phong cách dựng theo Lemo-Opuscar của Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar (`ink-wash`). Engine `ink.js`, `comp.js`, `land.js` (MIT) chép từ phim tranh thủy mặc (`_ref/tranh-thuy-mac-bundle.md`, đã ở 1080×1920). `draw.js` (bộ vẽ vật chi tiết) và `film.js` viết mới cho phim này.

## Giọng
- `tts.py` Gemini TTS, giọng Bodi, văn bản = `narration.txt` (= `script-db.txt`, giữ nguyên; lưu `audio/tts-v1.txt`). Gốc 139,9 giây → `retime.py` 1,2x → 116,61 giây. `align.py`: 91 cụm → `captions-audio.json`; `lemo/caps.js` gộp tối đa 2 cụm, ngắt ở cuối câu.

## Hình
- Lượt trước chết giữa render và mất tệp; lượt này render **từng đoạn** (`main.js` nhận `?seg=a,b`, `render.sh` bỏ qua đoạn đã xong) để chết giữa chừng chỉ mất một đoạn.
- Không vẽ người (sáng tạo ngoài skill, lý do: luật "người vẽ kiểu anime" khó hợp với thủy mặc; phim gợi người qua khiên, mũ, rừng cán, cây thương tự múa).
- Cán giáo Kathu Pan vẽ nhạt như phác thảo rồi tan, kèm đề "cán: minh họa, chưa tìm thấy" (không có bằng chứng cán).
- Font: Cormorant Garamond Italic (OFL, đủ dấu Việt), Ma Shan Zheng (OFL) cắt còn 9 chữ qua Google Fonts API (`fonts/MaShanZheng-sub.woff2`).

## Âm thanh
- `lemo/mix.py`: cổ cầm ngũ cung Rê (mô hình vật lý `pluck.py`), sáo tổng hợp sin, trống trầm sin hạ cao độ (có cao độ, không nhiễu); giọt mực, ấn son có cao độ. Không có tiếng làm từ nhiễu.

## Dựng lại
```
export LIB=/root/lemo-opuscar PLAYWRIGHT_CHROME=...
sh lemo/render.sh                      # 4 đoạn vào lemo/out/seg-*.mp4
LIB=$LIB $LIB/.venv/bin/python lemo/mix.py
node $LIB/core/render/still.mjs lemo 0 --q thumb=1 --size 1080x1920 --out ...
```

## Kết quả lượt này
- Render 4 đoạn × 4 luồng: 670 + 677 + 618 + 539 giây (khoảng 0,9 giây/khung cả máy, ~3,5 giây/khung mỗi luồng). Tổng 2842 khung.
- `mix.py`: bản mẫu dùng `np.convolve` cửa sổ 0,25 giây để nhún nền, với 118 giây chạy hơn 25 phút; đổi sang trung bình trượt bằng tổng tích lũy (18 giây). Nền dưới giọng −28,0 dB, giọng −18,2 dB (~9,8 dB).
- Master: loudnorm 2 lượt (I −14, TP −1,5) → `out/mix-14.wav`, ghép libx264 crf 20 + AAC 192k, `-t 118.417`. Đo lại: −14,0 LUFS, đỉnh −1,3 dBFS, hình 118,42 s / tiếng 118,40 s. final.mp4 68 MB (không commit), bản app `output/app.mp4` ≤15 MB.
- Ảnh bìa: `?thumb=1` (núi xa, cây thương tua đỏ, 槍, 百兵之王, ấn son, "Lịch sử cây thương").
