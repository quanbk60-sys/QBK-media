# Truyện Thánh Gióng

- Slug `thanh-giong`, request `s4bsunff2rxsqybchpuk` (16/12/2026).
- Phong cách: `lemo-thuy-mac` (Thủy mặc · Lemo, skill `lemo-opuscar`, ink-wash); mẫu gần nhất `projects/tran-quoc-tuan`.
- Khung: 9:16, TikTok, 1080×1920. Độ dài đoàn phim chọn: lời 143,2 giây (giọng Bodi 1,2x) + thẻ kết = **146,5 giây**.
- Âm thanh: giọng Bodi (`studio/tools/tts.py`, tăng tốc 1,2x, rút khoảng lặng dài như mẫu), nhạc nền tự sáng tác ngũ cung Rê (cổ cầm, sáo, trống trầm có cao độ). Không tiếng làm từ nhiễu. Không cổng duyệt kịch bản.

## Hiểu yêu cầu
- Lời người dùng: "Cắt storyboard ra thành các ảnh không có chữ. Câu chuyện phải tìm nguồn chuẩn, không thêm bớt. Làm chi tiết."
- Mục tiêu: kể trọn truyền thuyết Thánh Gióng cho người xem TikTok, đúng bản chuẩn (SGK Ngữ văn 6), đủ chi tiết từ lúc bà mẹ ướm vết chân đến dấu tích và hội Gióng.
- "Cắt storyboard": 6 ảnh người dùng đã là ảnh rời, không có chữ. Đoàn phim cắt mỗi ảnh thành nhiều shot (khung cận vào từng chi tiết: vết chân, bàn chân, cậu bé, sứ giả, thúng gạo, đầu ngựa phun lửa, roi gãy, rễ tre, bộ giáp trên đá...). Không vẽ thêm, không sửa nội dung ảnh; chỉ xóa dấu sao Gemini.
- "Không thêm bớt": lời bám sát văn bản "Thánh Gióng" trong SGK Ngữ văn 6, chỉ lược vài chữ cho gọn câu đọc, không thêm tình tiết. Một câu dữ kiện cuối về UNESCO 2010 có nguồn.
- Mở bằng câu móc (đứa trẻ lên ba chưa biết nói, cất tiếng là xin đi đánh giặc), kết bằng câu hỏi ngắn.
- **Bắt buộc có:** Hùng Vương thứ sáu, làng Gióng (Phù Đổng), ướm vết chân, thụ thai mười hai tháng, lên ba không nói không cười không đi; giặc Ân, sứ giả, tiếng nói đầu tiên xin ngựa sắt, roi sắt, áo giáp sắt; lớn nhanh như thổi, làng góp gạo; vươn vai thành tráng sĩ; ngựa phun lửa; roi gãy nhổ tre; núi Sóc cởi giáp bay về trời; Phù Đổng Thiên Vương, đền thờ; tre đằng ngà, ao hồ, làng Cháy; hội Gióng.
- **Không được có:** dữ kiện không nguồn, người thật, người que, ảnh do đoàn phim tạo bằng AI, vẽ người bằng code, tiếng nhiễu (sẹt sẹt).
- Giả định: lời đọc theo bản SGK (bản phổ biến nhất); dị bản (Lĩnh Nam chích quái, Việt điện u linh, Kho tàng truyện cổ tích Việt Nam của Nguyễn Đổng Chi) không đưa vào để khỏi "thêm". Chữ "làng Gióng · nay là làng Phù Đổng" trên mảnh giấy theo câu cuối của văn bản SGK.

## Tư liệu người dùng gửi (6 ảnh, `inputs/anh/`, auto: false)
Chung: 1530×2720 (đã 9:16), tranh màu nước kiểu thủy mặc, không có chữ. `tools/prep_images.py` xóa dấu sao Gemini ở góc phải dưới bằng mảng giấy lân cận (giữ vân giấy), giữ nguyên kích thước → `lemo/img/01..06.jpg`. Ảnh phủ kín khung, chỉ đẩy/lia máy và cắt cận; hiệu ứng code nhẹ (mưa, sương, quầng đèn, tia lửa, vệt sáng) không đè lên mặt.
| Ảnh | Nội dung | Shot dùng (giờ trong phim) |
|---|---|---|
| 4324 → 01 | Bà mẹ ngoài đồng mưa, vết chân khổng lồ | toàn cảnh bà ra đồng (15,3 s); cận vết chân và bàn chân ướm thử (18,2 s) |
| 4325 → 02 | Gian nhà tre: bà mẹ, cậu bé trên chõng, sứ giả cầm chiếu | cận cậu bé lên ba (26,6 s); cận sứ giả (36,2 s); cận mẹ và bé lúc cất tiếng nói (40,3 s); toàn cảnh lúc xin ngựa sắt, roi sắt, áo giáp sắt (44,5 s) |
| 4326 → 03 | Chàng trai cao lớn giữa làng, dân làng mang gạo, chum, rổ cà | ngước máy "lớn nhanh như thổi" (59,2 s); cận nhà tranh (64,7 s); lia qua thúng gạo (68,9 s); vươn vai thành tráng sĩ (81,3 s) |
| 4327 → 04 | Gióng mặc giáp cưỡi ngựa sắt phun lửa, vung roi sắt | móc mở (0 s); roi, giáp, ngựa sắt (78,1 s); cận đầu ngựa hí (87,6 s); cận tráng sĩ cầm roi (90,5 s); toàn cảnh xông trận (93,2 s) |
| 4328 → 05 | Gióng nhổ cụm tre, roi gãy dưới đất, quân giặc sau lưng | cận quân giặc cầm khiên (giặc Ân, 32,7 s); roi gãy (98,5 s); rễ tre đến ngọn tre (100,2 s); quật giặc, tàn quân (103 s) |
| 4329 → 06 | Giáp sắt bỏ trên tảng đá, người và ngựa bay lên trời, dân bái vọng | núi Sóc (106,4 s); cận bộ giáp (108,9 s); bay lên trời (112,2 s); dân bái vọng + 扶董天王 (114,8 s); đền Phù Đổng, hội tháng Tư (130,8 s) |
Đoạn không có ảnh: vẽ mực bằng code, không có người: làng Gióng đời Hùng Vương (núi, sương, tre, 雄王), mười hai vầng trăng (mười hai tháng), lò rèn (鐵 馬, tia lửa), chân núi Trâu, tre đằng ngà vàng óng, ao hồ vết chân ngựa, làng Cháy (lửa, khói), Hội Gióng · UNESCO (會), thẻ kết 扶董天王.
