# Ghi chú sản xuất · Trần Quốc Tuấn · Hưng Đạo Đại Vương

Phong cách dựng theo Lemo-Opuscar của Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar (`ink-wash`). Engine `comp.js`, `ink.js`, `land.js` (MIT) và `draw.js` chép từ mẫu `projects/lam-xung-bao-tu-dau/lemo`; `film.js` viết mới cho phim này; `main.js`, `mix.py`, `build_caps.py`, `render.sh` chỉnh từ mẫu.

## Lời
- Tra lại mục "cần đối chiếu" (xem `sources.md`): Sát Thát và Ô Mã Nhi bị bắt giữ nguyên lời. Sửa đoạn 2: Hưng Đạo **Vương** là tước có từ trước, năm 1289 mới **gia phong** Đại Vương; Quốc công Tiết chế là **chức**, không phải tước. Đoạn 11 bỏ câu lặp ý. Chi tiết trong `script.md`.

## Giọng
- `tts.py` giọng Bodi (`audio/tts-v1.txt`): gốc 225,3 giây. `tools/trim_pauses.py`: khoảng lặng ≥0,35 giây còn 0,35 + 45% phần dư (như mẫu Lâm Xung, không cắt chữ) → 214,8 giây. `retime.py` 1,2x → **179,0 giây**. `align.py` 138 cụm (`captions-phrases.txt` ngắt tay theo ý) → `captions-audio.json`; `lemo/build_caps.py` → `lemo/caps.js` (83 phụ đề) và 11 mốc đổi cảnh.

## Hình
- 12 ảnh `lemo/img/01..12.jpg` (1080×1920) phủ kín khung (zoom ≥1, không thu vào khung 3:4 như mẫu Lâm Xung, theo yêu cầu "vừa khung TikTok"). Ảnh nằm ở lớp màu của compositor nên vân giấy Tuyên phủ nhẹ lên ảnh.
- Phông chữ Hán: Ma Shan Zheng (mẫu) là phông giản thể, thiếu chữ phồn thể 陳, 國, 興... nên trình duyệt lấy phông khác, chữ lệch kiểu. Đổi sang **LXGW WenKai TC** (OFL), subset từ Google Fonts (`fonts/WenKaiTC-sub.woff2`), giữ tên họ phông "MaShan" trong mã.
- Soi khung lượt 1 (36 khung) đã sửa: chữ 興道大王 đè cánh tay và chuôi kiếm (chuyển sang phải, thay chỗ 陳國峻), 讓 đè ngực nhân vật cảnh 4, 忠 đè chuôi kiếm cảnh 3, 戰 sát đầu nhà vua cảnh 5, phụ đề tăng 54→60 px; ấn son ảnh bìa đè bàn tay.
- Render từng đoạn (`?seg=a,b`, `render.sh`): 4 đoạn × 4 luồng, 4380 khung (182,5 giây × 24).

## Âm thanh
- `lemo/mix.py`: cổ cầm ngũ cung Rê (`pluck.py`, cần `numba` trong venv thư viện: đã cài `requirements-music.txt`), sáo sin, trống trầm sin hạ cao độ, nền trầm sin; giọt mực, ấn son có cao độ (`out/ev.json` lấy từ `EV` trong film.js). Không tiếng nhiễu (gió, lửa, sóng, bút, giấy). Giọng ≈ −19,5 dB, nền dưới giọng ≈ −27,7 dB.
- Master: loudnorm hai lượt (I −14, TP −1,5, linear) → `lemo/out/mix-14.wav`: −14,0 LUFS, đỉnh −1,5 dBFS.

## Dựng lại
```
export LIB=/root/lemo-opuscar PLAYWRIGHT_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
python3 lemo/build_caps.py                     # sau khi có captions-audio.json
sh lemo/render.sh > lemo/out/render.log        # 4 đoạn
LIB=$LIB $LIB/.venv/bin/python lemo/mix.py     # rồi loudnorm 2 lượt → out/mix-14.wav
node $LIB/core/render/still.mjs lemo 0 --q thumb=1 --size 1080x1920 --out ...   # ảnh bìa
```

## Kết quả lượt này
- Render 4 đoạn × 4 luồng, mỗi đoạn khoảng 17–18 phút (~1 khung/giây cả máy), 18:58–20:08 UTC, 4380 khung. Soi khung từng đoạn ngay khi xong; vá khung 336–816 (cảnh 2: ấn son dời lên trên chữ, chữ Hán dời phải tránh cánh tay, kiếm), ghép bằng `trim`/`concat` rồi mã hóa một lần (libx264 crf 20, `-t 182.5`).
- Master: loudnorm 2 lượt linear (I −14, TP −2,5 để bản AAC 128k vẫn ≤ −1 dBFS) → `lemo/out/mix-14.wav`. Đo: final.mp4 −14,2 LUFS, đỉnh −1,7 dBFS; app.mp4 −14,2 LUFS, đỉnh −1,1 dBFS; hình và tiếng 182,5 giây.
- final.mp4 177 MB (không commit). `renditions.py` → `output/renditions/` (không commit, tạo lại được). Công cụ coi số dòng là độ phân giải nên bản "Cao" của video dọc chỉ 608×1080; `output/app.mp4` vì thế nén riêng 1080×1920 hai lượt, 14,5 MB.
- Ảnh bìa `output/thumb.jpg` (`?thumb=1`: ảnh 02, 興道大王, ấn son, dải giấy "Trần Quốc Tuấn · Hưng Đạo Đại Vương"). Phụ đề rời `output/final.srt`.
- Tiến độ từng mốc: `progress.log` (`tools/progress_watch.sh` ghi mỗi 7 phút khi render).
