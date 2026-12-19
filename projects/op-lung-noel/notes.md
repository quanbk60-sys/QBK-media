# Ghi chú đoàn phim

- Nhà sản xuất tự làm cả kịch bản, phân cảnh, dựng (video ngắn 20 giây, chế độ tiết kiệm), không gọi agent riêng.
- Kiểu `quang-cao-25d` tối giản sang trọng, nhưng **có giọng đọc và phụ đề** theo yêu cầu người dùng (mẫu gốc chỉ có nhạc).
- Không có chữ "QUẢNG CÁO MINH HỌA" vì là sản phẩm thật của người dùng.
- Chỉ có 1 ảnh sản phẩm: cận cảnh (sao, cây thông, hạt châu, tuyết, chữ Merry Christmas) đều phóng từ ảnh đó (`photo` + `focus`), giữ `s` ≤ 2 để ảnh không vỡ.
- Số "24.12" là ngày đêm Giáng sinh, thay cho "01.01" của mẫu. Không dùng thẻ voucher/freeship/trang shop vì người dùng chưa cung cấp.
- Phụ đề: `align.py` lệch một câu ở cuối, đã căn tay theo đường âm lượng (12 đoạn tiếng). `captionWords: 8` để mỗi câu hiện trọn.
- Sửa engine ở gốc: phụ đề vẽ sau cùng trong lớp giao diện (`lib3d.js`), trước đó ảnh sản phẩm đè lên phụ đề.
