# Quảng cáo sản phẩm 2.5D (video TikTok, người dùng gửi 16/12/2026)

- Nguồn: link TikTok `vt.tiktok.com/ZSGmF1KQP` của một kênh bán khóa học/skill làm video. Video dài 230 giây: khoảng 18 giây đầu là **quảng cáo sản phẩm** làm bằng code, phần sau là **nhân vật chibi giới thiệu cách làm** (xem thẻ [chibi-dan-chuyen](../chibi-dan-chuyen/card.md)).
- Video mẫu quảng cáo một sản phẩm có thương hiệu thật và giới thiệu một bộ công cụ trả phí của kênh đó. QBK **không chép** sản phẩm, logo, tên bộ công cụ hay nhân vật, chỉ học cách dàn dựng. Video gốc không lưu vào repo.
- Số đo (`analysis.json`): 576×1024, 29 lần cắt, cảnh trung bình 7,7 s, nhưng đoạn quảng cáo đầu cắt rất nhanh (6,8 · 7,2 · 8,1 · 9,8 · 15,2 s). Màu tối gần đen (#1E181A, #0D0F17, #242329), độ sáng 0,27, gần như không màu, chỉ nhấn đỏ và cam. Nhạc phủ suốt (sound_ratio 1,0, trung bình -16,5 dB).
- Ảnh khung: `contact.png`, `frames/`.
- Phong cách engine: **`quang-cao-25d`** (engine3d). Phim mẫu `studio/engine3d/examples/quang-cao-25d-demo.json`.

## Trình tự đoạn quảng cáo của mẫu (giây 7 đến 36)
Đoạn quảng cáo của mẫu có 9 nhịp:
1. Cận cảnh từng bên tai nghe trên nền đen, vệt sáng xanh lướt ngang.
2. Hộp đóng nắp dưới đèn rọi, "01.01" khổng lồ xám có chấm đỏ sau hộp, "SIÊU SALE ĐẦU NĂM" gõ dần.
3. Chớp sang phông sáng xám trắng: tên sản phẩm chữ đen rất to, hộp xoay, nắp mở, tai nghe bay lên, "Hộp sạc không dây".
4. Cận cảnh có tiền cảnh mờ kèm "Âm thanh / chất lượng cao".
5. Hình bung linh kiện.
6. Nền xanh đậm có sóng âm, công tắc "Chống ồn" bật thì sóng tắt.
7. Nền trắng có mảng hồng và xanh ngọc: điện thoại trang shop phóng to dần vào banner "01.01".
8. "ƯU ĐÃI 01.01" kèm 3 thẻ ưu đãi.
9. Màn kết nền tối ánh đỏ: số "01.01", sản phẩm, tên, nhãn shop, nút hồng "SĂN DEAL NGAY".

Không có phụ đề, chỉ nhạc và tiếng chuyển cảnh.

**Bài học:** bản đầu QBK dựng thành sân khấu tông cam và bị người dùng chê "khác bản mẫu quá". Mẫu là kiểu **tối giản sang trọng**: nhiều trắng, xám, đen, chỉ nhấn đỏ hồng, chữ đậm sạch. Bản dựng lại theo đúng trình tự trên: `studio/engine3d/examples/quang-cao-toi-gian.json`.

Lần sửa thứ hai (người dùng: "vẫn khác nhiều lắm"), đặt từng khung của mẫu cạnh bản QBK, 2 khung mỗi giây, rồi sửa: tai nghe phải **tách riêng từng chiếc** (không cắt ảnh có lẫn hộp), hộp và số "01.01" to hơn, tên trên phông sáng rất to (khoảng 0,09 chiều cao), có bóng phản chiếu sàn ở cảnh tối, sóng âm mảnh và nhiều đường, điện thoại phóng vào banner, thẻ ưu đãi to, màn kết sản phẩm to đè lên "01.01". Kích thước và vị trí đo trên mẫu đã ghi trong `examples/quang-cao-toi-gian.json`.

## Đã có
- Sân khấu tối, phông cong liền sàn bóng (`backdrop`), đèn rọi có vệt sáng hình nón (`spot`), bục trưng bày (`podium`), vòng neon (`ring`), hạt lấp lánh (`sparkles`).
- Sản phẩm 3D vẽ bằng code: chai (`bottle`), hũ (`jar`), hộp (`pack`), điện thoại có màn hình gian hàng (`phone`). Ảnh sản phẩm thật của người dùng (PNG nền trong) dựng thành tấm đứng có bóng đổ (`product`, `src`).
- Chữ số khổng lồ đặt sau sản phẩm như "12.12", "-50%" (`text3d`, phần sau dấu `|` tô màu nhấn).
- Chuyển động chung cho mọi đồ vật: `float` (nhấp nhô), `sway` (lắc), `spin` (xoay), `enter` (bật ra), `pulse` (phồng theo phách nhạc).
- Lớp giao diện: tiêu đề có dòng nhãn (`headline`), giá cũ gạch ngang và giá mới (`price`), tem "-50%" (`badge`), thẻ voucher trượt vào (`vouchers`), công tắc bật (`toggle`), nút "SĂN DEAL NGAY" có vòng sóng như ngón tay chạm (`cta`), chữ "QUẢNG CÁO MINH HỌA" ở góc (`watermark`).
- Nhạc nền tổng hợp không bản quyền `music.synth` (`hype` hoặc `chill`, chọn bpm). Phách nhạc cũng là phách của hình.

## Còn thiếu
- Cảnh "bung và lắp ráp" (sản phẩm tách thành linh kiện rồi ráp lại). Cần mô hình linh kiện, chưa làm.
- Hiệu ứng chuyển cảnh theo phách (flash, zoom cắt), hiện mới cắt cứng.
- Vẽ được hình dạng sản phẩm thật (tai nghe, giày...) bằng 3D. Hiện dùng ảnh người dùng gửi.

## Hợp với
Video bán hàng, giới thiệu sản phẩm của người dùng, khuyến mãi theo ngày (11.11, 12.12, Tết), affiliate.

## Lưu ý
- Luôn để chữ "QUẢNG CÁO MINH HỌA" khi sản phẩm là hư cấu. Giá, giảm giá và lời khen sản phẩm phải do người dùng cung cấp, không bịa.
- Không dùng logo, tên hay ảnh sản phẩm của thương hiệu khác nếu người dùng không có quyền.
- Dựng khoảng 1,3 s máy mỗi khung (12 s video mất khoảng 8 phút, video 45 s khoảng 30 phút).
