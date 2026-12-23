# Kiểm định nhẹ · Trần Quốc Tuấn · Hưng Đạo Đại Vương (01/12/2026)

Kết luận chung: **ĐẠT** (còn ghi chú, không có lỗi chặn).

| Hạng mục | Kết quả | Chi tiết | Giao cho |
|---|---|---|---|
| Sử liệu | ĐẠT | Mọi câu trong `narration.txt` có dòng trong `sources.md`. Tra lại 3 mục "cần đối chiếu": Sát Thát (Việt Nam sử lược, sách giáo khoa), Ô Mã Nhi bị bắt (Wikipedia en ghi tù binh), gia phong Đại Vương năm 1289. Đã sửa lời đoạn 2 (tước Hưng Đạo Vương, chức Quốc công Tiết chế, gia phong Đại Vương) và đoạn 11 (bỏ câu lặp) **trước khi thu giọng**. Hai giai thoại ghi "tương truyền" cả trong lời lẫn mảnh giấy trên hình suốt cảnh 3, 4 | bien-kich |
| Chữ trên hình | ĐẠT | Chỉ dùng dữ kiện đã có trong lời: 白藤江, 陳國峻, 興道大王, 忠, 讓, 戰, 檄將士, 白藤, 寬紓民力; giấy ghi "điện Diên Hồng · 1284", "1285", "Hàm Tử · Chương Dương · Tây Kết", "vùng biển Vân Đồn", "bãi cọc ngầm · 1288", "Bạch Đằng · 1288", "Ô Mã Nhi · Phàn Tiếp bị bắt sống", "1300", "khoan thư sức dân" | dung-phim |
| Chính tả, phụ đề | ĐẠT | 83 phụ đề ghép lại khớp đúng `narration.txt` (so máy). Tên riêng viết hoa đúng. Có `output/final.srt` | dung-phim |
| Bố cục, vùng an toàn | ĐẠT | Soi khoảng 60 khung trên 4 đoạn render (mỗi cảnh, mỗi lần đổi cảnh). Phụ đề x 50–930, đáy y 1606 (tránh 250 px đáy, 140 px cột phải); chữ Hán, ấn, giấy đều x ≤ 930. Đã sửa trước khi ghép: chữ đè thân/ngực nhân vật (cảnh 2, 3, 4), 戰 sát đầu vua (cảnh 5), ấn son đè chuôi kiếm cảnh 2 (vá khung 336–816 sau render, nối liền không lệch khung) | dung-phim |
| Ảnh người dùng | ĐẠT | 12 ảnh phủ kín 9:16, không méo, không vẽ lên mặt; zoom tối đa 1,45 ở đầu cảnh 1 rồi lùi về 1,0. Ghi chú: ảnh 07 vẽ sẵn chữ "殺韃" trên tay (đúng nội dung) | — |
| Nhịp hình | ĐẠT | Không cảnh nào đứng yên: máy đẩy/lia liên tục, sương, mưa, nước, lửa chạy suốt; mở bằng giọt mực loang (0–1,3 s), chữ 白藤江 hiện ở giây 2,2 | dung-phim |
| Âm thanh | ĐẠT | final.mp4 −14,2 LUFS, đỉnh −1,7 dBFS; app.mp4 −14,2 LUFS, đỉnh −1,1 dBFS. Giọng ≈ −19,5 dB, nền dưới giọng ≈ −27,7 dB. Nhạc chỉ cổ cầm, sáo sin, trống trầm và nền trầm có cao độ; không tiếng làm từ nhiễu. Máy không nghe được chất lượng giọng: cần người nghe thử | long-tieng |
| Kỹ thuật | ĐẠT | Giải mã không lỗi. 1080×1920, h264 + aac, **24 fps** (theo mẫu Lemo, không phải 30 fps như checklist chung). 182,5 giây (giọng 179,0 giây + thẻ kết), hình và tiếng bằng nhau. Dài hơn mục tiêu kênh 60–90 giây theo yêu cầu "thật chi tiết", vẫn dưới 3 phút một chút (3 phút 2,5 giây: TikTok cho phép, Shorts tính tới 3 phút) | dung-phim |
| File | ĐẠT | `output/final.mp4` 177 MB (không commit), `output/app.mp4` 14,5 MB (1080×1920, nén hai lượt), `output/renditions/` Cao 12,7 MB, Vừa 12,9 MB, Nhẹ 8,6 MB, `output/thumb.jpg` | dung-phim |

## Ghi chú
- `renditions.py` lấy số dòng làm chiều cao (`scale=-2:1080`), nên với video dọc bản "Cao 1080p" thực ra là 608×1080, "Vừa" 405×720, "Nhẹ" 270×480. Vì vậy `app.mp4` không lấy bản Cao mà nén riêng 1080×1920 hai lượt (≈0,5 Mbps hình), nét hơn rõ khi so khung. Nên sửa công cụ cho video dọc (đổi cạnh ngắn) ở phiên khác.
- Thời lượng 182,5 giây hơi quá 3 phút cho YouTube Shorts nếu kênh muốn chắc chắn: có thể cắt thẻ kết 3,5 giây cuối (lời đã hết ở 178,7 giây).
