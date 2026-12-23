# Ghi chú sản xuất · Lịch sử tranh thủy mặc

Phong cách dựng theo Lemo-Opuscar của Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar (`ink-wash`). Engine `ink.js`, `comp.js`, `land.js` (MIT) chép từ mẫu `projects/hanh-trinh-chu-in/lemo/ch-a` (đã ở 1080×1920).

## Giọng
- `tts.py` Gemini `gemini-3.8-flash-tts`, giọng Bodi, văn bản gửi TTS = `narration.txt` (lưu `audio/tts-v1.txt`). Gốc 57,0 giây → `retime.py` 1,2x → 47,51 giây. `align.py`: 33 cụm → `captions-audio.json`.
- Kiểm tra phát âm: chép lại bản thu bằng Gemini `gemini-3.8-flash` (hiểu âm thanh, không phải tạo ảnh/video): "Vương Duy", "Tô Thức" đúng; "suiboku-ga" đọc "xui-bô-ku-ga" (đúng âm Nhật); "sơn thủy mực" đúng. Không cần sửa cách viết.

## Hình
- Cấu trúc "giọt mực mở và khép" (TREATMENT.md). 9 cảnh, ranh giới ở khoảng lặng thật (silencedetect): 4,55 / 7,85 / 15,55 / 23,15 / 25,87 / 29,85 / 38,62 / 44,4. Chuyển cảnh = vết mực loang của compositor, bắt đầu 0,3 giây trước câu mới, tâm đặt ở chủ thể cảnh sau.
- Ảnh người dùng: `2592.png` cảnh 4 (15,55–23,15), `2593.png` cảnh 6 (25,87–29,85). Giữ nguyên tỉ lệ (800×875, cùng tỉ lệ 1199×1312), lồng khung lụa hai trục cuốn, hiện bằng vết mực loang có mép nước; cảnh 4 máy đẩy 1,0→1,06, cảnh 6 máy lùi 1,08→1,0. Ảnh vào lớp màu của compositor; sửa nhỏ trong `comp.js`: điểm ảnh lớp màu alpha 1 không bị hạt son làm loang, nên ảnh giữ nguyên màu (chỉ nhận vân giấy rất nhẹ).
- Chữ Hán (水墨, 唐, 宋, 诗中有画 · 画中有诗, 水墨画): font Ma Shan Zheng (OFL, cắt còn 8 chữ). Font chỉ có giản thể nên dùng 诗/画 thay 詩/畫. Chữ hiện từ trên xuống theo mép mực răng cưa, khô vào lớp dry, quầng ướt vào lớp wet. Đây là cách giản lược: STYLE.md muốn dò xương nét theo thứ tự nét; chưa làm.
- Chữ Việt trên hình chỉ lấy từ lời đọc: "Thủy mặc", "618–907", "960–1279", "Mực · Nước · Bút · Giấy", "Thần thái hơn chi tiết", "Vương Duy · đời Đường", "Tô Thức · đời Tống", "Nhật Bản", "suiboku-ga", "Hàn Quốc", "Việt Nam". Phụ đề đề từ Cormorant Garamond nghiêng, y 1478–1546.
- Không người que, không vẽ người; người chỉ có trong hai ảnh người dùng.
- Soát tờ tiếp xúc theo Pitfalls: núi ban đầu quá nhạt và nét sống núi như viền vector → tăng tông khối núi, nét sống núi khô hơn, nhạt hơn, nét có cạnh đậm (loaded). Ấn son ban đầu giống chữ "TH" → đổi nét khắc. Vết loang sang cảnh 5 ban đầu mở giữa mặt người trong ảnh → dời tâm loang về gốc trúc.
- Render: `video.mjs --size 1080x1920 --fps 24 --workers 4`: 1181 khung, **1202 giây** (~4 giây/khung/luồng, WebGL phần mềm). Lần đầu bị dừng vì đặt giới hạn thời gian nền 10 phút, chạy lại.

## Âm thanh
- `lemo/mix.py`: cổ cầm (guqin mô hình vật lý `pluck.py`, không trượt dây để tránh tiếng ma sát) ngũ cung Rê, sáo tổng hợp sin không hơi thở; giọt mực và ấn son là tiếng có cao độ. Không có tiếng làm từ nhiễu. Giọng −18,9 dB, nền dưới giọng −28,3 dB (~10,6 dB). Cần `numba` trong venv của thư viện (đã cài).
- Master thủ công (ffmpeg 6.1): loudnorm 2 lượt I=−14, TP=−1,5 → `mix-14.wav`, ghép `libx264` rồi nén 2 lượt 1650 kbps + AAC 160k, `-t 49.208`. Đo lại: **−14,0 LUFS**, đỉnh −1,2 dBFS, hình 49,21 s / tiếng 49,20 s, **11,2 MB** (bản crf 20 là 23,4 MB, để ở `output/final-hq.mp4`, không commit).
- Ảnh bìa: `?thumb=1` (núi cảnh 1 + 水墨 + ấn son + "Lịch sử tranh thủy mặc").

## Dựng lại
```
export LIB=/root/lemo-opuscar PLAYWRIGHT_CHROME=...
cd $LIB && node core/render/video.mjs <dự án>/lemo --size 1080x1920 --fps 24 --workers 4 --out <dự án>/lemo/out/video.mp4
node core/render/events.mjs <dự án>/lemo --size 1080x1920 --out <dự án>/lemo/out/ev.json
LIB=$LIB $LIB/.venv/bin/python <dự án>/lemo/mix.py
node core/render/still.mjs <dự án>/lemo 0 --q thumb=1 --size 1080x1920 --out ...
```
