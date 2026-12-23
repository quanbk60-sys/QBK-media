# Kiểm định · Truyện Thánh Gióng (16/12/2026)

Kết luận chung: **ĐẠT** (còn ghi chú, không có lỗi chặn).

| Hạng mục | Kết quả | Chi tiết | Giao cho |
|---|---|---|---|
| Nguồn, không thêm bớt | ĐẠT | Mọi câu trong `narration.txt` có dòng trong `sources.md`, theo đúng thứ tự tình tiết của văn bản SGK Ngữ văn 6. Không dùng chi tiết dị bản. Câu UNESCO 2010 có nguồn UNESCO (hồ sơ 00443) và Tiền Phong. Ghi chú: phiên bị chặn mạng tới Wikipedia/Wikisource nên đối chiếu qua kết quả tìm kiếm; nên đọc soát lại với bản SGK một lần | bien-kich |
| Đủ ý bắt buộc | ĐẠT | Hùng Vương thứ sáu, làng Gióng/Phù Đổng, ướm vết chân, mười hai tháng, lên ba không nói cười đi, giặc Ân, sứ giả, câu xin ngựa sắt · roi sắt · áo giáp sắt, lớn nhanh như thổi, góp gạo, vươn vai, ngựa phun lửa, roi gãy nhổ tre, núi Sóc cởi giáp bay về trời, Phù Đổng Thiên Vương, đền thờ, tre đằng ngà, ao hồ, làng Cháy, hội tháng tư, UNESCO 2010. Mở bằng câu móc, kết bằng câu hỏi | bien-kich |
| Chính tả, phụ đề | ĐẠT | 72 phụ đề ghép lại khớp đúng `narration.txt` (so máy; chỉ đổi "hai nghìn không trăm mười" thành 2010 trên chữ). Phụ đề theo khoảng lặng thật (`align.py`). Có `output/final.srt` | dung-phim |
| Khớp lời – hình | ĐẠT | 34 shot đổi đúng đầu câu (vết chân ở "vết chân rất to", sứ giả ở "truyền sứ giả", ba mảnh giấy ở ngựa sắt/roi sắt/áo giáp sắt, roi gãy ở "Bỗng roi sắt gãy", bộ giáp ở "cởi giáp sắt", bay lên ở "bay lên trời"...). Ghi chú: ảnh 4325 vẽ cậu bé đang cười và giơ tay, nên shot "lên ba không biết nói, biết cười" có hình bé đang cười (ảnh người dùng, không sửa); ảnh 4327 dùng cho câu móc trước khi kể (hình tráng sĩ sau này) | dung-phim |
| Bố cục, vùng an toàn | ĐẠT | Soi 36 khung final.mp4 + 47 khung xem thử. Phụ đề x 50–930, đáy y 1606 (tránh 250 px đáy, cột phải 140 px), không đè mặt. Đã sửa lượt 1: chữ/giấy đè cằm chàng trai, đè khố, 竹 và ấn son đè mặt tráng sĩ, ấn bìa đè đầu ngựa | dung-phim |
| Ảnh người dùng | ĐẠT | Đủ 6 ảnh, giữ nguyên nội dung, không vẽ lên người; chỉ xóa dấu sao Gemini (vá bằng nền lân cận, soi cận cả 6 góc). Không có chữ trong ảnh. Cảnh vẽ bằng code không có người | dung-phim |
| Âm thanh | ĐẠT | final.mp4 −14,2 LUFS, đỉnh −2,1 dBFS; app.mp4 −14,2 LUFS, đỉnh −1,7 dBFS. Giọng ≈ −19,1 dB, nền dưới giọng ≈ −27,9 dB. Nhạc chỉ cổ cầm, sáo sin, trống trầm, nền trầm có cao độ: năng lượng trên 6 kHz của đoạn chỉ có nhạc 0,001% (không tiếng nhiễu sẹt sẹt). Máy không nghe được chất giọng: cần người nghe thử | long-tieng |
| Kỹ thuật | ĐẠT | 1080×1920, h264 + aac, 24 fps (theo Lemo), 146,5 giây, hình và tiếng bằng nhau | dung-phim |
| File | ĐẠT | `output/final.mp4` 128 MB (không commit), `output/app.mp4` 14,6 MB (1080×1920, nén hai lượt ≈0,69 Mbps hình), `output/renditions/` Cao 14,2 MB, Vừa 12,3 MB, Nhẹ 6,7 MB, `output/thumb.jpg` | dung-phim |

## Ghi chú
- `renditions.py` lấy số dòng làm chiều cao nên bản "Cao 1080p" của video dọc thực ra 608×1080 (như phim Trần Quốc Tuấn). `app.mp4` nén riêng 1080×1920.
- Bản app nén 14,6 MB nên hơi mềm so với bản gốc.

## Vòng 2: bỏ chữ Hán (16/12/2026) · ĐẠT
- Regex `[㐀-鿿]` trên `lemo/film.js`, `main.js`, `fonts/fonts.css`, `index.html`: 0 kết quả (kể cả comment). Phông chữ Hán đã gỡ. Ấn son còn 9 lần nhưng là ô son trơn, không nét khắc.
- Thay bằng chữ quốc ngữ viết mực (Cormorant): "Ngựa sắt" + "roi sắt · áo giáp sắt" (52,9–55 s), "Hội Gióng" (135,5 s, bỏ mảnh giấy "Hội Gióng" trùng), thẻ kết "Phù Đổng / Thiên Vương" (143,5 s, dòng nhỏ đổi thành "truyền thuyết"). Ảnh bìa chỉ còn "Thánh Gióng".
- Soi 18 khung xem thử (6,5 · 8,5 · 34 · 48 · 54 · 55,6 · 75 · 95 · 101 · 107 · 116 · 136 · 138 · 139 · 144 · 144,6 · 145,5 s, ảnh bìa) + 7 khung app.mp4: không còn chữ Hán, chữ mới không đè mặt, không đè phụ đề (đáy y 1606), trong cột x ≤ 930.
- Thời gian 34 shot không đổi; tiếng lấy nguyên track AAC của bản cũ (`inputs/old/bbb30ff6….mp4`, đã khớp phụ đề), không lồng tiếng, không trộn lại.
- `output/final.mp4` 126 MB, 1080×1920, 24 fps, hình 146,5 s (3516 khung), tiếng 146,52 s. `output/app.mp4` 14,6 MB (1080×1920, hai lượt 660 kbps + aac 128k). `output/renditions/` Cao 14,2 MB (608×1080), Vừa 12,2 MB (406×720), Nhẹ 6,7 MB (270×480). `output/thumb.jpg` mới.
