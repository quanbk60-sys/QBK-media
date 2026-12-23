# Ghi chú sản xuất · Truyện Thánh Gióng

Phong cách dựng theo Lemo-Opuscar của Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar (`ink-wash`). Engine `comp.js`, `ink.js`, `land.js` (MIT), `draw.js`, `main.js`, `build_caps.py`, `render.sh`, khung `mix.py` chép từ `projects/tran-quoc-tuan/lemo`; `film.js` viết mới cho phim này (danh sách 34 shot, cảnh vẽ mực, tre, trăng, ao, lửa); nhạc trong `mix.py` viết mới.

## Lời
- Bám văn bản "Thánh Gióng" SGK Ngữ văn 6 (xem `sources.md`). Không dùng chi tiết dị bản ("bảy nong cơm, ba nong cà", bông lau, chuyện Gióng vào trận cụ thể ở các dị bản) để đúng yêu cầu "không thêm bớt". Câu cuối thêm dữ kiện UNESCO 2010 có nguồn và câu hỏi kết.
- Mạng phiên bị chặn tới Wikipedia/Wikisource/các trang SGK: đối chiếu qua kết quả tìm kiếm (ghi trong `sources.md`).

## Giọng
- `tts.py` giọng Bodi (`audio/tts-v1.txt`): gốc 179,0 giây. `tools/trim_pauses.py` (mẫu, K 0,45): 171,8 giây. atempo 1,2 → **143,2 giây** (`audio/narration.wav`). `captions-phrases.txt` 117 cụm ngắt tay theo ý → `align.py` (khớp khoảng lặng thật) → `captions-audio.json`; `lemo/build_caps.py` → `lemo/caps.js` (72 phụ đề, gộp tối đa 2 cụm; "hai nghìn không trăm mười" ghi số 2010 trên phụ đề).
- Thiếu thư viện: `soundfile` chạy bằng venv của Lemo; `opencv-python-headless` cài bằng pip cho `prep_images.py`.

## Hình
- `tools/prep_images.py`: ảnh 1530×2720 giữ nguyên cỡ (cắt cận nét hơn); dấu sao Gemini ở cùng chỗ như mẫu (theo tỉ lệ, tâm ≈1414,2604) vá bằng mảng lân cận dời chỗ, chọn độ dời khớp vành quanh dấu, mép mềm (inpaint TELEA để lại vệt mờ phẳng nên bỏ).
- "Cắt storyboard": 22 shot cắt từ 6 ảnh (máy đẩy/lia/ngước trong ảnh, zoom 1–2,7), 11 cảnh vẽ mực bằng code không người, 1 thẻ kết. Chuyển cảnh mực loang: đổi ảnh 0,4+0,7 s, cùng ảnh 0,2+0,4 s.
- (Vòng 1 có phông chữ Hán "MaShan"; vòng 2 đã bỏ, xem dưới.) Cormorant Garamond Italic chép từ `projects/hanh-trinh-chu-in/lemo/fonts`.
- Soi khung lượt 1 (35 khung) đã sửa: "lớn nhanh như thổi" đè cằm chàng trai (dời xuống y 1250), "cả làng góp gạo" đè khố (dời xuống), 竹 và ấn son đè mặt tráng sĩ (dời sang trái dưới, bỏ ấn), cảnh giặc Ân ban đầu cắt từ 4327 chỉ thấy mông ngựa (đổi sang hàng quân cầm khiên trong 4328), tre vẽ code quá mảnh (tăng nét, thêm lá), khói mực ở núi Trâu thành mảng xám (bỏ), vệt mực "mâm" ở lò rèn (bỏ).
- Render 4 đoạn × 4 luồng (`render.sh`), 3516 khung (146,5 giây × 24), khoảng 3,3 phút mỗi đoạn.

## Âm thanh
- `lemo/mix.py`: cổ cầm ngũ cung Rê (`pluck.py`, cần numba: đã cài `requirements-music.txt` vào venv thư viện), sáo sin, trống trầm sin hạ cao độ, nền trầm sin; giọt mực và ấn son có cao độ (`out/ev.json` từ `EV`). Không tiếng nhiễu (gió, lửa, bút, giấy, ngựa hí...). Giọng −19,1 dB, nền dưới giọng −27,9 dB.
- Master: loudnorm hai lượt linear (I −14, TP −2,5) → `lemo/out/mix-14.wav`: −14,1 LUFS, đỉnh −2,5 dBFS.

## Dựng lại
```
export LIB=/root/lemo-opuscar PLAYWRIGHT_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
python3 tools/prep_images.py inputs/anh lemo/img
python3 lemo/build_caps.py
sh lemo/render.sh > lemo/out/render.log
node $LIB/core/render/events.mjs lemo --out lemo/out/ev.json
LIB=$LIB $LIB/.venv/bin/python lemo/mix.py     # rồi loudnorm 2 lượt → out/mix-14.wav
node $LIB/core/render/still.mjs lemo 0 --q thumb=1 --size 1080x1920 --out ...   # ảnh bìa
```

## Vòng 2: bỏ chữ Hán (16/12/2026)
Góp ý: "Bỏ hết mấy chữ tiếng Trung đi" (xem `feedback.md`). Chỉ đổi phần hình, thời gian 34 shot giữ nguyên, âm thanh lấy nguyên từ bản phát hành cũ.
- Xóa mọi chữ Hán làm nền cảnh: 傳說 (mở đầu), 雄王, 殷, 鐵 (gian nhà), 山 (núi Trâu), 馬 (ngựa phun lửa), 竹, 朔山, 扶董天王 (dân làng bái vọng), chữ dọc trên ảnh bìa.
- Cảnh chữ Hán là nhân vật chính thay bằng chữ quốc ngữ viết mực (`inkText`, Cormorant VN italic 600, hiện dần trái sang phải với mép mực lởm chởm, lớp mực ướt + khô như chữ cũ): lò rèn 52,9 s "Ngựa sắt" (200 px) + 54 s "roi sắt · áo giáp sắt"; 135,5 s "Hội Gióng" (190 px, y 420, trên dãy núi; bỏ mảnh giấy "Hội Gióng" trùng); thẻ kết 143,5 s "Phù Đổng / Thiên Vương" (170 px, hai dòng), dòng nhỏ dưới tên truyện đổi thành "truyền thuyết" để khỏi lặp.
- `seal()` thành ấn son trơn: vuông son, mép rỗ, chấm rỗ, không nét khắc. Giữ đủ 9 lần ấn (`SEALS`) để tiếng ấn son trong nhạc vẫn khớp.
- Bỏ phông "MaShan" (`fonts/WenKaiTC-sub.woff2`, `@font-face` trong `fonts.css`, lệnh nạp trong `main.js`). Kiểm tra regex `[㐀-鿿]` trên `film.js`, `main.js`, `fonts.css`, `index.html`: 0 kết quả (kể cả comment).
- Âm thanh: không lồng tiếng, không chạy `mix.py`; track AAC lấy nguyên từ `inputs/old/bbb30ff6ed0f3824bf032e4e6e4d3071.mp4` (146,5 s), ghép với 4 đoạn `seg-*.mp4` mới.
