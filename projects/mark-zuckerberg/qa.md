# QA: Cuộc đời Mark Zuckerberg (kiểm định, 17/11/2026)

Kết luận: **ĐẠT**. Máy không nghe được chất lượng giọng đọc, cần người nghe thử.

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| 1. Đúng yêu cầu người dùng | ĐẠT | Câu 1 nói với người xem về việc lướt Facebook mỗi ngày (kèm 3,64 tỉ người dùng mỗi ngày). Câu cuối đúng ý: "Bạn muốn video tiếp theo mình làm về nhân vật nào? Để lại dưới bình luận nhé." (thẻ "VIDEO TIẾP THEO LÀ AI? / ĐỂ LẠI DƯỚI BÌNH LUẬN" giữ thêm 2 s cuối). |
| 2. Không có thang năm | ĐẠT | `grep '"timeline"' scene.json` = 0; build_scene.py có assert chặn `timeline`. Soi 29 khung (cuối mỗi cảnh) và contact sheet của engine: vùng dưới chỉ có tiêu đề cố định, bộ đếm (khi có con số) và phụ đề. Ngày tháng nằm ở chip góc trên trái. |
| 3. Có video thật | ĐẠT | 5 cảnh là clip (câu 1, 2, 14, 20, 28): buổi hỏi đáp tại trụ sở Facebook 20/4/2011 và buổi thảo luận GES 2016 tại Stanford 24/6/2016, đều do Nhà Trắng quay, PD-USGov-POTUS, đã đọc wikitext trang File: trên Commons. Clip GES lia từ Obama sang Zuckerberg. |
| 4. Dữ kiện có nguồn | ĐẠT | 29 câu khớp 29 dòng trong sources.md. Chỗ nguồn lệch dùng cách nói an toàn ("tháng 10 năm 2003", "mùa hè năm đó", "khoảng một tỉ", "tới 87 triệu", "hơn 230 tỉ"). Tài sản ghi "theo Forbes ngày 13/11/2026" (Forbes Perú, đối chiếu Forbes Italia 5/11). Không câu trích "Zuckerberg nói". ConnectU, Cambridge Analytica, điều trần, FTC chỉ nêu sự kiện, giọng trung tính. Không nêu tên người tư nhân. |
| 5. Ảnh/clip có giấy phép, credit hiện | ĐẠT | 18 ảnh Commons (CC0 không dùng; PD, CC BY 2.0/2.5, CC BY-SA 2.0/3.0/4.0) + 5 clip PD. Mỗi ô hình có nhãn "mô tả, ngày · tác giả · giấy phép" (soi phóng to: đọc rõ). Ảnh chụp khác năm sự kiện ghi rõ năm chụp (Harvard Yard 2014/2009, Kirkland 2013, Palo Alto 2009, Praha 2013, biển Meta 2022...). 5 thẻ chữ có chip "Minh họa" (1984, Facemash, News Feed, điều trần, FTC). Không người que, không ảnh/clip AI. |
| 6. Phụ đề | ĐẠT | final.srt 119 dòng, ghép lại khớp 100% narration.txt; phụ đề y≈1500 không che ảnh; từ khóa vàng; bộ đếm không chồng tiêu đề. |
| 7. Âm lượng, âm thanh | ĐẠT | −14,3 LUFS, đỉnh thật −0,6 dBTP (loudnorm 2 lượt + nâng 1,1 dB, limiter). Không sfx. Nhạc cinematic tự sáng tác, hạ dưới giọng (sidechain). |
| 8. Kỹ thuật | ĐẠT | 1080×1920, 30 fps, h264 + aac, 167,2 s, 55,6 MB. Bản tải về: 1080p 11,9 MB, 720p 8,2 MB, 480p 5,1 MB; app.mp4 = bản 1080p 11,9 MB (≤ 14 MB). Thumbnail: khung câu tài sản, bỏ phụ đề. |

Ghi chú: cảnh điều trần 4/2018 dùng thẻ chữ vì Commons không có clip/ảnh tự do của phiên điều trần (chỉ có bản tin MSNBC; bản VOA có thể chứa cảnh của hãng tin khác). Câu 25 và 26 cùng dùng ảnh biển Meta (khung khác nhau).
