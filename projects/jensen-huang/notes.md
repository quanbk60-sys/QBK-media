# Ghi chú dựng (đoàn phim, 17/11/2026): Cuộc đời Jensen Huang

- Làm theo mẫu `projects/henry-ford/` vòng 2 (kể theo dòng thời gian, mỗi câu một hình, `build_scene.py` + `mix.sh`). Phong cách `ty-phu`, không sfx, nhạc tự sáng tác.
- **Sự kiện mới phải đưa vào:** khi tra nguồn (17/11/2026) phát hiện NVIDIA thông báo ngày 12/11/2026 Jensen Huang từ chức CEO, giữa lúc HĐQT điều tra độc lập (mở 8/11/2026); Colette Kress làm CEO tạm thời. Video "cuộc đời đến nay" nên kết bằng sự kiện này, nêu trung tính (2 câu), không nhắc đời tư hay cáo buộc chưa xác nhận. Giọng hài dừng trước đoạn này.
- Tài sản: chỉ một con số có ngày, "theo Forbes, cuối ngày 12/11/2026, khoảng 143 tỷ USD" (Forbes Italia 13/11 dẫn Forbes real-time).
- Nơi sinh nguồn lệch (Đài Nam / Đài Bắc) nên lời đọc chỉ nói "Đài Loan".
- Giọng: Bodi, bản gốc 186,2 s → tempo 1,2 (`retime.py`) → 155,1 s. LEAD 0,2 s, khung kết 2,6 s → 157,6 s. Lần TTS đầu (34 câu, 674 từ) ước dài khoảng 206 s nên cắt còn 32 câu; đảo câu áo khoác da (7/2026) xuống sau câu 2025 để giữ đúng thứ tự thời gian.
- Bản TTS: lần chạy cuối dài hơn lần trước cùng nội dung (172 s → 186 s gốc) do Gemini đọc chậm hơn; vẫn nằm trong 140–170 s.

## Clip thật (Commons, CC BY 3.0), cắt bằng ffmpeg vào `clips/` (không commit, tải lại được)
Tải bản chuyển mã 720p/480p trên upload.wikimedia.org (`/transcoded/.../<tên>.webm.720p.vp9.webm`), nghỉ giữa các lần vì 429.
| Clip | Nguồn Commons | Đoạn | Dùng ở |
|---|---|---|---|
| `clips/gh2023.mp4` | `File:Gigabyte AmpereOne Arm Server, Ampere Altra Max ATX Motherboards, Nvidia Grace Hopper, Liquid Cooled.webm` (Charbax, 3/6/2023, CC BY 3.0) | 116–125 s: bo mạch Grace Hopper có chữ ký Jensen "To Gigabyte and era of AI" ở Computex 2023 | câu 24 (1.000 tỷ USD, 5/2023) |
| `clips/ny2024.mp4` | `File:PM Modi is such an incredible student, NVIDIA CEO Jensen Huang.webm` (kênh Narendra Modi, 23/9/2024, CC BY 3.0) | 20–29 s: Jensen nói chuyện, New York 22/9/2024 (âm thanh gốc bỏ) | câu 26 |
| `clips/computex2025sq.mp4` | `File:젠슨황이랑 하이파이브하고 왔습니다. (2025-06-07).webm` (눈쟁이, CC BY 3.0, quay tại Computex 5/2025) | 68–75 s, cắt khung vuông 340×340 phía trên để bỏ phụ đề tiếng Hàn in sẵn, phóng 1080 | câu 27 |
- Không lấy được bản 720p của `File:Nvidia DGX Station…webm` (429/404) nên câu DGX-1 dùng ảnh Jensen tại GTC Japan 2016.
- Clip Computex 2025 nguồn 480p nên hơi mềm khi phóng; chấp nhận vì là clip thật duy nhất có Jensen năm 2025.

## Hình
- Ảnh Commons tải bằng curl bản thumb 960/1280 px (`commons.py` liên tục bị 429 trong phiên này, curl qua được), tác giả/giấy phép lấy từ API extmetadata, ghi trong `photos/commons.json`.
- 4 thẻ chữ Minh họa (Thái Lan → Mỹ; đổi chác đọc chữ/tập tạ; hạng 3 bóng bàn 1978; IPO 1999): không có ảnh tự do của các khoảnh khắc này.
- Ảnh không cùng năm với câu (chân dung 2014 cho câu sinh 1963, ảnh quán Denny's ở Oregon năm 2024, trụ sở 2005 cho câu 1993, ảnh 2024 cho câu từ chức) đều ghi năm chụp trên nhãn.

## Âm thanh
- Nhạc: `music.py audio/music.wav --dur 157.7 --mood cinematic --rise 95 --seed 7 --bpm 76` (dâng từ đoạn AI, 2012). Trộn bằng `mix.sh` (nhạc ×0,30, sidechain, loudnorm 2 lượt đích −14).
- Render: `node studio/engine/render.mjs projects/jensen-huang/scene.json --name raw` rồi `./mix.sh`.

## Vòng 1 (góp ý 17/11/2026, khôi phục từ gói vá không kèm nhị phân)
- Câu 29 → 29a–29e (feedback.md). Thu lại toàn bộ giọng: `tts.py narration.txt audio/narration-orig.wav --voice Bodi` (211,6 s) → `atempo=1.2` → 176,3 s, `align.py` → 36 câu. LEAD 0,2 + kết 2,6 → 179,0 s.
- Nhạc: `music.py audio/music.wav --dur 179.0 --mood cinematic --rise 99 --seed 7 --bpm 76`.
- Ảnh tải lại bằng curl theo commons.json; clip tải lại bản transcoded (Computex 2025 crop `340:340:290:0`).
- mix.sh: loudnorm linear chỉ ra −15,5 LUFS (trần đỉnh), thêm bước bù gain + alimiter → −14,2 LUFS, đỉnh −0,8.
- Đoạn mới chỉ dùng ảnh Jensen một mình; bỏ ảnh Nhà Trắng ở câu tin tình báo vì có người khác trong ảnh.
- Bản tải lên app 1080×1920: `output/final-app.mp4` (x264 2 lượt 480 kbps, 14,0 MB).
