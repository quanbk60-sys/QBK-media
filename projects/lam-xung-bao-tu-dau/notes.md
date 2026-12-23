# Ghi chú sản xuất · Lâm Xung · Báo Tử Đầu

Phong cách dựng theo Lemo-Opuscar của Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar (`ink-wash`). Engine `ink.js`, `comp.js`, `land.js` (MIT) và bộ vẽ `draw.js` chép từ phim `lich-su-cay-thuong` (bundle code chưa push, 01/12/2026). `film.js`, `main.js`, `mix.py`, `build_caps.py` viết cho phim này.

## Giọng
- `tts.py` Gemini TTS, giọng Bodi, văn bản `narration.txt` (lưu `audio/tts-v1.txt`). Bản đầu 749 chữ (ước ~190 giây) bị dừng trước khi gọi xong, cắt còn 707 chữ.
- Gốc 214,4 giây. Rút các khoảng lặng ≥0,35 giây còn 0,35 + 45% phần dư (`audio/narration-trim.wav`, 203,7 giây) để vừa 2–3 phút mà vẫn giữ 1,2x theo lessons. `retime.py` 1,2x → 169,8 giây. `align.py`: 152 cụm → `captions-audio.json`; `lemo/build_caps.py` gộp tối đa 2 cụm, ngắt ở cuối câu → `lemo/caps.js`, in mốc đầu 13 đoạn (CUTS).

## Hình
- 6 ảnh người dùng (1728×2304) thu về 1440×1920 JPG (`lemo/img/`, chỉ đổi cỡ, không sửa nội dung). Khung ảnh phủ bề ngang 1080, cao 1470, mép dưới loang mực vào giấy; phụ đề nằm trên giấy ở y 1530–1610. Ảnh đi vào lớp màu (alpha 1) của compositor nên giữ nguyên màu, chỉ thêm vân giấy rất nhẹ và viền tối.
- Thêm bằng code trên ảnh (không chạm mặt nhân vật): tuyết rơi, ánh lửa và tia lửa ở đám cháy xa (0745), giọt son ở vùng tuyết cạnh mũi thương (0747), rung và lóe sáng ở nhát đâm, mảnh giấy ghi chú, chữ Hán ở vùng nền.
- Cảnh code không vẽ người (sáng tạo ngoài skill, lý do: luật "người vẽ kiểu anime" khó hợp thủy mặc nét mực; gợi bằng đồ vật).
- Render từng đoạn (`?seg=a,b`, `render.sh`): 4 đoạn × 4 luồng.

## Âm thanh
- `lemo/mix.py`: cổ cầm ngũ cung Rê (mô hình vật lý `pluck.py`, cần `numba` trong venv của thư viện), sáo tổng hợp sin, trống trầm sin hạ cao độ, nền trầm sin. Giọt mực, ấn son có cao độ. Không có tiếng làm từ nhiễu (không gió, lửa, bút, giấy). Nền dưới giọng ~−29 dB, giọng ~−19 dB.

## Dựng lại
```
export LIB=/root/lemo-opuscar PLAYWRIGHT_CHROME=...
sh lemo/render.sh
LIB=$LIB $LIB/.venv/bin/python lemo/mix.py
node $LIB/core/render/still.mjs lemo 0 --q thumb=1 --size 1080x1920 --out ...
```

## Kết quả lượt này
- Render 4 đoạn × 4 luồng: khoảng 17 phút mỗi đoạn (~1 khung/giây cả máy), tổng 4118 khung. Soi khung xong thì vá 2 đoạn ngắn (khung 1170–1490: thanh đao sát mép trái, dời phải 60 px; khung 3730–3896: chữ "chùa Lục Hòa" đè tháp, chuyển xuống dưới tháp), ghép lại bằng `trim`/`concat` rồi mã hóa một lần.
- Master: loudnorm 2 lượt (I −14, TP −1,5) → `lemo/out/mix-14.wav`, ghép libx264 crf 20 + AAC 192k, `-t 171.583`. Đo: −14,1 LUFS, đỉnh −1,1 dBFS, hình và tiếng 171,58 giây. final.mp4 138 MB (không commit); `output/app.mp4` = bản Cao của renditions, 13,5 MB.
- Ảnh bìa `output/thumb.jpg` (`?thumb=1`: ảnh 0746, 豹子頭, ấn, "Lâm Xung").
