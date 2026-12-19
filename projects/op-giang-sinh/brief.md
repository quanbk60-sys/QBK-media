# Ốp lưng Giáng sinh: quảng cáo 2.5D (19/12/2026)

## Hiểu yêu cầu
- **Phiếu:** app v3, phong cách `quang-cao-25d`, chủ đề "Giới thiệu ốp dạng quảng cáo", 9:16 TikTok, độ dài tự chọn (chọn khoảng 23 giây), có lời đọc giọng Bodi, nhạc tự chọn (`music.synth` của engine), không kịch bản sẵn, không duyệt kịch bản (làm thẳng ra video).
- **Mục tiêu:** quảng cáo ngắn kiểu tối giản sang trọng giới thiệu một mẫu ốp lưng điện thoại Giáng sinh, gợi mua làm quà mùa Noel.
- **Người xem:** người dùng TikTok tìm phụ kiện, quà Giáng sinh.
- **Thông điệp chính:** ốp xanh pastel có cây thông thêu nổi, hạt châu, ngôi sao, tuyết, chữ Merry Christmas: món quà xinh cho mùa Noel.
- **Mở:** cận cảnh ngôi sao vàng, "Giáng sinh đến rồi". **Kết:** "25.12" khổng lồ chấm đỏ, sản phẩm, nút "ĐẶT NGAY" / "Săn ngay mùa Noel".
- **Bắt buộc có:** ảnh sản phẩm thật (`product` + `src`, đã xóa nền), giữ đúng màu xanh nhạt; lời chỉ mô tả cái thấy trong ảnh; phụ đề; nền trắng/xám/đen nhấn đỏ như mẫu `quang-cao-toi-gian.json`; nhạc tự sáng tác.
- **Không được có:** tên sản phẩm, thương hiệu, giá, voucher, số giảm giá; thông số chất liệu không nhìn thấy; khẳng định tính năng (chống sốc…); tiếng hiệu ứng "sẹt sẹt" (whoosh, pop); ảnh/video Gemini; đồ vẽ thay sản phẩm.
- **Giả định:** "25.12" là ngày lễ, không phải khuyến mãi; gọi sản phẩm là "ốp lưng Giáng sinh" (mô tả, không phải tên thương hiệu); "thêu nổi" theo đúng mô tả của người dùng và cái thấy trong ảnh; không đặt chữ "QUẢNG CÁO MINH HỌA" vì đây là sản phẩm thật của người dùng (xem notes.md).

## Tư liệu và cách dùng
| Tệp | Nội dung | Cách dùng |
|---|---|---|
| `inputs/anh/f4d4037b1930caff38c5624563c2e980.png` | Ảnh ốp lưng thật trên nền đen (941×1672) | Xóa nền bằng `studio/tools/cutout.py --dark --holes` → `product.png` (759×1511, nền trong, cả lỗ camera). Dùng cho mọi cảnh: cận ngôi sao, cây thông, hạt châu, tuyết, chữ Merry Christmas (phóng cận bằng `focus`), và ảnh toàn thân sản phẩm trên nền tối/sáng |
