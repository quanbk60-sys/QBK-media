# Brief: Vẽ động cơ ô tô bằng chuột

- **Chủ đề:** vẽ mặt cắt động cơ ô tô 4 kỳ trong một phần mềm vẽ. Con trỏ chuột tự đưa nét vẽ (code chuyển động).
- **Mảng:** khoa học dễ hiểu, kiểu timelapse vẽ.
- **Phong cách:** mới, "Paint timelapse". Quay màn hình một phần mềm vẽ giả lập (QBK Paint, giao diện riêng, không mượn thương hiệu nào), nét chuột hơi run, tô bằng xô màu. Dựng bằng script riêng `build.mjs` (@napi-rs/canvas của engine + ffmpeg).
- **Lựa chọn của người dùng (19/12/2026):** không lời đọc (timelapse); vẽ mặt cắt thấy bên trong; nét chuột kiểu Paint.
- **Trình tự vẽ** (theo mẫu "AI cầm chuột vẽ Mona Lisa" người dùng từng gửi): phác nét → đổ màu → tô khối sáng tối → chi tiết và ghi chú → lưu PNG. Cuối video bức vẽ "nổ máy" chạy đủ 4 kỳ.
- **Độ dài:** khoảng 48 giây. Âm thanh gồm tiếng click, tiếng đổ màu, nhạc nền tự tổng hợp (không vướng bản quyền) và tiếng nổ máy. Không có tiếng bút sột soạt (theo lessons).
