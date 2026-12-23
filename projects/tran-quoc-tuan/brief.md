# Trần Quốc Tuấn · Hưng Đạo Đại Vương

- Slug `tran-quoc-tuan`, request.json tạo 2026-12-01.
- Phong cách: `lemo-thuy-mac` (Thủy mặc · Lemo, skill `lemo-opuscar`; mẫu `projects/lam-xung-bao-tu-dau`).
- Khung: 9:16, TikTok, 1080×1920. Độ dài đoàn phim chọn (lengthAuto): khoảng 173 giây giọng Bodi 1,2x, 748 từ, 12 đoạn lời.
- Âm thanh: giọng Bodi (tts.py, retime 1,2x theo `studio/lessons.md`), nhạc nền tự sáng tác ngũ cung, không tiếng nhiễu. Không cổng duyệt kịch bản (`gateScript: false`).

## Hiểu yêu cầu
- Mục tiêu: video lịch sử về Trần Quốc Tuấn, "thật chi tiết", dùng đủ 12 ảnh người dùng gửi, mỗi ảnh một cảnh, đúng thứ tự.
- Ảnh và kịch bản người dùng gửi chỉ để tham khảo: giữ ý các cảnh, nhưng kiểm lại nguồn, chỗ nào chưa chắc thì "tương truyền" hoặc bỏ.
- Ảnh phải vừa khung TikTok, bỏ nhãn Gemini.
- Mạch kể: móc mở (ba lần kháng Nguyên Mông) → giới thiệu → hai giai thoại (tương truyền) về lòng trung và đại cục → Diên Hồng → Hịch tướng sĩ → Sát Thát → câu nói trước quân vương 1285 → cọc Bạch Đằng → trận 1288 → bắt Ô Mã Nhi, Phàn Tiếp → lời dặn khoan thư sức dân, câu hỏi kết.
- Không được có: dữ kiện không nguồn, người que, người thật, ảnh AI do đoàn phim tạo, năm sinh nói cứng.

## Tư liệu người dùng gửi (12 ảnh, `inputs/anh/`)
Chung: giữ nguyên nội dung ảnh; cắt hoặc đặt lại cho đủ 9:16 (ảnh dọc 1512×2688 cắt nhẹ; ảnh jpg kiểm kích thước, thiếu thì đặt trong khung giấy thủy mặc, không kéo méo); xóa dấu ngôi sao Gemini ở góc phải dưới theo yêu cầu người dùng (vá bằng nền lân cận); chỉ lia, zoom, hiệu ứng code (sương, lửa, mưa), không vẽ lên mặt nhân vật.
| Ảnh | Nội dung | Cảnh, cách dùng |
|---|---|---|
| 3271 | Sông Bạch Đằng, bãi cọc lúc nước ròng | 1, mở đầu: lùi từ gốc cọc ra toàn cảnh |
| 3272 | Ông giáp, áo choàng đỏ, cầm kiếm trên đồi | 2, giới thiệu: đẩy lên mặt |
| 3273 | Ông cầm kiếm, người trẻ áo tím quỳ | 3, giai thoại Trần Quốc Tảng, ghi "tương truyền" (ảnh không có chi tiết riêng nên mô tả vừa đủ) |
| 3274 | Ông dội nước tắm cho một người bên bến sông | 4, tương truyền, Trần Quang Khải |
| 3275 | Bô lão giơ tay trong điện, vua ngồi trên | 5, Diên Hồng (Thượng hoàng triệu, lời đã chỉnh đúng) |
| 3276 | Tướng trên chòi cao, cờ đỏ, giơ cuộn giấy | 6, Hịch tướng sĩ |
| 3277 | Cánh tay thích "Sát Thát" | 7, cận cảnh |
| 3278 | Thuyền đêm mưa, ông quỳ trước người áo vàng, hộp gỗ | 8, câu "chém đầu thần trước" (không nêu tên vua) |
| 3279 | Quân đóng cọc sông Bạch Đằng | 9 |
| 3280 | Thuyền Nguyên cháy, vỡ | 10, trận 1288 |
| 3282 | Tướng Nguyên bị trói quỳ trước ông | 11, Ô Mã Nhi (ảnh không ghi tên, lời nói cả Ô Mã Nhi và Phàn Tiếp) |
| 3284 | Ông già nằm bệnh, vua trẻ áo vàng bên giường | 12, lời dặn 1300, kết |

## Giả định
- Dùng 12 cảnh đều là ảnh người dùng; không vẽ cảnh bằng code thêm, chỉ lớp hiệu ứng, đề từ, ấn son.
- Giọng 1,2x ước 4,3 từ mỗi giây (theo phim Lâm Xung: 171,6 giây); thời lượng thật có sau khi thu giọng.
- Người nghe câu "chém đầu thần" nguồn lệch (Thượng hoàng Thánh Tông hay vua Nhân Tông): lời nói trung tính "bậc quân vương".
- Hai giai thoại (Quốc Tảng, Quang Khải) là dân gian, để "tương truyền".
- Thời gian ước, năm 1258 chỉ nhắc gián tiếp ("ba lần").

## scriptCheck
1. Mục tiêu "thật chi tiết", 748 từ khoảng 173 giây: đạt (trong 160–200).
2. 12 đoạn khớp 12 ảnh theo thứ tự, ảnh nào cũng được dùng: đạt.
3. Móc mở "ba lần... đừng hàng", kết bằng khoan thư sức dân và câu hỏi: đạt.
4. Dữ kiện đều có dòng trong sources.md; giai thoại ghi "tương truyền"; không nêu năm sinh; mục "cần đối chiếu" (Sát Thát, Ô Mã Nhi) để kiểm định tra Toàn thư.
5. Số viết bằng chữ, không ký tự lạ; Diên Hồng ghi đúng Thượng hoàng triệu tập.
