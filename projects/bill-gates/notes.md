# Ghi chú dựng (đạo diễn, 19/11/2026)
- Kịch bản 34 câu theo trình tự thời gian; giọng Bodi gốc 212,9 s → atempo 1,2 (retime.py) → 177,4 s. LEAD 0,2 s, khung kết +2,0 s. Tổng ≈ 179,6 s.
- Clip: API Commons và ảnh gốc hay báo 429. Cách làm như mẫu Zuckerberg: tải bản 240p để soi khung (contact sheet mỗi 20 s rồi mỗi 2–3 s), sau đó cắt đúng đoạn bằng `ffmpeg -ss … -i <url bản gốc>` (HTTP range), ghi tay `clips/clips.json` theo định dạng clips.py. clips/ không commit (.gitignore), tạo lại được từ start/dur trong clips.json.
- Clip Modi 2024 có phụ đề và đồ họa in sẵn ở đáy: cắt bỏ 16% dưới (`crop=iw:ih*0.84:0:0`) và chỉ lấy cảnh rộng ngoài vườn (không có khung chữ).
- Hoạt cảnh khởi động Windows 1.0 trên Commons chỉ là màn hình xanh + MS-DOS Executive, không có logo: bỏ. Câu móc dùng ảnh trụ sở Microsoft.
- Clip Lễ trao Huân chương Tự do (bản 1080 của Thư viện Obama) thật ra là khung 720p có viền đen: cắt `crop=1280:720:320:180`. Clip ITU đoạn đầu có 1,2 s tối và dòng chức danh bị cắt ở ô vuông: dùng đoạn 108–115 s.
- Ảnh tải bằng curl (thumbnail 1280/960 px, thử lại khi 429) và đọc wikitext từng trang File: vì commons.py (urllib) bị 429 liên tục; metadata thô ghi vào commons.json.
- Không dùng `timeline` (người dùng đã yêu cầu bỏ thang năm ở video Zuckerberg; giữ nhất quán). Ngày tháng ở chip vàng góc trên trái.
- Không sfx. Nhạc: `/usr/bin/python3 music.py audio/music.wav --dur <END> --mood cinematic --rise <câu Microsoft ra đời> --seed 11 --bpm 76`. Trộn bằng `mix.sh` (nhạc ×0,30, sidechain theo giọng, loudnorm 2 lượt đích −14).
- Render: `node ../../studio/engine/render.mjs scene.json --name raw` rồi `./mix.sh`.
