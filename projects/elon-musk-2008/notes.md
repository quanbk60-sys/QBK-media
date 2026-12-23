# Ghi chú dựng

## Vòng 2 (17/11/2026)
- Kịch bản: 29 câu, 395 từ. Giọng `tts.py` (gemini-3.8-flash-tts, Bodi) → `audio/narration-orig.wav` 126,1 s; tốc độ 1,05 (ffmpeg atempo) → `audio/narration.wav` 120,1 s. Chọn 1,05 thay vì 1,2 (bài học chung) để phim nằm giữa khoảng 110–140 s người dùng muốn; 1,2 chỉ được khoảng 105 s.
- `build_scene.py` viết lại: 30 shot (29 câu + khung kết 2,2 s), tổng 122,48 s. Không còn prop vẽ, trừ nhãn "DÁM THỬ THÊM MỘT LẦN" ở khung kết. Tiêu đề đổi ở câu 14 bằng `headline` cấp shot. Dòng thời gian thứ hai 2010 → 2026.
- Engine: `lib/typhu.mjs` thêm `scene.creditSize` (cỡ chữ dòng nguồn ảnh, mặc định 19 như cũ; phim này 23) vì QA vòng 1 chê chữ nguồn quá nhỏ và người dùng muốn ghi nguồn rõ dưới ảnh. Không đổi hành vi phim cũ.
- Ảnh: tải bằng URL thumbnail chuẩn của upload.wikimedia.org (1280 px, hoặc 960 px) qua curl, vì `commons.py` (urllib) bị 429 liên tục. Tác giả, giấy phép, ngày đọc từ API imageinfo/wikitext; ghi trong `photos/commons.json`. Vòng 2 commit cả ảnh (6,7 MB, giấy phép tự do) như các dự án khác.
- Ảnh tự xử lý: `spacex-rocks-117363190-webcast.jpg` (cắt vùng webcast từ ảnh Jurvetson), `darpa-falcon-1-kwajalein-2-comp.jpg` (ảnh DARPA 330 px phóng ×2,3 đặt trên nền mờ của chính ảnh).
- Nhạc: `music.py --mood cinematic --dur 122.48 --rise 33.67` (dâng ở câu Falcon 1 vào quỹ đạo). Trộn: nhạc 0,22 trước điểm dâng, 0,30 sau; sidechaincompress theo giọng; +10,1 dB, alimiter 0,84 → −14,2 LUFS, đỉnh −0,5 dBTP. Không sfx.
- Render engine 98,6 s cho 3674 khung. Thumbnail: khung 8,6 s (ảnh Musk 7/11/2008 + 869 tỷ USD theo Forbes 1/11/2026), bỏ phụ đề.

## Vòng 1 (16/11/2026)
- scene.json sinh bằng `build_scene.py` (LEAD 0,2 s; 15 shot: 14 câu + 1,9 s khung kết "DÁM THỬ THÊM MỘT LẦN"). Tổng 58,9 s.
- Phụ đề: giữ mặc định gói ty-phu (phụ đề y 1500, từ khóa vàng) theo SCENE_FORMAT/thẻ mục Đề xuất 2.
- Không sfx: `boom`/`rocket` của gói là nhiễu trắng lọc (lessons: không "sẹt sẹt").
- Nhạc: `music.py --mood cinematic --rise 37.72`. Trộn: sidechain theo giọng, loudnorm −14 LUFS.
- Engine: thêm đạo cụ `box`, `labelBox`, `orbitTry`, `stages`, `cashChart`, `money` (lib/props.mjs); headline nhận "\n" ép xuống dòng (lib/typhu.mjs).
