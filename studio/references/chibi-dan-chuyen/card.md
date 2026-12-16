# Chibi dẫn chuyện (cùng video TikTok với thẻ quảng cáo 2.5D, người dùng gửi 16/12/2026)

- Nguồn: phần sau (từ khoảng giây 18 đến 230) của video `vt.tiktok.com/ZSGmF1KQP`. Ảnh khung: [`../quang-cao-25d/contact.png`](../quang-cao-25d/contact.png).
- Mẫu dùng một nhân vật chibi riêng của kênh đó. QBK **không chép nhân vật**, tự vẽ nhân vật riêng tên **Bin** bằng SVG (`studio/engine3d/chibi.js`): tóc đen có chỏm, áo khoác cam in chữ QBK, má hồng.
- Phong cách engine: **`chibi-dan-chuyen`** (engine3d, cảnh phẳng nên dựng rất nhanh, khoảng 27 s cho 12 s video). Phim mẫu `studio/engine3d/examples/chibi-dan-chuyen-demo.json`.

## Đặc trưng học được
- Nền xanh than gần đen, có lưới mờ và quầng cam ở góc. Nhân vật đứng dưới màn hình, vừa nói vừa diễn tay.
- Nội dung đặt ở nửa trên: cửa sổ ứng dụng có ba chấm màu, lưới thẻ ảnh, danh sách nhãn tính năng, thanh tiến trình, bong bóng câu hỏi. Mỗi thứ bật ra đúng lúc lời đọc nhắc tới.
- Tiêu đề trắng to, từ khóa màu cam. Phụ đề ngắn, từ khóa cam.

## Đã có
- Nhân vật `presenter`: 9 tư thế (idle, present, point, wave, think, thumbs, shrug, cheer, surprise), 7 biểu cảm (happy, smile, surprise, think, wink, worry, proud), tự chớp mắt, thở nhẹ, miệng mấp máy theo âm lượng giọng đọc (không có giọng thì theo phụ đề). Đổi tư thế theo thời gian bằng `poses`. 3 màu áo (`cam`, `xanh`, `den`).
- `bubble` (bong bóng lời thoại), `window` (cửa sổ app, các dòng hiện dần có dấu tích), `card` (thẻ ảnh, ảnh của người dùng), `chips` (nhãn tính năng), `burst` (chữ nổ kiểu truyện tranh), `progress` (thanh bước ở đỉnh), `stepnum` (số bước lớn), `toggle`, `headline`.
- Nền `bg`: navy, orange, cream, promo, blush.

## Còn thiếu
- Thanh "Rendering 60%" có số chạy, bình luận kiểu khung chat, quạt thẻ ảnh bay.
- Nhân vật cầm đồ vật, quay nghiêng. Hiện chỉ quay thẳng mặt (có lật trái phải bằng `flip`).

## Hợp với
Mẹo hay, hướng dẫn từng bước, giới thiệu công cụ hoặc ứng dụng, tâm lý và kỹ năng, review nhẹ nhàng.

## Lưu ý
Phụ đề đặt ở giữa màn hình (khoảng 52%) để không đè nhân vật và nằm ngoài vùng giao diện TikTok. Mỗi cụm phụ đề nên tối đa 4 từ, vì engine cắt cụm theo 4 từ.
