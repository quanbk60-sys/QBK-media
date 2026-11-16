# QA: Elon Musk năm 2008 (kiểm nhẹ, 16/11/2026)

Kết luận: **ĐẠT** (sau 1 vòng sửa cơ học âm lượng). Máy không nghe được chất lượng giọng đọc, cần người nghe thử.

| Hạng mục | Kết quả | Chi tiết | Giao cho |
|---|---|---|---|
| 1. Dữ kiện có nguồn | ĐẠT | 14 câu lời đều khớp dòng 1–11 trong sources.md; mục "Cố ý KHÔNG đưa vào" không lọt vào lời. Số 56 ngày = 3/8 → 28/9. | bien-kich |
| 2. Ảnh thật đúng năm, có dòng nguồn | ĐẠT | 9 khung xem: mọi ảnh có dòng "mô tả · tác giả · giấy phép" ở đáy ảnh (chữ nhỏ). Ảnh 2005 (11–15 s) ghi rõ "26/11/2005 (lần bị hoãn)", ảnh Omelek 29/7/2008 ghi "trước lần 3": không giả làm đúng sự kiện. Cảnh vẽ (rocket cháy, quỹ đạo, tiền, biểu đồ Tesla) đều có chip "Minh họa". | |
| 3. Phụ đề | ĐẠT | captions-audio.json khớp narration.txt; phụ đề y~1500, không tràn, không đè dòng nguồn (nằm ở đáy ảnh phía trên). Số đếm "36 NGÀY" ở 35 s là đang đếm lên 56. | |
| 4. Âm lượng | ĐẠT (đã sửa) | Bản đầu −16,4 LUFS. Chuẩn hóa lại loudnorm 2 lượt, giữ nguyên video: −15,0 LUFS, đỉnh −0,8 dBFS, flat factor 0. Băng >8 kHz −31 LUFS: không có tiếng sẹt; không dùng sfx. | am-thanh |
| 5. Kỹ thuật | ĐẠT | 1080×1920, 30 fps, h264+aac, 58,9 s, giải mã sạch, có final.srt. | |

Lưu ý nhỏ (không chặn): dòng nguồn trên ảnh chữ rất nhỏ trên điện thoại; chưa tới đúng −14 (còn −15, lệch 1 LU do giới hạn đỉnh); ảnh Musk 2008 đi kèm chip "Musk kể, phỏng vấn 6/2022" (ảnh chỉ minh họa người, chip nói nguồn lời). Bản gốc trước khi sửa âm lượng nằm ở thư mục scratchpad của phiên.
