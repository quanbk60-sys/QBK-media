# Quảng cáo sản phẩm 2.5D (video TikTok, người dùng gửi 16/12/2026)

- Nguồn: link TikTok `vt.tiktok.com/ZSGmF1KQP` của một kênh bán khóa học/skill làm video. Video dài 230 giây: khoảng 18 giây đầu là **quảng cáo sản phẩm** làm bằng code, phần sau là **nhân vật chibi giới thiệu cách làm** (xem thẻ [chibi-dan-chuyen](../chibi-dan-chuyen/card.md)).
- Video mẫu quảng cáo một sản phẩm có thương hiệu thật và giới thiệu một bộ công cụ trả phí của kênh đó. QBK **không chép** sản phẩm, logo, tên bộ công cụ hay nhân vật, chỉ học cách dàn dựng. Video gốc không lưu vào repo.
- Số đo (`analysis.json`): 576×1024, 29 lần cắt, cảnh trung bình 7,7 s, nhưng đoạn quảng cáo đầu cắt rất nhanh (6,8 · 7,2 · 8,1 · 9,8 · 15,2 s). Màu tối gần đen (#1E181A, #0D0F17, #242329), độ sáng 0,27, gần như không màu, chỉ nhấn đỏ và cam. Nhạc phủ suốt (sound_ratio 1,0, trung bình -16,5 dB).
- Ảnh khung: `contact.png`, `frames/`.
- Phong cách engine: **`quang-cao-25d`** (engine3d). Phim mẫu `studio/engine3d/examples/quang-cao-25d-demo.json`.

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
