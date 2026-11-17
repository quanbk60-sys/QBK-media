# QA: Cuộc đời Jensen Huang (vòng 1, 17/11/2026)

Kết luận: **ĐẠT**. Máy không nghe được chất lượng giọng đọc, cần người nghe thử (nhất là 5 câu mới 29a–29e, 136–165 s).

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| 1. Góp ý vòng 1 | ĐẠT | Câu 29 thay bằng đúng 5 câu 29a–29e trong feedback.md (giữ nguyên chữ), 31 câu khác giữ nguyên; tổng 36 câu, 179,0 s. Giọng đoạn mới trung tính, không đùa; mỗi ý ghi ai nói/ai đưa tin; tin WSJ có "dẫn nguồn tin" + "NVIDIA không xác nhận" cả lời lẫn thẻ chữ. |
| 2. Dữ kiện có nguồn | ĐẠT | 36 câu khớp 36 dòng sources.md (thêm 29a–29e từ feedback.md: thông cáo HĐQT 8/11, CBC, CNBC, WSJ qua Yahoo Finance, Newsweek, Washington Post, 8-K, ABC, NPR). Không nêu tên, không ảnh người phụ nữ; không đưa tin "mối quan hệ thứ ba". |
| 3. Hình đoạn mới | ĐẠT | Chỉ ảnh Jensen một mình đã có trong photos/commons.json: GTC Japan 2016 ("THEO BÁO CHÍ MỸ"), CES 2017 cận ("8/11 · THƯ GỬI NHÂN VIÊN"), chân dung 2014 ("HĐQT ĐIỀU TRA ĐỘC LẬP"), ảnh 2006 ("THEO WSJ · NVIDIA KHÔNG XÁC NHẬN"), ảnh 13/5/2024 ("TỪ CHỨC SAU 33 NĂM", "NVIDIA không nêu lý do"). Không dùng ảnh Nhà Trắng cho câu tin tình báo vì trong ảnh có người khác. |
| 4. Khôi phục nhị phân | ĐẠT | Tải lại đủ 23/23 ảnh Commons theo commons.json (curl, 3 lần 429 rồi qua); tải lại 3 video Commons (720p, 720p, 480p) và cắt lại clip theo notes.md (Computex 2025: crop 340×340 x=290 y=0, 3 s đầu dùng không lộ phụ đề Hàn). Thu lại toàn bộ giọng Bodi (211,6 s gốc → tempo 1,2 → 176,3 s), căn 36 câu; nhạc music.py cinematic seed 7, 179 s, rise 99 s. Không thay ảnh nào. |
| 5. Chữ và phụ đề | ĐẠT | check_layout.mjs: 0 lỗi. Soi 13 khung (đầu, giữa, 3 clip, 5 cảnh mới, kết): thẻ chữ, dòng nguồn, phụ đề không chồng nhau. |
| 6. Âm lượng | ĐẠT | −14,2 LUFS, đỉnh −0,8 dBFS. loudnorm 2 lượt chỉ đạt −15,5 vì trần đỉnh nên mix.sh thêm bước bù gain + limiter. Không sfx, âm gốc clip bỏ. |
| 7. Kỹ thuật | ĐẠT | final.mp4 1080×1920, 30 fps, h264 + aac, 179,0 s, 74 MB; bản app final-app.mp4 14,0 MB (1080×1920); renditions 13,6/10,7/7,0 MB; thumb.jpg. |

Còn lại: gói phong cách mẫu `studio/engine/examples/styles/ty-phu/photos/*.jpg` chưa tải lại (không cần cho video này).
